/**
 * Whether a feature flag is on — in this app, which is the only place this project has to ask.
 *
 * This project has nowhere to deploy (`--target none`), so there is no environment holding a flag and no
 * service to ask for one: the value comes with the app, gathered from the repository's `.env` (documented
 * by `.env.example` at the root) when the dev server starts or a build runs. `app.config.ts` does the
 * gathering and `src/runtime.ts` hands the result here.
 *
 * ── One flag, one name ────────────────────────────────────────────────────────────────────────────────
 * `checkout-v2` is read as `VITE_FLAG_CHECKOUT_V2` — upper-cased, dashes to underscores. `flagVariable` is
 * that transform, written here and nowhere else, because a hand-derived variable name is a typo waiting to
 * happen and a typo reads as *absent*, which reads as *off*: the feature never turns on and the flip
 * merely looks broken. The prefix is the one this project's tooling writes for a browser app's flag
 * whatever bundles it, and only keys carrying it are gathered, so nothing else in `.env` can leak in.
 *
 * ── The same shape a deployed project has ─────────────────────────────────────────────────────────────
 * A project with somewhere to deploy reads this file's counterpart, which asks its service over
 * `GET /api/flags` instead — because there a flag lives in the environment and the service is the one
 * enforcing it. The two export the same things, so the shell is identical in both and a slice always
 * writes `flagEnabled('checkout-v2')`. Only where the value comes from differs.
 *
 * ── Off is the answer to every question this cannot answer ────────────────────────────────────────────
 * `flagEnabled` is `true` only for the exact value `'on'`. `'off'`, a typo, nothing at all: all off. That
 * is the direction that hides a feature rather than half-revealing one.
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

/** The environment variable a flag's key is read from here: `checkout-v2` → `VITE_FLAG_CHECKOUT_V2`. */
export function flagVariable(key: string): string {
  return `VITE_FLAG_${key.toUpperCase().replace(/-/g, '_')}`;
}

/**
 * The flags this app was built or started with.
 *
 * Async only so that this file and its deployed counterpart have one shape; there is nothing to wait for
 * here, because the values arrived with the app.
 *
 * @param runtime what the app was told (`src/runtime.ts`), or a plain object in a test
 */
export async function loadFlags(runtime: {
  flags: Record<string, string | undefined>;
}): Promise<FlagSource> {
  const flags: Record<string, string> = {};
  for (const [variable, value] of Object.entries(runtime.flags)) {
    if (variable.startsWith('VITE_FLAG_') && typeof value === 'string') {
      flags[variable.slice('VITE_FLAG_'.length).toLowerCase().replace(/_/g, '-')] = value;
    }
  }
  return fixedSource(flags);
}

/**
 * `true` only for the exact value `'on'`. Anything else — `'off'`, a typo, nothing at all — is off.
 *
 * @param key the flag's name in one spelling
 * @param source where to read it from: what this app was given by default, `fixedSource` in a test
 */
export function flagEnabled(key: string, source: FlagSource = current): boolean {
  return source.value(key) === 'on';
}
