/* Boot — runs last (every module script is deferred).
   1) wires the small bits that used to sit inline in index.html
   2) loads the heavy extra style packs (piece/board skins) once the first
      screen is done, so they never stand between the player and the page */
(function () {
  'use strict';

  var PACKS = [
    'js/analysis.js',
    'js/learn.js',
    'js/toolsuite.js',
    'js/trainsuite.js',
    'js/clubpack.js',
    'js/dialects2.js',
    'js/folkpacks.js',
    'js/citypacks.js',
    'js/cartoonpacks.js',
    'js/seasonpacks.js',
    'js/jobpacks.js',
    'js/rivalpacks.js',
    'js/shapepacks.js',
    'js/scanpacks.js',
    'js/memepack.js',
    /* route pages: nothing on the first screen needs them */
    'js/variants.js',
    'js/insight.js',
    'js/friendpuzzle.js',
    'js/settingspro.js',
    'js/friendsuite.js',
    'js/archive.js',
    'js/learnsuite.js',
    'js/schoolmode.js',
    'js/matchlab.js',
    'js/playsuite.js',
    'js/tournament.js',
    'js/chess960.js',
    'js/opstats.js',
    'js/friendplus.js',
    'js/rivals.js',
    'js/friendbook.js',
    'js/backup.js',
    'js/sharecard.js',
    'js/review.js',
    'js/replay.js',
    'js/spots.js',
    'js/spotsreview.js',
    'js/screenpack.js',
    'js/sitedesc.js'
  ];
  /* routes where a re-render after the packs land is safe and invisible
     (no board, no running game) */
  /* redraw after the late modules land, but never on a board, a running game,
     a puzzle in progress or the play setup where the player already picked */
  var UNSAFE = { game: 1, play: 1, analysis: 1, train: 1, training: 1, daily: 1, learn: 1 };

  function route() {
    return (location.hash || '#/home').replace(/^#\/?/, '').split('/')[0] || 'home';
  }

  function start() {
    if (!window.App) return;
    try { window.App.applyLogo(); } catch (e) {}

    var btn = document.getElementById('themeToggle');
    if (btn) btn.addEventListener('click', function () {
      /* the quick button wins over any pinned mode, so light/dark always switch here */
      var cur = window.App.resolveTheme();
      window.Store.patch({ theme: cur === 'dark' ? 'light' : 'dark', themeMode: 'manual' });
      window.App.applyTheme();
      try { window.Sound.click(); } catch (e) {}
    });

    iconNav();
    loadPacks();
  }

  /* الموبايل: الشريط سطر واحد، فبنحوّل التابات لأيقونات لو عندها أيقونة
     (وكل واحدة بتاخد اسمها في aria-label وtitle، فمفيش حاجة بتضيع) */
  function iconNav() {
    try {
      if (window.innerWidth > 620) return;
      var nav = document.getElementById('mainNav');
      if (!nav) return;
      Array.prototype.forEach.call(nav.querySelectorAll('button'), function (b) {
        var name = (b.textContent || '').trim();
        if (name) {
          if (!b.getAttribute('aria-label')) b.setAttribute('aria-label', name);
          if (!b.getAttribute('title')) b.setAttribute('title', name);
        }
        var bg = '';
        try { bg = getComputedStyle(b, '::before').backgroundImage || ''; } catch (e) {}
        if (bg && bg !== 'none') b.classList.add('nl-ico');
      });
    } catch (e) {}
  }
  window.addEventListener('resize', function () {
    var nav = document.getElementById('mainNav');
    if (!nav) return;
    if (window.innerWidth > 620) {
      Array.prototype.forEach.call(nav.querySelectorAll('.nl-ico'), function (b) { b.classList.remove('nl-ico'); });
    } else iconNav();
  });

  /* ---- the extra packs, after the first screen ---- */
  var loading = false;
  function loadPacks() {
    if (loading) return;
    loading = true;
    var i = 0;
    (function next() {
      if (i >= PACKS.length) { settle(); return; }
      var s = document.createElement('script');
      s.src = PACKS[i++];
      s.async = false;
      s.onload = next;
      s.onerror = next;
      document.body.appendChild(s);
    })();
  }

  function settle() {
    /* the packs add buttons to the nav and grids to the settings page; when the
       player is still at the top of a page that lists them, redraw once so
       everything is there. Never on a board or a running game. */
    var r = route();
    if (UNSAFE[r]) return;
    if ((window.scrollY || window.pageYOffset || 0) > 160) return;
    try { window.App.render(); } catch (e) {}
  }

  function idle(fn) {
    if ('requestIdleCallback' in window) {
      try { window.requestIdleCallback(fn, { timeout: 1200 }); return; } catch (e) {}
    }
    setTimeout(fn, 400);
  }

  function later() {
    if (document.readyState === 'complete') idle(loadPacks);
    else window.addEventListener('load', function () { idle(loadPacks); });
    /* whatever happens with the load event, the packs never hold the page */
    setTimeout(loadPacks, 3000);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
  later();
})();
