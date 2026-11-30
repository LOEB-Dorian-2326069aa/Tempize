import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Image,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Google from 'expo-auth-session/providers/google';
import { useAuthStore } from '../../store/authStore';
import { Colors, Spacing, Typography, Radius, Shadows } from '../../constants/theme';

const googleWebClientId =
  process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID ||
  process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID;
const googleAndroidClientId = process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID;
const googleIosClientId = process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID;
const googleAndroidClientIdPrefix = googleAndroidClientId?.match(
  /^(.+)\.apps\.googleusercontent\.com$/,
)?.[1];
const googleAndroidRedirectUri = googleAndroidClientIdPrefix
  ? `com.googleusercontent.apps.${googleAndroidClientIdPrefix}:/oauth2redirect/google`
  : undefined;
const googleClientIdConfigured =
  Platform.OS === 'web'
    ? Boolean(googleWebClientId)
    : Platform.OS === 'android'
      ? Boolean(googleAndroidClientId)
      : Boolean(googleIosClientId);

export default function LoginScreen() {
  const router = useRouter();
  const { login, googleLogin, isLoading, error, clearError } = useAuthStore();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [googleRequest, googleResponse, promptGoogleLogin] =
    Google.useIdTokenAuthRequest({
      webClientId: googleWebClientId || 'google-web-client-id-not-configured',
      androidClientId: googleAndroidClientId || 'google-android-client-id-not-configured',
      iosClientId: googleIosClientId || 'google-ios-client-id-not-configured',
      redirectUri:
        Platform.OS === 'android' ? googleAndroidRedirectUri : undefined,
      selectAccount: true,
    }, { scheme: 'tempize' });

  useEffect(() => {
    if (!googleResponse) return;

    if (googleResponse.type === 'success') {
      const idToken =
        googleResponse.params.id_token || googleResponse.authentication?.idToken;
      if (!idToken) {
        setLocalError('Google n’a pas retourné de jeton d’identification.');
        setGoogleLoading(false);
        return;
      }

      googleLogin(idToken)
        .then((requiresOnboarding) => {
          router.replace(
            requiresOnboarding
              ? { pathname: '/(auth)/onboarding', params: { mode: 'google' } }
              : '/(tabs)/swipe',
          );
        })
        .catch((err: Error) => {
          setLocalError(err.message || 'La connexion Google a échoué.');
        })
        .finally(() => setGoogleLoading(false));
    } else if (googleResponse.type === 'error') {
      setLocalError('La connexion Google a échoué. Réessaie.');
      setGoogleLoading(false);
    } else {
      setGoogleLoading(false);
    }
  }, [googleResponse, googleLogin, router]);

  const handleGoogleLogin = async () => {
    setLocalError(null);
    clearError();

    if (!googleClientIdConfigured) {
      setLocalError('La connexion Google n’est pas encore configurée pour cette plateforme.');
      return;
    }
    if (!googleRequest) {
      setLocalError('La connexion Google est en cours de préparation. Réessaie dans un instant.');
      return;
    }
    if (Platform.OS === 'android' && !googleAndroidRedirectUri) {
      setLocalError('L’identifiant OAuth Android doit être au format client Google.');
      return;
    }

    setGoogleLoading(true);
    try {
      if (__DEV__) {
        console.info('[Google OAuth]', {
          platform: Platform.OS,
          clientId: googleRequest.clientId,
          redirectUri: googleRequest.redirectUri,
        });
      }
      const result = await promptGoogleLogin();
      if (result.type === 'cancel' || result.type === 'dismiss') {
        setGoogleLoading(false);
      } else if (result.type === 'error') {
        setLocalError('La connexion Google a échoué. Réessaie.');
        setGoogleLoading(false);
      }
    } catch (err: any) {
      setLocalError(err.message || 'Impossible de démarrer la connexion Google.');
      setGoogleLoading(false);
    }
  };

  const handleLogin = async () => {
    setLocalError(null);
    clearError();

    if (!email.trim() || !password) {
      setLocalError('Veuillez renseigner votre email et votre mot de passe.');
      return;
    }

    try {
      await login(email.trim(), password);
      router.replace('/(tabs)/swipe');
    } catch (err: any) {
      // L'erreur est gérée dans le store
    }
  };

  const displayError = localError || error;

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Logo / Header */}
        <View style={styles.header}>
          <View style={styles.logoContainer}>
            <Image
              source={require('../../assets/images/logo.png')}
              style={styles.logo}
              resizeMode="contain"
              accessibilityLabel="Logo Tempize"
            />
          </View>
          <Text style={styles.title}>Tempize</Text>
          <Text style={styles.subtitle}>
            Rencontrez des gens et découvrez des sorties près de chez vous
          </Text>
        </View>

        {/* Formulaire */}
        <View style={styles.form}>
          {displayError && (
            <View style={styles.errorBox}>
              <Ionicons name="alert-circle" size={18} color={Colors.erreur} />
              <Text style={styles.errorText}>{displayError}</Text>
            </View>
          )}

          {/* Champ Email */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Email</Text>
            <View style={styles.inputWrapper}>
              <Ionicons name="mail-outline" size={20} color={Colors.secondaire} style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="ex: lucas@example.com"
                placeholderTextColor={Colors.secondaire}
                keyboardType="email-address"
                autoCapitalize="none"
                value={email}
                onChangeText={(text) => {
                  setEmail(text);
                  if (displayError) clearError();
                }}
              />
            </View>
          </View>

          {/* Champ Mot de passe */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Mot de passe</Text>
            <View style={styles.inputWrapper}>
              <Ionicons name="lock-closed-outline" size={20} color={Colors.secondaire} style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="••••••••"
                placeholderTextColor={Colors.secondaire}
                secureTextEntry={!showPassword}
                value={password}
                onChangeText={(text) => {
                  setPassword(text);
                  if (displayError) clearError();
                }}
              />
              <TouchableOpacity
                onPress={() => setShowPassword(!showPassword)}
                style={styles.eyeIcon}
              >
                <Ionicons
                  name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                  size={20}
                  color={Colors.secondaire}
                />
              </TouchableOpacity>
            </View>
          </View>

          {/* Bouton Connexion */}
          <TouchableOpacity
            style={[styles.primaryButton, (isLoading || googleLoading) && styles.disabledButton]}
            onPress={handleLogin}
            disabled={isLoading || googleLoading}
          >
            {isLoading ? (
              <ActivityIndicator color={Colors.white} />
            ) : (
              <Text style={styles.primaryButtonText}>Se connecter</Text>
            )}
          </TouchableOpacity>

          <View style={styles.separator}>
            <View style={styles.separatorLine} />
            <Text style={styles.separatorText}>ou</Text>
            <View style={styles.separatorLine} />
          </View>

          <TouchableOpacity
            style={[styles.googleButton, (isLoading || googleLoading) && styles.disabledButton]}
            onPress={handleGoogleLogin}
            disabled={isLoading || googleLoading}
          >
            {googleLoading ? (
              <ActivityIndicator color={Colors.prune} />
            ) : (
              <>
                <Ionicons name="logo-google" size={18} color={Colors.prune} />
                <Text style={styles.googleButtonText}>Continuer avec Google</Text>
              </>
            )}
          </TouchableOpacity>

          {/* Lien Inscription */}
          <View style={styles.footerRow}>
            <Text style={styles.footerText}>Pas encore de compte ? </Text>
            <TouchableOpacity onPress={() => router.push('/(auth)/register')}>
              <Text style={styles.linkText}>S'inscrire</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.xl,
  },
  header: {
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  logoContainer: {
    width: 96,
    height: 96,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  logo: {
    width: 150,
    height: 150,
  },
  title: {
    fontSize: Typography.screenTitle,
    fontWeight: Typography.bold,
    color: Colors.prune,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: Typography.body,
    color: Colors.secondaire,
    textAlign: 'center',
    marginTop: Spacing.xs,
    maxWidth: 280,
    lineHeight: 21,
  },
  form: {
    gap: Spacing.md,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: `${Colors.erreur}10`,
    borderWidth: 1,
    borderColor: `${Colors.erreur}40`,
    padding: Spacing.md,
    borderRadius: Radius.md,
  },
  errorText: {
    color: Colors.erreur,
    fontSize: Typography.meta,
    flex: 1,
  },
  inputGroup: {
    gap: Spacing.xs,
  },
  label: {
    color: Colors.encre,
    fontSize: Typography.meta,
    fontWeight: Typography.medium,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.surface,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.contour,
    paddingHorizontal: Spacing.md,
    height: 54,
  },
  inputIcon: {
    marginRight: Spacing.sm,
  },
  input: {
    flex: 1,
    color: Colors.encre,
    fontSize: Typography.body,
  },
  eyeIcon: {
    padding: Spacing.xs,
  },
  primaryButton: {
    backgroundColor: Colors.prune,
    height: 54,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: Spacing.xs,
    ...Shadows.subtle,
  },
  disabledButton: {
    opacity: 0.6,
  },
  primaryButtonText: {
    color: Colors.white,
    fontSize: Typography.action,
    fontWeight: Typography.bold,
  },
  separator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    marginVertical: Spacing.xs,
  },
  separatorLine: {
    flex: 1,
    height: 1,
    backgroundColor: Colors.contour,
  },
  separatorText: {
    color: Colors.secondaire,
    fontSize: Typography.meta,
  },
  googleButton: {
    height: 54,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.contour,
    backgroundColor: Colors.light.surface,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
  },
  googleButtonText: {
    color: Colors.encre,
    fontSize: Typography.action,
    fontWeight: Typography.medium,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: Spacing.sm,
  },
  footerText: {
    color: Colors.secondaire,
    fontSize: Typography.body,
  },
  linkText: {
    color: Colors.prune,
    fontSize: Typography.body,
    fontWeight: Typography.bold,
  },
  skipButton: {
    alignItems: 'center',
    marginTop: Spacing.md,
    paddingVertical: 8,
  },
  skipText: {
    color: Colors.secondaire,
    fontSize: Typography.meta,
  },
});
