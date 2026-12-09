/**
 * The seed door: append the events a slice's `try-it.json` *gives*, through this service's own store port.
 *
 * `make seed-<service> FILE=<json>` runs this. The file is a list of `{ "stream", "event", "data" }`, the
 * events a story needs that the slice which would have written them has not been built yet — a view seeded
 * to a state so a person can judge it before its producers exist. They go in the way every event goes in:
 * through the event-store port, at the stream's current version, each with the context a system actor
 * writes. Never through an HTTP route — this is a process that opens the log's own file, and the app
 * serves no door.
 *
 * **A replay records nothing twice**, and **a given may seal fields** under a key of the product's own
 * through the project's `scripts/seed-seal.ts`: `scripts/seed-given.ts` says how both work.
 *
 * **It opens the file the app opens.** `EVENT_STORE_PATH` is read the way `src/config.ts` reads it, with
 * the same default, from this workspace's directory — which is where `make dev` starts the app. The app
 * may be running: SQLite's write-ahead log lets a second process append, and this waits a few seconds for
 * the write lock rather than failing on a save the app is in the middle of.
 */
import { randomUUID } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import {
  openSqliteEventStore,
  type SqliteEventStore,
} from '../src/adapters/driven/event-store-sqlite.js';
import { type Given, parse, type Sealer, type SealHook, seedGiven } from './seed-door-sqlite.js';

/** How long this waits for the app to finish a save of its own, in milliseconds. */
const BUSY_TIMEOUT = 5000;

/** The project's sealing hook, compiled beside this file; `undefined` where the project has none. */
async function hook(store: SqliteEventStore): Promise<Sealer | undefined> {
  const where = new URL('./seed-seal.js', import.meta.url);
  if (!existsSync(fileURLToPath(where))) return undefined;
  const loaded = (await import(where.href)) as { seal?: unknown };
  if (typeof loaded.seal !== 'function')
    throw new Error('scripts/seed-seal.ts exports no `seal(request, database)`');
  const seal = loaded.seal as SealHook;
  return (request) => seal(request, store.session.database);
}

async function main(): Promise<number> {
  const path = process.argv[2];
  if (path === undefined) {
    process.stderr.write(
      'seed: give the file of events to append — make seed-<service> FILE=<json>\n',
    );
    return 1;
  }
  const given: readonly Given[] = parse(JSON.parse(readFileSync(path, 'utf8')), path);
  const location = process.env.EVENT_STORE_PATH ?? './events.sqlite3';
  const store = openSqliteEventStore(location);
  try {
    store.session.database.exec(`PRAGMA busy_timeout = ${BUSY_TIMEOUT}`);
    const sealer = given.some((one) => one.seal !== undefined) ? await hook(store) : undefined;
    const { appended, skipped } = await seedGiven(store, given, randomUUID(), sealer);
    process.stdout.write(
      `seed: ${appended} event(s) appended to ${location}, ${skipped} already there\n`,
    );
    return 0;
  } finally {
    store.close();
  }
}

main().then(
  (code) => {
    process.exitCode = code;
  },
  (failure: unknown) => {
    process.stderr.write(`seed: ${failure instanceof Error ? failure.message : String(failure)}\n`);
    process.exitCode = 1;
  },
);
