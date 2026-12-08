/**
 * The shell and the few shapes every screen is made of, built from `tokens.ts`.
 *
 * React Native has no stylesheet a page inherits from, so this is the nearest thing: one object, imported
 * where it is used. A screen that needs a shape this does not have adds it here when a second screen
 * would use it, and beside itself — from the same tokens — when it would not.
 */
import { StyleSheet } from 'react-native';
import { color, measure, radius, space, type } from './tokens';

export const styles = StyleSheet.create({
  shell: { flex: 1, backgroundColor: color.page },
  header: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: space.md,
    paddingHorizontal: space.md,
    paddingVertical: space.sm,
    backgroundColor: color.surface,
    borderBottomWidth: 1,
    borderBottomColor: color.border,
  },
  title: { ...type.title, color: color.text },
  nav: { flexDirection: 'row', gap: space.md, flexGrow: 1 },
  navLink: { ...type.body, color: color.accent },
  account: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  main: {
    flex: 1,
    width: '100%',
    maxWidth: measure,
    alignSelf: 'center',
    padding: space.md,
    gap: space.md,
  },
  footer: {
    paddingHorizontal: space.md,
    paddingVertical: space.sm,
    borderTopWidth: 1,
    borderTopColor: color.border,
  },
  panel: {
    gap: space.sm,
    padding: space.md,
    backgroundColor: color.surface,
    borderWidth: 1,
    borderColor: color.border,
    borderRadius: radius.panel,
  },
  heading: { ...type.heading, color: color.text },
  subheading: { ...type.subheading, color: color.text },
  text: { ...type.body, color: color.text },
  muted: { ...type.small, color: color.muted },
  code: { fontFamily: 'monospace' },
  statusChecking: { ...type.body, color: color.muted },
  statusOk: { ...type.body, color: color.ok },
  statusFailed: { ...type.body, color: color.failed },
});
