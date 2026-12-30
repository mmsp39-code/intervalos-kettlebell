// Guarda la app en el móvil para que abra sin internet y se actualice sola en segundo plano.
const CACHE = "intervalos-kettlebell";
const FILES = ["./", "manifest.webmanifest", "icono-192.png", "icono-512.png"];
self.addEventListener("install", e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, {cache: "reload"})))));
});
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || !url.href.startsWith(self.registration.scope)) return;
  const key = e.request.mode === "navigate" ? self.registration.scope : e.request;
  const fresh = fetch(e.request, {cache: "no-cache"}).then(async r => {
    if (r.ok) await (await caches.open(CACHE)).put(key, r.clone());
    return r;
  });
  e.waitUntil(fresh.catch(() => {}));
  e.respondWith(caches.open(CACHE).then(c => c.match(key)).then(hit => hit || fresh));
});
