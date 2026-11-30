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
    textAlign: 'center',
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
  textAreaWrapper: {
    height: 96,
    alignItems: 'flex-start',
    paddingVertical: Spacing.sm,
  },
  inputIcon: {
    marginRight: Spacing.sm,
  },
  input: {
    flex: 1,
    color: Colors.encre,
    fontSize: Typography.body,
  },
  textArea: {
    textAlignVertical: 'top',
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
  primaryButtonText: {
    color: Colors.white,
    fontSize: Typography.action,
    fontWeight: Typography.bold,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: Spacing.sm,
    marginBottom: Spacing.md,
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
});
