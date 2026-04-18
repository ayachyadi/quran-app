const CACHE = "quran-online-v1";

self.addEventListener("install", e => {
  e.waitUntil(
    caches.open(CACHE).then(cache =>
      cache.addAll([
        "/",
        "/index.html",
        "/style.css",
        "/app.js"
      ])
    )
  );
});

self.addEventListener("fetch", e => {
  const url = e.request.url;

  // API cache (stale-while-revalidate)
  if (url.includes("equran.id")) {
    e.respondWith(
      caches.match(e.request).then(cacheRes => {
        const fetchPromise = fetch(e.request).then(networkRes => {
          caches.open(CACHE).then(cache => {
            cache.put(e.request, networkRes.clone());
          });
          return networkRes;
        });

        return cacheRes || fetchPromise;
      })
    );
    return;
  }

  // audio cache
  if (url.includes("everyayah.com")) {
    e.respondWith(
      fetch(e.request).then(res => {
        caches.open(CACHE).then(cache => {
          cache.put(e.request, res.clone());
        });
        return res;
      }).catch(() => caches.match(e.request))
    );
    return;
  }

  // static
  e.respondWith(
    caches.match(e.request).then(res => res || fetch(e.request))
  );
});