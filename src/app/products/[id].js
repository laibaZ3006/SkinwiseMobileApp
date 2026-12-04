import { useLocalSearchParams, useRouter } from 'expo-router';
import {
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { products } from '../../data/products';

export default function ProductDetailsScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();

  const product = products.find((item) => item.id === id);

  if (!product) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.center}>
          <Text style={styles.title}>Product not found</Text>

          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.button}
          >
            <Text style={styles.buttonText}>Go back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.back}
        >
          <Text style={styles.backText}>‹  Back to discover</Text>
        </TouchableOpacity>

        <View
          style={[
            styles.imagePanel,
            { backgroundColor: product.background },
          ]}
        >
          <Text style={styles.emoji}>{product.emoji}</Text>
          <Text style={styles.preview}>CATALOGUE PREVIEW</Text>
        </View>

        <Text style={styles.brand}>{product.brand}</Text>

        <Text style={styles.title}>{product.name}</Text>

        <View style={styles.metaRow}>
          <Text style={styles.category}>{product.category}</Text>
          <Text style={styles.price}>Price coming soon</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.heading}>About this product</Text>
          <Text style={styles.body}>{product.description}</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.heading}>Ingredient information</Text>

          <Text style={styles.body}>
            Ingredient list has not been added to this sample catalogue
            entry yet. Please check the product packaging or the brand's
            official information.
          </Text>

          <View style={styles.notice}>
            <Text style={styles.noticeText}>
              Ingredient information unavailable
            </Text>
          </View>
        </View>

        <View style={styles.disclaimer}>
          <Text style={styles.disclaimerText}>
            SkinWise is a product discovery and preference-organizing tool.
            Ingredient flags are informational only and do not confirm
            that a product is safe or suitable for an individual.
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
    marginBottom: 12,
  },
  backText: {
    color: '#76618F',
    fontSize: 13,
    fontWeight: '700',
  },
  imagePanel: {
    height: 250,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 22,
  },
  emoji: {
    fontSize: 95,
  },
  preview: {
    color: '#76618F',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1.5,
    marginTop: 15,
  },
  brand: {
    color: '#A08DAE',
    fontSize: 12,
    fontWeight: '800',
    marginBottom: 6,
  },
  title: {
    color: '#554466',
    fontSize: 25,
    fontWeight: '800',
    lineHeight: 31,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 13,
    marginBottom: 20,
  },
  category: {
    color: '#708564',
    backgroundColor: '#EAF0E5',
    overflow: 'hidden',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 7,
    fontSize: 11,
    fontWeight: '700',
  },
  price: {
    color: '#8B9383',
    fontSize: 12,
    fontWeight: '700',
  },
  card: {
    borderWidth: 1,
    borderColor: '#EEE8F1',
    borderRadius: 19,
    padding: 17,
    marginBottom: 14,
  },
  heading: {
    color: '#465647',
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 9,
  },
  body: {
    color: '#77717C',
    fontSize: 12,
    lineHeight: 20,
  },
  notice: {
    backgroundColor: '#FFF5F8',
    borderRadius: 12,
    padding: 11,
    marginTop: 13,
  },
  noticeText: {
    color: '#A66F85',
    fontSize: 11,
    fontWeight: '700',
  },
  disclaimer: {
    backgroundColor: '#F8FAF6',
    borderRadius: 15,
    padding: 14,
    marginTop: 5,
  },
  disclaimerText: {
    color: '#778270',
    fontSize: 10,
    lineHeight: 16,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 25,
  },
  button: {
    backgroundColor: '#A8B99A',
    paddingHorizontal: 22,
    paddingVertical: 13,
    borderRadius: 14,
    marginTop: 15,
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: '800',
  },
});