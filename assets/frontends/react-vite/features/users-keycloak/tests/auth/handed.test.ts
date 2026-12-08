import { UserManager, WebStorageStateStore } from 'oidc-client-ts';
import { afterEach, describe, expect, it } from 'vitest';

import {
  FRAGMENT,
  type Handed,
  handedFrom,
  handedWaits,
  isOurs,
  takeHanded,
} from '../../src/auth/handed';

const authority = 'http://localhost:9081/realms/customers';

const ana: Handed = {
  issuer: authority,
  client_id: 'web',
  access_token: 'access',
  id_token: 'id',
  token_type: 'Bearer',
  scope: 'openid email profile',
  profile: { sub: '7', name: 'Ana Šimić', iss: authority, aud: 'web', exp: 0, iat: 0 },
  expires_at: Math.floor(Date.now() / 1000) + 3600,
};

/** The fragment the board writes: the JSON as UTF-8, base64url, with the padding left off. */
function fragmentOf(handed: unknown): string {
  const bytes = new TextEncoder().encode(JSON.stringify(handed));
  const encoded = btoa(String.fromCharCode(...bytes));
  return `#${FRAGMENT}=${encoded.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')}`;
}

function manager(): UserManager {
  return new UserManager({
    authority,
    client_id: 'web',
    redirect_uri: `${window.location.origin}/`,
    userStore: new WebStorageStateStore({ store: window.sessionStorage }),
  });
}

afterEach(() => {
  window.sessionStorage.clear();
  window.history.replaceState({}, '', '/');
});

describe('handedFrom', () => {
  it('reads the sign-in the board wrote, names outside ASCII included', () => {
    expect(handedFrom(fragmentOf(ana))).toEqual(ana);
  });

  it('is null for anything that is not one', () => {
    expect(handedFrom('')).toBeNull();
    expect(handedFrom('#section')).toBeNull();
    expect(handedFrom(`#${FRAGMENT}=not base64 at all`)).toBeNull();
    expect(handedFrom(fragmentOf('a string'))).toBeNull();
    expect(handedFrom(fragmentOf({ ...ana, access_token: '' }))).toBeNull();
    expect(handedFrom(fragmentOf({ access_token: 'access' }))).toBeNull();
  });
});

describe('isOurs', () => {
  it('takes a sign-in for this realm and this client, whatever the trailing slash', () => {
    expect(isOurs(ana, `${authority}/`, 'web')).toBe(true);
  });

  it('refuses one for another realm or another client', () => {
    expect(isOurs(ana, 'http://localhost:9081/realms/app', 'web')).toBe(false);
    expect(isOurs(ana, authority, 'admin')).toBe(false);
  });
});

describe('takeHanded', () => {
  it('keeps the sign-in where the library looks for one, and clears it from the address', async () => {
    window.history.replaceState({}, '', `/orders/7?slice=AC1${fragmentOf(ana)}`);
    const users = manager();

    expect(handedWaits(true)).toBe(true);
    expect(await takeHanded(users, true)).toBe(true);

    const user = await users.getUser();
    expect(user?.access_token).toBe('access');
    expect(user?.profile.name).toBe('Ana Šimić');
    expect(user?.expired).toBe(false);
    expect(`${window.location.pathname}${window.location.search}`).toBe('/orders/7?slice=AC1');
    expect(window.location.hash).toBe('');
  });

  it('takes nothing in a production build, and leaves the address as it was', async () => {
    window.history.replaceState({}, '', `/${fragmentOf(ana)}`);
    const users = manager();

    expect(handedWaits(false)).toBe(false);
    expect(await takeHanded(users, false)).toBe(false);
    expect(await users.getUser()).toBeNull();
    expect(window.location.hash).toBe(fragmentOf(ana));
  });

  it('keeps nothing that is for another realm, and still clears the address', async () => {
    window.history.replaceState(
      {},
      '',
      `/${fragmentOf({ ...ana, issuer: 'http://elsewhere/realms/x' })}`,
    );
    const users = manager();

    expect(await takeHanded(users, true)).toBe(false);
    expect(await users.getUser()).toBeNull();
    expect(window.location.hash).toBe('');
  });
});
