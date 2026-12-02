const CACHE = "diet-calendar-v11";

function pageUrl() {
  return new URL("./", self.registration.scope).href;
}

self.addEventListener("install", (event) => {
  const base = new URL("./", self.registration.scope);
  const files = ["", "manifest.webmanifest", "apple-touch-icon.png", "icon-192.png", "icon-512.png", "sw.js"].map((name) => new URL(name, base).href);
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(files))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  if (!url.href.startsWith(new URL("./", self.registration.scope).href)) return;
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put(event.request, copy));
        }
        return response;
      })
      .catch(() => caches.match(event.request).then((hit) => hit || caches.match(pageUrl()))),
  );
});
