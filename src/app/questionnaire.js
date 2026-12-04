
import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

const COLORS = {
  background: '#FFFFFF',
  lilac: '#EDE4F6',
  lilacDark: '#80649B',
  lilacText: '#59466D',
  matcha: '#DDEBCF',
  matchaDark: '#668052',
  pink: '#F9E0E9',
  pinkDark: '#C77F9B',
  text: '#37313D',
  muted: '#89818F',
  border: '#EAE5EE',
  white: '#FFFFFF',
};

const budgetOptions = [
  'Under Rs. 1,000',
  'Rs. 1,000 – 2,500',
  'Rs. 2,500 – 5,000',
  'Above Rs. 5,000',
];

const concernOptions = [
  'Acne',
  'Oiliness',
  'Dryness',
  'Sensitivity',
  'Dark spots',
  'Uneven skin tone',
  'Dullness',
  'Texture',
];

const ingredientOptions = [
  'Fragrance',
  'Alcohol',
  'Essential oils',
  'Parabens',
  'Sulfates',
  'Salicylic acid',
  'Retinol',
  'Other',
];

export default function QuestionnaireScreen() {
  const router = useRouter();

  const [budget, setBudget] = useState('');
  const [selectedConcerns, setSelectedConcerns] = useState([]);
  const [selectedIngredients, setSelectedIngredients] = useState([]);
  const [otherIngredients, setOtherIngredients] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  function toggleConcern(concern) {
    setSelectedConcerns((previous) =>
      previous.includes(concern)
        ? previous.filter((item) => item !== concern)
        : [...previous, concern]
    );
    setErrorMessage('');
  }

  function toggleIngredient(ingredient) {
    setSelectedIngredients((previous) =>
      previous.includes(ingredient)
        ? previous.filter((item) => item !== ingredient)
        : [...previous, ingredient]
    );
  }

  function savePreferences() {
    if (!budget) {
      setErrorMessage('Please select your skincare budget.');
      return;
    }

    if (selectedConcerns.length === 0) {
      setErrorMessage('Please select at least one skin concern.');
      return;
    }

    setErrorMessage('');
    setShowSuccess(true);
  }

  function continueToHome() {
    router.replace('/home');
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />

      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.logoCircle}>
            <Text style={styles.logoText}>S</Text>
          </View>

          <Text style={styles.brandName}>SkinWise</Text>
          <Text style={styles.stepText}>YOUR SKINCARE PROFILE</Text>
        </View>

        <View style={styles.progressTrack}>
          <View style={styles.progressFill} />
        </View>

        <Text style={styles.heading}>Let's get to know your skin</Text>

        <Text style={styles.subtitle}>
          Tell us a little about your preferences so you can explore skincare
          products that fit your needs and budget.
        </Text>

        {/* Budget section */}
        <View style={styles.section}>
          <View style={styles.sectionHeadingRow}>
            <View style={[styles.numberCircle, { backgroundColor: COLORS.lilac }]}>
              <Text style={[styles.numberText, { color: COLORS.lilacDark }]}>
                01
              </Text>
            </View>

            <View style={styles.sectionTitleContainer}>
              <Text style={styles.sectionTitle}>What's your budget?</Text>
              <Text style={styles.sectionSubtitle}>
                Choose your preferred spending range
              </Text>
            </View>
          </View>

          <View style={styles.optionsContainer}>
            {budgetOptions.map((option) => {
              const isSelected = budget === option;

              return (
                <TouchableOpacity
                  key={option}
                  style={[
                    styles.budgetOption,
                    isSelected && styles.selectedBudgetOption,
                  ]}
                  onPress={() => {
                    setBudget(option);
                    setErrorMessage('');
                  }}
                  activeOpacity={0.8}
                >
                  <Text
                    style={[
                      styles.optionText,
                      isSelected && styles.selectedOptionText,
                    ]}
                  >
                    {option}
                  </Text>

                  <View
                    style={[
                      styles.radioOuter,
                      isSelected && styles.radioOuterSelected,
                    ]}
                  >
                    {isSelected && <View style={styles.radioInner} />}
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Skin concerns section */}
        <View style={styles.section}>
          <View style={styles.sectionHeadingRow}>
            <View style={[styles.numberCircle, { backgroundColor: COLORS.matcha }]}>
              <Text style={[styles.numberText, { color: COLORS.matchaDark }]}>
                02
              </Text>
            </View>

            <View style={styles.sectionTitleContainer}>
              <Text style={styles.sectionTitle}>Your skin concerns</Text>
              <Text style={styles.sectionSubtitle}>
                Select all that apply
              </Text>
            </View>
          </View>

          <View style={styles.chipContainer}>
            {concernOptions.map((concern) => {
              const isSelected = selectedConcerns.includes(concern);

              return (
                <TouchableOpacity
                  key={concern}
                  style={[
                    styles.chip,
                    isSelected && styles.selectedConcernChip,
                  ]}
                  onPress={() => toggleConcern(concern)}
                  activeOpacity={0.8}
                >
                  <Text style={styles.chipEmoji}>
                    {isSelected ? '✓' : '+'}
                  </Text>

                  <Text
                    style={[
                      styles.chipText,
                      isSelected && styles.selectedConcernText,
                    ]}
                  >
                    {concern}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Ingredient section */}
        <View style={styles.section}>
          <View style={styles.sectionHeadingRow}>
            <View style={[styles.numberCircle, { backgroundColor: COLORS.pink }]}>
              <Text style={[styles.numberText, { color: COLORS.pinkDark }]}>
                03
              </Text>
            </View>

            <View style={styles.sectionTitleContainer}>
              <Text style={styles.sectionTitle}>Ingredients to avoid</Text>
              <Text style={styles.sectionSubtitle}>
                Select ingredients you prefer to avoid
              </Text>
            </View>
          </View>

          <View style={styles.chipContainer}>
            {ingredientOptions.map((ingredient) => {
              const isSelected = selectedIngredients.includes(ingredient);

              return (
                <TouchableOpacity
                  key={ingredient}
                  style={[
                    styles.chip,
                    isSelected && styles.selectedIngredientChip,
                  ]}
                  onPress={() => toggleIngredient(ingredient)}
                  activeOpacity={0.8}
                >
                  <Text style={styles.chipEmoji}>
                    {isSelected ? '✓' : '+'}
                  </Text>

                  <Text
                    style={[
                      styles.chipText,
                      isSelected && styles.selectedIngredientText,
                    ]}
                  >
                    {ingredient}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {selectedIngredients.includes('Other') && (
            <TextInput
              style={styles.otherInput}
              placeholder="Enter another ingredient..."
              placeholderTextColor={COLORS.muted}
              value={otherIngredients}
              onChangeText={setOtherIngredients}
              autoCapitalize="sentences"
            />
          )}

          <View style={styles.infoBox}>
            <Text style={styles.infoIcon}>ⓘ</Text>
            <Text style={styles.infoText}>
              These preferences help you review product ingredient information.
              They do not guarantee that a product is suitable or allergy-safe.
            </Text>
          </View>
        </View>

        {/* Error message */}
        {errorMessage !== '' && (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{errorMessage}</Text>
          </View>
        )}

        {/* Success message or Save button */}
        {showSuccess ? (
          <View style={styles.successCard}>
            <Text style={styles.successEmoji}>🎉</Text>

            <Text style={styles.successTitle}>You're all set!</Text>

            <Text style={styles.successDescription}>
              Your skincare preferences have been saved for this session.
              Let's explore products on SkinWise!
            </Text>

            <TouchableOpacity
              style={styles.saveButton}
              onPress={continueToHome}
              activeOpacity={0.85}
            >
              <Text style={styles.saveButtonText}>
                Continue to SkinWise
              </Text>
              <Text style={styles.saveArrow}>→</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity
            style={styles.saveButton}
            onPress={savePreferences}
            activeOpacity={0.85}
          >
            <Text style={styles.saveButtonText}>
              Save My Preferences
            </Text>
            <Text style={styles.saveArrow}>→</Text>
          </TouchableOpacity>
        )}

        <Text style={styles.footerText}>
          Made with care ♡ for your skincare journey
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  container: {
    paddingHorizontal: 22,
    paddingTop: 20,
    paddingBottom: 35,
  },

  header: {
    alignItems: 'center',
    marginBottom: 22,
  },

  logoCircle: {
    width: 52,
    height: 52,
    borderRadius: 18,
    backgroundColor: COLORS.lilac,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 7,
  },

  logoText: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.lilacDark,
  },

  brandName: {
    fontSize: 23,
    fontWeight: 'bold',
    color: COLORS.lilacText,
    letterSpacing: 0.5,
  },

  stepText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.muted,
    letterSpacing: 2,
    marginTop: 6,
  },

  progressTrack: {
    height: 6,
    backgroundColor: '#F0EDF2',
    borderRadius: 10,
    marginBottom: 27,
    overflow: 'hidden',
  },

  progressFill: {
    width: '100%',
    height: '100%',
    backgroundColor: COLORS.matchaDark,
    borderRadius: 10,
  },

  heading: {
    fontSize: 27,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 9,
  },

  subtitle: {
    fontSize: 14,
    color: COLORS.muted,
    lineHeight: 22,
    marginBottom: 28,
  },

  section: {
    marginBottom: 30,
  },

  sectionHeadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 17,
  },

  numberCircle: {
    width: 43,
    height: 43,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },

  numberText: {
    fontSize: 13,
    fontWeight: 'bold',
  },

  sectionTitleContainer: {
    flex: 1,
  },

  sectionTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: COLORS.text,
  },

  sectionSubtitle: {
    fontSize: 12,
    color: COLORS.muted,
    marginTop: 4,
  },

  optionsContainer: {
    gap: 10,
  },

  budgetOption: {
    minHeight: 54,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 15,
    paddingHorizontal: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.white,
  },

  selectedBudgetOption: {
    backgroundColor: '#F5F0FA',
    borderColor: COLORS.lilacDark,
    borderWidth: 1.5,
  },

  optionText: {
    fontSize: 14,
    color: COLORS.text,
    fontWeight: '500',
  },

  selectedOptionText: {
    color: COLORS.lilacText,
    fontWeight: 'bold',
  },

  radioOuter: {
    width: 21,
    height: 21,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: '#CFC7D5',
    alignItems: 'center',
    justifyContent: 'center',
  },

  radioOuterSelected: {
    borderColor: COLORS.lilacDark,
  },

  radioInner: {
    width: 11,
    height: 11,
    borderRadius: 6,
    backgroundColor: COLORS.lilacDark,
  },

  chipContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },

  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 11,
    paddingHorizontal: 14,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.white,
  },

  chipEmoji: {
    fontSize: 13,
    marginRight: 6,
    color: COLORS.muted,
    fontWeight: 'bold',
  },

  chipText: {
    fontSize: 12,
    color: COLORS.text,
    fontWeight: '500',
  },

  selectedConcernChip: {
    backgroundColor: '#EDF4E7',
    borderColor: COLORS.matchaDark,
  },

  selectedConcernText: {
    color: '#526B42',
    fontWeight: 'bold',
  },

  selectedIngredientChip: {
    backgroundColor: '#FCEEF3',
    borderColor: COLORS.pinkDark,
  },

  selectedIngredientText: {
    color: '#A75F7D',
    fontWeight: 'bold',
  },

  otherInput: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 14,
    paddingHorizontal: 15,
    paddingVertical: 13,
    marginTop: 14,
    fontSize: 13,
    color: COLORS.text,
  },

  infoBox: {
    flexDirection: 'row',
    backgroundColor: '#F5F1F8',
    borderRadius: 13,
    padding: 13,
    marginTop: 18,
  },

  infoIcon: {
    color: COLORS.lilacDark,
    fontSize: 17,
    marginRight: 9,
    fontWeight: 'bold',
  },

  infoText: {
    flex: 1,
    color: COLORS.muted,
    fontSize: 11,
    lineHeight: 18,
  },

  errorBox: {
    backgroundColor: '#FCEEF1',
    padding: 13,
    borderRadius: 12,
    marginBottom: 15,
  },

  errorText: {
    color: '#A84F68',
    fontSize: 13,
    textAlign: 'center',
  },

  saveButton: {
    backgroundColor: COLORS.lilacDark,
    borderRadius: 16,
    minHeight: 57,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 5,
    shadowColor: '#80649B',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.18,
    shadowRadius: 9,
    elevation: 4,
  },

  saveButtonText: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: 'bold',
  },

  saveArrow: {
    color: COLORS.white,
    fontSize: 21,
    marginLeft: 10,
  },

  successCard: {
    backgroundColor: '#F2ECF8',
    borderRadius: 22,
    padding: 22,
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 15,
  },

  successEmoji: {
    fontSize: 45,
    marginBottom: 12,
  },

  successTitle: {
    fontSize: 23,
    fontWeight: 'bold',
    color: '#554466',
    marginBottom: 10,
  },

  successDescription: {
    fontSize: 13,
    color: '#756B7D',
    lineHeight: 21,
    textAlign: 'center',
    marginBottom: 20,
  },

  footerText: {
    color: COLORS.muted,
    fontSize: 11,
    textAlign: 'center',
    marginTop: 24,
  },
});
