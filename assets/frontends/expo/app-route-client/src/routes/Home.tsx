/**
 * The one screen this skeleton ships, and the one call it makes.
 *
 * It exists to prove the whole path end to end — app, dev server or ingress, service, published contract,
 * typed client — so that a first slice starts from a screen that is already talking to its own API rather
 * than from an unproven one. Delete it the moment the first actor-visible slice replaces it.
 *
 * ── Why the client is a prop ──────────────────────────────────────────────────────────────────────────
 * `HomeView` takes the client it should use, and `home-screen.tsx` is the wiring that builds the real
 * one. That seam is what lets the test drive every state — checking, answered, unreachable — with a plain
 * object it writes itself, rather than replacing a module with a mocking framework; and it keeps Expo's
 * configuration, which needs a device or a bundler to import, out of anything a test renders.
 *
 * ── Why this path ────────────────────────────────────────────────────────────────────────────────────
 * `__STATUS_PATH__` is what this project's service publishes and this app can actually reach: the dev
 * server forwards `/api` to the service, and a deployment routes the same prefix there. The path is typed
 * — it has to be one the published contract names — so a route that is renamed in the service stops this
 * file from compiling instead of failing on somebody's phone.
 */

import type { ApiClient } from '__API_CLIENT__';
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { styles } from '../styles/base';

// The path the panel reports on — a constant, so the prose below reads the same at any length of it.
const statusPath = '__STATUS_PATH__';

/** What the panel is showing: the call has not finished, it answered, or nothing was reachable. */
export type Reachability =
  | { state: 'checking' }
  | { state: 'answered'; body: string }
  | { state: 'failed'; reason: string };

export function HomeView({ client }: { client: ApiClient }) {
  const [reachability, setReachability] = useState<Reachability>({ state: 'checking' });

  useEffect(() => {
    let live = true;
    void client
      .get(statusPath)
      .then((body) => {
        if (live) {
          setReachability({ state: 'answered', body: JSON.stringify(body) });
        }
      })
      .catch((error: unknown) => {
        if (live) {
          setReachability({
            state: 'failed',
            reason: error instanceof Error ? error.message : 'unknown',
          });
        }
      });
    return () => {
      live = false;
    };
  }, [client]);

  return (
    <View style={styles.panel}>
      <Text role="heading" aria-level={2} style={styles.heading}>
        Ready
      </Text>
      <Text style={styles.text}>
        This screen, the styles it uses and the call below are the walking skeleton. Replace them
        with the first actor-visible slice; keep the shape.
      </Text>
      <Text role="heading" aria-level={3} style={styles.subheading}>
        This project&apos;s API
      </Text>
      <Text style={styles.text}>
        <Text style={styles.code}>{statusPath}</Text>, through the typed client generated from the
        service&apos;s published contract.
      </Text>
      {reachability.state === 'checking' && (
        <Text role="status" style={styles.statusChecking}>
          Asking the service…
        </Text>
      )}
      {reachability.state === 'answered' && (
        <Text role="status" style={styles.statusOk}>
          The service answered <Text style={styles.code}>{reachability.body}</Text>
        </Text>
      )}
      {reachability.state === 'failed' && (
        <Text role="status" style={styles.statusFailed}>
          The service could not be reached: {reachability.reason}
        </Text>
      )}
    </View>
  );
}
