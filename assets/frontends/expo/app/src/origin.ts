/**
 * Where this app's service is, as the start of every address it fetches.
 *
 * ── In a browser: nowhere ─────────────────────────────────────────────────────────────────────────────
 * The answer is the empty string, so `/api/orders` is fetched relatively, from the origin the page was
 * served by: the dev server forwards it (`metro.config.js`) and a deployment routes it, both with the
 * prefix intact. The app never holds an absolute address for somebody to forget to change.
 *
 * ── On a device ───────────────────────────────────────────────────────────────────────────────────────
 * An app on a phone has no origin, and `localhost` there is the phone. An installed build was told the
 * service's public address when it was built (`API_PUBLIC_ORIGIN`, in `app.config.ts`). In development
 * there is none, and the app asks the dev server it was loaded from — the one address the device is
 * known to reach — which forwards exactly as it does for a browser.
 *
 * @param platform `Platform.OS`
 * @param configured the address the build was told, or nothing
 * @param devServer the `host:port` the app was loaded from in development, or nothing
 */
export function originFor(
  platform: string,
  configured: string | undefined,
  devServer: string | undefined,
): string {
  if (platform === 'web') {
    return '';
  }
  if (configured) {
    return configured.replace(/\/+$/, '');
  }
  return devServer ? `http://${devServer}` : '';
}
