MINOR

**A project may be given an Expo app: one React Native app for Android, iOS and the browser.**
`slipwai generate --frontend expo` writes `apps/web` as an Expo and Expo Router app in TypeScript. slipwai treats
it as its browser app, since Expo serves and exports the same tree for the web: `make dev-web` starts Expo's
dev server, which forwards `/api` to the service as Vite's does, and the app's `build` script writes the static
web export. The Android and iOS apps come from the same tree with `npm --workspace apps/web run android` and
`run ios`. The shell, the one screen that calls the service, the two flag readers and the typed client are the
ones `react-vite` has, written in React Native, and `make verify` gates them with Biome, `tsc` and Vitest over
the app as a browser renders it. A device in development reaches the service through the dev server, and an
installed build is told its address when it is built, as `API_PUBLIC_ORIGIN`.

Not in this release: the external login in the app, a design page, route and flag discovery in Try it, and
anything that builds, signs or ships a native app. Nothing here runs the app on a device or an emulator.
`react-vite` and every project already generated are unchanged.
