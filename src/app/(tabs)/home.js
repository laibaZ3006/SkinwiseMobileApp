import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../../context/AppContext';
import { categories, PRODUCT_PRICE_FILTERS } from '../../data/products';
import {
  findAvoidMatches,
  formatPKR,
  getNumericPrice,
} from '../../lib/budget';

export default function HomeScreen() {
  const router = useRouter();

  const {
    products,
    productsLoading,
    productsError,
    refreshProducts,
    refreshUserData,
    favorites,
    toggleFavorite,
    preferences,
    budgetSummary,
    routine,
  } = useApp();

  const [activeCategory, setActiveCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [priceFilter, setPriceFilter] = useState('All');
  const [hideAvoided, setHideAvoided] = useState(true);
  const [matchConcernsOnly, setMatchConcernsOnly] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const avoid = preferences.avoidIngredients || [];
  const userConcerns = preferences.concerns || [];

  async function handleRefresh() {
    setRefreshing(true);
    await Promise.all([refreshProducts(), refreshUserData()]);
    setRefreshing(false);
  }

  const visibleProducts = useMemo(() => {
    const query = search.trim().toLowerCase();

    return products.filter((product) => {
      const categoryMatch =
        activeCategory === 'All' || product.category === activeCategory;

      const searchMatch =
        !query ||
        `${product.name} ${product.brand} ${product.category}`
          .toLowerCase()
          .includes(query);

      const price = getNumericPrice(product);
      let budgetMatch = true;

      if (priceFilter === 'Under 1,000') {
        budgetMatch = price !== null && price < 1000;
      } else if (priceFilter === '1,000–1,500') {
        budgetMatch = price !== null && price >= 1000 && price <= 1500;
      } else if (priceFilter === '1,500–2,000') {
        budgetMatch = price !== null && price > 1500 && price <= 2000;
      } else if (priceFilter === '2,000+') {
        budgetMatch = price !== null && price > 2000;
      }

      const matchesAvoid = findAvoidMatches(product.ingredients, avoid);
      const avoidOk = !hideAvoided || matchesAvoid.length === 0;

      const concernOk =
        !matchConcernsOnly ||
        userConcerns.length === 0 ||
        (Array.isArray(product.concerns) &&
          product.concerns.some((c) => userConcerns.includes(c)));

      return categoryMatch && searchMatch && budgetMatch && avoidOk && concernOk;
    });
  }, [
    products,
    activeCategory,
    search,
    priceFilter,
    avoid,
    hideAvoided,
    matchConcernsOnly,
    userConcerns,
  ]);

  function clearFilters() {
    setActiveCategory('All');
    setSearch('');
    setPriceFilter('All');
    setMatchConcernsOnly(false);
    setHideAvoided(true);
  }

  function ProductCard({ item }) {
    const saved = favorites.includes(item.id);
    const inRoutine =
      routine.morning.includes(item.id) || routine.evening.includes(item.id);
    const avoidMatches = findAvoidMatches(item.ingredients, avoid);
    const price = getNumericPrice(item);

    return (
      <View style={styles.productCard}>
        <TouchableOpacity
          activeOpacity={0.9}
          onPress={() => router.push(`/products/${item.id}`)}
        >
          <View
            style={[
              styles.productImage,
              { backgroundColor: item.background || '#F2ECF8' },
            ]}
          >
            <Text style={styles.productEmoji}>{item.emoji || '🧴'}</Text>
            <Text style={styles.tag}>{item.tag || 'Discover'}</Text>
            {inRoutine && <Text style={styles.routineBadge}>In routine</Text>}
          </View>

          <Text style={styles.brand}>
            {item.brand}
            {item.size ? ` · ${item.size}` : ''}
          </Text>

          <Text style={styles.productName} numberOfLines={2}>
            {item.name}
          </Text>

          <Text style={styles.price}>
            {price !== null
              ? `PKR ${price.toLocaleString('en-PK')}`
              : 'Price not added'}
          </Text>

          {avoidMatches.length > 0 && (
            <Text style={styles.avoidFlag} numberOfLines={1}>
              ⚠ Avoid match: {avoidMatches[0]}
            </Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel={
            saved ? 'Remove from favorites' : 'Add to favorites'
          }
          style={styles.heartButton}
          onPress={() => toggleFavorite(item.id)}
        >
          <Text style={[styles.heart, saved && styles.heartSaved]}>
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
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor="#76618F"
            colors={['#76618F']}
          />
        }
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.eyebrow}>YOUR SKINCARE SPACE</Text>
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
              Explore {products.length || 40} skincare picks from Pakistani
              brands.
            </Text>
          </View>
          <Text style={styles.heroFlower}>🌷</Text>
        </View>

        <TouchableOpacity
          activeOpacity={0.9}
          style={[
            styles.budgetBarCard,
            budgetSummary.isOverBudget && styles.budgetBarCardOver,
          ]}
          onPress={() => router.push('/routine')}
        >
          <View style={styles.budgetBarTop}>
            <View>
              <Text style={styles.budgetBarLabel}>ROUTINE BUDGET</Text>
              <Text style={styles.budgetBarSpent}>
                {formatPKR(budgetSummary.routineTotal)}{' '}
                <Text style={styles.budgetBarOf}>
                  of {formatPKR(budgetSummary.budgetLimit)}
                </Text>
              </Text>
            </View>
            <Text
              style={[
                styles.budgetBarRemaining,
                budgetSummary.isOverBudget && styles.budgetBarRemainingOver,
              ]}
            >
              {budgetSummary.isOverBudget
                ? `Over by ${formatPKR(budgetSummary.overBudgetBy)}`
                : `${formatPKR(budgetSummary.remainingBudget)} left`}
            </Text>
          </View>
          <View style={styles.budgetTrack}>
            <View
              style={[
                styles.budgetFill,
                { width: `${budgetSummary.percentUsed}%` },
                budgetSummary.isOverBudget && styles.budgetFillOver,
              ]}
            />
          </View>
        </TouchableOpacity>

        <View style={styles.searchBox}>
          <Text style={styles.searchIcon}>⌕</Text>
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search products or brands"
            placeholderTextColor="#A49BAA"
            style={styles.searchInput}
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch('')}>
              <Text style={styles.clearSearch}>×</Text>
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.sectionHeading}>
          <View>
            <Text style={styles.sectionTitle}>Explore categories</Text>
            <Text style={styles.sectionSub}>Choose a product type</Text>
          </View>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipRow}
        >
          {categories.map((category) => {
            const selected = activeCategory === category.name;

            return (
              <TouchableOpacity
                key={category.name}
                onPress={() => setActiveCategory(category.name)}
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
            <Text style={styles.sectionTitle}>Price & preferences</Text>
            <Text style={styles.sectionSub}>
              Filter by product price (PKR) or your skin profile
            </Text>
          </View>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipRow}
        >
          {PRODUCT_PRICE_FILTERS.map((item) => (
            <TouchableOpacity
              key={item}
              onPress={() => setPriceFilter(item)}
              style={[
                styles.filterChip,
                priceFilter === item && styles.filterChipActive,
              ]}
            >
              <Text
                style={[
                  styles.filterText,
                  priceFilter === item && styles.filterTextActive,
                ]}
              >
                {item}
              </Text>
            </TouchableOpacity>
          ))}

          {userConcerns.length > 0 && (
            <TouchableOpacity
              onPress={() => setMatchConcernsOnly((prev) => !prev)}
              style={[
                styles.filterChip,
                matchConcernsOnly && styles.prefChipActive,
              ]}
            >
              <Text
                style={[
                  styles.filterText,
                  matchConcernsOnly && styles.prefTextActive,
                ]}
              >
                {matchConcernsOnly ? '✓ ' : ''}For my concerns
              </Text>
            </TouchableOpacity>
          )}

          {avoid.length > 0 && (
            <TouchableOpacity
              onPress={() => setHideAvoided((prev) => !prev)}
              style={[
                styles.filterChip,
                hideAvoided && styles.prefChipActive,
              ]}
            >
              <Text
                style={[
                  styles.filterText,
                  hideAvoided && styles.prefTextActive,
                ]}
              >
                {hideAvoided ? '✓ ' : ''}Hide avoided
              </Text>
            </TouchableOpacity>
          )}
        </ScrollView>

        <View style={styles.sectionHeading}>
          <View>
            <Text style={styles.sectionTitle}>Discover products</Text>
            <Text style={styles.sectionSub}>
              {productsLoading
                ? 'Loading live catalogue...'
                : `${visibleProducts.length} matching products`}
            </Text>
          </View>
          <Text style={styles.count}>{products.length} ITEMS</Text>
        </View>

        {productsLoading ? (
          <View style={styles.stateBox}>
            <ActivityIndicator size="large" color="#76618F" />
            <Text style={styles.emptyTitle}>Loading products...</Text>
            <Text style={styles.sectionSub}>
              Fetching Pakistani skincare catalogue from Supabase.
            </Text>
          </View>
        ) : productsError ? (
          <View style={styles.stateBox}>
            <Text style={styles.emptyIcon}>!</Text>
            <Text style={styles.emptyTitle}>Could not load products</Text>
            <Text style={[styles.sectionSub, { textAlign: 'center' }]}>
              {productsError}
            </Text>
            <TouchableOpacity
              style={styles.retryButton}
              onPress={refreshProducts}
            >
              <Text style={styles.retryText}>Retry</Text>
            </TouchableOpacity>
          </View>
        ) : visibleProducts.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>⌕</Text>
            <Text style={styles.emptyTitle}>No products found</Text>
            <Text style={[styles.sectionSub, { textAlign: 'center' }]}>
              Try another category, search term, price range, or show products
              with avoided ingredients.
            </Text>
            <TouchableOpacity onPress={clearFilters}>
              <Text style={styles.clearText}>Clear filters</Text>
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
            Prices shown are displayed catalogue reference values in PKR and may
            vary by seller or batch. Always check current product packaging
            before use.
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
    marginBottom: 16,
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
    minHeight: 145,
    borderRadius: 24,
    backgroundColor: '#F2ECF8',
    padding: 19,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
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
  budgetBarCard: {
    backgroundColor: '#F8FAF6',
    borderWidth: 1,
    borderColor: '#E3EBDD',
    borderRadius: 16,
    padding: 13,
    marginBottom: 14,
  },
  budgetBarCardOver: {
    backgroundColor: '#FFF5F8',
    borderColor: '#F1DCE4',
  },
  budgetBarTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  budgetBarLabel: {
    color: '#87917D',
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 1.2,
  },
  budgetBarSpent: {
    color: '#465647',
    fontSize: 14,
    fontWeight: '900',
    marginTop: 2,
  },
  budgetBarOf: {
    color: '#8B9383',
    fontSize: 11,
    fontWeight: '600',
  },
  budgetBarRemaining: {
    color: '#596A50',
    fontSize: 11,
    fontWeight: '900',
  },
  budgetBarRemainingOver: {
    color: '#C25B74',
  },
  budgetTrack: {
    height: 7,
    backgroundColor: '#E7EDE2',
    borderRadius: 6,
    overflow: 'hidden',
  },
  budgetFill: {
    height: 7,
    backgroundColor: '#A8B99A',
    borderRadius: 6,
  },
  budgetFillOver: {
    backgroundColor: '#D98CA8',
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
    marginBottom: 20,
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
  clearSearch: {
    color: '#A49BAA',
    fontSize: 22,
    paddingHorizontal: 4,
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
    paddingBottom: 18,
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
    fontWeight: '900',
  },
  prefChipActive: {
    backgroundColor: '#F2ECF8',
    borderColor: '#B9A4D3',
  },
  prefTextActive: {
    color: '#66517E',
    fontWeight: '900',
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
  routineBadge: {
    position: 'absolute',
    top: 9,
    left: 8,
    backgroundColor: '#A8B99A',
    color: '#FFFFFF',
    fontSize: 7,
    fontWeight: '900',
    paddingHorizontal: 7,
    paddingVertical: 4,
    borderRadius: 8,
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
    color: '#6E7C64',
    fontSize: 11,
    fontWeight: '800',
    marginTop: 4,
  },
  avoidFlag: {
    color: '#946D38',
    fontSize: 8,
    fontWeight: '800',
    marginTop: 3,
  },
  empty: {
    alignItems: 'center',
    padding: 28,
    backgroundColor: '#FBFAFC',
    borderRadius: 20,
  },
  stateBox: {
    alignItems: 'center',
    padding: 28,
    backgroundColor: '#FBFAFC',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#EEE8F1',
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
  retryButton: {
    marginTop: 14,
    backgroundColor: '#A8B99A',
    paddingHorizontal: 22,
    paddingVertical: 10,
    borderRadius: 12,
  },
  retryText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '900',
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
