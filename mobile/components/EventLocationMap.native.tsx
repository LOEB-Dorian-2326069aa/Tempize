import MapView, { Marker } from 'react-native-maps';
import type { EventLocationMapProps } from './EventLocationMap.types';

export default function EventLocationMap({
  initialLocation,
  selectedLocation,
  onSelect,
}: EventLocationMapProps) {
  return (
    <MapView
      style={{ flex: 1 }}
      initialRegion={{
        ...initialLocation,
        latitudeDelta: 0.025,
        longitudeDelta: 0.025,
      }}
      onPress={(event: { nativeEvent: { coordinate: typeof initialLocation } }) =>
        onSelect(event.nativeEvent.coordinate)
      }
    >
      {selectedLocation && <Marker coordinate={selectedLocation} />}
    </MapView>
  );
}
