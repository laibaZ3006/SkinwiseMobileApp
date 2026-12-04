import { Link, useRouter } from 'expo-router';
import { useState } from 'react';
import {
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

export default function LoginScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  function handleLogin() {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Missing information', 'Please enter your email and password.');
      return;
    }

    router.push('/questionnaire');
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
          <Text style={styles.tagline}>
            Skincare made simple and affordable
          </Text>

          <View style={styles.card}>
            <Text style={styles.heading}>Welcome back!</Text>
            <Text style={styles.description}>
              Sign in to continue your skincare journey.
            </Text>

            <Text style={styles.label}>Email address</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter your email"
              placeholderTextColor="#999999"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />

            <Text style={styles.label}>Password</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter your password"
              placeholderTextColor="#999999"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />

            <TouchableOpacity
              style={styles.primaryButton}
              onPress={handleLogin}
            >
              <Text style={styles.primaryButtonText}>Log In</Text>
            </TouchableOpacity>

            <View style={styles.signupRow}>
              <Text style={styles.footerText}>Don't have an account? </Text>
              <Link href="/signup" style={styles.linkText}>
                Sign Up
              </Link>
            </View>
          </View>

          <Text style={styles.bottomText}>
            Discover products. Understand ingredients. Plan your routine.
          </Text>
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
    backgroundColor: '#E9DFF5',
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
    textAlign: 'center',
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
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  signupRow: {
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
  bottomText: {
    fontSize: 12,
    color: '#999999',
    textAlign: 'center',
    marginTop: 25,
    maxWidth: 280,
    lineHeight: 19,
  },
});