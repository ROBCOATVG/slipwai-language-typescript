/**
 * The one screen this skeleton ships, and the one call it makes.
 *
 * It exists to prove the whole path end to end — app, dev server or ingress, service — so that a first
 * slice starts from a screen that is already talking to its own API rather than from an unproven one.
 * Delete it the moment the first actor-visible slice replaces it.
 *
 * ── Why this fetches by hand ──────────────────────────────────────────────────────────────────────────
 * This project's transport publishes no API document, so there is nothing to generate a typed client from
 * and there is no `packages/api-client`. What that costs is visible right here: `Answer` is
 * `Record<string, unknown>`, because the honest thing to say about a response shape nobody declared is
 * that it is JSON — and a field read off it is a field the compiler cannot check. A project whose service
 * published a contract would have those fields typed from it, and a route renamed in the service would
 * stop this file compiling instead of failing in front of somebody.
 *
 * ── Why the fetch and the origin are props ────────────────────────────────────────────────────────────
 * `HomeView` takes the `fetch` it should use and where the service is, and `home-screen.tsx` is the
 * wiring that passes the real ones. That seam is what lets the test drive every state — checking,
 * answered, unreachable — with a plain function it writes itself, rather than replacing a module with a
 * mocking framework; and it keeps Expo's configuration, which needs a device or a bundler to import, out
 * of anything a test renders.
 */
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { styles } from '../styles/base';

// The path the panel reports on — a constant, so the prose below reads the same at any length of it.
const statusPath = '__STATUS_PATH__';

/**
 * What `__STATUS_PATH__` answers, as much as this project can say about it without inventing anything.
 * Narrow it to the fields the service actually returns once you have read them off the service — and
 * prefer publishing a document and generating this instead.
 */
export type Answer = Record<string, unknown>;

/** What the panel is showing: the call has not finished, it answered, or nothing was reachable. */
export type Reachability =
  | { state: 'checking' }
  | { state: 'answered'; body: string }
  | { state: 'failed'; reason: string };

export function HomeView({ fetcher, origin }: { fetcher: typeof fetch; origin: string }) {
  const [reachability, setReachability] = useState<Reachability>({ state: 'checking' });

  useEffect(() => {
    let live = true;
    const answer = async (): Promise<string> => {
      const response = await fetcher(`${origin}${statusPath}`, {
        headers: { accept: 'application/json' },
      });
      if (!response.ok) {
        throw new Error(`${statusPath} answered ${response.status}`);
      }
      return JSON.stringify((await response.json()) as Answer);
    };
    void answer()
      .then((body) => {
        if (live) {
          setReachability({ state: 'answered', body });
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
  }, [fetcher, origin]);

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
        <Text style={styles.code}>{statusPath}</Text>, fetched by hand: this project&apos;s
        transport publishes no API document, so there is no typed client to call it through.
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
