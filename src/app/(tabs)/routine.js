import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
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

export default function RoutineScreen() {
  const router = useRouter();

  const {
    productsLoading,
    productsError,
    refreshProducts,
    refreshUserData,
    removeFromRoutine,
    budgetSummary,
  } = useApp();

  const [refreshing, setRefreshing] = useState(false);

  async function handleRefresh() {
    setRefreshing(true);
    await Promise.all([refreshProducts(), refreshUserData()]);
    setRefreshing(false);
  }

  function handleRemove(item) {
    const price = getNumericPrice(item);
    Alert.alert(
      'Remove from routine?',
      price !== null
        ? `Removing ${item.name} will subtract ${formatPKR(price)} from your routine total.`
        : `Remove ${item.name} from your routine?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => removeFromRoutine(item.id),
        },
      ]
    );
  }

  function RoutineSection({ title, subtitle, items, sectionTotal, tint, icon }) {
    return (
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <View style={[styles.sectionIcon, { backgroundColor: tint }]}>
            <Text style={styles.sectionEmoji}>{icon}</Text>
          </View>

          <View style={{ flex: 1 }}>
            <Text style={styles.sectionTitle}>{title}</Text>
            <Text style={styles.sectionSubtitle}>{subtitle}</Text>
          </View>

          <View style={{ alignItems: 'flex-end' }}>
            <Text style={styles.itemCount}>{items.length} ITEMS</Text>
            <Text style={styles.sectionCost}>{formatPKR(sectionTotal)}</Text>
          </View>
        </View>

        {items.length === 0 ? (
          <View style={styles.emptySection}>
            <Text style={styles.emptyText}>Nothing added here yet.</Text>
            <Text style={styles.emptyHint}>
              Open a product and choose “Add to routine”.
            </Text>
            <TouchableOpacity onPress={() => router.push('/home')}>
              <Text style={styles.addLink}>Browse products →</Text>
            </TouchableOpacity>
          </View>
        ) : (
          items.map((item, index) => {
            const price = getNumericPrice(item);

            return (
              <View key={item.id} style={styles.routineCard}>
                <View
                  style={[
                    styles.productArt,
                    { backgroundColor: item.background || '#F2ECF8' },
                  ]}
                >
                  <Text style={styles.productEmoji}>{item.emoji || '🧴'}</Text>
                </View>

                <TouchableOpacity
                  style={{ flex: 1 }}
                  onPress={() => router.push(`/products/${item.id}`)}
                >
                  <Text style={styles.brand}>{item.brand}</Text>
                  <Text style={styles.productName}>{item.name}</Text>
                  <Text style={styles.step}>
                    STEP {index + 1} · {item.category}
                  </Text>
                  <Text style={styles.itemPrice}>
                    {price !== null ? formatPKR(price) : 'Price not added'}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => handleRemove(item)}
                  style={styles.removeButton}
                  accessibilityLabel={`Remove ${item.name} from routine`}
                >
                  <Text style={styles.removeText}>×</Text>
                </TouchableOpacity>
              </View>
            );
          })
        )}
      </View>
    );
  }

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
        <Text style={styles.eyebrow}>YOUR DAILY CARE</Text>

        <Text style={styles.title}>
          My Routine <Text style={styles.titleFlower}>✿</Text>
        </Text>

        <Text style={styles.subtitle}>
          Organize the products you choose for morning and evening, and track
          your monthly budget live.
        </Text>

        <View
          style={[
            styles.budgetCard,
            budgetSummary.isOverBudget && styles.budgetCardOver,
          ]}
        >
          <View style={styles.budgetHeaderRow}>
            <Text style={styles.budgetLabel}>MONTHLY ROUTINE BUDGET</Text>
            <TouchableOpacity
              onPress={() =>
                router.push({
                  pathname: '/questionnaire',
                  params: { source: 'profile' },
                })
              }
            >
              <Text style={styles.editBudget}>EDIT</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.budgetNumbersRow}>
            <View style={styles.budgetStat}>
              <Text style={styles.budgetStatLabel}>Budget</Text>
              <Text style={styles.budgetStatValue}>
                {formatPKR(budgetSummary.budgetLimit)}
              </Text>
            </View>

            <View style={styles.budgetStat}>
              <Text style={styles.budgetStatLabel}>Routine total</Text>
              <Text style={styles.budgetStatValue}>
                {formatPKR(budgetSummary.routineTotal)}
              </Text>
            </View>

            <View style={styles.budgetStat}>
              <Text style={styles.budgetStatLabel}>
                {budgetSummary.isOverBudget ? 'Over by' : 'Remaining'}
              </Text>
              <Text
                style={[
                  styles.budgetStatValue,
                  budgetSummary.isOverBudget
                    ? styles.overText
                    : styles.remainingText,
                ]}
              >
                {formatPKR(
                  budgetSummary.isOverBudget
                    ? budgetSummary.overBudgetBy
                    : budgetSummary.remainingBudget
                )}
              </Text>
            </View>
          </View>

          <View style={styles.progressTrack}>
            <View
              style={[
                styles.progressFill,
                { width: `${budgetSummary.percentUsed}%` },
                budgetSummary.isOverBudget && styles.progressFillOver,
              ]}
            />
          </View>

          <Text style={styles.budgetFoot}>
            {budgetSummary.isOverBudget
              ? `Remove an item or raise your budget by at least ${formatPKR(
                  budgetSummary.overBudgetBy
                )}.`
              : `Morning: ${formatPKR(
                  budgetSummary.morningTotal
                )}  ·  Evening: ${formatPKR(budgetSummary.eveningTotal)}`}
          </Text>
        </View>

        {productsLoading ? (
          <View style={styles.loadingBox}>
            <ActivityIndicator color="#76618F" />
            <Text style={styles.emptyHint}>Loading your routine items...</Text>
          </View>
        ) : productsError ? (
          <View style={styles.loadingBox}>
            <Text style={styles.emptyText}>Could not load routine prices</Text>
            <Text style={styles.emptyHint}>{productsError}</Text>
            <TouchableOpacity onPress={handleRefresh}>
              <Text style={styles.addLink}>Retry</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            <RoutineSection
              title="Morning routine"
              subtitle="Your daytime steps"
              items={budgetSummary.morningItems}
              sectionTotal={budgetSummary.morningTotal}
              tint="#FFF3DA"
              icon="☀️"
            />

            <RoutineSection
              title="Evening routine"
              subtitle="Your nighttime steps"
              items={budgetSummary.eveningItems}
              sectionTotal={budgetSummary.eveningTotal}
              tint="#F2ECF8"
              icon="☾"
            />
          </>
        )}

        <Text style={styles.disclaimer}>
          Your routine is synced to your SkinWise account via Supabase. Prices
          are reference PKR catalogue values—verify current packaging and store
          prices.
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
  titleFlower: {
    color: '#A8B99A',
  },
  subtitle: {
    color: '#918996',
    fontSize: 11,
    lineHeight: 17,
    marginTop: 5,
    marginBottom: 17,
  },
  budgetCard: {
    backgroundColor: '#F8FAF6',
    borderWidth: 1,
    borderColor: '#E3EBDD',
    borderRadius: 18,
    padding: 15,
    marginBottom: 23,
  },
  budgetCardOver: {
    backgroundColor: '#FFF5F8',
    borderColor: '#F1DCE4',
  },
  budgetHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  budgetLabel: {
    color: '#87917D',
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 1.3,
  },
  editBudget: {
    color: '#76618F',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1,
  },
  budgetNumbersRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  budgetStat: {
    flex: 1,
  },
  budgetStatLabel: {
    color: '#8B9383',
    fontSize: 9,
    marginBottom: 3,
  },
  budgetStatValue: {
    color: '#465647',
    fontSize: 13,
    fontWeight: '900',
  },
  remainingText: {
    color: '#596A50',
  },
  overText: {
    color: '#C25B74',
  },
  progressTrack: {
    height: 8,
    borderRadius: 6,
    backgroundColor: '#E7EDE2',
    overflow: 'hidden',
  },
  progressFill: {
    height: 8,
    borderRadius: 6,
    backgroundColor: '#A8B99A',
  },
  progressFillOver: {
    backgroundColor: '#D98CA8',
  },
  budgetFoot: {
    color: '#788271',
    fontSize: 9,
    marginTop: 8,
    fontWeight: '700',
  },
  loadingBox: {
    padding: 24,
    borderRadius: 17,
    backgroundColor: '#FBFAFC',
    alignItems: 'center',
    marginBottom: 20,
  },
  section: {
    marginBottom: 23,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 11,
  },
  sectionIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 11,
  },
  sectionEmoji: {
    fontSize: 19,
  },
  sectionTitle: {
    color: '#51475A',
    fontSize: 16,
    fontWeight: '900',
  },
  sectionSubtitle: {
    color: '#9A929E',
    fontSize: 10,
    marginTop: 3,
  },
  itemCount: {
    color: '#A8B99A',
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 1,
  },
  sectionCost: {
    color: '#465647',
    fontSize: 11,
    fontWeight: '900',
    marginTop: 2,
  },
  emptySection: {
    backgroundColor: '#FBFAFC',
    borderWidth: 1,
    borderColor: '#F0EAF2',
    borderStyle: 'dashed',
    borderRadius: 17,
    padding: 18,
    alignItems: 'center',
  },
  emptyText: {
    color: '#6C6174',
    fontSize: 12,
    fontWeight: '800',
  },
  emptyHint: {
    color: '#A19AA5',
    fontSize: 10,
    marginTop: 5,
    textAlign: 'center',
  },
  addLink: {
    color: '#76618F',
    fontSize: 10,
    fontWeight: '900',
    marginTop: 12,
  },
  routineCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    borderWidth: 1,
    borderColor: '#F0EAF2',
    borderRadius: 16,
    marginBottom: 9,
  },
  productArt: {
    width: 60,
    height: 68,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 11,
  },
  productEmoji: {
    fontSize: 28,
  },
  brand: {
    color: '#A08DAE',
    fontSize: 8,
    fontWeight: '900',
  },
  productName: {
    color: '#51475A',
    fontSize: 11,
    fontWeight: '900',
    marginTop: 3,
  },
  step: {
    color: '#929B89',
    fontSize: 8,
    marginTop: 4,
    fontWeight: '700',
  },
  itemPrice: {
    color: '#596A50',
    fontSize: 10,
    fontWeight: '900',
    marginTop: 3,
  },
  removeButton: {
    width: 30,
    height: 30,
    borderRadius: 10,
    backgroundColor: '#FFF1F5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeText: {
    color: '#C77F9B',
    fontSize: 22,
    lineHeight: 24,
  },
  disclaimer: {
    color: '#AAA3AD',
    fontSize: 9,
    lineHeight: 14,
    textAlign: 'center',
    marginTop: 3,
  },
});
