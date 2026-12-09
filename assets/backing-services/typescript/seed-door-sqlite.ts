/**
 * The seed door's logic, and what this service's sealing hook is handed: the SQLite database.
 *
 * Everything the door does with a list of givens is in `scripts/seed-given.ts`, written against the
 * event-store port. This file hands it on, and adds the one type that names the durable store: a project
 * that seals fields writes `scripts/seed-seal.ts` exporting `seal(request, database)`.
 */
import type { DatabaseSync } from 'node:sqlite';
import type { Sealed, SealRequest } from './seed-given.js';

export {
  type Given,
  identity,
  parse,
  type Seal,
  type Sealed,
  sealedCause,
  type Sealer,
  type SealRequest,
  type Seeded,
  seedGiven,
} from './seed-given.js';

/** What `scripts/seed-seal.ts` exports as `seal`: the database is the event log's, where the keys live. */
export type SealHook = (request: SealRequest, database: DatabaseSync) => Promise<Sealed>;
