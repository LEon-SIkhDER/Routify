const CACHE_NAME = "routify-v1";
const APP_SHELL = ["/", "/logo.png"];

self.addEventListener("install", (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL))
    );
    self.skipWaiting();
});

self.addEventListener("activate", (event) => {
    event.waitUntil(
        caches.keys().then((keys) =>
            Promise.all(
                keys
                    .filter((key) => key !== CACHE_NAME)
                    .map((key) => caches.delete(key))
            )
        )
    );
    self.clients.claim();
});

self.addEventListener("fetch", (event) => {
    const { request } = event;
    const url = new URL(request.url);

    // Never interfere with local dev, non-GET requests, external APIs, or Firebase Auth handlers
    if (
        url.hostname === "localhost" ||
        url.hostname === "127.0.0.1" ||
        request.method !== "GET" ||
        url.origin !== self.location.origin ||
        url.pathname.startsWith("/__/")
    ) {
        return;
    }

    // 1. Vite hashed assets (/assets/*): Cache-first, never cache HTML fallback
    if (url.pathname.startsWith("/assets/")) {
        event.respondWith(
            caches.match(request).then(
                (cached) =>
                    cached ||
                    fetch(request).then((res) => {
                        const contentType = res.headers.get("content-type") || "";
                        if (res.ok && !contentType.includes("text/html")) {
                            const copy = res.clone();
                            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
                        }
                        return res;
                    })
            )
        );
        return;
    }

    // 2. App logo: Cache-first when served as an image
    if (url.pathname === "/logo.png") {
        event.respondWith(
            caches.match(request).then(
                (cached) =>
                    cached ||
                    fetch(request).then((res) => {
                        const contentType = res.headers.get("content-type") || "";
                        if (res.ok && contentType.startsWith("image/")) {
                            const copy = res.clone();
                            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
                        }
                        return res;
                    })
            )
        );
        return;
    }

    // 3. Page navigations (index.html): Stale-while-revalidate
    if (request.mode === "navigate") {
        event.respondWith(
            caches.open(CACHE_NAME).then((cache) =>
                cache.match("/").then((cached) => {
                    const networkPromise = fetch(request).then((res) => {
                        const contentType = res.headers.get("content-type") || "";
                        if (res.ok && contentType.includes("text/html")) {
                            return cache.put("/", res.clone()).then(() => res);
                        }
                        return res;
                    });

                    if (cached) {
                        event.waitUntil(networkPromise.catch(() => {}));
                        return cached;
                    }

                    return networkPromise;
                })
            )
        );
    }
});
