import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Image,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../constants/theme';
import { styles } from '../../styles/auth/register.styles';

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
