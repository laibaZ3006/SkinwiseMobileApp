import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../../context/AppContext';
import {
  findAvoidMatches,
  formatPKR,
  getNumericPrice,
} from '../../lib/budget';

export default function ProductDetailsScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();

  const {
    products,
    productsLoading,
    productsError,
    refreshProducts,
    favorites,
    toggleFavorite,
    addToRoutine,
    removeFromRoutine,
    preferences,
    routine,
    budgetSummary,
  } = useApp();

  const productId = Array.isArray(id) ? id[0] : id;

  const currentSlot = routine.morning.includes(productId)
    ? 'morning'
    : routine.evening.includes(productId)
    ? 'evening'
    : null;

  const [routineTime, setRoutineTime] = useState(currentSlot || 'morning');

  useEffect(() => {
    if (currentSlot) {
      setRoutineTime(currentSlot);
    }
  }, [currentSlot]);

  if (productsLoading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#76618F" />
          <Text style={styles.loadingText}>Loading product details...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (productsError) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.center}>
          <Text style={styles.title}>Could not load product</Text>
          <Text style={styles.errorText}>{productsError}</Text>
          <TouchableOpacity
            style={styles.primaryButton}
            onPress={refreshProducts}
          >
            <Text style={styles.primaryButtonText}>Retry</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.secondaryLink}
            onPress={() => router.back()}
          >
            <Text style={styles.backText}>‹  Go back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const product = products.find((item) => item.id === productId);

  if (!product) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.center}>
          <Text style={styles.title}>Product not found</Text>
          <TouchableOpacity
            style={styles.primaryButton}
            onPress={() => router.back()}
          >
            <Text style={styles.primaryButtonText}>Go back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const saved = favorites.includes(product.id);
  const price = getNumericPrice(product);

  const ingredientList =
    Array.isArray(product.ingredients) && product.ingredients.length > 0
      ? product.ingredients
      : null;

  const avoid = preferences.avoidIngredients || [];
  const matches = findAvoidMatches(ingredientList, avoid);

  const alreadyInRoutine = currentSlot !== null;

  // Budget preview calculation (no double counting if already in routine!)
  const costDelta = alreadyInRoutine ? 0 : price || 0;
  const projectedTotal = budgetSummary.routineTotal + costDelta;
  const projectedRemaining = budgetSummary.budgetLimit - projectedTotal;
  const willExceedBudget = !alreadyInRoutine && projectedRemaining < 0;

  async function commitAddToRoutine() {
    const result = await addToRoutine(product.id, routineTime);
    if (result?.ok) {
      Alert.alert(
        alreadyInRoutine ? 'Routine updated' : 'Added to routine',
        alreadyInRoutine
          ? `Moved to your ${routineTime} routine. Total stays ${formatPKR(
              projectedTotal
            )}.`
          : `Added to your ${routineTime} routine.\nNew total: ${formatPKR(
              projectedTotal
            )}\n${
              projectedRemaining >= 0
                ? `Remaining budget: ${formatPKR(projectedRemaining)}`
                : `Over budget by: ${formatPKR(Math.abs(projectedRemaining))}`
            }`
      );
    }
  }

  function handleAddRoutine() {
    if (alreadyInRoutine && currentSlot === routineTime) {
      Alert.alert(
        'Already in routine',
        `This product is already in your ${routineTime} routine.`
      );
      return;
    }

    if (willExceedBudget) {
      Alert.alert(
        'Budget exceeded',
        `Adding ${product.name} (${formatPKR(
          price
        )}) will bring your routine to ${formatPKR(
          projectedTotal
        )}, which is ${formatPKR(
          Math.abs(projectedRemaining)
        )} over your ${formatPKR(budgetSummary.budgetLimit)} budget.`,
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Add anyway', onPress: commitAddToRoutine },
        ]
      );
      return;
    }

    commitAddToRoutine();
  }

  function handleRemoveFromRoutine() {
    const nextTotal = Math.max(0, budgetSummary.routineTotal - (price || 0));
    const nextRemaining = budgetSummary.budgetLimit - nextTotal;

    Alert.alert(
      'Remove from routine?',
      price
        ? `${formatPKR(price)} will be subtracted from your routine total.\nNew total: ${formatPKR(
            nextTotal
          )}\nRemaining budget: ${formatPKR(nextRemaining)}`
        : 'Remove this product from your routine?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => removeFromRoutine(product.id),
        },
      ]
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.back}
        >
          <Text style={styles.backText}>‹  Back</Text>
        </TouchableOpacity>

        <View
          style={[
            styles.imagePanel,
            { backgroundColor: product.background || '#F2ECF8' },
          ]}
        >
          <Text style={styles.emoji}>{product.emoji || '🧴'}</Text>
          <Text style={styles.preview}>
            {product.tag ? product.tag.toUpperCase() : 'CATALOGUE PREVIEW'}
          </Text>
        </View>

        <View style={styles.titleRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.brand}>
              {product.brand}
              {product.size ? ` · ${product.size}` : ''}
            </Text>
            <Text style={styles.title}>{product.name}</Text>
          </View>

          <TouchableOpacity
            style={styles.favoriteButton}
            onPress={() => toggleFavorite(product.id)}
          >
            <Text
              style={[styles.favoriteIcon, saved && styles.favoriteActive]}
            >
              {saved ? '♥' : '♡'}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.metaRow}>
          <Text style={styles.category}>{product.category}</Text>
          <Text style={styles.price}>
            {price !== null
              ? `PKR ${price.toLocaleString('en-PK')}`
              : 'Price not added'}
          </Text>
        </View>

        {Array.isArray(product.concerns) && product.concerns.length > 0 && (
          <View style={styles.concernRow}>
            {product.concerns.map((concern) => (
              <Text key={concern} style={styles.concernChip}>
                {concern}
              </Text>
            ))}
          </View>
        )}

        <View style={styles.card}>
          <Text style={styles.heading}>About this product</Text>
          <Text style={styles.body}>{product.description}</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.heading}>Ingredient information</Text>

          {!ingredientList ? (
            <View style={styles.notice}>
              <Text style={styles.noticeTitle}>
                Ingredient information not available
              </Text>
              <Text style={styles.noticeText}>
                The ingredient list has not been added to this catalogue entry.
                Check the current product packaging or the manufacturer's
                information.
              </Text>
            </View>
          ) : (
            <>
              <Text style={styles.body}>{ingredientList.join(', ')}</Text>

              {matches.length > 0 ? (
                <View style={styles.warning}>
                  <Text style={styles.warningTitle}>
                    Matches your avoid list
                  </Text>
                  <Text style={styles.warningText}>{matches.join(', ')}</Text>
                </View>
              ) : (
                <View style={styles.notice}>
                  <Text style={styles.noticeText}>
                    No text match found in your selected avoid list. This does
                    not confirm that the product is safe or suitable for you.
                  </Text>
                </View>
              )}
            </>
          )}
        </View>

        <View style={styles.card}>
          <Text style={styles.heading}>Add to my routine</Text>
          <Text style={styles.body}>
            Choose where you want to place this product.
          </Text>

          <View style={styles.choiceRow}>
            {['morning', 'evening'].map((time) => (
              <TouchableOpacity
                key={time}
                onPress={() => setRoutineTime(time)}
                style={[
                  styles.choice,
                  routineTime === time && styles.choiceActive,
                ]}
              >
                <Text
                  style={[
                    styles.choiceText,
                    routineTime === time && styles.choiceTextActive,
                  ]}
                >
                  {time === 'morning' ? '☀ Morning' : '☾ Evening'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <View
            style={[
              styles.budgetPreview,
              willExceedBudget && styles.budgetPreviewOver,
            ]}
          >
            <View style={styles.budgetLine}>
              <Text style={styles.budgetPreviewLabel}>Current routine</Text>
              <Text style={styles.budgetPreviewVal}>
                {formatPKR(budgetSummary.routineTotal)}
              </Text>
            </View>
            <View style={styles.budgetLine}>
              <Text style={styles.budgetPreviewLabel}>
                {alreadyInRoutine ? 'Cost change (already added)' : 'This product'}
              </Text>
              <Text style={styles.budgetPreviewVal}>
                {alreadyInRoutine
                  ? 'Rs. 0'
                  : price !== null
                  ? `+${formatPKR(price)}`
                  : 'Unpriced'}
              </Text>
            </View>
            <View style={styles.budgetDivider} />
            <View style={styles.budgetLine}>
              <Text style={styles.budgetPreviewBold}>
                {projectedRemaining >= 0 ? 'Remaining budget' : 'Over budget by'}
              </Text>
              <Text
                style={[
                  styles.budgetPreviewBold,
                  projectedRemaining < 0
                    ? styles.budgetOverText
                    : styles.budgetOkText,
                ]}
              >
                {formatPKR(Math.abs(projectedRemaining))}
              </Text>
            </View>
          </View>

          <TouchableOpacity
            style={styles.primaryButton}
            onPress={handleAddRoutine}
          >
            <Text style={styles.primaryButtonText}>
              {alreadyInRoutine
                ? currentSlot === routineTime
                  ? `Already in ${routineTime} routine`
                  : `Move to ${routineTime} routine`
                : 'Add to routine'}
            </Text>
          </TouchableOpacity>

          {alreadyInRoutine && (
            <TouchableOpacity
              style={styles.removeRoutineBtn}
              onPress={handleRemoveFromRoutine}
            >
              <Text style={styles.removeRoutineText}>
                Remove from routine
                {price !== null ? ` (−${formatPKR(price)})` : ''}
              </Text>
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.disclaimer}>
          <Text style={styles.disclaimerText}>
            SkinWise is an information and product-discovery tool. Ingredient
            flags are based only on catalogue text and are not a medical
            assessment or a guarantee of allergy safety. Verify current
            packaging and seek qualified advice for allergy or medical concerns.
          </Text>
        </View>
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
  loadingText: {
    color: '#887C92',
    fontSize: 12,
    marginTop: 12,
  },
  errorText: {
    color: '#A19AA5',
    fontSize: 11,
    textAlign: 'center',
    marginTop: 8,
  },
  secondaryLink: {
    marginTop: 16,
  },
  back: {
    paddingVertical: 8,
    marginBottom: 10,
  },
  backText: {
    color: '#76618F',
    fontSize: 13,
    fontWeight: '800',
  },
  imagePanel: {
    height: 220,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 19,
  },
  emoji: {
    fontSize: 88,
  },
  preview: {
    color: '#76618F',
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 1.5,
    marginTop: 12,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  brand: {
    color: '#A08DAE',
    fontSize: 11,
    fontWeight: '900',
    marginBottom: 5,
  },
  title: {
    color: '#554466',
    fontSize: 23,
    fontWeight: '900',
    lineHeight: 29,
  },
  favoriteButton: {
    width: 43,
    height: 43,
    borderRadius: 15,
    backgroundColor: '#FCEAF0',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 10,
  },
  favoriteIcon: {
    color: '#A08DAE',
    fontSize: 25,
  },
  favoriteActive: {
    color: '#D98CA8',
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 13,
    marginBottom: 12,
  },
  category: {
    color: '#708564',
    backgroundColor: '#EAF0E5',
    overflow: 'hidden',
    borderRadius: 11,
    paddingHorizontal: 11,
    paddingVertical: 7,
    fontSize: 10,
    fontWeight: '800',
  },
  price: {
    color: '#465647',
    fontSize: 14,
    fontWeight: '900',
  },
  concernRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
    marginBottom: 15,
  },
  concernChip: {
    backgroundColor: '#F2ECF8',
    color: '#76618F',
    fontSize: 9,
    fontWeight: '800',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
    overflow: 'hidden',
  },
  card: {
    borderWidth: 1,
    borderColor: '#EEE8F1',
    borderRadius: 18,
    padding: 16,
    marginBottom: 13,
  },
  heading: {
    color: '#465647',
    fontSize: 15,
    fontWeight: '900',
    marginBottom: 8,
  },
  body: {
    color: '#77717C',
    fontSize: 11,
    lineHeight: 18,
  },
  notice: {
    backgroundColor: '#FFF5F8',
    borderRadius: 12,
    padding: 12,
    marginTop: 10,
  },
  noticeTitle: {
    color: '#A66F85',
    fontSize: 10,
    fontWeight: '900',
    marginBottom: 5,
  },
  noticeText: {
    color: '#A66F85',
    fontSize: 10,
    lineHeight: 15,
  },
  warning: {
    backgroundColor: '#FFF3DA',
    borderRadius: 12,
    padding: 12,
    marginTop: 12,
  },
  warningTitle: {
    color: '#946D38',
    fontSize: 10,
    fontWeight: '900',
    marginBottom: 4,
  },
  warningText: {
    color: '#946D38',
    fontSize: 10,
  },
  choiceRow: {
    flexDirection: 'row',
    gap: 9,
    marginTop: 14,
  },
  choice: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#EAE4EE',
    borderRadius: 12,
    padding: 11,
    alignItems: 'center',
  },
  choiceActive: {
    backgroundColor: '#F2ECF8',
    borderColor: '#B9A4D3',
  },
  choiceText: {
    color: '#8B8291',
    fontSize: 10,
    fontWeight: '800',
  },
  choiceTextActive: {
    color: '#66517E',
  },
  budgetPreview: {
    backgroundColor: '#F8FAF6',
    borderRadius: 12,
    padding: 12,
    marginTop: 14,
  },
  budgetPreviewOver: {
    backgroundColor: '#FFF5F8',
  },
  budgetLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 2,
  },
  budgetPreviewLabel: {
    color: '#788271',
    fontSize: 10,
  },
  budgetPreviewVal: {
    color: '#465647',
    fontSize: 10,
    fontWeight: '800',
  },
  budgetDivider: {
    height: 1,
    backgroundColor: '#E3EBDD',
    marginVertical: 6,
  },
  budgetPreviewBold: {
    color: '#465647',
    fontSize: 11,
    fontWeight: '900',
  },
  budgetOkText: {
    color: '#596A50',
  },
  budgetOverText: {
    color: '#C25B74',
  },
  primaryButton: {
    backgroundColor: '#A8B99A',
    borderRadius: 13,
    padding: 14,
    alignItems: 'center',
    marginTop: 14,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '900',
  },
  removeRoutineBtn: {
    borderWidth: 1,
    borderColor: '#F1DCE4',
    borderRadius: 13,
    padding: 12,
    alignItems: 'center',
    marginTop: 10,
  },
  removeRoutineText: {
    color: '#C77F9B',
    fontSize: 11,
    fontWeight: '800',
  },
  disclaimer: {
    backgroundColor: '#F8FAF6',
    borderRadius: 14,
    padding: 13,
    marginTop: 3,
  },
  disclaimerText: {
    color: '#778270',
    fontSize: 9,
    lineHeight: 15,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 25,
  },
});
