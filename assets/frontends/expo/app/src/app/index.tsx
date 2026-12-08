/**
 * `/`, the first screen anybody sees.
 *
 * One screen, and the first slice replaces it or adds the second beside it as a file of its own. It is
 * marked because what it shows is this project's own API answering, and a project with no transport has
 * no API to show: there the list below holds only the screen that says nothing is here yet.
 */
import type { ReactNode } from 'react';
// backing-service:__TRANSPORT__:begin
import { Home } from '../routes/home-screen';
// backing-service:__TRANSPORT__:end
import { NothingYet } from '../Shell';

// What `/` shows, first entry first — one line each, so the one a project was not given leaves with its
// own line and its own import, and what is left still renders.
const screens: Record<string, () => ReactNode> = {
  // backing-service:__TRANSPORT__:begin
  home: Home,
  // backing-service:__TRANSPORT__:end
  nothingYet: NothingYet,
};

const [First = NothingYet] = Object.values(screens);

export default function Index() {
  return <First />;
}
