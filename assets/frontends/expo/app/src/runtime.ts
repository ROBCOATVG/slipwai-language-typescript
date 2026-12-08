/**
 * What this app was told when it was built or started: its flags, and where its service is.
 *
 * The one module outside `src/app/` that asks Expo for anything, on purpose. `expo-constants` needs a
 * device or a bundler to import, so everything that reads from it takes what it needs as an argument
 * instead — `loadFlags(runtime)`, `originFor(...)` — and a test passes a plain object. Only the wiring
 * imports this file: the layout and each screen's `*-screen.tsx`.
 */
import Constants from 'expo-constants';
import { Platform } from 'react-native';
import { originFor } from './origin';

export interface Runtime {
  /** The `VITE_FLAG_<KEY>` values this app was built or started with (`app.config.ts`). */
  flags: Record<string, string | undefined>;
  /** What every address this app fetches starts with: empty in a browser (`origin.ts`). */
  apiOrigin: string;
}

const extra: { flags?: Record<string, string>; apiOrigin?: string } =
  Constants.expoConfig?.extra ?? {};

export const runtime: Runtime = {
  flags: extra.flags ?? {},
  apiOrigin: originFor(Platform.OS, extra.apiOrigin, Constants.expoConfig?.hostUri),
};
