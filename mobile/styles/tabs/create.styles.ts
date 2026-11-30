import { StyleSheet } from 'react-native';
import { Colors, Spacing, Typography, Radius } from '../../constants/theme';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  scroll: { flex: 1 },
  content: {
    padding: Spacing.lg,
    gap: Spacing.lg,
    paddingBottom: Spacing.xxl,
  },
  fieldGroup: { gap: Spacing.sm },
  fieldGroupFlex: { flex: 1 },
  fieldRow: { flexDirection: 'row', gap: Spacing.md },
  label: {
    fontSize: Typography.action,
    fontWeight: Typography.bold,
    color: Colors.encre,
  },
  inputWrapper: {
    backgroundColor: Colors.light.surface,
    borderRadius: Radius.md,
    borderWidth: 1.5,
    borderColor: Colors.contour,
    paddingHorizontal: Spacing.md,
    height: 54,
    justifyContent: 'center',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  textareaWrapper: {
    height: 110,
    alignItems: 'flex-start',
    paddingVertical: Spacing.sm,
  },
  input: {
    fontSize: Typography.body,
    color: Colors.encre,
    fontWeight: Typography.medium,
  },
  inputPlaceholder: {
    flex: 1,
    fontSize: Typography.body,
    color: Colors.contour,
  },
  textarea: {
    flex: 1,
    height: 90,
  },
  fieldHint: {
    fontSize: 12,
    color: Colors.secondaire,
    marginTop: 2,
  },
  categoriesWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  catPill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: Radius.pill,
    borderWidth: 1.5,
    borderColor: Colors.contour,
    backgroundColor: Colors.light.surface,
  },
  catPillActive: {
    borderColor: Colors.prune,
    backgroundColor: `${Colors.prune}10`,
  },
  catPillText: {
    fontSize: 13,
    fontWeight: Typography.medium,
    color: Colors.secondaire,
  },
  catPillTextActive: {
    color: Colors.prune,
    fontWeight: Typography.bold,
  },
  accesSwitcher: {
    flexDirection: 'row',
    backgroundColor: Colors.contour,
    borderRadius: Radius.md,
    padding: 3,
    gap: 3,
  },
  accesBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: Radius.sm + 2,
  },
  accesBtnActive: { backgroundColor: Colors.prune },
  accesBtnText: {
    fontSize: 13,
    fontWeight: Typography.medium,
    color: Colors.secondaire,
  },
  accesBtnTextActive: {
    color: Colors.white,
    fontWeight: Typography.bold,
  },
  submitBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: Colors.prune,
    height: 54,
    borderRadius: Radius.md,
    marginTop: Spacing.sm,
  },
  submitBtnText: {
    fontSize: Typography.action,
    fontWeight: Typography.bold,
    color: Colors.white,
  },
});
