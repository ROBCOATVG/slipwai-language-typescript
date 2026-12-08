import { render, screen } from '@testing-library/react';
import { Text } from 'react-native';
import { afterEach, describe, expect, it } from 'vitest';

import { type FlagSource, noFlags, setFlagSource } from '../src/flags';
import { NothingYet, Shell } from '../src/Shell';

// `Shell` hands the flags it loaded to module state, which is the point of it — so each test puts it back.
afterEach(() => {
  setFlagSource(noFlags);
});

/** The shell, rendered the way `src/app/_layout.tsx` renders it, around one screen. */
function renderShell(load: () => Promise<FlagSource>) {
  return render(
    <Shell title="demo" load={load} nav={<Text>Overview</Text>}>
      <Text role="heading" aria-level={2}>
        A screen
      </Text>
    </Shell>,
  );
}

describe('Shell', () => {
  it('paints before anything has been loaded', () => {
    renderShell(() => new Promise(() => {}));

    // The header and the footer are there on the first frame: a slow service is an app that says it is
    // loading, not a blank screen.
    expect(screen.getByRole('banner')).toBeVisible();
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('demo');
    expect(screen.getByRole('navigation', { name: 'Sections' })).toHaveTextContent('Overview');
    expect(screen.getByRole('contentinfo')).toBeVisible();
    // And the routed content says what it is waiting for rather than rendering a screen it is about to
    // change its mind about.
    expect(screen.getByRole('status')).toHaveTextContent('Loading');
  });

  it('shows the screen once this app has been handed its flags', async () => {
    renderShell(async () => noFlags);

    expect(await screen.findByRole('heading', { name: 'A screen' })).toBeVisible();
  });
});

describe('NothingYet', () => {
  it('says so, for an address with no screen', () => {
    render(<NothingYet />);

    expect(screen.getByRole('status')).toHaveTextContent('Nothing is here yet');
  });
});
