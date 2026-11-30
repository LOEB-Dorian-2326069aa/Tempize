import React, { useEffect, useRef, useState } from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Location from "expo-location";
import { WebLeafletMap } from "./WebLeafletMap";
import BottomNav from "../../components/BottomNav";

type Coordinates = {
  latitude: number;
  longitude: number;
};

type MapEvent = {
  id: number;
  title: string;
  coordinate: Coordinates;
  categories: string[];
};

const EVENTS: MapEvent[] = [
  {
    id: 1,
    title: "Soirée jeux",
    coordinate: { latitude: 42.302503837104595, longitude: 9.158185325721066 },
    categories: ["Jeux"],
  },
  {
    id: 2,
    title: "Running",
    coordinate: { latitude: 48.879, longitude: 2.3836 },
    categories: ["Sport"],
  },
  {
    id: 3,
    title: "Aérodrome",
    coordinate: { latitude: 42.29158540367281, longitude: 9.190024821915165 },
    categories: ["Voltige"],
  },
];

type MapRegion = Coordinates & {
  latitudeDelta: number;
  longitudeDelta: number;
};

// Corte par défaut
const DEFAULT_REGION: MapRegion = {
  latitude: 42.309409,
  longitude: 9.149022,
  latitudeDelta: 0.08,
  longitudeDelta: 0.08,
};

export default function MapScreen() {
  const mapRef = useRef<any>(null);
  const [region, setRegion] = useState<MapRegion>(DEFAULT_REGION);
  const [selectedEvent, setSelectedEvent] = useState<MapEvent | null>(null);

  // Récupère la position de l'utilisateur et centre la carte dessus
  const centerOnUser = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") return;

      const location = await Location.getCurrentPositionAsync({});
      const nextRegion: MapRegion = {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        latitudeDelta: region.latitudeDelta,
        longitudeDelta: region.longitudeDelta,
      };

      setRegion(nextRegion);
      mapRef.current?.animateToRegion(nextRegion, 500);
    } catch (error) {
      console.error("Erreur GPS :", error);
    }
  };

  // Retourne uniquement les marqueurs compris dans la zone visible (selon le zoom)
  const getVisibleEvents = () => {
    const halfLat = region.latitudeDelta / 2;
    const halfLng = region.longitudeDelta / 2;

    const minLat = region.latitude - halfLat;
    const maxLat = region.latitude + halfLat;
    const minLng = region.longitude - halfLng;
    const maxLng = region.longitude + halfLng;

    return EVENTS.filter(({ coordinate }) => {
      const inLat =
        coordinate.latitude >= minLat && coordinate.latitude <= maxLat;
      const inLng =
        coordinate.longitude >= minLng && coordinate.longitude <= maxLng;
      return inLat && inLng;
    });
  };

  // Au démarrage sur mobile, on essaie de centrer sur l'utilisateur
  useEffect(() => {
    if (Platform.OS !== "web") {
      centerOnUser();
    }
  }, []);

  const visibleEvents = getVisibleEvents();

  // Carte sur téléphone (iOS / Android)
  const renderMobileMap = () => {
    const { default: MapView, Marker } = require("react-native-maps");

    return (
      <MapView
        ref={mapRef}
        style={styles.map}
        initialRegion={DEFAULT_REGION}
        showsUserLocation
        showsMyLocationButton={false}
        onRegionChangeComplete={(nextRegion: MapRegion) =>
          setRegion(nextRegion)
        }
      >
        {visibleEvents.map((event) => (
          <Marker
            key={event.id}
            coordinate={event.coordinate}
            title={event.title}
            description={event.categories.join(", ")}
            onPress={() => setSelectedEvent(event)}
          />
        ))}
      </MapView>
    );
  };

  // Carte sur ordinateur (Web) avec Leaflet 2.0
  const renderWebMap = () => {
    return (
      <WebLeafletMap
        events={visibleEvents}
        center={{ latitude: region.latitude, longitude: region.longitude }}
        onRegionChange={(nextRegion: MapRegion) => setRegion(nextRegion)}
        onSelectEvent={(event) => setSelectedEvent(event)}
      />
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.mapContent}>
        {Platform.OS === "web" ? renderWebMap() : renderMobileMap()}

        {Platform.OS !== "web" && (
          <Pressable style={styles.recenterButton} onPress={centerOnUser}>
            <Ionicons name="navigate" size={20} color="#FFFFFF" />
          </Pressable>
        )}

        {selectedEvent && (
          <View style={styles.eventCard}>
            <View style={styles.eventInfo}>
              <Ionicons name="location" size={20} color="#FFD166" />
              <View>
                <Text style={styles.eventTitle}>{selectedEvent.title}</Text>
                <Text style={styles.eventCategories}>
                  {selectedEvent.categories.join(", ")}
                </Text>
              </View>
            </View>

            <Pressable
              style={styles.closeButton}
              onPress={() => setSelectedEvent(null)}
            >
              <Ionicons name="close" size={18} color="#FFFFFF" />
            </Pressable>
          </View>
        )}
      </View>
      <BottomNav />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#121212",
  },
  mapContent: {
    flex: 1,
  },
  map: {
    flex: 1,
  },
  recenterButton: {
    position: "absolute",
    right: 16,
    bottom: 24,
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FF4D67",
    elevation: 4,
  },
  eventCard: {
    position: "absolute",
    left: 16,
    right: 72,
    bottom: 24,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#1E1E1E",
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#2D2D2D",
  },
  eventInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  eventTitle: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
  },
  eventCategories: {
    color: "#BBBBBB",
    fontSize: 12,
  },
  closeButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#2D2D2D",
    alignItems: "center",
    justifyContent: "center",
  },
});
