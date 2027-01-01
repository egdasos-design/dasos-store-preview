/* DASOS store preview: static site plus a read-only /stock endpoint.

   dzx.js (loaded from the live store) calls GET /stock on the page's own origin
   to drive sold-out state and per-size quantity limits. On a static host that
   path 404s, so the preview showed no stock information at all. Here we proxy
   the live store's endpoint, server side, so the preview shows the same
   inventory without a cross-origin request.

   Read only: GET and HEAD are forwarded, anything else is refused. If the live
   store is unreachable or returns something that is not JSON, we answer {} so
   the shop keeps working with no stock limits.

   Everything else is served by the static assets binding. */

const STOCK_ORIGIN = 'https://store.dasos-eg.workers.dev';

const json = (body, status = 200) =>
  new Response(body, {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
    },
  });

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === '/stock') {
      if (request.method !== 'GET' && request.method !== 'HEAD') {
        return json('{"error":"read only"}', 405);
      }
      let body = '{}';
      try {
        const res = await fetch(STOCK_ORIGIN + '/stock', {
          headers: { 'cache-control': 'no-store' },
          cf: { cacheTtl: 0, cacheEverything: false },
        });
        if (res.ok) {
          const text = await res.text();
          JSON.parse(text);
          body = text;
        }
      } catch (e) {
        /* live store down or not JSON: fall through with {} */
      }
      return json(body);
    }

    return env.ASSETS.fetch(request);
  },
};
