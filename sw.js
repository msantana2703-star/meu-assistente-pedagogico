const CACHE = "assistente-pedagogico-v07";
const FILES = ["./", "./index.html", "./styles.css", "./app.js", "./drive.js", "./games.js", "./pedagogia.js", "./acompanhamento.js", "./revisa.js", "./manifest.json"];
self.addEventListener("install", event => event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener("activate", event => event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith("assistente-pedagogico-") && key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim())));
self.addEventListener("fetch", event => event.respondWith(caches.match(event.request).then(cached => cached || fetch(event.request))));
