const CACHE = "seduh-kopi-__VERSION__";
const OPTIONAL = {/* optional */};
const CORE = {/* assets */};
const paths = Object.keys(CORE);

// Wait for every existing client to close. Never force a running game to reload.
self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(paths.map(path => new Request(path, {
      cache: "reload", integrity: CORE[path],
    })));
  })());
});

async function valid(response, integrity) {
  if (!response?.ok) return false;
  const bytes = await response.arrayBuffer();
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return "sha256-" + btoa(String.fromCharCode(...new Uint8Array(digest))) === integrity;
}

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    for (const name of await caches.keys()) {
      if (name === CACHE || !/^(seduh-kopi-[a-f0-9]{16}|brew-(v1|\d{13}))$/.test(name)) continue;
      const old = await caches.open(name);
      // Carry over only previously requested, byte-identical High resources.
      for (const [path, hash] of Object.entries(OPTIONAL)) {
        try {
          const hit = await old.match(path);
          if (hit && await valid(hit.clone(), hash)) await cache.put(path, hit);
        } catch { /* The SVG core is independent of optional storage. */ }
      }
      await caches.delete(name);
    }
    await self.clients.claim();
  })());
});

async function download(path, integrity) {
  const response = await fetch(path, { integrity, cache: "no-store" });
  if (!response.ok) throw Error("Incomplete resource");
  return response;
}

// Verify response bodies, not just cache names or service-worker control.
async function inspect(repair, high) {
  const cache = await caches.open(CACHE);
  let complete = true;
  await Promise.all(paths.map(async path => {
    if (await valid(await cache.match(path), CORE[path])) return;
    if (repair) {
      const fresh = await download(path, CORE[path]).catch(() => null);
      if (fresh) {
        await cache.put(path, fresh);
        if (await valid(await cache.match(path), CORE[path])) return;
      }
    }
    complete = false;
  }));
  const optional = high && (await Promise.all(Object.keys(OPTIONAL).map(path =>
    cache.match(path).then(response => valid(response, OPTIONAL[path]))
  ))).every(Boolean);
  return { state: complete ? "offlineReady" : "incomplete", optional };
}

self.addEventListener("message", (event) => {
  if (event.data?.type !== "inspect" || !event.ports[0]) return;
  event.waitUntil(inspect(event.data.repair === true, event.data.high === true)
    .catch(() => ({ state: "cacheFailure", optional: false }))
    .then(report => event.ports[0].postMessage(report)));
});

async function serve(path, integrity, navigation) {
  try {
    if (navigation && path === "/") {
      // A page without its entry script would leave the whole game cloaked.
      const shell = paths.filter(key => key.startsWith("/_astro/index."));
      const results = await Promise.all(shell.map(key => serve(key, CORE[key], false)));
      if (results.some(result => !result.ok)) throw Error("Incomplete shell");
    }
    const cache = await caches.open(CACHE).catch(() => null);
    const hit = await cache?.match(path).catch(() => null);
    if (hit && await valid(hit.clone(), integrity).catch(() => false)) return hit;
    const fresh = await download(path, integrity);
    await cache?.put(path, fresh.clone()).catch(() => {});
    return fresh;
  } catch {
    if (!navigation) return Response.error();
    return new Response('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Seduh Kopi</title><h1>Seduh Kopi</h1><p lang="id">Unduhan belum lengkap. Sambungkan internet dan muat ulang.</p><p lang="en">Incomplete download. Reconnect and reload.</p>', {
      status: 503, headers: { "Content-Type": "text/html; charset=utf-8" },
    });
  }
}

self.addEventListener("fetch", event => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;
  const path = url.pathname === "/index.html" ? "/" : url.pathname;
  const hash = CORE[path] || OPTIONAL[path];
  if (hash) event.respondWith(serve(path, hash, request.mode === "navigate"));
});
