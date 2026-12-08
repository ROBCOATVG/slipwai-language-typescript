import { configDefaults, defineConfig } from 'vitest/config';

// A session slipwai's captain started is told its share of this machine's cores, because several slices
// testing at once would otherwise each start a worker per core. Unset, as in a person's own run, the
// default stands.
const workers = Number.parseInt(process.env.SLIPWAI_TEST_WORKERS ?? '', 10);

export default defineConfig({
  resolve: {
    // The component tests render what a browser renders: `react-native` resolved to React Native for
    // Web, which is what Expo does for the web build, into jsdom. That is every screen's logic and its
    // accessible structure; how a screen looks on a device is seen on a device. A module that needs a
    // phone to import — anything from `expo-*` — is kept to the wiring (`src/runtime.ts`, `src/app/`,
    // `*-screen.tsx`), so what is tested never imports one.
    alias: [{ find: /^react-native$/, replacement: 'react-native-web' }],
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./tests/setup.ts'],
    ...(workers > 0 ? { maxWorkers: workers } : {}),
    // A mutation run copies this app into `.stryker-tmp/sandbox-*/` and runs the suite there, and a run
    // started beside it would discover those copies as tests of their own.
    exclude: [...configDefaults.exclude, '**/.stryker-tmp/**'],
  },
});
