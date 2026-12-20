const CACHE_NAME = 'tire-pressure-calculator-v4';

const PRECACHE_URLS = self.__WB_MANIFEST.map((entry) =>
	typeof entry === 'string' ? entry : entry.url
);

const NAVIGATION_URLS = {
	'/': '/',
	'/index.html': '/',
	'/calculator': '/calculator',
	'/calculator.html': '/calculator',
	'/methodology': '/methodology',
	'/methodology.html': '/methodology',
	'/privacy': '/privacy',
	'/privacy.html': '/privacy'
};

self.addEventListener('install', (event) => {
	event.waitUntil(
		caches
			.open(CACHE_NAME)
			.then((cache) => cache.addAll(PRECACHE_URLS))
			.then(() => self.skipWaiting())
	);
});

self.addEventListener('activate', (event) => {
	event.waitUntil(
		caches
			.keys()
			.then((names) =>
				Promise.all(
					names
						.filter((name) => name !== CACHE_NAME)
						.map((name) => caches.delete(name))
				)
			)
			.then(() => self.clients.claim())
	);
});

self.addEventListener('fetch', (event) => {
	const request = event.request;
	if (request.method !== 'GET') return;

	const url = new URL(request.url);
	if (url.origin !== self.location.origin) return;

	if (request.mode === 'navigate') {
		const cacheKey = new URL(
			NAVIGATION_URLS[url.pathname] ?? url.pathname,
			self.location.origin
		).href;

		event.respondWith(
			fetch(request, { cache: 'no-cache' })
				.then((response) => {
					if (response.status === 200 && response.type === 'basic') {
						const copy = response.clone();
						caches.open(CACHE_NAME).then((cache) => cache.put(cacheKey, copy));
					}
					return response;
				})
				.catch(() =>
					caches
						.match(cacheKey)
						.then((cached) => cached || caches.match(new URL('/', self.location.origin).href))
				)
		);
		return;
	}

	event.respondWith(
		caches.match(request).then((cached) => {
			const refreshed = fetch(request)
				.then((response) => {
					if (response.status === 200 && response.type === 'basic') {
						const copy = response.clone();
						caches.open(CACHE_NAME).then((cache) => {
							cache.put(request, copy);
						});
					}
					return response;
				})
				.catch(() => cached);

			return cached || refreshed;
		})
	);
});
