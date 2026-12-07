var CACHE_NAME = "tire-pressure-calculator-v1";

var PRECACHE_URLS = [
  "./",
  "./index.html",
  "./methodology.html",
  "./privacy.html",
  "./favicon.svg",
  "./manifest.webmanifest",
  "./sw.js",
  "./assets/scripts/calculator-logic.js",
  "./assets/scripts/calculator.js",
  "./assets/scripts/navigation.js",
  "./assets/scripts/presets.js",
  "./assets/scripts/theme.js",
  "./assets/scripts/pwa.js",
  "./assets/styles/index.css",
  "./assets/styles/methodology.css",
  "./assets/styles/privacy.css",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png",
  "./icons/apple-touch-icon.png"
];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return cache.addAll(PRECACHE_URLS);
    }).then(function () {
      return self.skipWaiting();
    })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (names) {
      return Promise.all(names.filter(function (name) {
        return name !== CACHE_NAME;
      }).map(function (name) {
        return caches.delete(name);
      }));
    }).then(function () {
      return self.clients.claim();
    })
  );
});

self.addEventListener("fetch", function (event) {
  var request = event.request;
  if (request.method !== "GET") return;
  if (new URL(request.url).origin !== self.location.origin) return;

  event.respondWith(
    caches.match(request).then(function (cached) {
      var refreshed = fetch(request).then(function (response) {
        if (response.status === 200 && response.type === "basic") {
          var copy = response.clone();
          caches.open(CACHE_NAME).then(function (cache) {
            cache.put(request, copy);
          });
        }
        return response;
      }).catch(function () {
        return cached;
      });

      return cached || refreshed;
    })
  );
});
