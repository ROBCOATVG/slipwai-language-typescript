/**
 * The shell every screen is inside.
 *
 * ── Why there is a shell at all ───────────────────────────────────────────────────────────────────────
 * A first slice demonstrated on a bare screen gets feedback about the screen. Header, main and footer,
 * styled from `src/styles/`, mean the first thing anybody sees is an app — and the slice is what is being
 * looked at. It is deliberately generic: a baseline to react to, not a design. `src/styles/tokens.ts`
 * holds every value it is made of.
 *
 * ── Why the flags are awaited here ────────────────────────────────────────────────────────────────────
 * `flagEnabled` answers off until it has been told otherwise, so rendering a gated screen before the flags
 * arrive shows every gated feature in its off state and then changes its mind. Waiting here is that
 * guarantee where it is needed: the shell paints immediately, and only the routed content waits.
 * `loadFlags` never rejects, so the wait is bounded by one request either way.
 *
 * ── Why what it needs is handed to it ─────────────────────────────────────────────────────────────────
 * The navigation and the flags come from Expo — the router's links, the build's configuration — and a
 * module that imports those needs a device or a bundler to load. So `src/app/_layout.tsx` passes them in,
 * and this file is plain React Native: a test renders it with a link and a loader it writes itself.
 */
import { type ReactNode, useEffect, useState } from 'react';
import { Text, View } from 'react-native';

import { type FlagSource, setFlagSource } from './flags';
import { styles } from './styles/base';

/**
 * Hand this app its flags, once, and say when that has happened.
 *
 * `setFlagSource` is module state rather than a context on purpose (`src/flags.ts` says why), so this
 * returns a boolean rather than the flags themselves: a slice asks `flagEnabled('checkout-v2')` wherever
 * it needs to, and nothing has to be threaded through the tree.
 */
export function useFlagsLoaded(load: () => Promise<FlagSource>): boolean {
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    let live = true;
    void load().then((source) => {
      setFlagSource(source);
      if (live) {
        setLoaded(true);
      }
    });
    // React runs an effect twice in development under StrictMode. Setting state on an unmounted
    // component is the warning that follows, and this is the two lines that avoid it.
    return () => {
      live = false;
    };
  }, [load]);
  return loaded;
}

/** What an address with no screen shows, and every address in a project with no API to show yet. */
export function NothingYet() {
  return (
    <Text role="status" style={styles.muted}>
      Nothing is here yet.
    </Text>
  );
}

export interface ShellProps {
  title: string;
  /** The links between sections, as the router renders them. */
  nav: ReactNode;
  /** Where the flags come from. One function for the life of the app: a new one is a new load. */
  load: () => Promise<FlagSource>;
  children: ReactNode;
}

export function Shell({ title, nav, load, children }: ShellProps) {
  const flagsLoaded = useFlagsLoaded(load);
  return (
    <View style={styles.shell}>
      <View role="banner" style={styles.header}>
        <Text role="heading" aria-level={1} style={styles.title}>
          {title}
        </Text>
        <View role="navigation" aria-label="Sections" style={styles.nav}>
          {nav}
        </View>
        {/* Empty on purpose: a feature that has account controls (sign-in) renders them here. */}
        <View style={styles.account} />
      </View>
      <View role="main" style={styles.main}>
        {flagsLoaded ? (
          children
        ) : (
          <Text role="status" style={styles.muted}>
            Loading…
          </Text>
        )}
      </View>
      <View role="contentinfo" style={styles.footer}>
        <Text style={styles.muted}>{title}</Text>
      </View>
    </View>
  );
}
