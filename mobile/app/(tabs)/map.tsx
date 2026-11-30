import React from 'react';
import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AppHeader from '../../components/AppHeader';
import BottomNav from '../../components/BottomNav';
import { Colors } from '../../constants/theme';
import { styles } from '../../styles/tabs/map.styles';

export default function MapScreen() {
  return (
    <View style={styles.container}>
      <AppHeader title="Carte" rightIcon="options-outline" />

      <View style={styles.mapPlaceholder}>
        <View style={styles.pin1}>
          <Ionicons name="location" size={28} color={Colors.prune} />
        </View>
        <View style={styles.pin2}>
          <Ionicons name="location" size={22} color={Colors.framboise} />
        </View>
        <View style={styles.pin3}>
          <Ionicons name="location" size={20} color={Colors.orange} />
        </View>

        <View style={styles.mapOverlay}>
          <Ionicons name="map" size={48} color={Colors.secondaire} style={styles.mapIcon} />
          <Text style={styles.mapTitle}>Carte Interactive</Text>
          <Text style={styles.mapSub}>
            Visualisez les événements géolocalisés{'\n'}autour de vous.
          </Text>
        </View>
      </View>

      <View style={styles.infoCard}>
        <View style={styles.infoLeft}>
          <View style={styles.infoIcon}>
            <Ionicons name="navigate-circle" size={20} color={Colors.prune} />
          </View>
          <View>
            <Text style={styles.infoTitle}>Rayon actuel : 15 km</Text>
            <Text style={styles.infoSub}>Mode Gratuit · Passez Premium pour étendre</Text>
          </View>
        </View>
        <Ionicons name="chevron-forward" size={16} color={Colors.contour} />
      </View>

      <BottomNav />
    </View>
  );
}
