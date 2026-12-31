import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { Alert } from 'react-native';
import {
  computeRoutineBudget,
  getBudgetLabel,
  MIN_BUDGET_PKR,
  normalizeBudgetLimit,
} from '../lib/budget';
import { supabase } from '../lib/supabase';

const AppContext = createContext(null);

const DEFAULT_PREFERENCES = {
  budget: getBudgetLabel(MIN_BUDGET_PKR),
  budgetLimit: MIN_BUDGET_PKR,
  concerns: [],
  avoidIngredients: [],
};

const DEFAULT_PROFILE = {
  fullName: '',
  email: '',
  onboardingCompleted: false,
};

export function AppProvider({ children }) {
  const [session, setSession] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  const [products, setProducts] = useState([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [productsError, setProductsError] = useState('');

  const [userDataLoading, setUserDataLoading] = useState(false);
  const [userDataError, setUserDataError] = useState('');

  const [profile, setProfile] = useState(DEFAULT_PROFILE);
  const [preferences, setPreferences] = useState(DEFAULT_PREFERENCES);
  const [favorites, setFavorites] = useState([]);
  const [routine, setRoutine] = useState({
    morning: [],
    evening: [],
  });

  const user = session?.user ?? null;

  const refreshProducts = useCallback(async () => {
    setProductsLoading(true);
    setProductsError('');
    try {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .order('category', { ascending: true })
        .order('price', { ascending: true });

      if (error) throw error;
      setProducts(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Failed to load products:', error);
      setProductsError(
        error?.message || 'Could not load products. Please check your internet connection.'
      );
    } finally {
      setProductsLoading(false);
    }
  }, []);

  const refreshUserData = useCallback(async (activeUser) => {
    if (!activeUser?.id) {
      setProfile(DEFAULT_PROFILE);
      setPreferences(DEFAULT_PREFERENCES);
      setFavorites([]);
      setRoutine({ morning: [], evening: [] });
      setUserDataError('');
      return;
    }

    setUserDataLoading(true);
    setUserDataError('');

    try {
      const [profileRes, favoritesRes, routineRes] = await Promise.all([
        supabase
          .from('profiles')
          .select('id, full_name, email, budget_label, budget_limit, concerns, avoid_ingredients, onboarding_completed')
          .eq('id', activeUser.id)
          .maybeSingle(),
        supabase
          .from('favorites')
          .select('product_id')
          .eq('user_id', activeUser.id)
          .order('created_at', { ascending: false }),
        supabase
          .from('routine_items')
          .select('product_id, time_of_day')
          .eq('user_id', activeUser.id)
          .order('created_at', { ascending: true }),
      ]);

      if (profileRes.error) throw profileRes.error;
      if (favoritesRes.error) throw favoritesRes.error;
      if (routineRes.error) throw routineRes.error;

      let profileRow = profileRes.data;

      if (!profileRow) {
        const newRow = {
          id: activeUser.id,
          full_name: activeUser.user_metadata?.full_name || '',
          email: activeUser.email || '',
          budget_label: getBudgetLabel(MIN_BUDGET_PKR),
          budget_limit: MIN_BUDGET_PKR,
          concerns: [],
          avoid_ingredients: [],
          onboarding_completed: false,
        };
        const { data: created, error: insertError } = await supabase
          .from('profiles')
          .upsert(newRow)
          .select()
          .single();

        if (insertError) throw insertError;
        profileRow = created;
      }

      const safeLimit = normalizeBudgetLimit(profileRow.budget_limit);

      setProfile({
        fullName: profileRow.full_name || activeUser.user_metadata?.full_name || '',
        email: profileRow.email || activeUser.email || '',
        onboardingCompleted: Boolean(profileRow.onboarding_completed),
      });

      setPreferences({
        budget: profileRow.budget_label || getBudgetLabel(safeLimit),
        budgetLimit: safeLimit,
        concerns: Array.isArray(profileRow.concerns) ? profileRow.concerns : [],
        avoidIngredients: Array.isArray(profileRow.avoid_ingredients)
          ? profileRow.avoid_ingredients
          : [],
      });

      setFavorites(
        Array.isArray(favoritesRes.data)
          ? favoritesRes.data.map((row) => row.product_id)
          : []
      );

      const nextRoutine = { morning: [], evening: [] };
      (Array.isArray(routineRes.data) ? routineRes.data : []).forEach((row) => {
        if (row.time_of_day === 'morning') {
          nextRoutine.morning.push(row.product_id);
        } else if (row.time_of_day === 'evening') {
          nextRoutine.evening.push(row.product_id);
        }
      });
      setRoutine(nextRoutine);
    } catch (error) {
      console.error('Failed to load user data:', error);
      setUserDataError(
        error?.message || 'Could not load your saved account data. Please try again.'
      );
    } finally {
      setUserDataLoading(false);
    }
  }, []);

  // Load initial catalogue once
  useEffect(() => {
    refreshProducts();
  }, [refreshProducts]);

  // Initialize and watch auth session
  useEffect(() => {
    let isMounted = true;

    supabase.auth
      .getSession()
      .then(({ data: { session: initialSession } }) => {
        if (!isMounted) return;
        setSession(initialSession);
        setAuthLoading(false);
      })
      .catch((error) => {
        console.error('Failed to restore session:', error);
        if (!isMounted) return;
        setAuthLoading(false);
      });

    const { data: authListener } = supabase.auth.onAuthStateChange(
      (_event, nextSession) => {
        if (!isMounted) return;
        setSession(nextSession);
        setAuthLoading(false);
      }
    );

    return () => {
      isMounted = false;
      authListener?.subscription?.unsubscribe();
    };
  }, []);

  // Load user-specific data whenever signed-in user changes
  useEffect(() => {
    refreshUserData(user);
  }, [user?.id, refreshUserData]);

  const signIn = useCallback(async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    return { data, error };
  }, []);

  const signUp = useCallback(async (fullName, email, password) => {
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: {
          full_name: fullName.trim(),
        },
      },
    });
    return { data, error };
  }, []);

  const signOut = useCallback(async () => {
    const { error } = await supabase.auth.signOut();
    if (!error) {
      setSession(null);
      setProfile(DEFAULT_PROFILE);
      setPreferences(DEFAULT_PREFERENCES);
      setFavorites([]);
      setRoutine({ morning: [], evening: [] });
      setUserDataError('');
    }
    return { error };
  }, []);

  const savePreferences = useCallback(
    async ({ budgetLimit, concerns, avoidIngredients }) => {
      if (!user?.id) {
        return { ok: false, error: new Error('Please log in to save preferences.') };
      }

      const safeLimit = normalizeBudgetLimit(budgetLimit);
      const budgetLabel = getBudgetLabel(safeLimit);

      const updates = {
        id: user.id,
        full_name: profile.fullName || user.user_metadata?.full_name || '',
        email: profile.email || user.email || '',
        budget_label: budgetLabel,
        budget_limit: safeLimit,
        concerns: Array.isArray(concerns) ? concerns : [],
        avoid_ingredients: Array.isArray(avoidIngredients) ? avoidIngredients : [],
        onboarding_completed: true,
      };

      const { error } = await supabase.from('profiles').upsert(updates);
      if (error) {
        return { ok: false, error };
      }

      setPreferences({
        budget: budgetLabel,
        budgetLimit: safeLimit,
        concerns: updates.concerns,
        avoidIngredients: updates.avoid_ingredients,
      });
      setProfile((current) => ({
        ...current,
        onboardingCompleted: true,
      }));

      return { ok: true, error: null };
    },
    [user, profile.fullName, profile.email]
  );

  const toggleFavorite = useCallback(
    async (productId) => {
      if (!user?.id) {
        Alert.alert('Sign in required', 'Please log in to save favorites.');
        return;
      }

      const wasSaved = favorites.includes(productId);
      const previous = favorites;

      setFavorites((current) =>
        wasSaved
          ? current.filter((id) => id !== productId)
          : [productId, ...current]
      );

      try {
        if (wasSaved) {
          const { error } = await supabase
            .from('favorites')
            .delete()
            .eq('user_id', user.id)
            .eq('product_id', productId);
          if (error) throw error;
        } else {
          const { error } = await supabase
            .from('favorites')
            .upsert(
              { user_id: user.id, product_id: productId },
              { onConflict: 'user_id,product_id' }
            );
          if (error) throw error;
        }
      } catch (error) {
        setFavorites(previous);
        Alert.alert(
          'Could not update favorites',
          error?.message || 'Please check your connection and try again.'
        );
      }
    },
    [user?.id, favorites]
  );

  const addToRoutine = useCallback(
    async (productId, timeOfDay) => {
      if (!user?.id) {
        Alert.alert('Sign in required', 'Please log in to build your routine.');
        return { ok: false };
      }

      const previous = routine;

      setRoutine((current) => ({
        morning: current.morning.filter((id) => id !== productId),
        evening: current.evening.filter((id) => id !== productId),
        [timeOfDay]: [
          ...current[timeOfDay].filter((id) => id !== productId),
          productId,
        ],
      }));

      try {
        const { error } = await supabase
          .from('routine_items')
          .upsert(
            {
              user_id: user.id,
              product_id: productId,
              time_of_day: timeOfDay,
            },
            { onConflict: 'user_id,product_id' }
          );

        if (error) throw error;
        return { ok: true };
      } catch (error) {
        setRoutine(previous);
        Alert.alert(
          'Could not update routine',
          error?.message || 'Please check your connection and try again.'
        );
        return { ok: false, error };
      }
    },
    [user?.id, routine]
  );

  const removeFromRoutine = useCallback(
    async (productId) => {
      if (!user?.id) {
        Alert.alert('Sign in required', 'Please log in to update your routine.');
        return { ok: false };
      }

      const previous = routine;

      setRoutine((current) => ({
        morning: current.morning.filter((id) => id !== productId),
        evening: current.evening.filter((id) => id !== productId),
      }));

      try {
        const { error } = await supabase
          .from('routine_items')
          .delete()
          .eq('user_id', user.id)
          .eq('product_id', productId);

        if (error) throw error;
        return { ok: true };
      } catch (error) {
        setRoutine(previous);
        Alert.alert(
          'Could not remove item',
          error?.message || 'Please check your connection and try again.'
        );
        return { ok: false, error };
      }
    },
    [user?.id, routine]
  );

  const budgetSummary = useMemo(
    () => computeRoutineBudget(routine, products, preferences.budgetLimit),
    [routine, products, preferences.budgetLimit]
  );

  const value = useMemo(
    () => ({
      session,
      user,
      authLoading,
      profile,
      products,
      productsLoading,
      productsError,
      userDataLoading,
      userDataError,
      favorites,
      routine,
      preferences,
      budgetSummary,
      signIn,
      signUp,
      signOut,
      savePreferences,
      refreshProducts,
      refreshUserData: () => refreshUserData(user),
      toggleFavorite,
      addToRoutine,
      removeFromRoutine,
    }),
    [
      session,
      user,
      authLoading,
      profile,
      products,
      productsLoading,
      productsError,
      userDataLoading,
      userDataError,
      favorites,
      routine,
      preferences,
      budgetSummary,
      signIn,
      signUp,
      signOut,
      savePreferences,
      refreshProducts,
      refreshUserData,
      toggleFavorite,
      addToRoutine,
      removeFromRoutine,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);

  if (!context) {
    throw new Error('useApp must be used inside AppProvider.');
  }

  return context;
}
