import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Platform, Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import AppHeader from '../../components/AppHeader';
import BottomNav from '../../components/BottomNav';
import { Colors } from '../../constants/theme';
import { styles, webMapStyle } from '../../styles/tabs/map.styles';

type Coordinates = {
  latitude: number;
  longitude: number;
};

type MapRegion = Coordinates & {
  latitudeDelta: number;
  longitudeDelta: number;
};

type NativeMapHandle = {
  animateToRegion: (region: MapRegion, duration: number) => void;
};

const DEFAULT_REGION: MapRegion = {
  latitude: 48.8566,
  longitude: 2.3522,
  latitudeDelta: 0.08,
  longitudeDelta: 0.08,
};

const MAP_ZOOM = {
  latitudeDelta: 0.08,
  longitudeDelta: 0.08,
};

const RADIUS_METERS = 15_000;
const ANIMATION_DURATION = 500;

export default function MapScreen() {
  const mapRef = useRef<NativeMapHandle | null>(null);
  const [region, setRegion] = useState<MapRegion>(DEFAULT_REGION);
  const [userCoordinate, setUserCoordinate] = useState<Coordinates | null>(null);

  const getUserLocation = useCallback(async (): Promise<Coordinates | null> => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') return null;

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      return {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      };
    } catch (error) {
      console.error('Erreur de géolocalisation :', error);
      return null;
    }
  }, []);

  const updateLocation = useCallback(async () => {
    const coordinates = await getUserLocation();
    if (!coordinates) return;

    const nextRegion: MapRegion = {
      ...coordinates,
      ...MAP_ZOOM,
    };

    setUserCoordinate(coordinates);
    setRegion(nextRegion);
    mapRef.current?.animateToRegion(nextRegion, ANIMATION_DURATION);
  }, [getUserLocation]);

  useEffect(() => {
    if (Platform.OS === 'web') return;

    let isMounted = true;
    const initializeLocation = async () => {
      const coordinates = await getUserLocation();
      if (!coordinates || !isMounted) return;

      const nextRegion: MapRegion = {
        ...coordinates,
        ...MAP_ZOOM,
      };

      setUserCoordinate(coordinates);
      setRegion(nextRegion);
      mapRef.current?.animateToRegion(nextRegion, ANIMATION_DURATION);
    };

    void initializeLocation();

    return () => {
      isMounted = false;
    };
  }, [getUserLocation]);

  const renderNativeMap = () => {
    const { default: MapView, Circle } = require('react-native-maps');

    return (
      <MapView
        ref={mapRef}
        style={styles.map}
        initialRegion={DEFAULT_REGION}
        showsUserLocation
        showsMyLocationButton={false}
        onRegionChangeComplete={setRegion}
      >
        {userCoordinate && (
          <Circle
            center={userCoordinate}
            radius={RADIUS_METERS}
            fillColor="rgba(147, 18, 105, 0.10)"
            strokeColor="rgba(147, 18, 105, 0.65)"
            strokeWidth={2}
          />
        )}
      </MapView>
    );
  };

  const renderWebMap = () => {
    const { latitude, longitude } = region;
    const bbox = [
      longitude - 0.12,
      latitude - 0.08,
      longitude + 0.12,
      latitude + 0.08,
    ].join(',');
    const mapUrl =
      `https://www.openstreetmap.org/export/embed.html` +
      `?bbox=${bbox}&layer=mapnik&marker=${latitude},${longitude}`;

    return React.createElement('iframe', {
      src: mapUrl,
      title: 'Carte des événements',
      style: webMapStyle,
    });
  };

  return (
    <View style={styles.container}>
      <AppHeader title="Carte" rightIcon="options-outline" />
      <View style={styles.mapArea}>
        {Platform.OS === 'web' ? renderWebMap() : renderNativeMap()}

        {Platform.OS !== 'web' && (
          <Pressable style={styles.recenterButton} onPress={updateLocation}>
            <Ionicons name="navigate" size={20} color={Colors.white} />
          </Pressable>
        )}

        <View style={styles.radiusCard}>
          <Ionicons name="navigate-circle" size={22} color={Colors.prune} />
          <Text style={styles.radiusText}>
            Rayon actuel : {RADIUS_METERS / 1000} km
          </Text>
        </View>
      </View>
      <BottomNav />
    </View>
  );
}
