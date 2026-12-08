# Changelog

No releases yet. Release notes are recorded here newest first, one entry per released version; the entry being
written is `changelog.d/`.

## 1.3.0 — MINOR

**A story's given may seal its fields, so a product that encrypts personal data can be seeded.** A product
that seals personal fields under a per-workspace key (the crypto-shredding pattern) could not be given those
events at all: a given is plain JSON, and the folds refuse a plain email where a sealed one belongs, so the
screens behind such an event were proven only by tests and never walked from seeded state. A given may now
say `"seal": { "key": "<whose key>", "fields": ["email"] }` with those fields in plain text. The seed door
hands them to the project's own `scripts/seed-seal.ts`, which exports `seal(request, pool)`: it finds or
mints the key named and returns each field sealed the way the product seals it. This package does not know
the project's cryptography, so the hook is the project's. A given that seals with no hook is refused, and so
is a hook that hands back a field unchanged or leaves it out. Nothing is appended in plain text. A sealed
given is still recorded once, however often it is replayed: its identity is the hash of the given as
written, carried as the event's `causation_id`, because sealing the same text twice gives different
ciphertext. The door's logic moved to `scripts/seed-door.ts`, with a suite on the in-memory store in
`tests/seed/seed-door.test.ts`. Plain givens work as before.

**Catch-up:** `slipwai language upgrade typescript`, then `slipwai migrate`. The service gains
`scripts/seed-door.ts` and its test, and `scripts/seed.ts` is replaced. A project that seals fields writes
`scripts/seed-seal.ts` against `SealHook` from `scripts/seed-door.ts`, for example by calling its own key
store and field cipher.

**The browser app takes a sign-in handed to it, so the board's Try it card can open it already signed in.**
The card told a person who to sign in as and gave a password to type, and the app then sent the browser to
the sign-in server Try it runs beside it. On a board somebody hosts, that server is on another machine and
the browser cannot reach it, so a product with sign-in could not be tried at all. The board now asks the
project for one example person's tokens and opens the app with them in the address's fragment, and the
`users-keycloak` feature's new `src/auth/handed.ts` keeps them the way the client library keeps a sign-in
it fetched. The tokens are real ones for the app's own realm and client, and the service checks them as it
checks any other; a sign-in for another realm or client is not kept. The fragment is removed from the
address bar either way. It exists in a development build only: `import.meta.env.DEV` is a constant Vite
removes the code behind when it builds for deployment.

**Catch-up:** `slipwai language upgrade typescript`, then `slipwai migrate`. A browser app with external
users gains `src/auth/handed.ts` and its test, and `src/auth/users.tsx` is replaced. The board's side needs
a slipwai that has the Try it card's *Open as* links.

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

## 1.2.2 — PATCH

**CI proves this package against slipwai itself.** Its workflow installed the keel, called the shared release workflow and took the cloud target sources from `ROBCOATVG/slipwai`, a fork archived on 2026-10-17 and 244 commits behind `ROBCOATVG/slipwai`. All of them now come from `ROBCOATVG/slipwai`; where a commit is pinned, it is the same commit, which both repositories hold. Nothing the package does in a project changes.

## 1.2.1 — PATCH

**Every committed lock passes `npm audit`, so a generated project's gate does again.** `vitest` moves to 4.1.12,
`fastify` to 5.12.7 and the browser app's `vite` to 8.3.5, each past this week's advisories, and the typed
client's `openapi-typescript` to 7.13.0 — 6 reached `braces`, every version of which now has an advisory, and 7
does not depend on it. The generator calls the TypeScript compiler's JavaScript API, which the workspace's
TypeScript 7 does not have, so `packages/api-client` carries a TypeScript 5 of its own, nested beside it.
`scripts/regenerate-locks.py`, which the locks' comments always named, now exists: it moves every lock to the
pins and refuses to write one an audit still finds fault with.

**A browser app beside a service with no API passes its own gate.** With `--http none` the marked region took
the app's only route, leaving `Route` imported and unused and `Routes` empty, a blank line the formatter
refused in its test, and `vite.config.ts` using a `workers` it had cut the declaration of — so `make verify`
failed on lint, then format, then the type check. The shell now always has a catch-all route, the test's blank
line sits inside the region, and `workers` is declared outside it.

**Catch-up:** `slipwai language upgrade typescript`, then `slipwai migrate`; a project's locks and manifests
take the new pins, and `npm ci` installs them.

## 1.2.0 — MINOR

