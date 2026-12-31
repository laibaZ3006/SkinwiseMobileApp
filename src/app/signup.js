import { Link, useRouter } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';

export default function SignupScreen() {
  const router = useRouter();
  const { signUp } = useApp();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSignup() {
    const cleanName = name.trim();
    const cleanEmail = email.trim();

    if (!cleanName || !cleanEmail || !password) {
      Alert.alert('Missing information', 'Please complete all fields.');
      return;
    }

    if (!cleanEmail.includes('@')) {
      Alert.alert('Invalid email', 'Please enter a valid email address.');
      return;
    }

    if (password.length < 6) {
      Alert.alert('Password too short', 'Use at least 6 characters.');
      return;
    }

    setSubmitting(true);
    try {
      const { data, error } = await signUp(cleanName, cleanEmail, password);
      if (error) {
        Alert.alert('Sign up failed', error.message);
        return;
      }

      if (data?.session) {
        router.replace('/questionnaire');
      } else {
        Alert.alert(
          'Account created!',
          'Please check your email inbox to confirm your account, then return here to log in.',
          [{ text: 'Go to Log In', onPress: () => router.replace('/') }]
        );
      }
    } catch (error) {
      Alert.alert(
        'Connection error',
        error?.message || 'Unable to create your account right now. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.logoCircle}>
            <Text style={styles.logoText}>S</Text>
          </View>

          <Text style={styles.appName}>SkinWise</Text>
          <Text style={styles.tagline}>Start your skincare journey</Text>

          <View style={styles.card}>
            <Text style={styles.heading}>Create Account</Text>
            <Text style={styles.description}>
              Enter your details to get started.
            </Text>

            <Text style={styles.label}>Full name</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter your name"
              placeholderTextColor="#999999"
              value={name}
              onChangeText={setName}
              editable={!submitting}
            />

            <Text style={styles.label}>Email address</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter your email"
              placeholderTextColor="#999999"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              editable={!submitting}
            />

            <Text style={styles.label}>Password</Text>
            <TextInput
              style={styles.input}
              placeholder="Create a password (min. 6 characters)"
              placeholderTextColor="#999999"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              editable={!submitting}
            />

            <TouchableOpacity
              style={[
                styles.primaryButton,
                submitting && styles.buttonDisabled,
              ]}
              onPress={handleSignup}
              disabled={submitting}
            >
              {submitting ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.primaryButtonText}>Create Account</Text>
              )}
            </TouchableOpacity>

            <View style={styles.loginRow}>
              <Text style={styles.footerText}>Already have an account? </Text>
              <Link href="/" style={styles.linkText}>
                Log In
              </Link>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 30,
  },
  logoCircle: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: '#F6D7E3',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  logoText: {
    fontSize: 38,
    fontWeight: 'bold',
    color: '#76618F',
  },
  appName: {
    fontSize: 34,
    fontWeight: 'bold',
    color: '#76618F',
  },
  tagline: {
    fontSize: 14,
    color: '#777777',
    marginTop: 6,
    marginBottom: 30,
  },
  card: {
    width: '100%',
    maxWidth: 430,
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 24,
    borderWidth: 1,
    borderColor: '#E8DDF0',
  },
  heading: {
    fontSize: 25,
    fontWeight: 'bold',
    color: '#465647',
    marginBottom: 8,
  },
  description: {
    fontSize: 14,
    color: '#777777',
    marginBottom: 25,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#465647',
    marginBottom: 8,
  },
  input: {
    height: 50,
    borderWidth: 1,
    borderColor: '#D5E2D0',
    borderRadius: 12,
    paddingHorizontal: 14,
    fontSize: 15,
    color: '#333333',
    marginBottom: 18,
    backgroundColor: '#FFFFFF',
  },
  primaryButton: {
    height: 52,
    backgroundColor: '#A8B99A',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  loginRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 22,
    flexWrap: 'wrap',
  },
  footerText: {
    color: '#777777',
    fontSize: 14,
  },
  linkText: {
    color: '#76618F',
    fontSize: 14,
    fontWeight: 'bold',
  },
});
