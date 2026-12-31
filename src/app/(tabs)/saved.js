import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../../context/AppContext';
import { formatPKR, getNumericPrice } from '../../lib/budget';

export default function SavedScreen() {
  const router = useRouter();
  const {
    products,
    productsLoading,
    productsError,
    refreshProducts,
    refreshUserData,
    favorites,
    toggleFavorite,
  } = useApp();

  const [refreshing, setRefreshing] = useState(false);

  async function handleRefresh() {
    setRefreshing(true);
    await Promise.all([refreshProducts(), refreshUserData()]);
    setRefreshing(false);
  }

  const savedProducts = products.filter((item) => favorites.includes(item.id));

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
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
        <Text style={styles.eyebrow}>YOUR COLLECTION</Text>

        <Text style={styles.title}>
          Favorites <Text style={styles.titleHeart}>♡</Text>
        </Text>

        <Text style={styles.subtitle}>Products you want to keep close.</Text>

        {productsLoading ? (
          <View style={styles.empty}>
            <ActivityIndicator size="large" color="#76618F" />
            <Text style={styles.emptyTitle}>Loading favorites...</Text>
          </View>
        ) : productsError ? (
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>Could not load favorites</Text>
            <Text style={styles.emptyText}>{productsError}</Text>
            <TouchableOpacity style={styles.button} onPress={handleRefresh}>
              <Text style={styles.buttonText}>Retry</Text>
            </TouchableOpacity>
          </View>
        ) : savedProducts.length === 0 ? (
          <View style={styles.empty}>
            <View style={styles.emptyCircle}>
              <Text style={styles.emptyIcon}>♡</Text>
            </View>

            <Text style={styles.emptyTitle}>No favorites yet</Text>

            <Text style={styles.emptyText}>
              Tap the heart on a product to save it here.
            </Text>

            <TouchableOpacity
              style={styles.button}
              onPress={() => router.push('/home')}
            >
              <Text style={styles.buttonText}>Explore products</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.list}>
            {savedProducts.map((item) => {
              const price = getNumericPrice(item);

              return (
                <View key={item.id} style={styles.card}>
                  <TouchableOpacity
                    style={[
                      styles.productArt,
                      { backgroundColor: item.background || '#F2ECF8' },
                    ]}
                    onPress={() => router.push(`/products/${item.id}`)}
                  >
                    <Text style={styles.emoji}>{item.emoji || '🧴'}</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.info}
                    onPress={() => router.push(`/products/${item.id}`)}
                  >
                    <Text style={styles.brand}>{item.brand}</Text>
                    <Text style={styles.name}>{item.name}</Text>
                    <Text style={styles.category}>{item.category}</Text>
                    <Text style={styles.price}>
                      {price !== null ? formatPKR(price) : 'Price not added'}
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.remove}
                    onPress={() => toggleFavorite(item.id)}
                  >
                    <Text style={styles.removeText}>♥</Text>
                    <Text style={styles.removeLabel}>Remove</Text>
                  </TouchableOpacity>
                </View>
              );
            })}
          </View>
        )}

        <Text style={styles.disclaimer}>
          Favorites are synced to your SkinWise account via Supabase. Prices are
          displayed reference catalogue values in PKR.
        </Text>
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
  eyebrow: {
    color: '#927FA5',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1.7,
    marginTop: 8,
  },
  title: {
    color: '#554466',
    fontSize: 29,
    fontWeight: '900',
    marginTop: 5,
  },
  titleHeart: {
    color: '#D98CA8',
  },
  subtitle: {
    color: '#918996',
    fontSize: 12,
    marginTop: 5,
    marginBottom: 23,
  },
  empty: {
    alignItems: 'center',
    backgroundColor: '#FBFAFC',
    borderRadius: 23,
    padding: 27,
    marginTop: 35,
  },
  emptyCircle: {
    width: 76,
    height: 76,
    borderRadius: 26,
    backgroundColor: '#FCEAF0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyIcon: {
    fontSize: 40,
    color: '#D98CA8',
  },
  emptyTitle: {
    color: '#554466',
    fontSize: 18,
    fontWeight: '900',
    marginTop: 17,
  },
  emptyText: {
    color: '#918996',
    fontSize: 11,
    textAlign: 'center',
    lineHeight: 17,
    marginTop: 7,
  },
  button: {
    backgroundColor: '#A8B99A',
    paddingHorizontal: 21,
    paddingVertical: 12,
    borderRadius: 13,
    marginTop: 18,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '900',
  },
  list: {
    gap: 12,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#F0EAF2',
    borderRadius: 18,
    padding: 10,
    backgroundColor: '#FFFFFF',
  },
  productArt: {
    width: 82,
    height: 92,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emoji: {
    fontSize: 34,
  },
  info: {
    flex: 1,
    paddingHorizontal: 12,
  },
  brand: {
    color: '#A08DAE',
    fontSize: 9,
    fontWeight: '900',
  },
  name: {
    color: '#51475A',
    fontSize: 12,
    fontWeight: '900',
    marginTop: 4,
  },
  category: {
    color: '#87917D',
    fontSize: 10,
    marginTop: 4,
  },
  price: {
    color: '#596A50',
    fontSize: 11,
    fontWeight: '800',
    marginTop: 5,
  },
  remove: {
    alignItems: 'center',
    paddingHorizontal: 5,
  },
  removeText: {
    color: '#D98CA8',
    fontSize: 19,
  },
  removeLabel: {
    color: '#A08DAE',
    fontSize: 8,
    fontWeight: '800',
    marginTop: 3,
  },
  disclaimer: {
    color: '#AAA3AD',
    fontSize: 9,
    lineHeight: 14,
    textAlign: 'center',
    marginTop: 24,
  },
});