**A slice's story may be given its inputs, through the service's own seed door.** A service on the durable
store gains `scripts/seed.ts`, run by `make seed-<service> FILE=<json>`: it appends the events a slice's
`try-it.json` *gives* — the ones an unbuilt upstream slice would have written — through the event-store port,
at the stream's current version, as a system actor, with an identity hashed from stream, type and data so a
replay records nothing twice. With no `DATABASE_URL` it says so and exits 2. Never an HTTP route: the door
is a process with the store's credentials. slipwai's Try it runs it before a story's first step, and the
Demo rung's seed check runs it in the berth.

**Catch-up:** `slipwai language upgrade typescript`, then `slipwai migrate`; the service gains the script,
the `seed` npm script and the Makefile target. Until then a story's `given` is validated by `check-try` and
not applied, and Try it says *no seed door yet*.

**The service's test suite runs on its share of the machine's cores when slipwai's captain started the session.** Vitest starts a worker per core whatever else is running, so three slices testing at once on one machine asked for three machines: hr-test-2 at three berths on eighteen cores sat at a load of eighty, and a 20-second `make unit-service` took 280. `vitest.config.ts` now reads `SLIPWAI_TEST_WORKERS`, which the captain sets for every session it starts, into `maxWorkers`. Unset, as in a person's own run, vitest's default stands.

**The `react-vite` browser app ships in this package, because slipwai's keel no longer carries one.** Its files
moved from the keel's `assets/frontends/react-vite/` to this package's, beside the locks that already resolved
them, and `language.json` declares it in a `frontends` block — its label, capabilities, what each feature adds,
owns and depends on, the files carrying a marked region, and its styled baseline — which slipwai reads, and a
generated project's pruner reads too. Each variant tree is laid out like the app and every file carries the
same tokens, so a second frontend is a different tree rather than a change to the keel. A project generated
with it is byte for byte the project the keel generated before, apart from the pruner's own tables. CI also runs
conformance every night against the keel's `main`, so a keel change that breaks this package shows here first.

**Catch-up:** `slipwai language upgrade typescript` beside a keel with phase 17, then `slipwai migrate`; a
project's browser app is unchanged, and its `scripts/backing-services.py` gains the frontend's rows.

## 1.1.0 — MINOR

**A state-stored TypeScript service is generated whole.** A service on the `state` rung (`write-model: state`)
used to get only `health.ts`: its Fastify server, its OpenAPI export, its configuration and tracing, and the
repository behind it were declared for the event-sourced rung only, while the Makefile it was generated with still
ran `check-openapi` against a `src/openapi.ts` that was never written — so `make verify` failed from the first
commit. The state rung now has its own rows: a versioned repository port with memory, SQLite and PostgreSQL
adapters, `save-state`, the shared optimistic-concurrency contract (proved against real PostgreSQL pools, exactly
one winner), the PostgreSQL migration, and the Fastify transport, OpenAPI export and identity wiring the event rung
already had. Non-JSON state and impossible calendar instants are refused before anything is written.

**Event context is mandatory.** On the event rung, raising an event and both append boundaries now require the
event's context; store metadata is preserved, and existing SQL attribution is read without new history.

**Fastify is pinned to 5.12.5 and source-map-js to 1.2.2**, both security fixes.

**Catch-up.** A state-stored TypeScript project generated with 1.0.0 is missing its service files, and
`slipwai replay` keeps only the features whose files are on disk — so a replay alone prunes its PostgreSQL blocks
as removed. Put one PostgreSQL file in place first (`apps/<service>/migrations/001_states.js` from this package's
`assets/backing-services/typescript/migrations/`), replay, remove it, then merge the replay. On the event rung, code
the project wrote that raises an event without its context stops compiling until it passes one. Requires a core
with the service write-model protocol (slipwai 2.x from the per-service rung onward).

## 1.0.0

**TypeScript is now a language package of its own.** The TypeScript backend that was built into slipwai — its
service skeleton on Node, npm workspaces, Biome, `tsc` and Vitest, its event-store adapters, its Fastify transport,
identity wiring, mutation gate and committed package locks — lives here, with the history it had there, and slipwai
loads it from its language directory (`$SLIPWAI_LANGUAGES`, or `~/.slipwai/languages`). The projects it generates
are byte for byte those slipwai generated with TypeScript built in. It answers `npm_workspace`, so its services
share the project's one npm workspace with core's browser app: this package carries their committed locks, the
workspace locks for a TypeScript service beside a browser app, and the Biome configuration the workspace runs. It
declares the catalog schema it loads on, `core >=9.0,<10`, in `language.json`.

