// Metro bundles the app for every platform, and its dev server is what `npm run dev` starts.
const { getDefaultConfig } = require('expo/metro-config');
// backing-service:__TRANSPORT__:begin
const http = require('node:http');
const https = require('node:https');
// backing-service:__TRANSPORT__:end

const config = getDefaultConfig(__dirname);

// backing-service:__TRANSPORT__:begin
/**
 * Where `/api` goes while you are developing.
 *
 * In a browser the app fetches relative paths — `/api/...` — in every environment, and this dev server
 * forwards them to the service, so no origin but its own is ever called: no CORS preflight, and no list
 * of trusted origins on the service that exists only because of how development happened to be wired.
 * A phone or an emulator asks this dev server too (`src/origin.ts`), since it is the one address the
 * device is known to reach, and `localhost` on a device is the device.
 *
 * API_ORIGIN is read from the environment because the address depends on how the service was started:
 * `http://localhost:__API_PORT__` beside you (`make dev`), and `http://service:__API_PORT__` inside the
 * Compose network (`make demo`), where `localhost` is the web container itself.
 *
 * Forwarded with the prefix intact, so `/api/orders` is that path on both sides. `/health` is forwarded
 * as well and is not part of that surface: a project with nowhere to deploy has no product route for
 * the skeleton's one screen to call.
 */
const apiOrigin = new URL(process.env.API_ORIGIN ?? 'http://localhost:__API_PORT__');
const forwarded = ['/api', '/health'];

function isForwarded(url) {
  const path = url.split('?')[0];
  return forwarded.some((prefix) => path === prefix || path.startsWith(`${prefix}/`));
}

config.server = {
  ...config.server,
  enhanceMiddleware: (metro) => (request, response, next) => {
    if (!isForwarded(request.url ?? '')) {
      metro(request, response, next);
      return;
    }
    const upstream = (apiOrigin.protocol === 'https:' ? https : http).request(
      {
        protocol: apiOrigin.protocol,
        hostname: apiOrigin.hostname,
        port: apiOrigin.port,
        path: request.url,
        method: request.method,
        // The Host header is the service's own, so anything it builds from the request — a redirect,
        // an absolute link in a payload — points at itself and not back at this dev server.
        headers: { ...request.headers, host: apiOrigin.host },
      },
      (answer) => {
        response.writeHead(answer.statusCode ?? 502, answer.headers);
        answer.pipe(response);
      },
    );
    upstream.on('error', () => {
      response.writeHead(502, { 'content-type': 'application/json' });
      response.end(JSON.stringify({ error: `nothing answered at ${apiOrigin.origin}` }));
    });
    request.pipe(upstream);
  },
};

// backing-service:__TRANSPORT__:end
module.exports = config;
