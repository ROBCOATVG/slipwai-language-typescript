/**
 * `Home` as `src/app/index.tsx` shows it: `HomeView`, handed the real typed client.
 *
 * Wiring and nothing else, in a file of its own because `src/runtime.ts` reads Expo's configuration,
 * which a test cannot import. The view beside it is what has the states, and what is tested.
 */
import { createApiClient } from '__API_CLIENT__';
import { runtime } from '../runtime';
import { HomeView } from './Home';

// One client for the life of the app. Built here rather than inside the component, because a new client
// on every render is a new effect on every render, and that is a request loop. Its base is where the
// service is: nothing in a browser, an address on a device (`src/origin.ts`).
const client = createApiClient({ baseUrl: runtime.apiOrigin });

export function Home() {
  return <HomeView client={client} />;
}
