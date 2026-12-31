import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import { AVOID_INGREDIENT_OPTIONS, CONCERN_OPTIONS } from '../data/products';
import {
  BUDGET_PRESETS,
  formatPKR,
  MIN_BUDGET_PKR,
} from '../lib/budget';

export default function QuestionnaireScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();

  const isEditing = params.source === 'profile';

  const { preferences, savePreferences, user } = useApp();

  const initialBudget =
    preferences.budgetLimit >= MIN_BUDGET_PKR
      ? preferences.budgetLimit
      : MIN_BUDGET_PKR;

  const [budgetLimit, setBudgetLimit] = useState(initialBudget);
  const [customBudget, setCustomBudget] = useState(String(initialBudget));

  const [selectedConcerns, setSelectedConcerns] = useState(
    preferences.concerns || []
  );

  const presetAvoidLower = AVOID_INGREDIENT_OPTIONS.map((x) => x.toLowerCase());

  const [selectedIngredients, setSelectedIngredients] = useState(
    (preferences.avoidIngredients || []).filter((item) =>
      presetAvoidLower.includes(item.toLowerCase())
    )
  );

  const [otherIngredients, setOtherIngredients] = useState(
    (preferences.avoidIngredients || [])
      .filter((item) => !presetAvoidLower.includes(item.toLowerCase()))
      .join(', ')
  );

  const [saving, setSaving] = useState(false);

  // Sync when profile finishes loading from Supabase
  useEffect(() => {
    const nextBudget =
      preferences.budgetLimit >= MIN_BUDGET_PKR
        ? preferences.budgetLimit
        : MIN_BUDGET_PKR;
    setBudgetLimit(nextBudget);
    setCustomBudget(String(nextBudget));
    setSelectedConcerns(preferences.concerns || []);
    setSelectedIngredients(
      (preferences.avoidIngredients || []).filter((item) =>
        presetAvoidLower.includes(item.toLowerCase())
      )
    );
    setOtherIngredients(
      (preferences.avoidIngredients || [])
        .filter((item) => !presetAvoidLower.includes(item.toLowerCase()))
        .join(', ')
    );
  }, [preferences.budgetLimit, preferences.concerns, preferences.avoidIngredients]);

  function toggle(item, list, setter) {
    if (list.includes(item)) {
      setter(list.filter((value) => value !== item));
    } else {
      setter([...list, item]);
    }
  }

  function handleSelectPreset(value) {
    setBudgetLimit(value);
    setCustomBudget(String(value));
  }

  function handleCustomBudgetChange(text) {
    const digitsOnly = text.replace(/[^0-9]/g, '');
    setCustomBudget(digitsOnly);
    const parsed = Number(digitsOnly);
    if (Number.isFinite(parsed) && parsed > 0) {
      setBudgetLimit(parsed);
    } else {
      setBudgetLimit(0);
    }
  }

  async function save() {
    if (!user) {
      Alert.alert('Please log in', 'You need to sign in to save your preferences.', [
        { text: 'Go to Log In', onPress: () => router.replace('/') },
      ]);
      return;
    }

    const parsedBudget = Number(customBudget.replace(/[^0-9]/g, ''));
    if (!Number.isFinite(parsedBudget) || parsedBudget < MIN_BUDGET_PKR) {
      Alert.alert(
        'Minimum budget is Rs. 3,000',
        `Please enter a monthly skincare budget of at least ${formatPKR(
          MIN_BUDGET_PKR
        )}.`
      );
      return;
    }

    if (selectedConcerns.length === 0) {
      Alert.alert(
        'Select a skin concern',
        'Please select at least one skin concern.'
      );
      return;
    }

    const extras = otherIngredients
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);

    const avoidIngredients = Array.from(
      new Set([...selectedIngredients, ...extras])
    );

    setSaving(true);
    try {
      const { ok, error } = await savePreferences({
        budgetLimit: parsedBudget,
        concerns: selectedConcerns,
        avoidIngredients,
      });

      if (!ok) {
        Alert.alert(
          'Could not save preferences',
          error?.message || 'Please check your connection and try again.'
        );
        return;
      }

      Alert.alert(
        'Preferences saved',
        `Monthly budget set to ${formatPKR(parsedBudget)}.`,
        [
          {
            text: 'Continue',
            onPress: () => {
              if (isEditing) {
                router.back();
              } else {
                router.replace('/home');
              }
            },
          },
        ]
      );
    } finally {
      setSaving(false);
    }
  }

  const parsedBudgetPreview = Number(customBudget.replace(/[^0-9]/g, '')) || 0;
  const budgetTooLow = parsedBudgetPreview < MIN_BUDGET_PKR;

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.topRow}>
          <TouchableOpacity
            onPress={() => {
              if (isEditing) {
                router.back();
              } else {
                router.replace('/home');
              }
            }}
            style={styles.back}
          >
            <Text style={styles.backText}>‹</Text>
          </TouchableOpacity>

          <Text style={styles.step}>
            {isEditing ? 'UPDATE PREFERENCES' : 'YOUR SKIN PROFILE'}
          </Text>

          <View style={{ width: 35 }} />
        </View>

        <View style={styles.progress}>
          <View style={styles.progressFill} />
        </View>

        <View style={styles.hero}>
          <Text style={styles.heroEmoji}>🌷</Text>

          <Text style={styles.heroTitle}>
            {isEditing
              ? 'Update your preferences'
              : "Let's get to know your skin!"}
          </Text>

          <Text style={styles.heroText}>
            Choose your routine budget (minimum Rs. 3,000), skin concerns, and
            ingredients you want to avoid. SkinWise will save them to your
            account.
          </Text>

          <Text style={styles.heroTag}>YOUR SKIN, YOUR WAY</Text>
        </View>

        <View style={styles.sectionHeader}>
          <View style={styles.numberCircle}>
            <Text style={styles.number}>01</Text>
          </View>

          <View>
            <Text style={styles.sectionTitle}>Your monthly budget</Text>
            <Text style={styles.sectionSub}>
              Minimum Rs. 3,000 PKR — updates automatically as you build your
              routine.
            </Text>
          </View>
        </View>

        <View style={styles.budgetGrid}>
          {BUDGET_PRESETS.map((item) => {
            const selected = parsedBudgetPreview === item.value;

            return (
              <TouchableOpacity
                key={item.value}
                onPress={() => handleSelectPreset(item.value)}
                style={[styles.budgetCard, selected && styles.selectedCard]}
              >
                <Text style={styles.budgetEmoji}>{item.emoji}</Text>

                <View style={{ flex: 1 }}>
                  <Text
                    style={[
                      styles.optionText,
                      selected && styles.selectedText,
                    ]}
                  >
                    {item.label}
                  </Text>
                  <Text style={styles.optionHint}>{item.hint}</Text>
                </View>

                <View
                  style={[styles.radio, selected && styles.radioSelected]}
                >
                  {selected && <View style={styles.radioDot} />}
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={styles.customBudgetCard}>
          <Text style={styles.otherLabel}>
            Or enter custom budget (PKR, minimum 3,000)
          </Text>
          <View style={styles.budgetInputRow}>
            <Text style={styles.currencyPrefix}>Rs.</Text>
            <TextInput
              value={customBudget}
              onChangeText={handleCustomBudgetChange}
              placeholder="3000"
              placeholderTextColor="#A49BAA"
              keyboardType="number-pad"
              style={styles.budgetInput}
            />
          </View>
          {budgetTooLow && (
            <Text style={styles.budgetError}>
              Minimum budget is Rs. 3,000 PKR.
            </Text>
          )}
        </View>

        <View style={styles.sectionHeader}>
          <View style={[styles.numberCircle, styles.pinkCircle]}>
            <Text style={styles.number}>02</Text>
          </View>

          <View>
            <Text style={styles.sectionTitle}>Your skin concerns</Text>
            <Text style={styles.sectionSub}>Select all that apply.</Text>
          </View>
        </View>

        <View style={styles.concernsGrid}>
          {CONCERN_OPTIONS.map((item) => {
            const selected = selectedConcerns.includes(item.name);

            return (
              <TouchableOpacity
                key={item.name}
                onPress={() =>
                  toggle(item.name, selectedConcerns, setSelectedConcerns)
                }
                style={[styles.concernCard, selected && styles.selectedCard]}
              >
                <Text style={styles.concernEmoji}>{item.emoji}</Text>

                <Text
                  style={[styles.optionText, selected && styles.selectedText]}
                >
                  {item.name}
                </Text>

                <Text
                  style={[styles.check, selected && styles.checkSelected]}
                >
                  {selected ? '✓' : '+'}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={styles.sectionHeader}>
          <View style={[styles.numberCircle, styles.greenCircle]}>
            <Text style={styles.number}>03</Text>
          </View>

          <View>
            <Text style={styles.sectionTitle}>Ingredients to avoid</Text>
            <Text style={styles.sectionSub}>
              Choose any known preferences (optional).
            </Text>
          </View>
        </View>

        <View style={styles.ingredientCard}>
          {AVOID_INGREDIENT_OPTIONS.map((item) => {
            const selected = selectedIngredients.includes(item);

            return (
              <TouchableOpacity
                key={item}
                style={styles.ingredientRow}
                onPress={() =>
                  toggle(
                    item,
                    selectedIngredients,
                    setSelectedIngredients
                  )
                }
              >
                <View
                  style={[
                    styles.checkbox,
                    selected && styles.checkboxSelected,
                  ]}
                >
                  {selected && <Text style={styles.checkboxTick}>✓</Text>}
                </View>

                <Text style={styles.ingredientText}>{item}</Text>
              </TouchableOpacity>
            );
          })}

          <Text style={styles.otherLabel}>
            Other ingredients (comma-separated, optional)
          </Text>

          <TextInput
            value={otherIngredients}
            onChangeText={setOtherIngredients}
            placeholder="e.g. Glycolic Acid, Kojic Acid"
            placeholderTextColor="#A49BAA"
            style={styles.input}
          />
        </View>

        <View style={styles.notice}>
          <Text style={styles.noticeText}>
            Ingredient preferences are a text-based screening aid only. They do
            not diagnose skin conditions or guarantee allergy safety. Always
            check current product packaging.
          </Text>
        </View>

        <TouchableOpacity
          style={[styles.saveButton, saving && styles.buttonDisabled]}
          onPress={save}
          disabled={saving}
        >
          {saving ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.saveButtonText}>
              {isEditing ? 'Save changes' : 'Save my preferences  →'}
            </Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  content: {
    padding: 20,
    paddingBottom: 35,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  back: {
    width: 35,
    height: 35,
    borderRadius: 12,
    backgroundColor: '#F2ECF8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  backText: {
    color: '#76618F',
    fontSize: 25,
    lineHeight: 28,
  },
  step: {
    color: '#9A8BA6',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1.4,
  },
  progress: {
    height: 5,
    backgroundColor: '#F0ECF2',
    borderRadius: 5,
    marginTop: 13,
    marginBottom: 19,
  },
  progressFill: {
    width: '100%',
    height: 5,
    backgroundColor: '#A8B99A',
    borderRadius: 5,
  },
  hero: {
    backgroundColor: '#F2ECF8',
    borderRadius: 22,
    padding: 20,
    alignItems: 'center',
    marginBottom: 24,
  },
  heroEmoji: {
    fontSize: 36,
  },
  heroTitle: {
    color: '#554466',
    fontSize: 20,
    fontWeight: '900',
    textAlign: 'center',
    marginTop: 8,
  },
  heroText: {
    color: '#81758B',
    fontSize: 10,
    lineHeight: 16,
    textAlign: 'center',
    marginTop: 8,
  },
  heroTag: {
    color: '#806B94',
    backgroundColor: '#FFFFFFAA',
    borderRadius: 10,
    paddingHorizontal: 11,
    paddingVertical: 6,
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 1,
    marginTop: 12,
    overflow: 'hidden',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 13,
    marginTop: 3,
  },
  numberCircle: {
    width: 34,
    height: 34,
    borderRadius: 12,
    backgroundColor: '#EAF0E5',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  pinkCircle: {
    backgroundColor: '#FCEAF0',
  },
  greenCircle: {
    backgroundColor: '#EAF0E5',
  },
  number: {
    color: '#718067',
    fontSize: 10,
    fontWeight: '900',
  },
  sectionTitle: {
    color: '#465647',
    fontSize: 15,
    fontWeight: '900',
  },
  sectionSub: {
    color: '#96909A',
    fontSize: 10,
    marginTop: 3,
    maxWidth: 270,
  },
  budgetGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 9,
    marginBottom: 12,
  },
  budgetCard: {
    width: '48.5%',
    minHeight: 68,
    borderWidth: 1,
    borderColor: '#EEE8F1',
    borderRadius: 14,
    padding: 10,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  customBudgetCard: {
    borderWidth: 1,
    borderColor: '#EEE8F1',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingBottom: 13,
    marginBottom: 22,
    backgroundColor: '#FBFAFC',
  },
  budgetInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 44,
    borderWidth: 1,
    borderColor: '#D5E2D0',
    borderRadius: 11,
    paddingHorizontal: 12,
    backgroundColor: '#FFFFFF',
  },
  currencyPrefix: {
    color: '#718067',
    fontSize: 13,
    fontWeight: '900',
    marginRight: 6,
  },
  budgetInput: {
    flex: 1,
    color: '#465647',
    fontSize: 14,
    fontWeight: '800',
  },
  budgetError: {
    color: '#C25B74',
    fontSize: 10,
    fontWeight: '700',
    marginTop: 6,
  },
  selectedCard: {
    borderColor: '#B9A4D3',
    backgroundColor: '#F7F2FA',
  },
  budgetEmoji: {
    fontSize: 18,
    marginRight: 7,
  },
  optionText: {
    color: '#766E7C',
    fontSize: 10,
    fontWeight: '800',
  },
  optionHint: {
    color: '#A19AA5',
    fontSize: 8,
    marginTop: 2,
  },
  selectedText: {
    color: '#66517E',
    fontWeight: '900',
  },
  radio: {
    width: 15,
    height: 15,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#CFC6D5',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 4,
  },
  radioSelected: {
    borderColor: '#927FA5',
  },
  radioDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#927FA5',
  },
  concernsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 9,
    marginBottom: 22,
  },
  concernCard: {
    width: '48.5%',
    borderWidth: 1,
    borderColor: '#EEE8F1',
    borderRadius: 14,
    padding: 11,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  concernEmoji: {
    fontSize: 16,
    marginRight: 7,
  },
  check: {
    color: '#A8B99A',
    fontSize: 16,
    fontWeight: '900',
    marginLeft: 'auto',
  },
  checkSelected: {
    color: '#76618F',
  },
  ingredientCard: {
    borderWidth: 1,
    borderColor: '#EEE8F1',
    borderRadius: 16,
    padding: 14,
    marginBottom: 15,
  },
  ingredientRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  checkbox: {
    width: 18,
    height: 18,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#CFC6D5',
    marginRight: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxSelected: {
    backgroundColor: '#927FA5',
    borderColor: '#927FA5',
  },
  checkboxTick: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '900',
  },
  ingredientText: {
    color: '#62596A',
    fontSize: 11,
    fontWeight: '700',
  },
  otherLabel: {
    color: '#A08DAE',
    fontSize: 9,
    fontWeight: '900',
    marginTop: 12,
    marginBottom: 7,
  },
  input: {
    height: 43,
    borderWidth: 1,
    borderColor: '#EAE4EE',
    borderRadius: 11,
    paddingHorizontal: 12,
    color: '#51475A',
    fontSize: 11,
    backgroundColor: '#FFFFFF',
  },
  notice: {
    backgroundColor: '#FFF5F8',
    borderRadius: 13,
    padding: 12,
    marginBottom: 15,
  },
  noticeText: {
    color: '#A66F85',
    fontSize: 9,
    lineHeight: 14,
  },
  saveButton: {
    backgroundColor: '#A8B99A',
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '900',
  },
});
