import {
  useLocalSearchParams,
  useRouter,
} from 'expo-router';
import { useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../../context/AppContext';
import { products } from '../../data/products';

export default function ProductDetailsScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();

  const {
    favorites,
    toggleFavorite,
    addToRoutine,
    preferences,
    routine,
  } = useApp();

  const [routineTime, setRoutineTime] = useState('morning');

  const productId = Array.isArray(id) ? id[0] : id;

  const product = products.find(
    (item) => item.id === productId
  );

  if (!product) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.center}>
          <Text style={styles.title}>
            Product not found
          </Text>

          <TouchableOpacity
            style={styles.primaryButton}
            onPress={() => router.back()}
          >
            <Text style={styles.primaryButtonText}>
              Go back
            </Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const saved = favorites.includes(product.id);

  const ingredientList = Array.isArray(product.ingredients)
    ? product.ingredients
    : null;

  const avoid = preferences.avoidIngredients || [];

  const matches = ingredientList
    ? ingredientList.filter((ingredient) =>
        avoid.some((item) =>
          ingredient.toLowerCase().includes(item.toLowerCase())
        )
      )
    : [];

  const alreadyInRoutine =
    routine.morning.includes(product.id) ||
    routine.evening.includes(product.id);

  function handleAddRoutine() {
    addToRoutine(product.id, routineTime);

    Alert.alert(
      'Added to routine',
      `Added to your ${routineTime} routine.`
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
            { backgroundColor: product.background },
          ]}
        >
          <Text style={styles.emoji}>{product.emoji}</Text>

          <Text style={styles.preview}>
            CATALOGUE PREVIEW
          </Text>
        </View>

        <View style={styles.titleRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.brand}>
              {product.brand}
            </Text>

            <Text style={styles.title}>
              {product.name}
            </Text>
          </View>

          <TouchableOpacity
            style={styles.favoriteButton}
            onPress={() => toggleFavorite(product.id)}
          >
            <Text
              style={[
                styles.favoriteIcon,
                saved && styles.favoriteActive,
              ]}
            >
              {saved ? '♥' : '♡'}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.metaRow}>
          <Text style={styles.category}>
            {product.category}
          </Text>

          <Text style={styles.price}>
            {product.price
              ? `PKR ${Number(product.price).toLocaleString()}`
              : 'Price not added'}
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.heading}>
            About this product
          </Text>

          <Text style={styles.body}>
            {product.description}
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.heading}>
            Ingredient information
          </Text>

          {!ingredientList ? (
            <View style={styles.notice}>
              <Text style={styles.noticeTitle}>
                Ingredient information not available
              </Text>

              <Text style={styles.noticeText}>
                The ingredient list has not been added to this
                catalogue entry. Check the current product
                packaging or the manufacturer's information.
              </Text>
            </View>
          ) : (
            <>
              <Text style={styles.body}>
                {ingredientList.join(', ')}
              </Text>

              {matches.length > 0 ? (
                <View style={styles.warning}>
                  <Text style={styles.warningTitle}>
                    Matches your avoid list
                  </Text>

                  <Text style={styles.warningText}>
                    {matches.join(', ')}
                  </Text>
                </View>
              ) : (
                <View style={styles.notice}>
                  <Text style={styles.noticeText}>
                    No text match found in your selected avoid
                    list. This does not confirm that the
                    product is safe or suitable for you.
                  </Text>
                </View>
              )}
            </>
          )}
        </View>

        <View style={styles.card}>
          <Text style={styles.heading}>
            Add to my routine
          </Text>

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
                    routineTime === time &&
                      styles.choiceTextActive,
                  ]}
                >
                  {time === 'morning'
                    ? '☀ Morning'
                    : '☾ Evening'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <TouchableOpacity
            style={styles.primaryButton}
            onPress={handleAddRoutine}
          >
            <Text style={styles.primaryButtonText}>
              {alreadyInRoutine
                ? 'Update routine time'
                : 'Add to routine'}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.disclaimer}>
          <Text style={styles.disclaimerText}>
            SkinWise is an information and product-discovery
            tool. Ingredient flags are based only on catalogue
            text and are not a medical assessment or a
            guarantee of allergy safety. Verify current
            packaging and seek qualified advice for allergy
            or medical concerns.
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
    height: 225,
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
    marginBottom: 17,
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
    color: '#8B9383',
    fontSize: 11,
    fontWeight: '800',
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
    marginTop: 7,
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