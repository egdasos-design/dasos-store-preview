# Live store Worker (store.dasos-eg.workers.dev)

`worker.js` is what runs on the `store` Worker: it serves the static site from
the assets binding, answers GET /stock from the Durable Object `STOCK`, keeps
/media/* and /upload on the KV namespace `MEDIA`, and relays order
notifications through POST /notify (address stays server side).

Deploy with `wrangler deploy` from this folder; `../site` is the asset directory
used at deploy time.
