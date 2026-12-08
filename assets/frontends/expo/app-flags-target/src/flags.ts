/**
 * Whether a feature flag is on — in this app, asked of the service that enforces it.
 *
 * One product flag has one name and one value on both sides of `/api`. The service reads it from its own
 * environment; this app asks the service, over `GET /api/flags`, and the two move together.
 *
 * ── Why this is a fetch and not a build-time value ────────────────────────────────────────────────────
 * A flag compiled into an app is a property of that build and not of the environment the app runs in,
 * which gives one flag two clocks: the service's moves in a restart, the app's only when it is built and
 * shipped again — and for an app installed from a store, that is a release. Asking the service removes
 * the second clock. There is one source of truth, and it is the service that enforces the flag anyway.
 *
 * ── Off is the answer to every question this cannot answer ────────────────────────────────────────────
 * `flagEnabled` is `true` only for the exact value `'on'`, the spelling the service answers with. A key
 * nothing set, a value this does not understand, a request that failed, a service that has not been asked
 * yet: all off. That is the direction that hides a feature rather than half-revealing one — a screen
 * inviting a person to do something the API will refuse.
 *
 * Failing closed is what makes the fetch safe to lose. `loadFlags` never rejects; a service that answers
 * badly leaves every flag off, and the app renders as it does with nothing released.
 *
 * ── The source is set once, at start ──────────────────────────────────────────────────────────────────
 * The shell awaits `loadFlags()` and calls `setFlagSource` before it renders a screen, so no screen paints
 * with flags it is about to change its mind about. Until then — and forever, in a test that does not set
 * one — the source is empty and every flag is off.
 *
 * Module state rather than a React context, deliberately. A context would mean a slice asked for a flag
 * through a hook, and `flagEnabled('checkout-v2')` is the one call shape the whole mechanism is built on:
 * `make check-flags` matches it to know a key is read, and `commands/drive.md` tells a slice to write it.
 */

/** Where this app's flags come from: a key in its one spelling, answered with the raw value or not. */
export interface FlagSource {
  value(key: string): string | undefined;
  snapshot(): Record<string, string>;
}

/** Flags held by key — what `loadFlags` builds, and what a test drives both paths with. */
export function fixedSource(values: Record<string, string | undefined>): FlagSource {
  return {
    value: (key) => values[key],
    snapshot: () =>
      Object.fromEntries(
        Object.entries(values).filter((entry): entry is [string, string] => entry[1] !== undefined),
      ),
  };
}

/** Every flag off, which is what this app answers before it has been told otherwise. */
export const noFlags: FlagSource = fixedSource({});

let current: FlagSource = noFlags;

/** Hand this app the flags it was given. Called once, by the shell, before the first screen renders. */
export function setFlagSource(source: FlagSource): void {
  current = source;
}

/**
 * Ask the service what this environment's flags are set to. Never rejects: every failure is no flags.
 *
 * @param runtime where the service is (`src/runtime.ts`): nothing in a browser, so `/api/flags` is this
 *   origin in every environment, and an address on a device
 * @param fetcher the `fetch` to use; a test passes its own
 */
export async function loadFlags(
  runtime: { apiOrigin: string },
  fetcher: typeof fetch = fetch,
): Promise<FlagSource> {
  try {
    const response = await fetcher(`${runtime.apiOrigin}/api/flags`, {
      headers: { accept: 'application/json' },
    });
    if (!response.ok) {
      return noFlags;
    }
    const body: unknown = await response.json();
    if (typeof body !== 'object' || body === null || Array.isArray(body)) {
      return noFlags;
    }
    const flags: Record<string, string> = {};
    for (const [key, value] of Object.entries(body)) {
      if (typeof value === 'string') {
        flags[key] = value;
      }
    }
    return fixedSource(flags);
  } catch {
    // A network failure, an abort, a body that is not JSON. Off is the safe answer to all of them.
    return noFlags;
  }
}

/**
 * `true` only for the exact value `'on'`. Anything else — `'off'`, a typo, nothing at all — is off.
 *
 * @param key the flag's name as `infra/service/flags.auto.tfvars` declares it, in one spelling
 * @param source where to read it from: what this app was given by default, `fixedSource` in a test
 */
export function flagEnabled(key: string, source: FlagSource = current): boolean {
  return source.value(key) === 'on';
}
