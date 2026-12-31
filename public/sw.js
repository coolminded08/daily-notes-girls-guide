/**
 * Public-only Service Worker (Phase 8).
 *
 * STRICT PRIVACY RULES:
 * - Caches ONLY static public help pages (/en, /en/help-now, /en/safety, /en/privacy).
 * - NEVER caches /case/*, /staff/*, /ask, /api/*, or any POST request.
 */

const CACHE_NAME = "dn-public-help-v1";
const PUBLIC_HELP_URLS = [
  "/en",
  "/en/help-now",
  "/en/cyber-safety",
  "/en/safety",
  "/en/privacy",
  "/manifest.webmanifest",
];

const EXCLUDED_PATTERN = /^(?:\/(?:en|ur|ks|hi))?\/(?:case|staff|ask)(?:\/|$)|^\/api\//;

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PUBLIC_HELP_URLS)),
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key)),
      ),
    ),
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (EXCLUDED_PATTERN.test(url.pathname)) return;

  if (PUBLIC_HELP_URLS.includes(url.pathname)) {
    event.respondWith(
      fetch(req)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
          }
          return response;
        })
        .catch(() => caches.match(req)),
    );
  }
});
