import { useRouter } from 'expo-router';
import {
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../../context/AppContext';
import { products } from '../../data/products';

export default function RoutineScreen() {
  const router = useRouter();

  const { routine, removeFromRoutine } = useApp();

  function RoutineSection({
    title,
    subtitle,
    ids,
    tint,
    icon,
  }) {
    const items = ids
      .map((id) => products.find((item) => item.id === id))
      .filter(Boolean);

    return (
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <View
            style={[
              styles.sectionIcon,
              { backgroundColor: tint },
            ]}
          >
            <Text style={styles.sectionEmoji}>{icon}</Text>
          </View>

          <View style={{ flex: 1 }}>
            <Text style={styles.sectionTitle}>{title}</Text>
            <Text style={styles.sectionSubtitle}>
              {subtitle}
            </Text>
          </View>

          <Text style={styles.itemCount}>
            {items.length} ITEMS
          </Text>
        </View>

        {items.length === 0 ? (
          <View style={styles.emptySection}>
            <Text style={styles.emptyText}>
              Nothing added here yet.
            </Text>

            <Text style={styles.emptyHint}>
              Open a product and choose “Add to routine”.
            </Text>

            <TouchableOpacity
              onPress={() => router.push('/home')}
            >
              <Text style={styles.addLink}>
                Browse products →
              </Text>
            </TouchableOpacity>
          </View>
        ) : (
          items.map((item, index) => (
            <View key={item.id} style={styles.routineCard}>
              <View
                style={[
                  styles.productArt,
                  { backgroundColor: item.background },
                ]}
              >
                <Text style={styles.productEmoji}>
                  {item.emoji}
                </Text>
              </View>

              <TouchableOpacity
                style={{ flex: 1 }}
                onPress={() =>
                  router.push(`/products/${item.id}`)
                }
              >
                <Text style={styles.brand}>
                  {item.brand}
                </Text>

                <Text style={styles.productName}>
                  {item.name}
                </Text>

                <Text style={styles.step}>
                  STEP {index + 1} · {item.category}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => removeFromRoutine(item.id)}
                style={styles.removeButton}
              >
                <Text style={styles.removeText}>×</Text>
              </TouchableOpacity>
            </View>
          ))
        )}
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.eyebrow}>YOUR DAILY CARE</Text>

        <Text style={styles.title}>
          My Routine <Text style={styles.titleFlower}>✿</Text>
        </Text>

        <Text style={styles.subtitle}>
          Organize the products you choose for morning and
          evening.
        </Text>

        <View style={styles.tip}>
          <Text style={styles.tipIcon}>☼</Text>

          <Text style={styles.tipText}>
            A simple routine is easier to follow. Add products
            from their detail pages.
          </Text>
        </View>

        <RoutineSection
          title="Morning routine"
          subtitle="Your daytime steps"
          ids={routine.morning}
          tint="#FFF3DA"
          icon="☀️"
        />

        <RoutineSection
          title="Evening routine"
          subtitle="Your nighttime steps"
          ids={routine.evening}
          tint="#F2ECF8"
          icon="☾"
        />

        <Text style={styles.disclaimer}>
          Your routine is currently stored in app memory for
          this demonstration. It will be connected to your
          account through Supabase later.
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

  tip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAF6',
    padding: 13,
    borderRadius: 15,
    marginBottom: 23,
  },

  tipIcon: {
    color: '#879B78',
    fontSize: 22,
    marginRight: 10,
  },

  tipText: {
    color: '#718067',
    fontSize: 10,
    lineHeight: 15,
    flex: 1,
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
    height: 65,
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
    marginTop: 5,
    fontWeight: '700',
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