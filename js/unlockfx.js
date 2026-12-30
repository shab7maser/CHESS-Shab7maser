/* «احتفال الفتح» — لما شكل جديد يتفتح (شكل رقعة أو قطع)، بيظهر كارت صغير
   بأنيميشن خفيف + صوت لطيف، بدل ما الشكل يفتح ساكت.
   الملف جديد بالكامل: بيقرا نفس قاعدة الفتح اللي في js/progress.js
   (Progress.isUnlocked + Progress.xpNeed) ومابيغيّرش أي حاجة فيها. */
(function () {
  'use strict';

  var KEY = 'shab7maser_unlockseen_v1';
  var SHOW_MS = 4600;
  var CHECK_MS = 2500;

  /* الأسماء اللي مش في جدول الترجمة */
  var LABEL = {
    palestine: 'فلسطين',
    terminal: 'طرفية',
    marble: 'رخام',
    woodlight: 'خشب فاتح',
    wooddark: 'خشب غامق',
    felt: 'جوخ',
    round: 'مدوّر'
  };

  var queue = [];
  var showing = false;

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function h(html) {
    var d = document.createElement('div');
    d.innerHTML = String(html).trim();
    return d.firstElementChild;
  }
  function click() { if (window.Sound && Sound.click) { try { Sound.click(); } catch (e) {} } }
  function go(hash) { if (window.App && App.go) App.go(hash); else location.hash = hash; }
  function motionOn() {
    return document.documentElement.getAttribute('data-motion') !== 'off';
  }

  function seen() {
    var d = null;
    try { d = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { d = null; }
    if (!d || typeof d !== 'object') return null;         // أول مرة خالص
    return Array.isArray(d.list) ? d.list : [];
  }
  function saveSeen(list) {
    try { localStorage.setItem(KEY, JSON.stringify({ list: list })); } catch (e) {}
  }

  /* كل الأشكال اللي على سلم الـ XP */
  function candidates() {
    if (!window.Progress || !Progress.xpNeed || !Progress.isUnlocked) return [];
    var base = (window.App && App.themes) ? App.themes.slice() : [];
    var extra = ['marble', 'woodlight', 'wooddark', 'felt', 'round', 'palestine', 'terminal'];
    var seenK = {}, out = [];
    base.concat(extra).forEach(function (k) {
      if (!k || seenK[k]) return;
      seenK[k] = 1;
      var need = 0;
      try { need = Progress.xpNeed(k) || 0; } catch (e) { need = 0; }
      if (need > 0) out.push({ k: k, need: need });
    });
    return out;
  }

  function unlockedNow() {
    var out = [];
    candidates().forEach(function (c) {
      var on = false;
      try { on = !!Progress.isUnlocked(c.k); } catch (e) { on = false; }
      if (on) out.push(c);
    });
    return out;
  }

  function nameOf(k) {
    if (LABEL[k]) return LABEL[k];
    var s = '';
    try { s = (window.I18N && I18N.t) ? I18N.t('th.' + k) : ''; } catch (e) { s = ''; }
    if (!s || s === 'th.' + k) s = k.charAt(0).toUpperCase() + k.slice(1);
    return s;
  }

  function miniHtml(k) {
    var cells = '', r, c;
    for (r = 0; r < 4; r++) for (c = 0; c < 4; c++) cells += '<i class="' + ((r + c) % 2 ? 'd' : 'l') + '"></i>';
    var set = [['K', 'w', 0, 0], ['R', 'b', 2, 1], ['P', 'w', 1, 2], ['N', 'b', 3, 3]];
    var pcs = set.map(function (p) {
      var svg = (window.PIECE_SVG && window.PIECE_SVG[p[1] + p[0]]) || '';
      return '<span class="pc pc-' + p[1] + '" style="transform:translate(' + (p[2] * 100) + '%,' + (p[3] * 100) + '%)">' +
        '<svg viewBox="0 0 45 45" aria-hidden="true">' + svg + '</svg></span>';
    }).join('');
    return '<span class="th-mini ufx-mini" data-board="' + esc(k) + '" data-pieces="' + esc(k) + '">' + cells + pcs + '</span>';
  }

  function cardHtml(item) {
    return '<div class="ufx" role="status" aria-live="polite">' +
      '<span class="ufx-glow" aria-hidden="true"></span>' +
      '<span class="ufx-spark s1" aria-hidden="true">✦</span>' +
      '<span class="ufx-spark s2" aria-hidden="true">✦</span>' +
      '<span class="ufx-spark s3" aria-hidden="true">✦</span>' +
      miniHtml(item.k) +
      '<div class="ufx-body">' +
      '  <span class="ufx-kicker">شكل جديد اتفتح</span>' +
      '  <b class="ufx-name">' + esc(nameOf(item.k)) + '</b>' +
      '  <span class="ufx-note">وصلت XP ' + item.need + ' · تقدر تلبسه من صفحة المكافآت</span>' +
      '</div>' +
      '<button type="button" class="ufx-x" aria-label="إغلاق">✕</button>' +
      '</div>';
  }

  function play(item) {
    if (showing) { queue.push(item); return; }
    showing = true;
    var node = h(cardHtml(item));
    document.body.appendChild(node);
    try { if (window.Sound && Sound.fx) Sound.fx('promote'); } catch (e) {}
    var closed = false;
    function close() {
      if (closed) return;
      closed = true;
      node.classList.remove('in');
      setTimeout(function () {
        if (node.parentNode) node.parentNode.removeChild(node);
        showing = false;
        var next = queue.shift();
        if (next) setTimeout(function () { play(next); }, 220);
      }, motionOn() ? 260 : 0);
    }
    requestAnimationFrame(function () { node.classList.add('in'); });
    var t = setTimeout(close, SHOW_MS);
    node.querySelector('.ufx-x').addEventListener('click', function (e) {
      e.stopPropagation();
      clearTimeout(t);
      close();
    });
    node.addEventListener('click', function () {
      clearTimeout(t);
      close();
      go('#/stats');
    });
  }

  /* ---------- الفحص ---------- */
  function check() {
    var list = seen();
    var now = unlockedNow();
    if (!now.length) return;
    var keys = now.map(function (c) { return c.k; });
    if (!list) { saveSeen(keys); return; }        // أول تشغيل: بنسجّل من غير احتفال
    var known = {};
    list.forEach(function (k) { known[k] = 1; });
    var fresh = now.filter(function (c) { return !known[c.k]; });
    if (!fresh.length) return;
    saveSeen(list.concat(fresh.map(function (c) { return c.k; })));
    /* الأرخص الأول، وواحد ورا التاني — وبحد أقصى ٣ كروت عشان ميزهقش */
    fresh.sort(function (a, b) { return a.need - b.need; });
    var show = fresh.slice(0, 3);
    show.forEach(function (c) { play(c); });
    if (fresh.length > show.length && window.App && App.toast) {
      setTimeout(function () {
        try { App.toast('و' + (fresh.length - show.length) + ' أشكال تانية اتفتحت — شوفهم في المكافآت'); } catch (e) {}
      }, 600);
    }
  }

  var tries = 0;
  function boot() {
    tries++;
    if (!window.Progress || !Progress.isUnlocked) {
      if (tries < 60) setTimeout(boot, 400);
      return;
    }
    try { check(); } catch (e) {}
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  setTimeout(boot, 600);
  setTimeout(boot, 1600);
  setInterval(function () { try { check(); } catch (e) {} }, CHECK_MS);
  window.addEventListener('hashchange', function () { setTimeout(function () { try { check(); } catch (e) {} }, 300); });

  window.UnlockFx = {
    check: check,
    candidates: candidates,
    unlocked: unlockedNow
  };
})();
