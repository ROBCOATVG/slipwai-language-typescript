/**
 * `Home` as `src/app/index.tsx` shows it: `HomeView`, handed the real `fetch` and where the service is.
 *
 * Wiring and nothing else, in a file of its own because `src/runtime.ts` reads Expo's configuration,
 * which a test cannot import. The view beside it is what has the states, and what is tested.
 */
import { runtime } from '../runtime';
import { HomeView } from './Home';

// One `fetch` for the life of the app. Bound here rather than inside the component, because a new
// function on every render is a new effect on every render, and that is a request loop.
const fetcher = globalThis.fetch.bind(globalThis);

export function Home() {
  return <HomeView fetcher={fetcher} origin={runtime.apiOrigin} />;
}
