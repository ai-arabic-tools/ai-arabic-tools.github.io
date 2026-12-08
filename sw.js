/* Service Worker — يخلي الموقع يشتغل أوفلاين.
   الاستراتيجية: cache-first للأصول (CSS/JS/صور)، network-first للصفحات مع رجوع للكاش.
   القائمة بتتولّد تلقائيًا من scripts/build-library.mjs — متعدّلهاش بإيدك. */
const VERSION = 'v60-54-1152';
const SHELL_CACHE = 'aat-shell-' + VERSION;
const PAGE_CACHE = 'aat-pages-' + VERSION;
const ASSET_CACHE = 'aat-assets-' + VERSION;
const PRECACHE = [
 "/",
 "/index.html",
 "/manifest.json",
 "/favicon.ico",
 "/assets/logo/logo-b.svg",
 "/assets/logo/logo-32.png",
 "/assets/logo/logo-192.png",
 "/assets/logo/logo-512.png",
 "/assets/logo/apple-touch-icon-180.png",
 "/assets/logo/maskable-512.png",
 "/theme.css?v=60",
 "/theme.js?v=54",
 "/studio/studio.css?v=8",
 "/tools/library/library.css?v=2f9f72bb",
 "/tools/library/lib.js?v=1",
 "/tools/library/",
 "/tools/library/index.html",
 "/studio/",
 "/studio/index.html",
 "/tools/index.html",
 "/tools/workbench/",
 "/tools/workbench/index.html",
 "/tools/workbench/photo.html",
 "/tools/workbench/pdf.html",
 "/about.html",
 "/privacy.html",
 "/terms.html",
 "/contact.html",
 "/quran.html",
 "/bots.html",
 "/recipes.html",
 "/tasks.html",
 "/library.html",
 "/fonts/CSRk4ydQnPyaDxEXLFF6LZVLKrodrI0FFlKp.woff2",
 "/fonts/CSRk4ydQnPyaDxEXLFF6LZVLKrodrJ8FFlKp.woff2",
 "/fonts/CSRk4ydQnPyaDxEXLFF6LZVLKrodrO0FFlKp.woff2",
 "/fonts/CSRk4ydQnPyaDxEXLFF6LZVLKrodrOMFFg.woff2",
 "/fonts/CSRk4ydQnPyaDxEXLFF6LZVLKrodrOYFFlKp.woff2",
 "/fonts/J7aRnpd8CGxBHpUgtLMA7w.woff2",
 "/fonts/J7aRnpd8CGxBHpUrtLMA7w.woff2",
 "/fonts/J7aRnpd8CGxBHpUutLM.woff2",
 "/fonts/J7acnpd8CGxBHp2VkaY6zp5yGw.woff2",
 "/fonts/J7acnpd8CGxBHp2VkaY_zp4.woff2",
 "/fonts/J7acnpd8CGxBHp2VkaYxzp5yGw.woff2",
 "/fonts/SLXVc1nY6HkvangtZmpQdkhzfH5lkSscQyyS4J0.woff2",
 "/fonts/SLXVc1nY6HkvangtZmpQdkhzfH5lkSscRiyS.woff2",
 "/fonts/SLXVc1nY6HkvangtZmpQdkhzfH5lkSscSCyS4J0.woff2",
 "/fonts/_Xmo-Hk0rD6DbUL4_vH8Zp5q5i0.woff2",
 "/fonts/_Xmo-Hk0rD6DbUL4_vH8Zp5v5i2ssg.woff2",
 "/fonts/amiri.css",
 "/fonts/amiriquran.css",
 "/fonts/cairo.css",
 "/fonts/notokufi.css",
 "/vendor/jsbarcode.min.js",
 "/vendor/jszip.min.js",
 "/vendor/pdf-lib.min.js",
 "/vendor/pdf.min.js",
 "/vendor/pdf.worker.min.js",
 "/vendor/qrcode.js",
 "/vendor/qrcode.min.js"
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(SHELL_CACHE).then(function (cache) {
      /* كل عنصر لوحده عشان لو واحد فشل ميفشّلش التنصيب كله */
      return Promise.all(PRECACHE.map(function (url) {
        return cache.add(new Request(url, { cache: 'reload' })).catch(function () { return null; });
      }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (event) {
  const keep = [SHELL_CACHE, PAGE_CACHE, ASSET_CACHE];
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) {
        return keep.indexOf(k) === -1 ? caches.delete(k) : null;
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

function isAsset(url) {
  return /\.(css|js|mjs|png|jpe?g|webp|avif|gif|svg|ico|woff2?|ttf|json|webmanifest)$/i.test(url.pathname);
}

self.addEventListener('fetch', function (event) {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  /* الصفحات: network-first، ولو الشبكة وقعت نرجّع النسخة المحفوظة */
  if (req.mode === 'navigate' || (req.headers.get('accept') || '').indexOf('text/html') > -1) {
    event.respondWith(
      fetch(req).then(function (res) {
        const copy = res.clone();
        caches.open(PAGE_CACHE).then(function (c) { c.put(req, copy); });
        return res;
      }).catch(function () {
        return caches.match(req, { ignoreSearch: true }).then(function (hit) {
          if (hit) return hit;
          return caches.match('/tools/library/index.html').then(function (hub) {
            return hub || caches.match('/index.html');
          });
        });
      })
    );
    return;
  }

  /* الأصول: cache-first */
  if (isAsset(url)) {
    event.respondWith(
      caches.match(req, { ignoreSearch: true }).then(function (hit) {
        if (hit) return hit;
        return fetch(req).then(function (res) {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(ASSET_CACHE).then(function (c) { c.put(req, copy); });
          }
          return res;
        });
      })
    );
  }
});
