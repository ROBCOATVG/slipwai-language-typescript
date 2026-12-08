/**
 * Where the app starts: the shell, around whichever screen the address names.
 *
 * Expo Router finds a screen by its file: `src/app/index.tsx` is `/`, `src/app/orders.tsx` is `/orders`,
 * and this file wraps them all. A slice adds a screen by adding a file here that renders a component
 * from `src/`, and a link to it below.
 *
 * This file and the others in `src/app/` are wiring and nothing else: they hand the shell and each screen
 * what Expo knows — the router's links, the build's configuration (`src/runtime.ts`) — so that everything
 * with a decision in it lives outside this directory, where a test can render it.
 */
import { Link, Slot } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';
import { loadFlags } from '../flags';
import { runtime } from '../runtime';
import { Shell } from '../Shell';
import { styles } from '../styles/base';

// One loader for the life of the app. Built here rather than inside the component, because a new function
// on every render is a new effect on every render, and that is a load loop.
const load = () => loadFlags(runtime);

export default function Layout() {
  return (
    // The notch, the status bar and the home indicator are the device's; the shell starts inside them.
    <SafeAreaView style={styles.shell}>
      <StatusBar style="dark" />
      <Shell
        title="__PROJECT_NAME__"
        load={load}
        nav={
          <Link href="/" style={styles.navLink}>
            Overview
          </Link>
        }
      >
        <Slot />
      </Shell>
    </SafeAreaView>
  );
}
