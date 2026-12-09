/**
 * The seed door's logic, and what this service's sealing hook is handed: the Postgres pool.
 *
 * Everything the door does with a list of givens is in `scripts/seed-given.ts`, written against the
 * event-store port. This file hands it on under the name it has always had, and adds the one type that
 * names the durable store, so a project's `scripts/seed-seal.ts` reads as it did.
 */
import type { Pool } from 'pg';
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

/** What `scripts/seed-seal.ts` exports as `seal`: the pool is the durable store's, where the keys live. */
export type SealHook = (request: SealRequest, pool: Pool) => Promise<Sealed>;
