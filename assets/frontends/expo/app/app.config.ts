/**
 * What Expo builds this app from: its name, how its routes are found, and what it is told at build time.
 *
 * Code rather than `app.json`, because two of its values are read from the environment when the dev
 * server starts or a build runs, and handed to the app as `extra` (`src/runtime.ts` reads them back).
 *
 * ── The flags ─────────────────────────────────────────────────────────────────────────────────────────
 * A project with nowhere to deploy keeps a feature flag in the repository's one `.env`, two levels up,
 * as `VITE_FLAG_<KEY>` — the name every part of this project's tooling writes, whatever bundles the app.
 * Expo inlines only `EXPO_PUBLIC_` keys by itself, so the flags are gathered here instead: from that
 * file, and then from the environment, which is how `scripts/agents/try_it.py` turns one on for a run.
 * Nothing else in `.env` is copied, secrets included.
 *
 * ── Where the service is, for an installed app ────────────────────────────────────────────────────────
 * In a browser the app fetches `/api/...` relatively, and on a device in development it asks the dev
 * server, which forwards (`metro.config.js`). An app installed from a build has neither, so the build is
 * told the service's public address: `API_PUBLIC_ORIGIN=https://api.example.com`.
 *
 * ── Before the first native build ─────────────────────────────────────────────────────────────────────
 * `expo run:android` and `expo run:ios` need `android.package` and `ios.bundleIdentifier`, which are
 * yours to choose and permanent once an app is in a store. Expo asks for them when they are missing.
 */
import { readFileSync } from 'node:fs';
import type { ExpoConfig } from 'expo/config';

const FLAG = /^VITE_FLAG_[A-Z0-9_]+$/;

/** The `KEY=value` lines of the repository's `.env`, or none where there is no such file. */
function repositoryEnvironment(): Record<string, string> {
  let text: string;
  try {
    text = readFileSync(`${__dirname}/../../.env`, 'utf8');
  } catch {
    return {};
  }
  const found: Record<string, string> = {};
  for (const line of text.split(/\r?\n/)) {
    const [, key, value] = /^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/.exec(line) ?? [];
    if (key !== undefined && value !== undefined) {
      found[key] = value.replace(/^(['"])(.*)\1$/, '$2');
    }
  }
  return found;
}

function flags(): Record<string, string> {
  const found: Record<string, string> = {};
  for (const [key, value] of Object.entries({ ...repositoryEnvironment(), ...process.env })) {
    if (FLAG.test(key) && typeof value === 'string') {
      found[key] = value;
    }
  }
  return found;
}

const config: ExpoConfig = {
  name: '__PROJECT_NAME__',
  slug: '__PROJECT_NAME__',
  version: '0.1.0',
  // What a link into the installed app starts with: `__PROJECT_NAME__://`.
  scheme: '__PROJECT_NAME__',
  userInterfaceStyle: 'light',
  // One page and client-side routes, which is what a static host with a fallback serves.
  web: { bundler: 'metro', output: 'single' },
  plugins: ['expo-router'],
  extra: {
    flags: flags(),
    apiOrigin: process.env.API_PUBLIC_ORIGIN ?? '',
  },
};

export default config;
