import React, { useState } from 'react';
import {
  View,
  Text,
  Dimensions,
  TouchableOpacity,
  ScrollView,
  Image,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Gesture,
  GestureDetector,
} from 'react-native-gesture-handler';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  interpolate,
  runOnJS,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import AppHeader from '../../components/AppHeader';
import BottomNav from '../../components/BottomNav';
import { Colors } from '../../constants/theme';
import { styles } from '../../styles/tabs/swipe.styles';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const SWIPE_THRESHOLD = SCREEN_WIDTH * 0.3;

interface EventItem {
  id: number;
  titre: string;
  tags: string[];
  categorie: string;
  distance: string;
  placesRestantes: number;
  placesTotal: number;
  date: string;
  lieu: string;
  organisateur: string;
  typeAcces: 'public' | 'sur_validation';
  gratuit: boolean;
}

const INITIAL_EVENTS: EventItem[] = [
  {
    id: 1,
    titre: 'Pique-nique au canal',
    tags: ['Plein air', 'Gratuit'],
    categorie: 'PLEIN AIR',
    distance: '1.2 km',
    placesRestantes: 4,
    placesTotal: 12,
    date: 'SAM. 14 JUIN · 18:30',
    lieu: 'Canal Saint-Martin, Paris 10e',
    organisateur: 'Léa Martin',
    typeAcces: 'public',
    gratuit: true,
  },
  {
    id: 2,
    titre: 'Café & nouvelles têtes',
    tags: ['Culture', 'Gratuit'],
    categorie: 'CULTURE',
    distance: '0.8 km',
    placesRestantes: 6,
    placesTotal: 10,
    date: 'DIM. 15 JUIN · 10:30',
    lieu: 'Café des Arts, Paris 11e',
    organisateur: 'Marie D.',
    typeAcces: 'public',
    gratuit: true,
  },
  {
    id: 3,
    titre: 'Session Running Parc',
    tags: ['Sport', 'Plein air'],
    categorie: 'SPORT',
    distance: '2.5 km',
    placesRestantes: 8,
    placesTotal: 15,
    date: 'LUN. 16 JUIN · 07:00',
    lieu: 'Parc de la Villette, Paris 19e',
    organisateur: 'Camille R.',
    typeAcces: 'public',
    gratuit: true,
  },
];

const FilterPill = ({ label, active = false }: { label: string; active?: boolean }) => (
  <TouchableOpacity
    style={[styles.filterPill, active && styles.filterPillActive]}
    activeOpacity={0.75}
  >
    <Text style={[styles.filterPillText, active && styles.filterPillTextActive]}>
      {label}
    </Text>
  </TouchableOpacity>
);

