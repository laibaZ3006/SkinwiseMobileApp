import { useRouter } from 'expo-router';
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

export default function ProfileScreen() {
  const router = useRouter();

  const { preferences, favorites, routine } = useApp();

  const avoid = preferences.avoidIngredients || [];
  const concerns = preferences.concerns || [];

  function logout() {
    Alert.alert(
      'Log out?',
      'This is a frontend demonstration. You will return to the login screen.',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Log out',
          style: 'destructive',
          onPress: () => router.replace('/'),
        },
      ]
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.eyebrow}>YOUR ACCOUNT</Text>

        <Text style={styles.title}>
          Profile <Text style={styles.titleDot}>✿</Text>
        </Text>

        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>S</Text>
          </View>

          <Text style={styles.profileName}>
            SkinWise User
          </Text>

          <Text style={styles.profileEmail}>
            Your skincare preferences
          </Text>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.stat}>
            <Text style={styles.statNumber}>
              {favorites.length}
            </Text>

            <Text style={styles.statLabel}>
              Favorites
            </Text>
          </View>

          <View style={styles.stat}>
            <Text style={styles.statNumber}>
              {routine.morning.length + routine.evening.length}
            </Text>

            <Text style={styles.statLabel}>
              Routine items
            </Text>
          </View>
        </View>

        <View style={styles.card}>
          <View style={styles.cardHeading}>
            <View>
              <Text style={styles.cardTitle}>
                My preferences
              </Text>

              <Text style={styles.cardSubtitle}>
                Your questionnaire choices
              </Text>
            </View>

            <TouchableOpacity
              onPress={() =>
                router.push({
                  pathname: '/questionnaire',
                  params: { source: 'profile' },
                })
              }
            >
              <Text style={styles.edit}>EDIT</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.fieldLabel}>
            Monthly budget
          </Text>

          <Text style={styles.fieldValue}>
            {preferences.budget || 'Not selected yet'}
          </Text>

          <Text style={styles.fieldLabel}>
            Skin concerns
          </Text>

          <Text style={styles.fieldValue}>
            {concerns.length
              ? concerns.join(', ')
              : 'Not selected yet'}
          </Text>

          <Text style={styles.fieldLabel}>
            Ingredients to avoid
          </Text>

          <Text style={styles.fieldValue}>
            {avoid.length
              ? avoid.join(', ')
              : 'None selected'}
          </Text>
        </View>

        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>
            About SkinWise
          </Text>

          <Text style={styles.infoText}>
            SkinWise helps you explore a small catalogue,
            review available product information and organize
            your own routine. It does not diagnose skin
            conditions or guarantee that a product is suitable
            or allergy-safe.
          </Text>
        </View>

        <TouchableOpacity
          style={styles.logoutButton}
          onPress={logout}
        >
          <Text style={styles.logoutText}>Log out</Text>
        </TouchableOpacity>

        <Text style={styles.footer}>
          Frontend demonstration · Account and preferences
          are not connected to Supabase yet.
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
    marginBottom: 18,
  },

  titleDot: {
    color: '#A8B99A',
  },

  profileCard: {
    alignItems: 'center',
    backgroundColor: '#F2ECF8',
    borderRadius: 22,
    padding: 22,
  },

  avatar: {
    width: 70,
    height: 70,
    borderRadius: 24,
    backgroundColor: '#FCEAF0',
    alignItems: 'center',
    justifyContent: 'center',
  },

  avatarText: {
    color: '#76618F',
    fontSize: 35,
    fontWeight: '900',
  },

  profileName: {
    color: '#554466',
    fontSize: 18,
    fontWeight: '900',
    marginTop: 12,
  },

  profileEmail: {
    color: '#887C92',
    fontSize: 10,
    marginTop: 4,
  },

  statsRow: {
    flexDirection: 'row',
    gap: 11,
    marginTop: 13,
    marginBottom: 18,
  },

  stat: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#EFE9F2',
    borderRadius: 16,
    padding: 14,
    alignItems: 'center',
  },

  statNumber: {
    color: '#76618F',
    fontSize: 22,
    fontWeight: '900',
  },

  statLabel: {
    color: '#9A929E',
    fontSize: 9,
    marginTop: 4,
  },

  card: {
    borderWidth: 1,
    borderColor: '#EEE8F1',
    borderRadius: 19,
    padding: 16,
  },

  cardHeading: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },

  cardTitle: {
    color: '#51475A',
    fontSize: 15,
    fontWeight: '900',
  },

  cardSubtitle: {
    color: '#A19AA5',
    fontSize: 9,
    marginTop: 3,
  },

  edit: {
    color: '#8B9C7E',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1,
  },

  fieldLabel: {
    color: '#A08DAE',
    fontSize: 9,
    fontWeight: '900',
    marginTop: 12,
  },

  fieldValue: {
    color: '#5E5665',
    fontSize: 11,
    lineHeight: 17,
    marginTop: 4,
  },

  infoCard: {
    backgroundColor: '#F8FAF6',
    borderRadius: 16,
    padding: 15,
    marginTop: 15,
  },

  infoTitle: {
    color: '#596A50',
    fontSize: 12,
    fontWeight: '900',
    marginBottom: 6,
  },

  infoText: {
    color: '#788271',
    fontSize: 10,
    lineHeight: 16,
  },

  logoutButton: {
    borderWidth: 1,
    borderColor: '#F1DCE4',
    borderRadius: 14,
    padding: 14,
    alignItems: 'center',
    marginTop: 18,
  },

  logoutText: {
    color: '#C77F9B',
    fontSize: 11,
    fontWeight: '900',
  },

  footer: {
    color: '#AAA3AD',
    fontSize: 9,
    lineHeight: 14,
    textAlign: 'center',
    marginTop: 17,
  },
});