/**
 * `npm run dev`: Expo's dev server, on the port and the interface this project says.
 *
 * A script rather than a line in `package.json`, because the port comes from the environment and a
 * `${VAR:-default}` in an npm script is a shell's to expand, which is not the same shell everywhere.
 *
 * The one server answers every platform. Open `http://localhost:<port>` for the app in a browser, or the
 * address it prints from Expo Go or a development build on a phone, a tablet or an emulator.
 */
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';

// Pinned, as the address a demo prints has to be the address the app is at. Moved only on purpose:
// `scripts/agents/try_it.py` runs the app beside the one a person may already have open.
const port = Number.parseInt(process.env.__WEB_PORT_VARIABLE__ ?? '', 10) || __WEB_PORT__;
// Loopback unless told otherwise, as a dev server is not something to put on the network. `make demo`
// sets WEB_HOST inside its container, and so does anybody opening the app on a device beside them:
// `make dev-web WEB_HOST=0.0.0.0`.
const host = (process.env.WEB_HOST ?? 'localhost') === 'localhost' ? 'localhost' : 'lan';

const cli = createRequire(import.meta.url).resolve('expo/bin/cli');
const server = spawn(process.execPath, [cli, 'start', '--port', String(port), '--host', host], {
  stdio: 'inherit',
});
server.on('exit', (code, signal) => {
  process.exitCode = code ?? (signal ? 1 : 0);
});
for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => server.kill(signal));
}