export default function SwipeScreen() {
  const insets = useSafeAreaInsets();
  const [events, setEvents] = useState<EventItem[]>(INITIAL_EVENTS);
  const [lastSwiped, setLastSwiped] = useState<EventItem | null>(null);

  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);

  const handleSwipeComplete = (direction: 'left' | 'right') => {
    if (events.length === 0) return;
    const current = events[0];
    setLastSwiped(current);
    setEvents((prev) => prev.slice(1));
    translateX.value = 0;
    translateY.value = 0;
  };

  const panGesture = Gesture.Pan()
    .onUpdate((e) => {
      translateX.value = e.translationX;
      translateY.value = e.translationY * 0.3;
    })
    .onEnd((e) => {
      if (e.translationX > SWIPE_THRESHOLD) {
        translateX.value = withSpring(SCREEN_WIDTH * 1.5, {}, () => {
          runOnJS(handleSwipeComplete)('right');
        });
      } else if (e.translationX < -SWIPE_THRESHOLD) {
        translateX.value = withSpring(-SCREEN_WIDTH * 1.5, {}, () => {
          runOnJS(handleSwipeComplete)('left');
        });
      } else {
        translateX.value = withSpring(0);
        translateY.value = withSpring(0);
      }
    });

  const animatedCardStyle = useAnimatedStyle(() => {
    const rotate = interpolate(
      translateX.value,
      [-SCREEN_WIDTH / 2, 0, SCREEN_WIDTH / 2],
      [-8, 0, 8],
    );
    return {
      transform: [
        { translateX: translateX.value },
        { translateY: translateY.value },
        { rotate: `${rotate}deg` },
      ],
    };
  });

  const participerBadgeStyle = useAnimatedStyle(() => {
    const opacity = interpolate(translateX.value, [15, SWIPE_THRESHOLD * 0.75], [0, 1]);
    const scale = interpolate(translateX.value, [0, SWIPE_THRESHOLD], [0.85, 1.05]);
    return {
      opacity,
      transform: [{ rotate: '-8deg' }, { scale }],
    };
  });

  const passerBadgeStyle = useAnimatedStyle(() => {
    const opacity = interpolate(translateX.value, [-SWIPE_THRESHOLD * 0.75, -15], [1, 0]);
    const scale = interpolate(translateX.value, [-SWIPE_THRESHOLD, 0], [1.05, 0.85]);
    return {
      opacity,
      transform: [{ rotate: '8deg' }, { scale }],
    };
  });

  const handleRewind = () => {
    if (lastSwiped) {
      setEvents((prev) => [lastSwiped, ...prev]);
      setLastSwiped(null);
    }
  };

  const currentEvent = events[0];
  const nextEvent = events[1];

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header avec logo */}
      <AppHeader showLogo city="Paris" />

      {/* Titre + sous-titre */}
      <View style={styles.heroSection}>
        <Text style={styles.heroTitle}>Moins de scroll.{'\n'}Plus de rencontres.</Text>
        <Text style={styles.heroSub}>Ton prochain bon moment est juste ici.</Text>
      </View>

      {/* Filtres */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filtersScroll}
        contentContainerStyle={styles.filtersContent}
      >
        <FilterPill label="⚙ Filtres · 2" active />
        <FilterPill label="Ce week-end" />
        <FilterPill label="À 5 km" />
      </ScrollView>
      <TouchableOpacity style={styles.locationRow}>
        <Ionicons name="locate-outline" size={14} color={Colors.secondaire} />
        <Text style={styles.locationText}>Rayon &amp; localisation</Text>
      </TouchableOpacity>

      {/* Deck de cartes */}
      <View style={styles.deckWrapper}>
        {events.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="checkmark-circle-outline" size={64} color={Colors.contour} />
            <Text style={styles.emptyTitle}>Plus d'événements</Text>
            <Text style={styles.emptySubtitle}>
              Revenez plus tard ou élargissez votre rayon de recherche.
            </Text>
          </View>
        ) : (
          <View style={styles.cardContainer}>
            {/* Carte suivante (dessous) */}
            {nextEvent && (
              <View style={styles.cardBehind}>
                <View style={styles.cardImagePlaceholder} />
              </View>
            )}

            {/* Carte principale */}
            <GestureDetector gesture={panGesture}>
              <Animated.View style={[styles.card, animatedCardStyle]}>
                {/* Overlay central de feedback de swipe */}
                <View style={styles.centerBadgeOverlay} pointerEvents="none">
                  {/* Coeur (swipe droite - Participer) */}
                  <Animated.View style={[styles.centerIconCircle, styles.centerHeartCircle, participerBadgeStyle]}>
                    <Ionicons name="heart" size={38} color={Colors.prune} />
                  </Animated.View>

                  {/* Croix (swipe gauche - Passer) */}
                  <Animated.View style={[styles.centerIconCircle, styles.centerCrossCircle, passerBadgeStyle]}>
                    <Ionicons name="close" size={40} color={Colors.secondaire} />
                  </Animated.View>
                </View>

                {/* Image placeholder */}
                <View style={styles.cardImage}>
                  <View style={styles.categorieTag}>
                    <Text style={styles.categorieText}>{currentEvent.categorie}</Text>
                    {currentEvent.gratuit && (
                      <Text style={styles.categorieText}> · GRATUIT</Text>
                    )}
                  </View>
                  <View style={styles.distancePill}>
                    <Ionicons name="navigate" size={11} color={Colors.white} />
                    <Text style={styles.distanceText}>{currentEvent.distance}</Text>
                  </View>
                </View>

                {/* Infos de la carte */}
                <View style={styles.cardBody}>
                  <View>
                    <Text style={styles.cardDate}>{currentEvent.date}</Text>
                    <Text style={styles.cardTitle}>{currentEvent.titre}</Text>
                    <Text style={styles.cardLieu}>{currentEvent.lieu}</Text>
                  </View>

                  <View style={styles.cardFooter}>
                    <View style={styles.avatarRow}>
                      {[0, 1, 2].map((i) => (
                        <View key={i} style={[styles.avatar, i > 0 ? styles.avatarOverlapped : styles.avatarFirst]}>
                          <Ionicons name="person" size={12} color={Colors.secondaire} />
                        </View>
                      ))}
                    </View>
                    <Text style={styles.inscritsText}>
                      {currentEvent.placesTotal - currentEvent.placesRestantes} inscrits · {currentEvent.placesRestantes} places libres
                    </Text>
                  </View>
                </View>
              </Animated.View>
            </GestureDetector>
          </View>
        )}
      </View>

      {/* Boutons d'action */}
      {events.length > 0 && (
        <View style={styles.actions}>
          <TouchableOpacity
            style={styles.btnPasser}
            onPress={() => handleSwipeComplete('left')}
            activeOpacity={0.8}
          >
            <Ionicons name="close" size={20} color={Colors.secondaire} />
            <Text style={styles.btnPasserText}>Passer</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.btnParticiper}
            onPress={() => handleSwipeComplete('right')}
            activeOpacity={0.8}
          >
            <Ionicons name="heart" size={20} color={Colors.white} />
            <Text style={styles.btnParticiperText}>Participer</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Rewind */}
      <TouchableOpacity
        style={[styles.rewindRow, !lastSwiped && styles.rewindDisabled]}
        onPress={handleRewind}
        disabled={!lastSwiped}
      >
        <Ionicons name="refresh" size={16} color={lastSwiped ? Colors.prune : Colors.contour} />
        <Text style={[styles.rewindText, !lastSwiped && styles.rewindTextDisabled]}>
          Rewind verrouillé · <Text style={styles.rewindLink}>Découvrir Premium</Text>
        </Text>
      </TouchableOpacity>

      {/* Hint swipe */}
      <View style={styles.hintRow}>
        <Text style={styles.hintText}>← Glisse pour passer</Text>
        <Text style={styles.hintText}>Glisse pour participer →</Text>
      </View>

      <BottomNav />
    </View>
  );
}
