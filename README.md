Static preview of the DASOS store.

Deployed to the Cloudflare Worker `dasos-store-preview` (https://dasos-store-preview.dasos-eg.workers.dev).
`worker.js` serves the static assets and answers GET /stock by proxying the live
store, so sold-out state and quantity limits match the real inventory.
