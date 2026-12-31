/* Service worker — شطرنج Shab7maser.
   Rule: the network always wins. Every same-origin GET goes to the network
   first (revalidated, never from a stale HTTP cache) and the cache is only the
   fallback when the network fails. So a new version of the site always shows
   up straight away, and the site still opens with no connection. */
(function () {
  'use strict';

  var VERSION = 'shab7maser-chess-v117';
  var PREFIX = 'shab7maser-chess-';

  /* everything the site needs to open with no connection */
  var PRECACHE = [
    './',
    './index.html',
    './manifest.json',
    './css/bundle.css',
    './css/app.css',
    './css/skins.css',
  './css/stylepacks.css',
  './css/learn.css',
  './css/endgames.css',
  './css/openings.css',
  './css/extras.css',
  './css/trainers.css',
    './css/chat.css',
    './css/report.css',
    './css/progress.css',
    './css/a11y.css',
    './css/quests.css',
    './css/questsxp.css',
    './css/streak.css',
    './css/postmatch.css',
    './css/unlockfx.css',
    './css/levelbadge.css',
    './css/weekly.css',
    './css/schoolmode.css',
    './css/screenpack.css',
    './css/piecefocus.css',
    './css/matchlab.css',
    './css/variants.css',
    './css/palestine.css',
    './css/clubpack.css',
    './css/blindpos.css',
    './css/xptree.css',
    './css/coachplus.css',
    './css/path30.css',
    './css/voiceboard.css',
    './css/piecesounds.css',
    './css/newyear.css',
    './css/study.css',
    './css/insight.css',
    './css/chess960.css',
    './css/tournament.css',
    './css/badges.css',
    './css/opstats.css',
    './css/sharecard.css',
    './css/friendplus.css',
    './css/rivals.css',
    './css/puzzle.css',
    './css/friendbook.css',
    './css/backup.css',
    './css/review.css',
    './css/plan.css',
    './css/replay.css',
    './css/homeplan.css',
    './css/spots.css',
    './css/spotsreview.css',
    './css/premove.css',
    './css/histfilter.css',
    './css/myturn.css',
    './css/dialects.css',
    './css/anplus.css',
    './css/sitedesc.css',
    './css/responsive.css',
    './css/topbar.css',
    './css/setnav.css',
    './css/refshare.css',
    './css/accent.css',
    './css/calmbg.css',
    './css/heroboard.css',
    './css/calmhome.css',
    './css/weeklygoals.css',
    './css/tutorial.css',
    './css/onboard.css',
    './css/audio.css',
    './css/music.css',
    './css/cartoonpacks.css',
    './css/citypacks.css',
    './css/friendsuite.css',
    './css/jobpacks.css',
    './css/profilesuite.css',
    './css/seasonpacks.css',
    './css/shapepacks.css',
    './css/themepacks.css',
    './css/toolsuite.css',
    './css/playsuite.css',
    './css/learnsuite.css',
    './css/trainsuite.css',
    './css/settingspro.css',
    './css/scanpacks.css',
    './css/memepack.css',
    './css/dialects2.css',
    './css/rivalpacks.css',
    './css/endtrain.css',
    './css/archive.css',
    './css/friendpuzzle.css',
    './css/clockrush.css',
    './js/pieces.js',
  './js/stylepacks.js',
    './js/chess.min.js',
    './js/i18n.js',
    './js/store.js',
    './js/points.js',
    './js/progress.js',
    './js/sound.js',
    './js/board.js',
    './js/engine.js',
    './js/game.js',
    './js/stages.js',
    './js/history.js',
    './js/training.js',
  './js/trainers.js',
    './js/bundle.js',
    './js/app.js',
    './js/analysis.js',
    './js/play.js',
    './js/learn.js',
    './js/feedback.js',
    './js/extras.js',
  './data/glossary.js',
  './data/music-tracks.js',
  './js/pgn.js',
  './js/logos.js',
  './js/a11y.js',
  './js/quests.js',
  './js/questsxp.js',
  './js/streak.js',
  './js/postmatch.js',
  './js/unlockfx.js',
  './js/levelbadge.js',
  './js/weekly.js',
  './js/schoolmode.js',
  './js/screenpack.js',
  './js/piecefocus.js',
  './js/matchlab.js',
  './js/variants.js',
  './js/palestine.js',
  './js/clubpack.js',
  './js/blindpos.js',
  './js/xptree.js',
  './js/coachplus.js',
  './js/path30.js',
  './js/voiceboard.js',
  './js/piecesounds.js',
  './js/newyear.js',
  './js/study.js',
  './js/insight.js',
  './js/chess960.js',
  './js/tournament.js',
  './js/badges.js',
  './js/opstats.js',
  './js/sharecard.js',
  './js/friendplus.js',
  './js/rivals.js',
  './js/puzzle.js',
  './js/friendbook.js',
  './js/backup.js',
  './js/review.js',
  './js/plan.js',
  './js/replay.js',
  './js/homeplan.js',
  './js/spots.js',
  './js/spotsreview.js',
  './js/premove.js',
  './js/trainfix.js',
  './js/histfilter.js',
  './js/myturn.js',
  './js/sitedesc.js',
  './js/responsive.js',
  './js/folkpacks.js',
  './js/citypacks.js',
  './js/audio.js',
  './js/shapepacks.js',
  './js/themepacks.js',
  './js/newthemes.js',
  './js/themes2.js',
  './js/cartoonpacks.js',
  './js/seasonpacks.js',
  './js/friendsuite.js',
  './js/jobpacks.js',
  './js/profilesuite.js',
  './js/toolsuite.js',
  './js/playsuite.js',
  './js/learnsuite.js',
  './js/trainsuite.js',
  './js/settingspro.js',
  './js/scanpacks.js',
  './js/memepack.js',
  './js/dialects2.js',
  './js/rivalpacks.js',
  './js/endtrain.js',
  './js/archive.js',
  './js/friendpuzzle.js',
  './js/clockrush.js',
  './js/anplus.js',
  './js/anlevel.js',
  './js/dialects.js',
  './js/pwa.js',
  './js/topstrips.js',
  './js/boot.js',
  './js/endgames.js',
  './js/openings.js',
    './js/chat.js',
    './js/peerjs.min.js',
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
    './icons/apple-touch-icon.png',
    './icons/logo-default-192.png',
    './icons/logo-default-512.png',
    './icons/logo-knight-192.png',
    './icons/logo-knight-512.png',
    './icons/logo-crown-192.png',
    './icons/logo-crown-512.png',
    './icons/logo-shin-192.png',
    './icons/logo-shin-512.png',
    './icons/logo-board-192.png',
    './icons/logo-board-512.png',
    './icons/logo-monogram-192.png',
    './icons/logo-monogram-512.png',
    './icons/logo-pawn-192.png',
    './icons/logo-pawn-512.png',
    './icons/logo-shield-192.png',
    './icons/logo-shield-512.png',
    './icons/logo-ring-192.png',
    './icons/logo-ring-512.png',
    './icons/logo-word-192.png',
    './icons/logo-word-512.png',
    './icons/logo-mini-192.png',
    './icons/logo-mini-512.png'
  ];

  /* the logo picker (js/app.js applyLogo) swaps the manifest and the apple
     icon to one of these on demand, so they have to be here too */
  var LOGO_FILES = [
    './manifest.json',
    './manifest-knight.json',
    './manifest-crown.json',
    './manifest-shin.json',
    './manifest-board.json',
    './manifest-monogram.json',
    './manifest-pawn.json',
    './manifest-shield.json',
    './manifest-ring.json',
    './manifest-word.json',
    './manifest-mini.json'
  ];
  for (var L = 0; L < LOGO_FILES.length; L++) PRECACHE.push(LOGO_FILES[L]);

  /* files that may or may not exist yet: a 404 here must not break the install */
  var OPTIONAL = [
    './js/report.js',
    './css/report.css',
    './js/chat.js',
    './css/chat.css',
    './js/music.js',
    './js/setnav.js',
    './js/accent.js',
    './js/calmbg.js',
    './js/weeklygoals.js',
    './js/heroboard.js',
    './js/calmhome.js',
    './js/refshare.js'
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
    /* النسخة الجديدة تاخد مكان القديمة على طول، من غير ما نستنى
       يقفل كل التابات — وإلا المتصفح يفضل يخدم ملفات قديمة مع HTML جديد */
    try { self.skipWaiting(); } catch (e) {}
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
    if (!d) return;
    if (d.type === 'SKIP_WAITING') { self.skipWaiting(); return; }
    /* the page owns the reminder settings; it hands them over so a check can
       still run when the page is closed (periodic background sync) */
    if (d.type === 'REMINDER_SET') {
      event.waitUntil(writeReminder({
        on: !!d.on,
        time: String(d.time || '20:00'),
        last: String(d.last || ''),
        doneDay: String(d.doneDay || ''),
        lang: String(d.lang || 'ar')
      }));
      return;
    }
    if (d.type === 'REMINDER_TEST') {
      event.waitUntil(showReminder(d.title, d.body, d.lang));
    }
  });

  /* ---------- the daily-exercise reminder ---------- */
  var REMIND_CACHE = 'shab7-reminder';
  var REMIND_URL = './__reminder__.json';
  var REMIND_TAG = 'shab7-daily-reminder';

  function readReminder() {
    if (!self.caches) return Promise.resolve(null);
    return caches.open(REMIND_CACHE).then(function (c) {
      return c.match(REMIND_URL);
    }).then(function (res) {
      return res ? res.json() : null;
    }).catch(function () { return null; });
  }

  function writeReminder(data) {
    if (!self.caches) return Promise.resolve();
    return caches.open(REMIND_CACHE).then(function (c) {
      return c.put(REMIND_URL, new Response(JSON.stringify(data), {
        headers: { 'Content-Type': 'application/json' }
      }));
    }).catch(function () {});
  }

  function ymd(d) {
    function p2(n) { return (n < 10 ? '0' : '') + n; }
    return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate());
  }

  var TXT = {
    ar: {
      title: 'تمرين النهارده مستنيك',
      body: 'لسه ما لعبتش تمرين اليوم. دوس تفتح التمرين وتحافظ على الستريك.'
    },
    en: {
      title: "Today's exercise is waiting",
      body: 'You have not done today\'s exercise yet. Tap to open it and keep your streak.'
    }
  };

  function words(lang) {
    return (String(lang || 'ar').indexOf('en') === 0) ? TXT.en : TXT.ar;
  }

  function showReminder(title, body, lang) {
    if (!self.registration || !self.registration.showNotification) return Promise.resolve();
    var w = words(lang);
    return self.registration.showNotification(title || w.title, {
      body: body || w.body,
      icon: './icons/icon-192.png',
      badge: './icons/icon-192.png',
      tag: REMIND_TAG,
      renotify: false,
      dir: (String(lang || 'ar').indexOf('en') === 0) ? 'ltr' : 'rtl',
      lang: (String(lang || 'ar').indexOf('en') === 0) ? 'en' : 'ar',
      vibrate: [90, 50, 90],
      data: { url: './index.html#/daily' }
    }).catch(function () {});
  }

  /* one check: only when the reminder is on, the time has come, the exercise
     is still unsolved today and we have not already nudged today */
  function checkReminder() {
    return readReminder().then(function (r) {
      if (!r || !r.on) return;
      var now = new Date();
      var today = ymd(now);
      if (r.last === today || r.doneDay === today) return;
      var p = String(r.time || '20:00').split(':');
      var target = (parseInt(p[0], 10) || 0) * 60 + (parseInt(p[1], 10) || 0);
      var cur = now.getHours() * 60 + now.getMinutes();
      if (cur < target || cur > target + 180) return;
      r.last = today;
      return writeReminder(r).then(function () { return showReminder(null, null, r.lang); });
    }).catch(function () {});
  }

  self.addEventListener('periodicsync', function (event) {
    if (event.tag !== REMIND_TAG) return;
    event.waitUntil(checkReminder());
  });

  self.addEventListener('notificationclick', function (event) {
    var n = event.notification;
    if (n) n.close();
    var url = (n && n.data && n.data.url) || './index.html#/daily';
    event.waitUntil(
      self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
        for (var i = 0; i < list.length; i++) {
          var c = list[i];
          if (c.url && c.url.indexOf(self.registration.scope) === 0) {
            if (c.postMessage) c.postMessage({ type: 'REMINDER_OPEN' });
            return c.focus ? c.focus() : null;
          }
        }
        if (self.clients.openWindow) return self.clients.openWindow(url);
      }).catch(function () {})
    );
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
      if (res && res.ok) {
        var copy = res.clone();
        caches.open(VERSION).then(function (c) { return c.put(request, copy); }).catch(function () {});
        return res;
      }
      if (res && res.type === 'opaque') return res;
      /* a half-finished deploy can leave a script or stylesheet 404ing for a
         while: hand the page the copy we already have instead of a broken one */
      return caches.match(request, { ignoreSearch: isPage(request) }).then(function (hit) {
        if (hit) {
          console.warn('[sw] network ' + (res ? res.status : 'error') + ' for ' + request.url + ' — served from cache');
          return hit;
        }
        return res;
      });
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
