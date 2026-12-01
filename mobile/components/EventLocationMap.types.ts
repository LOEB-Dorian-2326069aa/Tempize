export type EventCoordinates = {
  latitude: number;
  longitude: number;
};

export type EventLocationMapProps = {
  initialLocation: EventCoordinates;
  selectedLocation: EventCoordinates | null;
  onSelect: (coordinates: EventCoordinates) => void;
};
