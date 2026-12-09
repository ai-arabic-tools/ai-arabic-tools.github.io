/* Service Worker — يخلي الموقع يشتغل أوفلاين.
   الاستراتيجية: cache-first للأصول (CSS/JS/صور)، network-first للصفحات مع رجوع للكاش.
   القائمة بتتولّد تلقائيًا من scripts/build-library.mjs — متعدّلهاش بإيدك. */
const VERSION = '__SW_VERSION__';
const SHELL_CACHE = 'aat-shell-' + VERSION;
const PAGE_CACHE = 'aat-pages-' + VERSION;
const ASSET_CACHE = 'aat-assets-' + VERSION;
/* القشرة بس بتتحمّل وقت التنصيب (صفحات الفهرس + الأصول) — صغيرة وسريعة.
   باقي صفحات المكتبة بتتحمّل في الخلفية بعد ما المستخدم يفتح مركز المكتبة (warm-library). */
const PRECACHE_SHELL = __SW_SHELL__;
const PRECACHE_REST = __SW_PRECACHE__;

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(SHELL_CACHE).then(function (cache) {
      /* كل عنصر لوحده عشان لو واحد فشل ميفشّلش التنصيب كله */
      return Promise.all(PRECACHE_SHELL.map(function (url) {
        return cache.add(new Request(url, { cache: 'reload' })).catch(function () { return null; });
      }));
    }).then(function () { return self.skipWaiting(); })
  );
});

/* تحميل باقي صفحات المكتبة في الخلفية، على دفعات، من غير ما يزاحم تحميل الصفحة */
self.addEventListener('message', function (event) {
  var data = event.data || {};
  if (data.type !== 'warm-library') return;
  var job = caches.open(SHELL_CACHE).then(function (cache) {
    var i = 0;
    function nextBatch() {
      if (i >= PRECACHE_REST.length) return Promise.resolve();
      var batch = PRECACHE_REST.slice(i, i + 6);
      i += 6;
      return Promise.all(batch.map(function (url) {
        return cache.add(new Request(url)).catch(function () { return null; });
      })).then(nextBatch);
    }
    return nextBatch();
  });
  if (event.waitUntil) event.waitUntil(job);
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
          return caches.match('/tools/library/').then(function (hub) {
            return hub || caches.match('/');
          });
        });
      })
    );
    return;
  }

  /* الأصول: cache-first بمطابقة دقيقة (بتحترم ?v= عشان أي تحديث يوصل فورًا) */
  if (isAsset(url)) {
    event.respondWith(
      caches.match(req).then(function (hit) {
        if (hit) return hit;
        return fetch(req).then(function (res) {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(ASSET_CACHE).then(function (c) { c.put(req, copy); });
          }
          return res;
        }).catch(function () {
          /* أوفلاين: نرجع أي نسخة محفوظة لنفس الملف بأي ?v= */
          return caches.match(req, { ignoreSearch: true });
        });
      })
    );
  }
});
