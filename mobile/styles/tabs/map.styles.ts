import type { CSSProperties } from 'react';
import { StyleSheet } from 'react-native';
import { Colors, Spacing, Radius, Shadows } from '../../constants/theme';

export const webMapStyle: CSSProperties = {
  border: 'none',
  width: '100%',
  height: '100%',
};

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  mapArea: {
    flex: 1,
    position: 'relative',
  },
  map: {
    flex: 1,
  },
  recenterButton: {
    position: 'absolute',
    right: Spacing.lg,
    bottom: 84,
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.prune,
    ...Shadows.subtle,
  },
  radiusCard: {
    position: 'absolute',
    left: Spacing.lg,
    right: Spacing.lg,
    bottom: Spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.light.surface,
    paddingVertical: Spacing.md,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.contour,
    ...Shadows.subtle,
  },
  radiusText: {
    color: Colors.encre,
    fontSize: 13,
    fontWeight: '500',
  },
});
