// Garde l'appli disponible hors ligne. Change VERSION à chaque mise à jour.
const VERSION = 'stock-v8';
const SHELL = ['./', 'index.html', 'style.css?v=8', 'app.js?v=8', 'manifest.webmanifest', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png',
  'images/horace/shampoing-normaux-gras.png', 'images/horace/apres-shampoing-normaux-gras.png', 'images/horace/nettoyant-visage.png', 'images/horace/lotion-tonique.png', 'images/horace/serum-acide-salicylique.png', 'images/horace/serum-vitamine-c.png', 'images/horace/contour-yeux.png', 'images/horace/hydratant-spf30.png', 'images/horace/hydratant-matifiant.png', 'images/horace/masque-purifiant.png', 'images/horace/gommage-doux.png', 'images/produits/colgate-total-blancheur.png', 'images/produits/ushuaia-lait-de-coco.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Réseau d'abord (pour recevoir les corrections), cache si hors ligne.
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request, { cache: 'no-cache' })
      .then((res) => {
        if (res.ok && (new URL(e.request.url)).origin === location.origin) {
          const copy = res.clone();
          caches.open(VERSION).then((c) => c.put(e.request, copy));
        }
        return res;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || caches.match('index.html')))
  );
});
