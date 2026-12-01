import React, { useState } from 'react';
import {
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import EventLocationMap from './EventLocationMap';
import type { EventCoordinates } from './EventLocationMap.types';

type Props = {
  value: EventCoordinates | null;
  initialLocation: EventCoordinates;
  onChange: (location: EventCoordinates) => void;
};

export default function EventLocationPicker({
  value,
  initialLocation,
  onChange,
}: Props) {
  const [visible, setVisible] = useState(false);
  const [draftLocation, setDraftLocation] = useState(value);

  const openPicker = () => {
    setDraftLocation(value);
    setVisible(true);
  };

  const confirmLocation = () => {
    if (!draftLocation) return;

    onChange(draftLocation);
    setVisible(false);
  };

  return (
    <>
      <TouchableOpacity
        accessibilityRole="button"
        onPress={openPicker}
        style={styles.openButton}
      >
        <Ionicons name="map-outline" size={19} color={COLORS.accent} />
        <Text style={styles.openButtonText}>
          {value ? 'Modifier le point sur la carte' : 'Choisir sur la carte'}
        </Text>
      </TouchableOpacity>
      <Text style={styles.hint}>
        Appuie sur la carte pour placer le repère du lieu.
      </Text>

      {visible && (
        <Modal
          visible
          animationType="slide"
          onRequestClose={() => setVisible(false)}
        >
          <SafeAreaView style={styles.modal}>
            <View style={styles.header}>
              <TouchableOpacity
                accessibilityLabel="Fermer la carte"
                onPress={() => setVisible(false)}
                style={styles.closeButton}
              >
                <Ionicons name="close" size={22} color={COLORS.text} />
              </TouchableOpacity>
              <Text style={styles.title}>Choisir le lieu</Text>
              <View style={styles.headerSpacer} />
            </View>

            <View style={styles.map}>
              <EventLocationMap
                initialLocation={value ?? initialLocation}
                selectedLocation={draftLocation}
                onSelect={setDraftLocation}
              />
            </View>

            <TouchableOpacity
              accessibilityRole="button"
              disabled={!draftLocation}
              onPress={confirmLocation}
              style={[
                styles.confirmButton,
                !draftLocation && styles.disabledButton,
              ]}
            >
              <Text style={styles.confirmText}>Confirmer le lieu</Text>
            </TouchableOpacity>
          </SafeAreaView>
        </Modal>
      )}
    </>
  );
}

const COLORS = {
  background: '#19151A',
  surface: '#292129',
  border: '#41343E',
  text: '#FAF7F4',
  muted: '#B4A7B0',
  accent: '#E3A0CD',
  primary: '#931269',
};

const styles = StyleSheet.create({
  openButton: {
    minHeight: 46,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  openButtonText: {
    color: COLORS.text,
    fontSize: 14,
  },
  hint: {
    color: COLORS.muted,
    fontSize: 12,
    marginTop: 6,
  },
  modal: {
    flex: 1,
    backgroundColor: COLORS.background,
    padding: 16,
    gap: 12,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 44,
  },
  closeButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 20,
    backgroundColor: COLORS.surface,
  },
  title: {
    color: COLORS.text,
    fontSize: 18,
    fontWeight: '700',
  },
  headerSpacer: {
    width: 40,
  },
  map: {
    flex: 1,
    minHeight: 280,
    overflow: 'hidden',
    borderRadius: 14,
  },
  confirmButton: {
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    backgroundColor: COLORS.primary,
  },
  disabledButton: {
    opacity: 0.5,
  },
  confirmText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
});
