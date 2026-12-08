import { describe, expect, it } from 'vitest';

import { originFor } from '../src/origin';

describe('originFor', () => {
  it('is nothing in a browser, so every path is fetched from the origin the page came from', () => {
    expect(originFor('web', undefined, undefined)).toBe('');
    // Even in a build that was told an address: a deployment routes `/api` on the page's own origin.
    expect(originFor('web', 'https://api.example.com', 'localhost:5173')).toBe('');
  });

  it('is the address an installed app was built with', () => {
    expect(originFor('android', 'https://api.example.com/', undefined)).toBe(
      'https://api.example.com',
    );
  });

  it('is the dev server a device loaded the app from, which forwards to the service', () => {
    expect(originFor('ios', '', '192.168.1.20:5173')).toBe('http://192.168.1.20:5173');
  });

  it('is nothing where a device was told nothing, and the call fails saying so', () => {
    expect(originFor('android', undefined, undefined)).toBe('');
  });
});
