import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../../context/AppContext';
import { categories, products } from '../../data/products';

export default function HomeScreen() {
  const router = useRouter();

  const { favorites, toggleFavorite, preferences } = useApp();

  const [activeCategory, setActiveCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [budgetFilter, setBudgetFilter] = useState('All');

  const visibleProducts = useMemo(() => {
    return products.filter((product) => {
      const categoryMatch =
        activeCategory === 'All' ||
        product.category === activeCategory;

      const searchMatch =
        `${product.name} ${product.brand}`
          .toLowerCase()
          .includes(search.toLowerCase());

      const price = Number(product.price);
      let budgetMatch = true;

      if (
        budgetFilter === 'Under 1,000' &&
        Number.isFinite(price) &&
        price > 0
      ) {
        budgetMatch = price < 1000;
      }

      if (
        budgetFilter === '1,000–2,500' &&
        Number.isFinite(price) &&
        price > 0
      ) {
        budgetMatch = price >= 1000 && price <= 2500;
      }

      if (
        budgetFilter === '2,500–5,000' &&
        Number.isFinite(price) &&
        price > 0
      ) {
        budgetMatch = price > 2500 && price <= 5000;
      }

      if (
        budgetFilter === '5,000+' &&
        Number.isFinite(price) &&
        price > 0
      ) {
        budgetMatch = price > 5000;
      }

      const avoid = preferences.avoidIngredients || [];
      const ingredients = product.ingredients;

      const hasKnownMatch =
        Array.isArray(ingredients) &&
        ingredients.some((ingredient) =>
          avoid.some((item) =>
            ingredient.toLowerCase().includes(item.toLowerCase())
          )
        );

      return (
        categoryMatch &&
        searchMatch &&
        budgetMatch &&
        !hasKnownMatch
      );
    });
  }, [
    activeCategory,
    search,
    budgetFilter,
    preferences.avoidIngredients,
  ]);

  function ProductCard({ item }) {
    const saved = favorites.includes(item.id);

    return (
      <View style={styles.productCard}>
        <TouchableOpacity
          activeOpacity={0.9}
          onPress={() => router.push(`/products/${item.id}`)}
        >
          <View
            style={[
              styles.productImage,
              { backgroundColor: item.background },
            ]}
          >
            <Text style={styles.productEmoji}>{item.emoji}</Text>
            <Text style={styles.tag}>{item.tag}</Text>
          </View>

          <Text style={styles.brand}>{item.brand}</Text>

          <Text style={styles.productName} numberOfLines={2}>
            {item.name}
          </Text>

          <Text style={styles.price}>
            {item.price
              ? `PKR ${Number(item.price).toLocaleString()}`
              : 'Price not added'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel={
            saved ? 'Remove from favorites' : 'Add to favorites'
          }
          style={styles.heartButton}
          onPress={() => toggleFavorite(item.id)}
        >
          <Text
            style={[
              styles.heart,
              saved && styles.heartSaved,
            ]}
          >
            {saved ? '♥' : '♡'}
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.eyebrow}>
              YOUR SKINCARE SPACE
            </Text>

            <Text style={styles.logo}>
              SkinWise<Text style={styles.logoDot}>.</Text>
            </Text>
          </View>

          <TouchableOpacity
            style={styles.avatar}
            onPress={() => router.push('/profile')}
          >
            <Text style={styles.avatarText}>✿</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.hero}>
          <View style={{ flex: 1 }}>
            <Text style={styles.heroEyebrow}>
              A LITTLE SELF-CARE, EVERY DAY
            </Text>

            <Text style={styles.heroTitle}>
              Find your feel-good routine.
            </Text>

            <Text style={styles.heroText}>
              Explore skincare from Pakistani brands in one place.
            </Text>
          </View>

          <Text style={styles.heroFlower}>🌷</Text>
        </View>

        <View style={styles.searchBox}>
          <Text style={styles.searchIcon}>⌕</Text>

          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search products or brands"
            placeholderTextColor="#A49BAA"
            style={styles.searchInput}
          />
        </View>

        <View style={styles.sectionHeading}>
          <View>
            <Text style={styles.sectionTitle}>
              Explore categories
            </Text>

            <Text style={styles.sectionSub}>
              Choose a product type
            </Text>
          </View>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipRow}
        >
          {categories.map((category) => {
            const selected =
              activeCategory === category.name;

            return (
              <TouchableOpacity
                key={category.name}
                onPress={() =>
                  setActiveCategory(category.name)
                }
                style={[
                  styles.categoryChip,
                  selected && styles.categoryChipActive,
                ]}
              >
                <Text>{category.emoji} </Text>

                <Text
                  style={[
                    styles.categoryText,
                    selected && styles.categoryTextActive,
                  ]}
                >
                  {category.name}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        <View style={styles.sectionHeading}>
          <View>
            <Text style={styles.sectionTitle}>
              Budget filter
            </Text>

            <Text style={styles.sectionSub}>
              Based on catalogue prices when available
            </Text>
          </View>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipRow}
        >
          {[
            'All',
            'Under 1,000',
            '1,000–2,500',
            '2,500–5,000',
            '5,000+',
          ].map((item) => (
            <TouchableOpacity
              key={item}
              onPress={() => setBudgetFilter(item)}
              style={[
                styles.filterChip,
                budgetFilter === item &&
                  styles.filterChipActive,
              ]}
            >
              <Text
                style={[
                  styles.filterText,
                  budgetFilter === item &&
                    styles.filterTextActive,
                ]}
              >
                {item}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <View style={styles.sectionHeading}>
          <View>
            <Text style={styles.sectionTitle}>
              Discover products
            </Text>

            <Text style={styles.sectionSub}>
              {visibleProducts.length} catalogue entries
            </Text>
          </View>

          <Text style={styles.count}>
            {products.length} ITEMS
          </Text>
        </View>

        {visibleProducts.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>⌕</Text>

            <Text style={styles.emptyTitle}>
              No products found
            </Text>

            <Text style={styles.sectionSub}>
              Try another category, search or budget filter.
            </Text>

            <TouchableOpacity
              onPress={() => {
                setActiveCategory('All');
                setSearch('');
                setBudgetFilter('All');
              }}
            >
              <Text style={styles.clearText}>
                Clear filters
              </Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.grid}>
            {visibleProducts.map((item) => (
              <ProductCard key={item.id} item={item} />
            ))}
          </View>
        )}

        <View style={styles.note}>
          <Text style={styles.noteText}>
            Demo catalogue: sample product names, brand pairings
            and details are not verified. Missing prices or
            ingredients will be added from checked product
            information later.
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
    paddingHorizontal: 19,
    paddingTop: 10,
    paddingBottom: 28,
  },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 18,
  },

  eyebrow: {
    color: '#927FA5',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1.8,
  },

  logo: {
    color: '#554466',
    fontSize: 29,
    fontWeight: '900',
    marginTop: 2,
  },

  logoDot: {
    color: '#A8B99A',
  },

  avatar: {
    width: 43,
    height: 43,
    borderRadius: 16,
    backgroundColor: '#FCEAF0',
    alignItems: 'center',
    justifyContent: 'center',
  },

  avatarText: {
    color: '#76618F',
    fontSize: 23,
  },

  hero: {
    minHeight: 155,
    borderRadius: 24,
    backgroundColor: '#F2ECF8',
    padding: 19,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 17,
  },

  heroEyebrow: {
    color: '#806B94',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1,
  },

  heroTitle: {
    color: '#554466',
    fontSize: 22,
    lineHeight: 27,
    fontWeight: '900',
    marginTop: 8,
    maxWidth: 230,
  },

  heroText: {
    color: '#776B80',
    fontSize: 11,
    lineHeight: 17,
    marginTop: 8,
    maxWidth: 225,
  },

  heroFlower: {
    fontSize: 52,
    marginLeft: 5,
  },

  searchBox: {
    height: 50,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#EEE8F1',
    backgroundColor: '#FBFAFC',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    marginBottom: 22,
  },

  searchIcon: {
    color: '#8D7AA2',
    fontSize: 25,
    marginRight: 8,
  },

  searchInput: {
    flex: 1,
    color: '#4F4657',
    fontSize: 13,
  },

  sectionHeading: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 11,
    marginTop: 3,
  },

  sectionTitle: {
    color: '#465647',
    fontSize: 17,
    fontWeight: '900',
  },

  sectionSub: {
    color: '#96909A',
    fontSize: 10,
    marginTop: 4,
    lineHeight: 15,
  },

  chipRow: {
    gap: 8,
    paddingBottom: 20,
  },

  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#EAE4EE',
    paddingHorizontal: 12,
    paddingVertical: 9,
    backgroundColor: '#FFFFFF',
  },

  categoryChipActive: {
    backgroundColor: '#F2ECF8',
    borderColor: '#B9A4D3',
  },

  categoryText: {
    color: '#766E7C',
    fontSize: 10,
    fontWeight: '700',
  },

  categoryTextActive: {
    color: '#66517E',
    fontWeight: '900',
  },

  filterChip: {
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#F8FAF6',
    borderWidth: 1,
    borderColor: '#E7EDE2',
  },

  filterChipActive: {
    backgroundColor: '#EAF0E5',
    borderColor: '#A8B99A',
  },

  filterText: {
    color: '#718067',
    fontSize: 10,
    fontWeight: '700',
  },

  filterTextActive: {
    color: '#536449',
  },

  count: {
    color: '#A8B99A',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1,
  },

  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 16,
  },

  productCard: {
    width: '48.2%',
    position: 'relative',
    paddingBottom: 5,
  },

  productImage: {
    height: 145,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },

  productEmoji: {
    fontSize: 51,
  },

  heartButton: {
    position: 'absolute',
    top: 9,
    right: 9,
    width: 31,
    height: 31,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  heart: {
    color: '#8D7AA2',
    fontSize: 21,
    lineHeight: 24,
  },

  heartSaved: {
    color: '#D98CA8',
  },

  tag: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    backgroundColor: '#FFFFFFDD',
    color: '#76618F',
    fontSize: 8,
    fontWeight: '800',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 9,
    overflow: 'hidden',
  },

  brand: {
    color: '#A08DAE',
    fontSize: 9,
    fontWeight: '800',
  },

  productName: {
    color: '#4D4654',
    fontSize: 12,
    fontWeight: '900',
    lineHeight: 17,
    marginTop: 3,
    minHeight: 34,
  },

  price: {
    color: '#8B9383',
    fontSize: 10,
    marginTop: 4,
  },

  empty: {
    alignItems: 'center',
    padding: 28,
    backgroundColor: '#FBFAFC',
    borderRadius: 20,
  },

  emptyIcon: {
    fontSize: 34,
    color: '#B9A4D3',
  },

  emptyTitle: {
    color: '#554466',
    fontSize: 16,
    fontWeight: '900',
    marginVertical: 7,
  },

  clearText: {
    color: '#76618F',
    fontSize: 11,
    fontWeight: '900',
    marginTop: 12,
  },

  note: {
    backgroundColor: '#F8FAF6',
    padding: 12,
    borderRadius: 13,
    marginTop: 22,
  },

  noteText: {
    color: '#788271',
    fontSize: 9,
    lineHeight: 14,
    textAlign: 'center',
  },
});