/* Service worker — Refugios Climáticos Cataluña
   - App shell: cache-first (funciona sin conexión)
   - Datos de refugios: network-first con caché de respaldo
   - Teselas del mapa: cache-first oportunista con límite de entradas */
'use strict';

// Subir el número de versión con cada cambio en la app (html/css/js)
// para que el service worker sustituya la caché de los usuarios.
var VERSION = 'refugios-v6';
var CACHE_APP = VERSION + '-app';
var CACHE_TILES = VERSION + '-tiles';
var MAX_TILES = 300;

var APP_SHELL = [
  './',
  'index.html',
  'css/styles.css',
  'js/app.js',
  'data/refugios.json',
  'manifest.webmanifest',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css',
  'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js'
];

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(CACHE_APP).then(function (cache) {
      return cache.addAll(APP_SHELL);
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (claves) {
      return Promise.all(claves.map(function (k) {
        if (k.indexOf(VERSION) !== 0) return caches.delete(k);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

function limitarCache(nombre, max) {
  caches.open(nombre).then(function (cache) {
    cache.keys().then(function (claves) {
      if (claves.length > max) {
        cache.delete(claves[0]).then(function () { limitarCache(nombre, max); });
      }
    });
  });
}

// En localhost no interceptamos: así el desarrollo ve siempre lo último
var ES_DEV = self.location.hostname === 'localhost' || self.location.hostname === '127.0.0.1';

self.addEventListener('fetch', function (e) {
  if (ES_DEV) return;
  var url = e.request.url;
  if (e.request.method !== 'GET') return;

  // Datos: red primero, caché como respaldo
  if (url.indexOf('data/refugios.json') !== -1) {
    e.respondWith(
      fetch(e.request).then(function (res) {
        var copia = res.clone();
        caches.open(CACHE_APP).then(function (c) { c.put(e.request, copia); });
        return res;
      }).catch(function () { return caches.match(e.request); })
    );
    return;
  }

  // Teselas OSM: caché primero, con límite
  if (url.indexOf('tile.openstreetmap.org') !== -1) {
    e.respondWith(
      caches.match(e.request).then(function (hit) {
        if (hit) return hit;
        return fetch(e.request).then(function (res) {
          if (res.ok) {
            var copia = res.clone();
            caches.open(CACHE_TILES).then(function (c) {
              c.put(e.request, copia);
              limitarCache(CACHE_TILES, MAX_TILES);
            });
          }
          return res;
        });
      })
    );
    return;
  }

  // Resto: caché primero, red como respaldo (y se guarda lo mismo-origen)
  e.respondWith(
    caches.match(e.request).then(function (hit) {
      if (hit) return hit;
      return fetch(e.request).then(function (res) {
        if (res.ok && (url.indexOf(self.location.origin) === 0 || url.indexOf('unpkg.com') !== -1)) {
          var copia = res.clone();
          caches.open(CACHE_APP).then(function (c) { c.put(e.request, copia); });
        }
        return res;
      });
    })
  );
});
