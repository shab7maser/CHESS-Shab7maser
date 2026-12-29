/* Service worker — شطرنج Shab7maser.
   Rule: the network always wins. Every same-origin GET goes to the network
   first (revalidated, never from a stale HTTP cache) and the cache is only the
   fallback when the network fails. So a new version of the site always shows
   up straight away, and the site still opens with no connection. */
(function () {
  'use strict';

  var VERSION = 'shab7maser-chess-v5';
  var PREFIX = 'shab7maser-chess-';

  /* everything the site needs to open with no connection */
  var PRECACHE = [
    './',
    './index.html',
    './manifest.json',
    './css/app.css',
    './css/learn.css',
    './css/chat.css',
    './css/report.css',
    './css/tutorial.css',
    './css/onboard.css',
    './js/pieces.js',
    './js/chess.min.js',
    './js/i18n.js',
    './js/store.js',
    './js/sound.js',
    './js/board.js',
    './js/engine.js',
    './js/game.js',
    './js/stages.js',
    './js/history.js',
    './js/training.js',
    './js/app.js',
    './js/analysis.js',
    './js/play.js',
    './js/learn.js',
    './js/feedback.js',
    './js/pwa.js',
    './js/chat.js',
    './js/report.js',
    './js/tutorial.js',
    './js/onboard.js',
    './data/puzzles.js',
    './engine/engine-data.js',
    './icons/icon.svg',
    './icons/maskable.svg',
    './icons/icon-192.png',
    './icons/icon-512.png',
    './icons/maskable-192.png',
    './icons/maskable-512.png',
    './icons/apple-touch-icon.png'
  ];

  /* files that may or may not exist yet: a 404 here must not break the install */
  var OPTIONAL = [
    './js/report.js',
    './css/report.css',
    './js/chat.js',
    './css/chat.css',
    './js/music.js'
  ];

  for (var i = 1; i <= 20; i++) {
    PRECACHE.push('./data/stages/part-' + (i < 10 ? '0' + i : i) + '.js');
  }

  function put(cache, url) {
    return fetch(new Request(url, { cache: 'reload' })).then(function (res) {
      if (res && (res.ok || res.type === 'opaque')) return cache.put(url, res);
    });
  }

  self.addEventListener('install', function (event) {
    event.waitUntil(
      caches.open(VERSION).then(function (cache) {
        return Promise.all(
          PRECACHE.map(function (url) {
            return put(cache, url).catch(function () { /* one missing file never blocks the rest */ });
          }).concat(
            OPTIONAL.map(function (url) {
              return put(cache, url).catch(function () {});
            })
          )
        );
      }).then(function () {
        return self.skipWaiting();
      })
    );
  });

  self.addEventListener('activate', function (event) {
    event.waitUntil(
      caches.keys().then(function (keys) {
        return Promise.all(
          keys.map(function (k) {
            if (k.indexOf(PREFIX) === 0 && k !== VERSION) return caches.delete(k);
          })
        );
      }).then(function () {
        return self.clients.claim();
      })
    );
  });

  self.addEventListener('message', function (event) {
    var d = event.data;
    if (d && d.type === 'SKIP_WAITING') self.skipWaiting();
  });

  function isPage(request) {
    if (request.mode === 'navigate') return true;
    var accept = request.headers.get('accept') || '';
    return accept.indexOf('text/html') > -1;
  }

  function offlinePage() {
    var html = '<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8">' +
      '<meta name="viewport" content="width=device-width,initial-scale=1">' +
      '<title>شطرنج — مفيش اتصال</title>' +
      '<style>html,body{margin:0;height:100%;background:#0b0f14;color:#e7edf3;' +
      'font-family:system-ui,-apple-system,"Segoe UI",Tahoma,sans-serif;display:grid;place-items:center;text-align:center}' +
      '.box{max-width:420px;padding:28px}.k{font-size:52px;line-height:1;margin-bottom:14px}' +
      'h1{font-size:19px;margin:0 0 10px}p{font-size:14.5px;line-height:1.8;color:#9fb0c0;margin:0 0 18px}' +
      'button{font:inherit;font-size:14px;padding:10px 18px;border-radius:12px;border:0;cursor:pointer;' +
      'background:linear-gradient(135deg,#34d399,#0f9d6e);color:#04211a;font-weight:700}</style></head><body>' +
      '<div class="box"><div class="k">♞</div><h1>مفيش اتصال بالإنترنت</h1>' +
      '<p>الموقع بيشتغل من غير نت بعد أول زيارة. الصفحة دي ظهرت لأن الملفات لسه ما اتحفظتش على الجهاز — افتح الموقع مرة واحدة وانت متصل.</p>' +
      '<button onclick="location.reload()">حاول تاني</button></div></body></html>';
    return new Response(html, {
      status: 200,
      headers: { 'Content-Type': 'text/html; charset=utf-8' }
    });
  }

  function fromNetwork(request, timeoutMs) {
    var controller = new AbortController();
    var timer = setTimeout(function () { controller.abort(); }, timeoutMs);
    return fetch(request, { cache: 'no-cache', signal: controller.signal }).then(function (res) {
      clearTimeout(timer);
      if (res && (res.ok || res.type === 'opaque')) {
        var copy = res.clone();
        caches.open(VERSION).then(function (c) { return c.put(request, copy); }).catch(function () {});
      }
      return res;
    }, function (err) {
      clearTimeout(timer);
      throw err;
    });
  }

  function handle(request) {
    var page = isPage(request);
    return fromNetwork(request, page ? 8000 : 6000).catch(function () {
      return caches.match(request, { ignoreSearch: page }).then(function (hit) {
        if (hit) return hit;
        if (!page) return Response.error();
        return caches.match('./index.html').then(function (shell) {
          return shell || caches.match('./').then(function (root) {
            return root || offlinePage();
          });
        });
      });
    });
  }

  self.addEventListener('fetch', function (event) {
    var request = event.request;
    if (!request || request.method !== 'GET') return;

    var url;
    try { url = new URL(request.url); } catch (e) { return; }
    if (url.origin !== self.location.origin) return;

    event.respondWith(handle(request));
  });
})();
