import { StyleSheet, Platform } from 'react-native';
import { Colors, Spacing, Typography, Radius, Shadows } from '../../constants/theme';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: Spacing.lg,
    paddingTop: Platform.OS === 'ios' ? 54 : 32,
    paddingBottom: Spacing.xl,
    justifyContent: 'space-between',
  },
  header: {
    marginBottom: Spacing.lg,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.light.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.contour,
    marginBottom: Spacing.md,
  },
  brandHeader: {
    alignItems: 'center',
  },
  logoContainer: {
    width: 70,
    height: 70,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  logo: {
    width: 90,
    height: 90,
  },
  stepBadge: {
    color: Colors.prune,
    fontSize: Typography.meta,
    fontWeight: Typography.bold,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    marginBottom: Spacing.xs,
  },
  title: {
    fontSize: Typography.screenTitle,
    fontWeight: Typography.bold,
    color: Colors.prune,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: Typography.body,
    color: Colors.secondaire,
    marginTop: Spacing.xs,
    lineHeight: 21,
    textAlign: 'center',
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: `${Colors.erreur}10`,
    borderWidth: 1,
    borderColor: `${Colors.erreur}40`,
    padding: Spacing.md,
    borderRadius: Radius.md,
    marginBottom: Spacing.md,
  },
  errorText: {
    color: Colors.erreur,
    fontSize: Typography.meta,
    flex: 1,
  },
  tagsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginVertical: Spacing.md,
  },
  tagChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.surface,
    borderWidth: 1,
    borderColor: Colors.contour,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.pill,
  },
  selectedTagChip: {
    backgroundColor: Colors.prune,
    borderColor: Colors.prune,
  },
  checkIcon: {
    marginRight: Spacing.xs,
  },
  tagText: {
    color: Colors.encre,
    fontSize: Typography.body,
    fontWeight: Typography.medium,
  },
  selectedTagText: {
    color: Colors.white,
    fontWeight: Typography.bold,
  },
  footer: {
    gap: Spacing.md,
    marginTop: Spacing.lg,
    alignItems: 'center',
  },
  finishButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.prune,
    height: 54,
    width: '100%',
    borderRadius: Radius.md,
    ...Shadows.subtle,
  },
  disabledButton: {
    opacity: 0.6,
  },
  finishButtonText: {
    color: Colors.white,
    fontSize: Typography.action,
    fontWeight: Typography.bold,
  },
  hintText: {
    color: Colors.secondaire,
    fontSize: Typography.meta,
    textAlign: 'center',
  },
});
