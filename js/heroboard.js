/* «الرقعة في شاشة البداية» — js/heroboard.js
   بدل ما الرئيسية تفتح على لوجو ساكت، بتفتح على رقعة حقيقية بتلعب افتتاحية
   إيطالية بهدوء (نقلة كل ~١.٦ ثانية وبعدها ترجع من الأول). الرقعة مش بتتفاعل
   مع السحب، والضغط عليها بيفتح «لعب حر».
   لو الجهاز طالب تقليل الحركة: الرقعة بتفضل على الوضع الابتدائي الساكن.
   الملف مستقل تمامًا: بيلف App.render وبيحط نفسه مكان .hero-art. */
(function () {
  'use strict';
  if (window.__heroBoardLoaded) return;
  window.__heroBoardLoaded = true;

  var MOVES = ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Bc5', 'c3', 'Nf6', 'd4', 'exd4'];
  var NAMES = { ar: 'البداية الإيطالية', en: 'The Italian Game' };
  var PLAY = { ar: 'العب انت كمان', en: 'Play it yourself' };
  var STEP = 1600;         /* بين كل نقلة والتانية */
  var HOLD = 2800;         /* وقفة قبل ما ترجع من الأول */

  /* لغة الواجهة: en-US → en، واللهجات العربية → ar، وأي لغة تانية → en
     (قبل كده كان بيرجع ar لأي لغة مش في الجدول، فالنصوص كانت تفضل عربي في en/ja/... ) */
  var AR_LANGS = { ar: 1, eg: 1, fl: 1, sd: 1, lb: 1, sy: 1, ma: 1, sa: 1, kw: 1, jo: 1 };
  function baseLang() {
    var l = '';
    try { l = (window.I18N && I18N.getLang()) || 'ar'; } catch (e) { l = 'ar'; }
    l = String(l);
    if (AR_LANGS[l]) return 'ar';
    if (l.indexOf('en') === 0) return 'en';
    return 'en';
  }
  function word(map) { return map[baseLang()] || map.ar; }
  function click() { if (window.Sound) { try { Sound.click(); } catch (e) {} } }
  function go(h) { if (window.App && App.go) App.go(h); }
  function reduced() {
    try { return !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { return false; }
  }

  var board = null;       /* الرقعة الحالية */
  var timer = null;
  var hostEl = null;

  function stop() {
    if (timer) { clearTimeout(timer); timer = null; }
    if (board) { try { board.destroy(); } catch (e) {} board = null; }
    hostEl = null;
  }

  function mount() {
    var v = document.getElementById('view');
    if (!v) return;
    var page = v.querySelector('.page.home');
    if (!page) return;
    var art = page.querySelector('.hero-art');
    if (!art) return;
    if (!window.Board || !window.Chess) return;
    if (hostEl && art.contains(hostEl)) return;      /* نفس الرقعة لسه في مكانها */

    stop();
    art.innerHTML = '';
    var wrap = document.createElement('div');
    wrap.className = 'hb-wrap';
    wrap.innerHTML =
      '<div class="hb-board" id="hbBoard" role="img" aria-label="' + word(NAMES) + '"></div>' +
      '<div class="hb-cap" id="hbCap"><b>' + word(NAMES) + '</b><br><span class="hb-mv">—</span></div>' +
      '<button type="button" class="hb-play" id="hbPlay">' + word(PLAY) + '</button>';
    art.appendChild(wrap);

    hostEl = wrap.querySelector('#hbBoard');
    var cap = wrap.querySelector('#hbCap');
    var play = wrap.querySelector('#hbPlay');

    var chess = new Chess();
    try {
      board = new window.Board(hostEl, { interactive: false, orientation: 'w' });
      board.setPosition(chess);
    } catch (e) {
      board = null;
      return;
    }

    function caption(san) {
      var mv = cap.querySelector('.hb-mv');
      if (mv) mv.textContent = san ? san : '—';
    }

    function stepAt(i) {
      if (!board) return;
      if (i >= MOVES.length) {
        timer = setTimeout(function () {
          if (!board) return;
          try {
            chess = new Chess();
            board.setPosition(chess);
            caption('');
            timer = setTimeout(function () { stepAt(0); }, 600);
          } catch (e) {}
        }, HOLD);
        return;
      }
      var m = null;
      try { m = chess.move(MOVES[i]); } catch (e) { m = null; }
      if (!m) { timer = setTimeout(function () { stepAt(MOVES.length); }, 400); return; }
      try {
        board.animateMove(m);
        board.highlightLast(m.from, m.to);
        var a = board.squareEl(m.from), b = board.squareEl(m.to);
        [a, b].forEach(function (sq) {
          if (!sq) return;
          sq.classList.add('hb-last');
          setTimeout(function () { sq.classList.remove('hb-last'); }, 950);
        });
      } catch (e) {
        try { board.setPosition(chess); } catch (e2) {}
      }
      caption(m.san);
      timer = setTimeout(function () { stepAt(i + 1); }, STEP);
    }

    hostEl.addEventListener('click', function () { click(); go('#/play'); });
    play.addEventListener('click', function () { click(); go('#/play'); });

    if (reduced()) { caption(''); return; }     /* ساكنة: الوضع الابتدائي بس */
    timer = setTimeout(function () { stepAt(0); }, 700);
  }

  function install() {
    if (!window.App || App.__heroBoardInstalled) return !!window.App;
    App.__heroBoardInstalled = true;
    var orig = App.render;
    App.render = function () {
      var out = orig.apply(App, arguments);
      try {
        var name = (location.hash || '#/home').replace(/^#\/?/, '').split('/')[0] || 'home';
        if (name === 'home') setTimeout(function () { try { mount(); } catch (e) {} }, 30);
        else stop();
      } catch (e) {}
      return out;
    };
    return true;
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', install);
  else install();
  (function retry(n) {
    if (install()) {
      try {
        var name = (location.hash || '#/home').replace(/^#\/?/, '').split('/')[0] || 'home';
        if (name === 'home') setTimeout(function () { try { mount(); } catch (e) {} }, 260);
      } catch (e) {}
      return;
    }
    if (n > 50) return;
    setTimeout(function () { retry(n + 1); }, 200);
  })(0);

  window.HeroBoard = { mount: mount, stop: stop, moves: MOVES };
})();
