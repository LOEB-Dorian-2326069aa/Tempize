import { StyleSheet } from 'react-native';
import { Colors, Spacing, Typography, Radius, Shadows } from '../../constants/theme';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.xl,
  },
  header: {
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  logoContainer: {
    width: 96,
    height: 96,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  logo: {
    width: 150,
    height: 150,
  },
  title: {
    fontSize: Typography.screenTitle,
    fontWeight: Typography.bold,
    color: Colors.prune,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: Typography.body,
    color: Colors.secondaire,
    textAlign: 'center',
    marginTop: Spacing.xs,
    maxWidth: 280,
    lineHeight: 21,
  },
  form: {
    gap: Spacing.md,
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
  },
  errorText: {
    color: Colors.erreur,
    fontSize: Typography.meta,
    flex: 1,
  },
  inputGroup: {
    gap: Spacing.xs,
  },
  label: {
    color: Colors.encre,
    fontSize: Typography.meta,
    fontWeight: Typography.medium,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.surface,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.contour,
    paddingHorizontal: Spacing.md,
    height: 54,
  },
  inputIcon: {
    marginRight: Spacing.sm,
  },
  input: {
    flex: 1,
    color: Colors.encre,
    fontSize: Typography.body,
  },
  eyeIcon: {
    padding: Spacing.xs,
  },
  primaryButton: {
    backgroundColor: Colors.prune,
    height: 54,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: Spacing.xs,
    ...Shadows.subtle,
  },
  disabledButton: {
    opacity: 0.6,
  },
  primaryButtonText: {
    color: Colors.white,
    fontSize: Typography.action,
    fontWeight: Typography.bold,
  },
  separator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    marginVertical: Spacing.xs,
  },
  separatorLine: {
    flex: 1,
    height: 1,
    backgroundColor: Colors.contour,
  },
  separatorText: {
    color: Colors.secondaire,
    fontSize: Typography.meta,
  },
  googleButton: {
    height: 54,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.contour,
    backgroundColor: Colors.light.surface,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
  },
  googleButtonText: {
    color: Colors.encre,
    fontSize: Typography.action,
    fontWeight: Typography.medium,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: Spacing.sm,
  },
  footerText: {
    color: Colors.secondaire,
    fontSize: Typography.body,
  },
  linkText: {
    color: Colors.prune,
    fontSize: Typography.body,
    fontWeight: Typography.bold,
  },
  skipButton: {
    alignItems: 'center',
    marginTop: Spacing.md,
    paddingVertical: 8,
  },
  skipText: {
    color: Colors.secondaire,
    fontSize: Typography.meta,
  },
});
