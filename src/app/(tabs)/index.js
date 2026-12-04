import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import {
    Alert,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { categories, products } from '../data/products';

export default function HomeScreen() {
  const router = useRouter();

  const [activeCategory, setActiveCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [favorites, setFavorites] = useState([]);
  const [activeTab, setActiveTab] = useState('Home');

  const visibleProducts = useMemo(() => {
    return products.filter((product) => {
      const categoryMatch =
        activeCategory === 'All' || product.category === activeCategory;

      const searchMatch = `${product.name} ${product.brand}`
        .toLowerCase()
        .includes(search.toLowerCase());

      const favoriteMatch =
        activeTab !== 'Saved' || favorites.includes(product.id);

      return categoryMatch && searchMatch && favoriteMatch;
    });
  }, [activeCategory, search, favorites, activeTab]);

  function toggleFavorite(id) {
    setFavorites((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id]
    );
  }

  function changeTab(tab) {
    if (tab === 'Routine' || tab === 'Profile') {
      Alert.alert(
        'Coming next',
        `${tab} screen will be added in the next implementation step.`
      );
      return;
    }

    setActiveTab(tab);
  }

  function ProductCard({ item }) {
    const saved = favorites.includes(item.id);

    return (
      <TouchableOpacity
        style={styles.productCard}
        activeOpacity={0.9}
        onPress={() => router.push(`/product/${item.id}`)}
      >
        <View
          style={[
            styles.productImage,
            { backgroundColor: item.background },
          ]}
        >
          <Text style={styles.productEmoji}>{item.emoji}</Text>

          <TouchableOpacity
            style={styles.heartButton}
            onPress={() => toggleFavorite(item.id)}
          >
            <Text style={[styles.heart, saved && styles.heartSaved]}>
              {saved ? '♥' : '♡'}
            </Text>
          </TouchableOpacity>

          <Text style={styles.tag}>{item.tag}</Text>
        </View>

        <Text style={styles.brand}>{item.brand}</Text>

        <Text style={styles.productName} numberOfLines={2}>
          {item.name}
        </Text>

        <Text style={styles.price}>Price coming soon</Text>
      </TouchableOpacity>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.eyebrow}>YOUR SKINCARE SPACE</Text>
            <Text style={styles.logo}>
              SkinWise<Text style={styles.logoDot}>.</Text>
            </Text>
          </View>

          <View style={styles.avatar}>
            <Text style={styles.avatarText}>✿</Text>
          </View>
        </View>

        <View style={styles.welcomeCard}>
          <View style={styles.welcomeCopy}>
            <Text style={styles.welcomeSmall}>
              A LITTLE SELF-CARE, EVERY DAY
            </Text>

            <Text style={styles.welcomeTitle}>
              Find your feel-good routine.
            </Text>

            <Text style={styles.welcomeText}>
              Explore skincare from Pakistani brands, all in one place.
            </Text>
          </View>

          <Text style={styles.welcomeFlower}>🌷</Text>
        </View>

        <View style={styles.searchBox}>
          <Text style={styles.searchIcon}>⌕</Text>

          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search products or brands"
            placeholderTextColor="#99919F"
            style={styles.searchInput}
          />
        </View>

        <View style={styles.sectionHeading}>
          <View>
            <Text style={styles.sectionTitle}>Explore categories</Text>
            <Text style={styles.sectionSub}>
              Find what you are looking for
            </Text>
          </View>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryRow}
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
                <Text style={styles.categoryEmoji}>
                  {category.emoji}
                </Text>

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
              {activeTab === 'Saved'
                ? 'Your favourites'
                : 'Discover products'}
            </Text>

            <Text style={styles.sectionSub}>
              {visibleProducts.length} sample catalogue items
            </Text>
          </View>

          <Text style={styles.viewAll}>40 ITEMS</Text>
        </View>

        {visibleProducts.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyEmoji}>♡</Text>

            <Text style={styles.emptyTitle}>Nothing here yet</Text>

            <Text style={styles.sectionSub}>
              Try another search or save a product with the heart.
            </Text>
          </View>
        ) : (
          <View style={styles.productGrid}>
            {visibleProducts.map((item) => (
              <ProductCard key={item.id} item={item} />
            ))}
          </View>
        )}

        <Text style={styles.disclaimer}>
          Demo catalogue: product names, brand pairings and details are
          sample UI data and have not been verified.
        </Text>
      </ScrollView>

      <View style={styles.bottomBar}>
        {[
          { name: 'Home', icon: '⌂' },
          { name: 'Saved', icon: '♡' },
          { name: 'Routine', icon: '☼' },
          { name: 'Profile', icon: '◉' },
        ].map((tab) => (
          <TouchableOpacity
            key={tab.name}
            style={styles.tabButton}
            onPress={() => changeTab(tab.name)}
          >
            <Text
              style={[
                styles.tabIcon,
                activeTab === tab.name && styles.tabActive,
              ]}
            >
              {tab.icon}
            </Text>

            <Text
              style={[
                styles.tabLabel,
                activeTab === tab.name && styles.tabActive,
              ]}
            >
              {tab.name}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 110,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  eyebrow: {
    color: '#8D7AA2',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 2,
  },
  logo: {
    color: '#554466',
    fontSize: 29,
    fontWeight: '800',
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
    fontSize: 23,
    color: '#76618F',
  },
  welcomeCard: {
    minHeight: 160,
    borderRadius: 25,
    backgroundColor: '#F2ECF8',
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    overflow: 'hidden',
    marginBottom: 18,
  },
  welcomeCopy: {
    flex: 1,
  },
  welcomeSmall: {
    color: '#806B94',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1.2,
  },
  welcomeTitle: {
    color: '#554466',
    fontSize: 23,
    lineHeight: 28,
    fontWeight: '800',
    marginTop: 8,
    maxWidth: 220,
  },
  welcomeText: {
    color: '#776B80',
    fontSize: 12,
    lineHeight: 18,
    marginTop: 8,
    maxWidth: 225,
  },
  welcomeFlower: {
    fontSize: 58,
    marginLeft: 4,
  },
  searchBox: {
    height: 52,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#EEE8F1',
    backgroundColor: '#FBFAFC',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    marginBottom: 25,
  },
  searchIcon: {
    fontSize: 27,
    color: '#8D7AA2',
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    color: '#4F4657',
    fontSize: 13,
  },
  sectionHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 13,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#465647',
  },
  sectionSub: {
    color: '#96909A',
    fontSize: 11,
    marginTop: 4,
  },
  categoryRow: {
    gap: 9,
    paddingBottom: 25,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#EAE4EE',
    paddingHorizontal: 13,
    paddingVertical: 10,
    backgroundColor: '#FFFFFF',
  },
  categoryChipActive: {
    backgroundColor: '#F2ECF8',
    borderColor: '#B9A4D3',
  },
  categoryEmoji: {
    fontSize: 13,
  },
  categoryText: {
    color: '#766E7C',
    fontSize: 11,
    fontWeight: '600',
  },
  categoryTextActive: {
    color: '#66517E',
    fontWeight: '800',
  },
  viewAll: {
    color: '#A8B99A',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1,
  },
  productGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 17,
  },
  productCard: {
    width: '48.2%',
    marginBottom: 3,
  },
  productImage: {
    height: 155,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    marginBottom: 9,
  },
  productEmoji: {
    fontSize: 55,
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
    bottom: 9,
    left: 9,
    backgroundColor: '#FFFFFFCC',
    color: '#76618F',
    fontSize: 9,
    fontWeight: '700',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 10,
    overflow: 'hidden',
  },
  brand: {
    color: '#A08DAE',
    fontSize: 10,
    fontWeight: '700',
  },
  productName: {
    color: '#4D4654',
    fontSize: 13,
    fontWeight: '800',
    lineHeight: 18,
    marginTop: 3,
    minHeight: 36,
  },
  price: {
    color: '#8B9383',
    fontSize: 10,
    marginTop: 4,
  },
  empty: {
    alignItems: 'center',
    padding: 35,
    backgroundColor: '#FBFAFC',
    borderRadius: 20,
  },
  emptyEmoji: {
    color: '#D98CA8',
    fontSize: 36,
  },
  emptyTitle: {
    color: '#554466',
    fontSize: 16,
    fontWeight: '800',
    marginVertical: 8,
  },
  disclaimer: {
    color: '#AAA3AD',
    fontSize: 10,
    lineHeight: 15,
    marginTop: 24,
    textAlign: 'center',
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 72,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#F0ECF2',
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingBottom: 5,
  },
  tabButton: {
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 60,
  },
  tabIcon: {
    fontSize: 21,
    color: '#B5ADB9',
  },
  tabLabel: {
    color: '#A9A1AE',
    fontSize: 9,
    marginTop: 3,
    fontWeight: '600',
  },
  tabActive: {
    color: '#76618F',
    fontWeight: '800',
  },
});