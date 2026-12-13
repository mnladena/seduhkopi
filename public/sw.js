const CACHE = "seduh-kopi-__VERSION__";
const OPTIONAL = {/* optional */};
const CORE = [/* assets */];
self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(CORE)));
});
self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys()) {
        if (
          key !== CACHE &&
          (key.startsWith("seduh-kopi-") || /^brew-(v1|\d{13})$/.test(key))
        )
          await caches.delete(key);
      }
      await self.clients.claim();
    })(),
  );
});
self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;
  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE);
      const hit = await cache.match(url.pathname === "/index.html" ? "/" : request, { ignoreSearch: true });
      if (hit) return hit;
      try {
        const integrity = OPTIONAL[url.pathname];
        if (!integrity) return await fetch(request);
        const response = await fetch(request, { integrity });
        if (response.ok)
          await cache.put(request, response.clone()).catch(console.warn);
        return response;
      } catch {
        if (request.mode === "navigate")
          return (await cache.match("/")) || Response.error();
        return Response.error();
      }
    })(),
  );
});
