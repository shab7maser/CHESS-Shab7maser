/* Player points: one number per device, moving with results.
   Bot and stage games give small fixed amounts; a friend match uses the same
   rating maths chess uses, so beating someone above you is worth more. */
(function () {
  'use strict';

  var START = 1000;
  var BOT_WIN = { 1: 6, 2: 8, 3: 10, 4: 12, 5: 15, 6: 18 };
  var K = 24;                       // how far one friend match can move you

  var Points = {
    START: START,

    get: function () {
      var v = Store.get('points');
      return (typeof v === 'number' && isFinite(v)) ? Math.round(v) : START;
    },
    set: function (v) {
      var next = Math.max(0, Math.round(v));
      var prev = this.get();
      Store.set('points', next);
      if (next !== prev) this.log(next);
      return next;
    },

    /* every change is a point on the graph in the stats page */
    log: function (v) {
      var list = Store.get('pointsLog');
      if (!Array.isArray(list)) list = [];
      list.push({ ts: Date.now(), v: Math.round(v) });
      if (list.length > 300) list = list.slice(-300);
      Store.set('pointsLog', list);
    },
    history: function () {
      var list = Store.get('pointsLog');
      if (!Array.isArray(list) || !list.length) return [{ ts: Date.now(), v: this.get() }];
      return list;
    },
    add: function (n) { return this.set(this.get() + n); },

    /* 1 win, 0.5 draw, 0 loss */
    scoreOf: function (outcome) {
      if (outcome === 'win' || outcome === 'white') return 1;
      if (outcome === 'loss' || outcome === 'black') return 0;
      return 0.5;
    },

    /* rating change against a known opponent rating */
    elo: function (mine, theirs, score, k) {
      k = k || K;
      var expect = 1 / (1 + Math.pow(10, ((theirs || START) - mine) / 400));
      var d = Math.round(k * (score - expect));
      if (score === 1 && d < 1) d = 1;          // a win always earns something
      if (score === 0 && d > -1) d = -1;        // a loss always costs something
      return d;
    },

    /* bot and stage games: small and capped so nobody farms the bot */
    forGame: function (mode, level, outcome) {
      var s = this.scoreOf(outcome);
      if (mode === 'stage') return s === 1 ? 5 : (s === 0.5 ? 2 : 0);
      if (mode === 'open') {
        var base = BOT_WIN[level] || 8;
        if (s === 1) return base;
        if (s === 0.5) return 0;
        return -Math.max(1, Math.round(base / 2));
      }
      return 0;
    },

    /* "+24" / "−16" / "0" */
    label: function (n) {
      n = Math.round(n || 0);
      if (n > 0) return '+' + n;
      if (n < 0) return '−' + Math.abs(n);
      return '0';
    }
  };

  window.Points = Points;
})();
