import React from 'react';
import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AppHeader from '../../components/AppHeader';
import BottomNav from '../../components/BottomNav';
import { Colors } from '../../constants/theme';
import { styles } from '../../styles/tabs/map.styles';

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
