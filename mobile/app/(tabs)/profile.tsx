import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import AppHeader from '../../components/AppHeader';
import BottomNav from '../../components/BottomNav';
import { Colors } from '../../constants/theme';
import { useAuthStore } from '../../store/authStore';
import { styles } from '../../styles/tabs/profile.styles';

const MENU_SECTIONS = [
  {
    title: 'Mon compte',
    items: [
      { icon: 'person-outline' as const, label: 'Modifier mon profil' },
      { icon: 'notifications-outline' as const, label: 'Notifications' },
      { icon: 'location-outline' as const, label: 'Localisation & rayon' },
    ],
  },
  {
    title: 'Application',
    items: [
      { icon: 'help-circle-outline' as const, label: 'Aide & support' },
      { icon: 'shield-checkmark-outline' as const, label: 'Confidentialité & RGPD' },
      { icon: 'star-outline' as const, label: "Noter l'application" },
    ],
  },
];

export default function ProfileScreen() {
  const router = useRouter();
  const { user, isAuthenticated, logout } = useAuthStore();
  const profileName = user?.prenom?.trim() || 'Mon profil';

  const handleLogout = async () => {
    try {
      await logout();
      router.replace('/(auth)/login');
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Impossible de supprimer la session.';
      Alert.alert('Erreur de déconnexion', message);
    }
  };

  return (
    <View style={styles.container}>
      <AppHeader title="Profil" rightIcon="settings-outline" />

      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        <View style={styles.profileHeader}>
          <View style={styles.avatarWrapper}>
            <View style={styles.avatar}>
              <Ionicons name="person" size={40} color={Colors.secondaire} />
            </View>
            <TouchableOpacity style={styles.editAvatarBtn}>
              <Ionicons name="camera" size={14} color={Colors.white} />
            </TouchableOpacity>
          </View>

          <Text style={styles.userName}>{profileName}</Text>
          <Text style={styles.userBio}>
            {user?.bio?.trim() || 'Ajoutez une biographie à votre profil.'}
          </Text>

          <View style={styles.memberBadge}>
            <Ionicons name="star" size={14} color={Colors.orange} />
            <Text style={styles.memberBadgeText}>Membre Standard</Text>
          </View>

          <View style={styles.statsRow}>
            <View style={styles.stat}>
              <Text style={styles.statValue}>12</Text>
              <Text style={styles.statLabel}>Sorties</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.stat}>
              <Text style={styles.statValue}>3</Text>
              <Text style={styles.statLabel}>Organisées</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.stat}>
              <Text style={styles.statValue}>4,9</Text>
              <Text style={styles.statLabel}>Note</Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Mes centres d'intérêt</Text>
          <View style={styles.tagsWrap}>
            {user?.tags?.length ? (
              user.tags.map((tag) => (
                <View key={tag.id_tag} style={styles.tagPill}>
                  <Text style={styles.tagText}>{tag.libelle}</Text>
                </View>
              ))
            ) : (
              <Text style={styles.emptyTagsText}>
                Aucun centre d’intérêt sélectionné.
              </Text>
            )}
          </View>
        </View>

        {MENU_SECTIONS.map((section) => (
          <View key={section.title} style={styles.section}>
            <Text style={styles.sectionTitle}>{section.title}</Text>
            <View style={styles.menuList}>
              {section.items.map((item, idx) => (
                <TouchableOpacity
                  key={item.label}
                  style={[styles.menuItem, idx === section.items.length - 1 && styles.menuItemLast]}
                  activeOpacity={0.75}
                >
                  <View style={styles.menuIconWrapper}>
                    <Ionicons name={item.icon} size={18} color={Colors.prune} />
                  </View>
                  <Text style={styles.menuItemText}>{item.label}</Text>
                  <Ionicons name="chevron-forward" size={16} color={Colors.contour} />
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ))}

        <TouchableOpacity style={styles.premiumCard} activeOpacity={0.85}>
          <View style={styles.premiumLeft}>
            <View style={styles.premiumIcon}>
              <Ionicons name="diamond" size={22} color={Colors.orange} />
            </View>
            <View>
              <Text style={styles.premiumTitle}>Passez à Tempize Premium</Text>
              <Text style={styles.premiumSub}>Rewind illimité · Passeport · Pass-Droit</Text>
            </View>
          </View>
          <Ionicons name="chevron-forward" size={18} color={Colors.orange} />
        </TouchableOpacity>

        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={18} color={Colors.erreur} />
          <Text style={styles.logoutText}>Se déconnecter</Text>
        </TouchableOpacity>
      </ScrollView>

      <BottomNav />
    </View>
  );
}
