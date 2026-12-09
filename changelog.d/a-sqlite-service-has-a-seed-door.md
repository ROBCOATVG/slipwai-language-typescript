MINOR

**A service on SQLite has a seed door, so a story's given events can be loaded into it.** The door came only
with Postgres, and a project on the embedded store could not seed a slice whose story gives events that
nothing built yet writes: such a slice could not prove its story and could not merge. `scripts/seed-sqlite.ts`
now arrives with SQLite, run by the `seed:sqlite` script. It opens the file the app opens, named by
`EVENT_STORE_PATH`, and appends through the event-store port as the Postgres door does; the app may be
running while it does. The Makefile's `seed-<service>` target for it comes from slipwai's core, from the
release that reads a store's own door.

**Two saves that begin at the same moment no longer tangle in the SQLite store.** The store counted open
units of work on its one connection, so a save that began while another was open joined it as if nested.
A service with two timers failed one of them at every start with `no such savepoint: uow_2`, and a rollback
of either save could undo the other. A save begun outside any other now waits its turn; only work called
from inside a save nests in it.

**Catch-up.** `slipwai migrate` brings `scripts/seed-sqlite.ts`, `scripts/seed-door-sqlite.ts` and the
`seed:sqlite` script to a service on SQLite, and replaces `event-store-sqlite.ts`. Every event-sourced service
gains `scripts/seed-given.ts`, the door's logic, with its suite in `tests/seed/seed-given.test.ts`. On Postgres
`scripts/seed-door.ts` still exports everything it did, so a project's `scripts/seed-seal.ts` needs no change;
`tests/seed/seed-door.test.ts` is no longer laid down and may be deleted.
