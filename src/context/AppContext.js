import {
    createContext,
    useContext,
    useMemo,
    useState,
} from 'react';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [favorites, setFavorites] = useState([]);

  const [routine, setRoutine] = useState({
    morning: [],
    evening: [],
  });

  const [preferences, setPreferences] = useState({
    budget: '',
    concerns: [],
    avoidIngredients: [],
  });

  function toggleFavorite(productId) {
    setFavorites((current) =>
      current.includes(productId)
        ? current.filter((id) => id !== productId)
        : [...current, productId]
    );
  }

  function addToRoutine(productId, timeOfDay) {
    setRoutine((current) => ({
      morning: current.morning.filter((id) => id !== productId),
      evening: current.evening.filter((id) => id !== productId),
      [timeOfDay]: [
        ...current[timeOfDay].filter((id) => id !== productId),
        productId,
      ],
    }));
  }

  function removeFromRoutine(productId) {
    setRoutine((current) => ({
      morning: current.morning.filter((id) => id !== productId),
      evening: current.evening.filter((id) => id !== productId),
    }));
  }

  const value = useMemo(
    () => ({
      favorites,
      routine,
      preferences,
      setPreferences,
      toggleFavorite,
      addToRoutine,
      removeFromRoutine,
    }),
    [favorites, routine, preferences]
  );

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);

  if (!context) {
    throw new Error('useApp must be used inside AppProvider.');
  }

  return context;
}