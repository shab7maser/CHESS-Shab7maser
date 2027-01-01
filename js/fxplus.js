/* ============================================================================
   FX PLUS (v125)
   1) سلو موشن لحظة الكش مات (الرقعة تبطّأ + نبضة)
   2) كاميرا بتتبع القطعة اللي بتتحرك: الرقعة تزحف شوية ناحية آخر نقلة
   3) وقف الأنيميشن اللي بره الشاشة (IntersectionObserver) للأداء والبطارية
   ============================================================================ */
(function () {
  'use strict';

  function quality() {
    try { return document.documentElement.getAttribute('data-quality') || 'high'; } catch (e) { return 'high'; }
  }

  /* ---------- ١) سلو موشن للكش مات ---------- */
  function mateSlow() {
    if (quality() === 'low') return;
    var host = document.querySelector('.board-host');
    if (!host || host.classList.contains('mate-slow')) return;
    host.classList.add('mate-slow');
    setTimeout(function () { host.classList.remove('mate-slow'); }, 2400);
  }

  var mo = new MutationObserver(function () {
    try {
      var g = window.Play && Play.game;
      if (g && g.chess && g.chess.isCheckmate && g.chess.isCheckmate()) mateSlow();
    } catch (e) {}
  });
  try { mo.observe(document.body, { subtree: true, attributes: true, attributeFilter: ['class'] }); } catch (e) {}

  /* ---------- ٢) كاميرا المتابعة ---------- */
  function wrapBoard() {
    if (!window.Board || !Board.prototype || Board.prototype.__fxCam) return;
    var orig = Board.prototype.highlightLast;
    if (typeof orig !== 'function') return;
    Board.prototype.highlightLast = function (from, to) {
      var r = orig.apply(this, arguments);
      try {
        var p = this.squareToPos(to);
        var host = (this.el && this.el.closest) ? this.el.closest('.board-host') : document.querySelector('.board-host');
        if (!p || !host) return r;
        var dx = ((3.5 - p.col) / 3.5) * 3.5;
        var dy = ((3.5 - p.row) / 3.5) * 3.5;
        host.style.setProperty('--cam-x', dx.toFixed(2) + 'px');
        host.style.setProperty('--cam-y', dy.toFixed(2) + 'px');
      } catch (e) {}
      return r;
    };
    Board.prototype.__fxCam = 1;
  }
  var tries = 0;
  (function waitBoard() {
    wrapBoard();
    if (!(window.Board && Board.prototype && Board.prototype.__fxCam) && tries++ < 200) setTimeout(waitBoard, 100);
  })();

  /* ---------- ٣) وقف الأنيميشن بره الشاشة ---------- */
  function cull() {
    if (!window.IntersectionObserver) return;
    var SEL = '.hb-wrap, #calmBg, .cb-stars, .cb-wave, .cb-glow, .newyear-fx, .ufx-spark, [data-anim]';
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        try { e.target.style.animationPlayState = e.isIntersecting ? 'running' : 'paused'; } catch (x) {}
      });
    }, { rootMargin: '60px' });
    function scan() {
      document.querySelectorAll(SEL).forEach(function (e) { if (!e.__cull) { e.__cull = 1; io.observe(e); } });
    }
    scan();
    setInterval(scan, 4000);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', cull);
  else cull();

  window.FxPlus = { mateSlow: mateSlow };
})();
