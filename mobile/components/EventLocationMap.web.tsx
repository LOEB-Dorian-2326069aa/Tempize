import React, { useEffect, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import {
  CircleMarker,
  Map as LeafletMap,
  TileLayer,
} from 'leaflet';
import 'leaflet/styles.css';
import type { EventLocationMapProps } from './EventLocationMap.types';

export default function EventLocationMap({
  initialLocation,
  selectedLocation,
  onSelect,
}: EventLocationMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<LeafletMap | null>(null);
  const markerRef = useRef<CircleMarker | null>(null);
  const onSelectRef = useRef(onSelect);
  onSelectRef.current = onSelect;

  useEffect(() => {
    if (!containerRef.current) return;

    const map = new LeafletMap(containerRef.current).setView(
      [initialLocation.latitude, initialLocation.longitude],
      14,
    );

    new TileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(map);

    const handleClick = (event: { latlng: { lat: number; lng: number } }) => {
      onSelectRef.current({
        latitude: event.latlng.lat,
        longitude: event.latlng.lng,
      });
    };

    map.on('click', handleClick);
    mapRef.current = map;

    return () => {
      map.off('click', handleClick);
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
  }, [initialLocation.latitude, initialLocation.longitude]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (!selectedLocation) {
      markerRef.current?.remove();
      markerRef.current = null;
      return;
    }

    const position: [number, number] = [
      selectedLocation.latitude,
      selectedLocation.longitude,
    ];

    if (markerRef.current) {
      markerRef.current.setLatLng(position);
    } else {
      markerRef.current = new CircleMarker(position, {
        radius: 9,
        color: '#FFFFFF',
        weight: 3,
        fillColor: '#931269',
        fillOpacity: 1,
      }).addTo(map);
    }
  }, [selectedLocation]);

  return (
    <View style={styles.container}>
      <div ref={containerRef} style={{ width: '100%', height: '100%' }} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
