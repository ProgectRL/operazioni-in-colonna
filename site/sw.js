// Service worker: rende l'app installabile e utilizzabile anche senza connessione.
// L'elenco FILE si aggiorna con: python3 tools/aggiorna_cache.py --nuova-versione
const VERSIONE = 'v1';
const CACHE = `operazioni-in-colonna-${VERSIONE}`;
const FILE = [
  './',
  'icone/apple-touch-icon.png',
  'icone/favicon-32.png',
  'icone/icona-192.png',
  'icone/icona-512.png',
  'icone/icona-maskable-512.png',
  'icone/icona.svg',
  'index.html',
  'js/algoritmi.js',
  'js/app.js',
  'manifest.webmanifest',
  'style.css',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((k) => Promise.all(k.filter((n) => n !== CACHE).map((n) => caches.delete(n))))
      .then(() => self.clients.claim()),
  );
});

// Prima la rete (così gli aggiornamenti arrivano subito), la copia salvata se si è offline.
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.location.origin)) return;
  e.respondWith(
    fetch(e.request)
      .then((r) => {
        if (r.ok) {
          const copia = r.clone();
          caches.open(CACHE).then((c) => c.put(e.request, copia));
        }
        return r;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || caches.match('index.html'))),
  );
});
