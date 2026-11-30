import React, { useEffect, useRef } from "react";
import { StyleSheet, View } from "react-native";
import {
  Map as LeafletMap,
  TileLayer,
  Marker,
  LayerGroup,
} from "leaflet";
import "leaflet/styles.css";

export type Coordinates = {
  latitude: number;
  longitude: number;
};

export type MapEvent = {
  id: number;
  title: string;
  coordinate: Coordinates;
  categories: string[];
};

export type MapRegion = Coordinates & {
  latitudeDelta: number;
  longitudeDelta: number;
};

type WebLeafletMapProps = {
  events: MapEvent[];
  center: Coordinates;
  onRegionChange?: (region: MapRegion) => void;
  onSelectEvent?: (event: MapEvent) => void;
};

export function WebLeafletMap({
  events,
  center,
  onRegionChange,
  onSelectEvent,
}: WebLeafletMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<LeafletMap | null>(null);
  const overlayLayerRef = useRef<LayerGroup | null>(null);
  const onRegionChangeRef = useRef(onRegionChange);

  onRegionChangeRef.current = onRegionChange;

  // Initialisation de la carte Leaflet 2.0 une seule fois
  useEffect(() => {
    if (!containerRef.current || mapInstanceRef.current) return;

    const map = new LeafletMap(containerRef.current).setView(
      [center.latitude, center.longitude],
      12
    );

    new TileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
    }).addTo(map);

    const layerGroup = new LayerGroup().addTo(map);

    const emitRegion = () => {
      if (!onRegionChangeRef.current) return;
      const currentCenter = map.getCenter();
      const bounds = map.getBounds();

      onRegionChangeRef.current({
        latitude: currentCenter.lat,
        longitude: currentCenter.lng,
        latitudeDelta: Math.abs(bounds.getNorth() - bounds.getSouth()),
        longitudeDelta: Math.abs(bounds.getEast() - bounds.getWest()),
      });
    };

    map.on("moveend", emitRegion);
    emitRegion();

    mapInstanceRef.current = map;
    overlayLayerRef.current = layerGroup;

    return () => {
      map.off("moveend", emitRegion);
      map.remove();
      mapInstanceRef.current = null;
      overlayLayerRef.current = null;
    };
  }, []);

  // Recentrage uniquement lorsque `center` change de manière externe (ex. bouton GPS)
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    const current = map.getCenter();
    const latDiff = Math.abs(current.lat - center.latitude);
    const lngDiff = Math.abs(current.lng - center.longitude);

    if (latDiff > 0.0001 || lngDiff > 0.0001) {
      map.setView([center.latitude, center.longitude], map.getZoom() || 12);
    }
  }, [center.latitude, center.longitude]);

  // Affichage de la liste des markers visibles
  useEffect(() => {
    const layerGroup = overlayLayerRef.current;
    if (!layerGroup) return;

    layerGroup.clearLayers();

    events.forEach((event) => {
      const marker = new Marker([
        event.coordinate.latitude,
        event.coordinate.longitude,
      ]);

      const categoriesLabel = event.categories.join(", ");
      marker.bindPopup(`<strong>${event.title}</strong><br/>${categoriesLabel}`);

      if (onSelectEvent) {
        marker.on("click", () => onSelectEvent(event));
      }

      marker.addTo(layerGroup);
    });
  }, [events, onSelectEvent]);

  return (
    <View style={styles.container}>
      <div ref={containerRef} style={{ width: "100%", height: "100%" }} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});