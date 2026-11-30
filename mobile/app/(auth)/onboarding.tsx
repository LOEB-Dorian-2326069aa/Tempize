import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
  Image,
  TextInput,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../../store/authStore';
import { eventsService } from '../../services/events.service';
import { Colors } from '../../constants/theme';
import { styles } from '../../styles/auth/onboarding.styles';

interface TagItem {
  id_tag: number;
  libelle: string;
}

// Tags de secours si le backend est hors ligne
const DEFAULT_TAGS: TagItem[] = [
  { id_tag: 1, libelle: 'Sport' },
  { id_tag: 2, libelle: 'Jeux de société' },
  { id_tag: 3, libelle: 'Musique' },
  { id_tag: 4, libelle: 'Bar' },
  { id_tag: 5, libelle: 'Randonnée' },
  { id_tag: 6, libelle: 'Soirée' },
  { id_tag: 7, libelle: 'Plein air' },
  { id_tag: 8, libelle: 'Culture' },
  { id_tag: 9, libelle: 'Cuisine' },
  { id_tag: 10, libelle: 'Jeux vidéo' },
  { id_tag: 11, libelle: 'Cinéma' },
  { id_tag: 12, libelle: 'Voyage' },
];

export default function OnboardingScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    prenom?: string;
    nom?: string;
    pseudo?: string;
    email?: string;
    password?: string;
    bio?: string;
    mode?: string;
  }>();

  const {
    register,
    completeGoogleOnboarding,
    user,
    isLoading,
    error,
    clearError,
  } = useAuthStore();

  const [availableTags, setAvailableTags] = useState<TagItem[]>(DEFAULT_TAGS);
  const [selectedTagIds, setSelectedTagIds] = useState<number[]>([]);
  const [displayName, setDisplayName] = useState(user?.prenom || params.prenom || '');
  const [localError, setLocalError] = useState<string | null>(null);

  useEffect(() => {
    // Récupérer les tags réels depuis l'API
    eventsService
      .getTags()
      .then((tags: TagItem[]) => {
        if (tags && tags.length > 0) {
          setAvailableTags(tags);
        }
      })
      .catch(() => {
        // Conserve les tags par défaut
      });
  }, []);

  const toggleTag = (id: number) => {
    setSelectedTagIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
    if (localError) setLocalError(null);
  };

  const handleFinish = async () => {
    setLocalError(null);
    clearError();

    const trimmedDisplayName = displayName.trim();
    if (trimmedDisplayName.length < 2 || trimmedDisplayName.length > 50) {
      setLocalError('Le prénom affiché doit contenir entre 2 et 50 caractères.');
      return;
    }

    if (selectedTagIds.length === 0) {
      setLocalError('Veuillez sélectionner au moins un centre d’intérêt.');
      return;
    }

    try {
      if (params.mode === 'google') {
        await completeGoogleOnboarding(trimmedDisplayName, selectedTagIds);
      } else {
        await register({
          prenom: trimmedDisplayName,
          nom: params.nom || trimmedDisplayName,
          pseudo: params.pseudo || trimmedDisplayName,
          email: params.email || '',
          mot_de_passe: params.password || '',
          bio: params.bio,
          tag_ids: selectedTagIds,
        });
      }

      // Redirection vers le flux de swipe
      router.replace('/(tabs)/swipe');
    } catch {
      // Erreur gérée dans le store
    }
  };

  const displayError = localError || error;

  return (
    <View style={styles.container}>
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
            <Text style={styles.stepBadge}>Étape 2 sur 2</Text>
            <Text style={styles.title}>Personnalisez votre profil</Text>
            <Text style={styles.subtitle}>
              Choisissez le prénom affiché sur votre profil et les activités qui vous plaisent.
            </Text>
          </View>
        </View>

        {displayError && (
          <View style={styles.errorBox}>
            <Ionicons name="alert-circle" size={18} color={Colors.erreur} />
            <Text style={styles.errorText}>{displayError}</Text>
          </View>
        )}

        <View style={styles.nameInputGroup}>
          <Text style={styles.nameInputLabel}>Prénom affiché</Text>
          <TextInput
            style={styles.nameInput}
            value={displayName}
            onChangeText={(value) => {
              setDisplayName(value);
              if (localError) setLocalError(null);
            }}
            placeholder="Ex. Alex"
            autoCapitalize="words"
            autoCorrect={false}
            maxLength={50}
            accessibilityLabel="Prénom affiché sur le profil"
          />
        </View>

        {/* Grille de Chips / Tags */}
        <View style={styles.tagsGrid}>
          {availableTags.map((tag) => {
            const isSelected = selectedTagIds.includes(tag.id_tag);
            return (
              <TouchableOpacity
                key={tag.id_tag}
                style={[styles.tagChip, isSelected && styles.selectedTagChip]}
                onPress={() => toggleTag(tag.id_tag)}
                activeOpacity={0.7}
              >
                {isSelected && (
                  <Ionicons name="checkmark" size={16} color={Colors.white} style={styles.checkIcon} />
                )}
                <Text style={[styles.tagText, isSelected && styles.selectedTagText]}>
                  #{tag.libelle}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Bouton de confirmation */}
        <View style={styles.footer}>
          <TouchableOpacity
            style={[styles.finishButton, isLoading && styles.disabledButton]}
            onPress={handleFinish}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color={Colors.white} />
            ) : (
              <>
                <Text style={styles.finishButtonText}>Finaliser mon inscription</Text>
                <Ionicons name="arrow-forward" size={18} color={Colors.white} />
              </>
            )}
          </TouchableOpacity>

          <Text style={styles.hintText}>
            {selectedTagIds.length} sélectionné{selectedTagIds.length > 1 ? 's' : ''} • Vous pourrez modifier vos choix à tout moment
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}
