/**
 * A sign-in handed to this app instead of asked for: how the board's Try it card opens the app already
 * signed in as one of its example people.
 *
 * Try it runs this app beside a throwaway sign-in server, on the machine the board is on. A person trying
 * a slice did not come to try the sign-in page, and on a board somebody hosts their browser cannot reach
 * that server at all: `localhost` there is the person's own machine. So the board signs in for them — the
 * project's `scripts/agents/try_it.py session <who>` asks the server for that person's tokens — and opens
 * this app with them in the address's fragment: `#handed-sign-in=<base64url of JSON>`. A browser sends a
 * fragment to no server and writes it to no log.
 *
 * ── What this is not ──────────────────────────────────────────────────────────────────────────────────
 * It is not a way round sign-in. The tokens are real ones from the realm this app is configured for, and
 * the service checks each of them exactly as it checks any other: signature, issuer, audience, expiry.
 * What is skipped is only the redirect that would have fetched them.
 *
 * And it is not in a production build. `takeHanded` returns at once unless `import.meta.env.DEV` is
 * true, and Vite replaces that with a constant when it builds, so the code below it is removed from the
 * bundle a deployment serves. An address anybody can send that signs the opener in as somebody is a
 * session-fixation hole anywhere real people sign in; on a dev server the only accounts are the example
 * people, whose passwords are printed on the same card.
 *
 * ── What is checked before it is kept ─────────────────────────────────────────────────────────────────
 * The issuer and the client the tokens name must be the ones this app is configured with. A sign-in for
 * another realm or another client is not this app's, and storing it would show a signed-in header over a
 * service that refuses every request.
 *
 * The fragment is removed from the address bar whether or not it was kept, so a reload does not take it
 * twice and a copied address does not carry a token.
 */
import { User, type UserManager, type UserProfile } from 'oidc-client-ts';

/** What the fragment is called. The board's `try_as.py` writes the same name. */
export const FRAGMENT = 'handed-sign-in';

/** What the project's script prints for one person: their tokens and what the client would have kept. */
export interface Handed {
  issuer: string;
  client_id: string;
  access_token: string;
  id_token?: string;
  refresh_token?: string;
  token_type?: string;
  scope?: string;
  profile?: Record<string, unknown>;
  expires_at?: number;
}

/** The sign-in a fragment carries, or null: no such fragment, not base64url, not JSON, or no token in it. */
export function handedFrom(hash: string): Handed | null {
  const prefix = `#${FRAGMENT}=`;
  if (!hash.startsWith(prefix)) return null;
  try {
    const encoded = hash.slice(prefix.length).replace(/-/g, '+').replace(/_/g, '/');
    const bytes = Uint8Array.from(atob(encoded), (letter) => letter.charCodeAt(0));
    const held: unknown = JSON.parse(new TextDecoder().decode(bytes));
    if (typeof held !== 'object' || held === null) return null;
    const { issuer, client_id, access_token } = held as Record<string, unknown>;
    if (typeof issuer !== 'string' || typeof client_id !== 'string') return null;
    if (typeof access_token !== 'string' || access_token === '') return null;
    return held as Handed;
  } catch {
    return null;
  }
}

/** Whether a handed sign-in is for the realm and the client this app is configured with. */
export function isOurs(handed: Handed, authority: string, clientId: string): boolean {
  const same = (one: string, other: string) =>
    one.replace(/\/+$/, '') === other.replace(/\/+$/, '');
  return same(handed.issuer, authority) && handed.client_id === clientId;
}

/** A handed sign-in as the user the client library keeps. */
export function userOf(handed: Handed): User {
  return new User({
    access_token: handed.access_token,
    token_type: handed.token_type ?? 'Bearer',
    profile: (handed.profile ?? {}) as UserProfile,
    ...(handed.id_token ? { id_token: handed.id_token } : {}),
    ...(handed.refresh_token ? { refresh_token: handed.refresh_token } : {}),
    ...(handed.scope ? { scope: handed.scope } : {}),
    ...(handed.expires_at === undefined ? {} : { expires_at: handed.expires_at }),
  });
}

/**
 * Takes a sign-in out of the address, where there is one and this is a development build, and keeps it
 * the way the library keeps one it fetched. True when a sign-in was kept.
 */
export async function takeHanded(
  manager: UserManager,
  development: boolean = import.meta.env.DEV,
): Promise<boolean> {
  if (!development || !window.location.hash.startsWith(`#${FRAGMENT}=`)) return false;
  const handed = handedFrom(window.location.hash);
  window.history.replaceState(
    {},
    document.title,
    `${window.location.pathname}${window.location.search}`,
  );
  if (handed === null) return false;
  if (!isOurs(handed, manager.settings.authority, manager.settings.client_id)) return false;
  await manager.storeUser(userOf(handed));
  return true;
}

/** Whether the address carries a sign-in this build would take: what the provider waits on. */
export function handedWaits(development: boolean = import.meta.env.DEV): boolean {
  return development && window.location.hash.startsWith(`#${FRAGMENT}=`);
}
