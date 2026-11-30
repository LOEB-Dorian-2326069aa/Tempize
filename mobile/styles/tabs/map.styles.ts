import { StyleSheet } from 'react-native';
import { Colors, Spacing, Typography, Radius, Shadows } from '../../constants/theme';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  mapPlaceholder: {
    flex: 1,
    backgroundColor: '#E9E1E5',
    margin: Spacing.lg,
    borderRadius: Radius.xl,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pin1: { position: 'absolute', top: '30%', left: '45%' },
  pin2: { position: 'absolute', top: '55%', left: '25%' },
  pin3: { position: 'absolute', top: '40%', left: '65%' },
  mapOverlay: {
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: 'rgba(250,247,244,0.85)',
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.lg,
    borderRadius: Radius.lg,
  },
  mapIcon: {
    opacity: 0.3,
  },
  mapTitle: {
    fontSize: 18,
    fontWeight: Typography.bold,
    color: Colors.encre,
  },
  mapSub: {
    fontSize: Typography.body,
    color: Colors.secondaire,
    textAlign: 'center',
    lineHeight: 22,
  },
  infoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.md,
    backgroundColor: Colors.light.surface,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.contour,
    ...Shadows.subtle,
  },
  infoLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  infoIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: `${Colors.prune}10`,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoTitle: {
    fontSize: Typography.action,
    fontWeight: Typography.bold,
    color: Colors.encre,
  },
  infoSub: {
    fontSize: 12,
    color: Colors.secondaire,
    marginTop: 2,
  },
});
