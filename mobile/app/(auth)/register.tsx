import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Image,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, Typography, Radius, Shadows } from '../../constants/theme';

export default function RegisterScreen() {
  const router = useRouter();

  const [prenom, setPrenom] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [bio, setBio] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleNext = () => {
    setError(null);

    if (!prenom.trim() || !email.trim() || !password) {
      setError('Veuillez remplir tous les champs obligatoires.');
      return;
    }

    if (prenom.trim().length < 2) {
      setError('Le prénom doit contenir au moins 2 caractères.');
      return;
    }

    if (!email.includes('@') || !email.includes('.')) {
      setError('Veuillez renseigner une adresse email valide.');
      return;
    }

    if (password.length < 6) {
      setError('Le mot de passe doit contenir au moins 6 caractères.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Les mots de passe ne correspondent pas.');
      return;
    }

    // Passage à l'étape suivante (sélection des centres d'intérêt)
    router.push({
      pathname: '/(auth)/onboarding',
      params: {
        prenom: prenom.trim(),
        email: email.trim().toLowerCase(),
        password,
        bio: bio.trim(),
      },
    });
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={22} color={Colors.encre} />
          </TouchableOpacity>
          <View style={styles.brandHeader}>
            <View style={styles.logoContainer}>
              <Image
                source={require('../../assets/images/logo.png')}
                style={styles.logo}
                resizeMode="contain"
                accessibilityLabel="Logo Tempize"
              />
            </View>
            <Text style={styles.title}>Créer un compte</Text>
            <Text style={styles.subtitle}>Étape 1 sur 2 : Vos informations</Text>
          </View>
        </View>

        {/* Formulaire */}
        <View style={styles.form}>
          {error && (
            <View style={styles.errorBox}>
              <Ionicons name="alert-circle" size={18} color={Colors.erreur} />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}

          {/* Prénom */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Prénom *</Text>
            <View style={styles.inputWrapper}>
              <Ionicons name="person-outline" size={20} color={Colors.secondaire} style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="ex: Lucas"
                placeholderTextColor={Colors.secondaire}
                value={prenom}
                onChangeText={(text) => {
                  setPrenom(text);
                  if (error) setError(null);
                }}
              />
            </View>
          </View>

          {/* Email */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Email *</Text>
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
                  if (error) setError(null);
                }}
              />
            </View>
          </View>

          {/* Mot de passe */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Mot de passe * (min 6 caractères)</Text>
            <View style={styles.inputWrapper}>
              <Ionicons name="lock-closed-outline" size={20} color={Colors.secondaire} style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="••••••••"
                placeholderTextColor={Colors.secondaire}
                secureTextEntry
                value={password}
                onChangeText={(text) => {
                  setPassword(text);
                  if (error) setError(null);
                }}
              />
            </View>
          </View>

          {/* Confirmation Mot de passe */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Confirmer le mot de passe *</Text>
            <View style={styles.inputWrapper}>
              <Ionicons name="checkmark-circle-outline" size={20} color={Colors.secondaire} style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="••••••••"
                placeholderTextColor={Colors.secondaire}
                secureTextEntry
                value={confirmPassword}
                onChangeText={(text) => {
                  setConfirmPassword(text);
                  if (error) setError(null);
                }}
              />
            </View>
          </View>

          {/* Biographie courte */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Bio / Présentation (facultatif)</Text>
            <View style={[styles.inputWrapper, styles.textAreaWrapper]}>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Quelques mots sur vous, vos passions..."
                placeholderTextColor={Colors.secondaire}
                multiline
                numberOfLines={3}
                value={bio}
                onChangeText={setBio}
              />
            </View>
          </View>

          {/* Bouton Continuer */}
          <TouchableOpacity style={styles.primaryButton} onPress={handleNext}>
            <Text style={styles.primaryButtonText}>Continuer ➔</Text>
          </TouchableOpacity>

          {/* Lien Connexion */}
          <View style={styles.footerRow}>
            <Text style={styles.footerText}>Déjà un compte ? </Text>
            <TouchableOpacity onPress={() => router.replace('/(auth)/login')}>
              <Text style={styles.linkText}>Se connecter</Text>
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
    paddingHorizontal: Spacing.lg,
    paddingTop: Platform.OS === 'ios' ? 54 : 32,
    paddingBottom: Spacing.xl,
  },
  header: {
    marginBottom: Spacing.lg,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.light.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.contour,
    marginBottom: Spacing.md,
  },
  brandHeader: {
    alignItems: 'center',
  },
  logoContainer: {
    width: 70,
    height: 70,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  logo: {
    width: 90,
    height: 90,
  },
  title: {
    fontSize: Typography.screenTitle,
    fontWeight: Typography.bold,
    color: Colors.prune,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: Typography.body,
    color: Colors.secondaire,
    marginTop: Spacing.xs,
    textAlign: 'center',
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
  textAreaWrapper: {
    height: 96,
    alignItems: 'flex-start',
    paddingVertical: Spacing.sm,
  },
  inputIcon: {
    marginRight: Spacing.sm,
  },
  input: {
    flex: 1,
    color: Colors.encre,
    fontSize: Typography.body,
  },
  textArea: {
    textAlignVertical: 'top',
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
  primaryButtonText: {
    color: Colors.white,
    fontSize: Typography.action,
    fontWeight: Typography.bold,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: Spacing.sm,
    marginBottom: Spacing.md,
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
});
