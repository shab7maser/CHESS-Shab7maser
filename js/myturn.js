/* «نبّهني لما دوري» — a your-turn alert for friend (online) matches.

   Nothing in js/play.js, js/game.js, js/app.js or js/sound.js is edited: this
   file wraps the public functions it needs (Game.prototype.remoteMove,
   App.renderSettings) and puts its own listener on the friend connection, so
   the friend's move is noticed both when the match page is open and when the
   player is somewhere else on the site (the history page, the settings...).

   When the friend's move lands and the turn comes back to the player:
     1. a short two-note chime of its own (WebAudio, no audio file), a glassy
        rise that cannot be mistaken for the wooden move sound;
     2. the tab title turns into «دورك! — شطرنج» until the player is back in
        the tab or touches the page;
     3. one light vibration on a phone, where the device supports it;
     4. a small «دورك» toast when the player is on the site but not in the
        match.

   The alert only ever fires for a friend match: a bot game, a stage, local
   play and the training drills never reach it (Game.prototype.remoteMove
   returns at once for anything that is not mode 'online'), and it never
   touches the clocks, the position or a prepared premove.

   The switch lives in the site Store under 'notif' and is on by default. */
(function () {
  'use strict';

  var KEY = 'notif';            // the switch in the site Store
  var DEFAULT_ON = true;        // a fresh profile has it on
  var TITLE = 'دورك! — شطرنج';  // what the tab says while the alert stands
  var FALLBACK_TITLE = 'شطرنج';
  var VIBRATE = [40];           // one light pulse, once
  var GAP_MS = 600;             // two reports of the same move, without a signature, alert once

  var TEXT = {
    ar: {
      label: 'نبّهني لما يجي دوري',
      toast: 'دورك'
    },
    en: {
      label: 'Tell me when it is my turn',
      toast: 'Your turn'
    }
  };

  function langKey() {
    var l = '';
    try { l = (window.I18N && I18N.getLang && I18N.getLang()) || ''; } catch (e) {}
    if (!l) return 'ar';
    return (l === 'ar' || l === 'eg' || l.indexOf('ar-') === 0) ? 'ar' : 'en';
  }

  function s(k) {
    var d = TEXT[langKey()] || TEXT.ar;
    return d[k] || TEXT.ar[k] || '';
  }

  function esc(v) {
    if (window.App && App.esc) return App.esc(String(v));
    return String(v).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }

  var S = {
    conn: null,        // the friend connection we are listening on
    watch: null,       // the cheap poll that picks a new connection up
    lastSig: '',       // which turn we have already announced
    lastFireAt: 0,
    armed: false,      // the tab title is ours right now
    savedTitle: '',
    flashTimer: null,
    primed: false,     // the audio context has been opened on a real touch
    ctx: null          // our own audio context, built on the first alert
  };

  function enabled() {
    if (!window.Store) return false;
    var v = Store.get(KEY);
    return (v === undefined || v === null) ? DEFAULT_ON : !!v;
  }

  /* ---------- the sound ---------- */

  function soundAllowed() {
    if (!window.Store) return true;
    if (Store.get('muted') === true) return false;
    return Store.get('sound') !== false;
  }

  function volume() {
    var v = window.Store ? Store.get('volume') : 0.6;
    if (typeof v !== 'number' || !isFinite(v)) v = 0.6;
    return Math.max(0, Math.min(1, v));
  }

  function audio() {
    if (S.ctx) return S.ctx;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try { S.ctx = new AC(); } catch (e) { S.ctx = null; }
    return S.ctx;
  }

  /* one bell: a sine with a quiet octave above it, a fast attack and a short
     tail. Two of them a step apart make the your-turn chime. */
  function bell(ctx, f, at, dur, gain) {
    var peak = Math.max(0.0002, gain);
    var o = ctx.createOscillator();
    var g = ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(f, at);
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(peak, at + 0.018);
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    o.connect(g);
    g.connect(ctx.destination);
    o.start(at);
    o.stop(at + dur + 0.03);

    var o2 = ctx.createOscillator();
    var g2 = ctx.createGain();
    o2.type = 'sine';
    o2.frequency.setValueAtTime(f * 2.005, at);
    g2.gain.setValueAtTime(0.0001, at);
    g2.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain * 0.22), at + 0.014);
    g2.gain.exponentialRampToValueAtTime(0.0001, at + dur * 0.7);
    o2.connect(g2);
    g2.connect(ctx.destination);
    o2.start(at);
    o2.stop(at + dur);
  }

  function chime() {
    if (!soundAllowed()) return false;
    var ctx = audio();
    if (!ctx) return false;
    try { if (ctx.state === 'suspended') ctx.resume(); } catch (e) {}
    var lv = Math.max(0.05, volume());
    var t0 = (ctx.currentTime || 0) + 0.03;
    try {
      bell(ctx, 783.99, t0, 0.34, 0.15 * lv);            // G5
      bell(ctx, 1174.66, t0 + 0.125, 0.44, 0.12 * lv);   // D6
    } catch (e) { return false; }
    return true;
  }

  /* ---------- the tab title ---------- */

  function setTitle() {
    if (!S.armed) { S.savedTitle = document.title; S.armed = true; }
    document.title = TITLE;
  }

  function restoreTitle() {
    if (!S.armed) return;
    S.armed = false;
    if (document.title === TITLE) document.title = S.savedTitle || FALLBACK_TITLE;
  }

  /* ---------- the phone ---------- */

  function buzz() {
    if (window.Store && Store.get('haptics') === false) return;
    if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return;
    try { navigator.vibrate(VIBRATE); } catch (e) {}
  }

  /* a quiet ring on the player's own bar, for someone who is looking at the
     board when the chime plays (css/myturn.css owns the look) */
  function flash() {
    try {
      document.body.classList.add('myturn-alert');
      if (S.flashTimer) clearTimeout(S.flashTimer);
      S.flashTimer = setTimeout(function () {
        document.body.classList.remove('myturn-alert');
        S.flashTimer = null;
      }, 2600);
    } catch (e) {}
  }

  /* ---------- the alert ---------- */

  /* which turn this is: the match plus the number of half-moves. Two reports
     of the same move carry the same signature, so the friend's move alerts
     once even when it is seen twice (the game page and the connection). */
  function sigOf(g) {
    var o = window.Play && Play.online;
    var id = (o && (o.gid || o.code)) || '';
    var n = -1;
    try { n = g.chess.history().length; } catch (e) { n = -1; }
    return id + ':' + n;
  }

  function fire(opts) {
    opts = opts || {};
    if (!enabled()) return false;
    var now = Date.now();
    var sig = opts.sig || '';
    /* a signature says exactly which turn this is, so a move seen twice (the
       match page and the connection) still alerts once; without one, a short
       gap is all we have */
    if (sig) {
      if (sig === S.lastSig) return false;
    } else if (now - S.lastFireAt < GAP_MS) {
      return false;
    }
    if (sig) S.lastSig = sig;
    S.lastFireAt = now;

    MyTurn.chime();
    setTitle();
    buzz();
    flash();
    if (opts.toast && window.App && App.toast) App.toast(s('toast'));
    return true;
  }

  /* a premove that is already armed plays by itself the moment the turn comes,
     so there is nothing to announce: the player is not waiting for it */
  function premoveArmed() {
    try {
      var p = window.Premove;
      return !!(p && p.state && p.state().armed);
    } catch (e) { return false; }
  }

  /* ---------- the friend's move, from the game page ---------- */

  function hookGame() {
    if (!window.Game || !Game.prototype || typeof Game.prototype.remoteMove !== 'function') return false;
    if (Game.prototype.__mtHooked) return true;
    var remoteMove = Game.prototype.remoteMove;
    Game.prototype.remoteMove = function () {
      var mineBefore = !!(this.chess && this.chess.turn() === this.playerColor);
      var out = remoteMove.apply(this, arguments);
      try {
        if (this.mode === 'online' && !this.over && this.chess &&
            !mineBefore && this.chess.turn() === this.playerColor && !premoveArmed()) {
          MyTurn.alert({ sig: sigOf(this), toast: false, source: 'remoteMove' });
        }
      } catch (e) {}
      return out;
    };
    Game.prototype.__mtHooked = true;
    return true;
  }

  /* ---------- the friend's move, while the match page is closed ----------

     js/play.js only applies an incoming move while the match page is open: with
     the page closed the message is dropped and nothing in the Store changes.
     So the connection itself is watched, and a 'move' arriving there means the
     friend has just moved. */
  function onNetData(data) {
    if (!data || data.type !== 'move') return;
    var g = window.Play && Play.game;
    if (g && g.mode === 'online' && g.chess) {
      if (g.over || g.chess.turn() !== g.playerColor) return;
      if (premoveArmed()) return;
      MyTurn.alert({ sig: sigOf(g), toast: false, source: 'net' });
      return;
    }
    MyTurn.alert({ sig: '', toast: true, source: 'net-away' });
  }

  /* the audio context is built on the first touch of the page, the same way
     js/sound.js does it, so a phone never refuses the chime for want of a
     gesture (iOS Safari wants one) */
  function prime() {
    if (S.primed) return;
    S.primed = true;
    var ctx = audio();
    if (!ctx) return;
    try { if (ctx.state === 'suspended') ctx.resume(); } catch (e) {}
  }

  function watchConn() {
    var o = window.Play && Play.online;
    var conn = o && o.conn;
    if (!conn || conn === S.conn) return;
    if (typeof conn.on !== 'function') return;
    S.conn = conn;
    try {
      conn.on('data', function (data) {
        try { onNetData(data); } catch (e) {}
      });
    } catch (e) { S.conn = null; }
  }

  function startWatch() {
    watchConn();
    if (S.watch) return;
    S.watch = setInterval(function () {
      try { watchConn(); } catch (e) {}
    }, 1000);
  }

  /* ---------- when the title goes back ---------- */

  function bindRestore() {
    document.addEventListener('visibilitychange', function () {
      if (!document.hidden) restoreTitle();
    });
    window.addEventListener('focus', restoreTitle);
    window.addEventListener('hashchange', restoreTitle);
    ['pointerdown', 'keydown', 'touchstart'].forEach(function (ev) {
      document.addEventListener(ev, function () { prime(); restoreTitle(); }, { capture: true, passive: true });
    });
  }

  /* ---------- the switch in the settings page ---------- */

  function settingsRow() {
    var anchor = document.querySelector('#view .page.settings #chkHaptics');
    if (!anchor) return;
    var row = anchor.closest ? anchor.closest('.set-row') : null;
    if (!row || !row.parentNode) return;
    if (document.getElementById('chkMyTurn')) return;

    var box = document.createElement('div');
    box.className = 'set-row mt-setrow';
    box.innerHTML =
      '<div class="set-lab">' + esc(s('label')) + '</div>' +
      '<label class="switch"><input type="checkbox" id="chkMyTurn"' +
      (enabled() ? ' checked' : '') + '><span></span></label>';

    row.parentNode.insertBefore(box, row.nextSibling);
    var input = box.querySelector('#chkMyTurn');
    input.addEventListener('change', function () {
      Store.set(KEY, !!this.checked);
      if (window.Sound && Sound.click) Sound.click();
      if (!this.checked) restoreTitle();
    });
  }

  /* the page can be open while the switch changes elsewhere */
  function syncSetting() {
    var input = document.getElementById('chkMyTurn');
    if (input) input.checked = enabled();
  }

  /* ---------- install ---------- */

  function install() {
    if (!window.App || !window.Game || !window.Play) return false;
    hookGame();
    startWatch();
    bindRestore();

    if (!App.__mtSettingsHooked) {
      var renderSettings = App.renderSettings;
      App.renderSettings = function () {
        var out = renderSettings.apply(this, arguments);
        try { settingsRow(); } catch (e) {}
        return out;
      };
      App.__mtSettingsHooked = true;
    }
    return true;
  }

  /* the small surface the tests and the console use */
  window.MyTurn = {
    enabled: enabled,
    set: function (v) { Store.set(KEY, !!v); syncSetting(); return enabled(); },
    alert: fire,
    chime: chime,
    restoreTitle: restoreTitle,
    check: function () { watchConn(); },
    state: function () {
      return {
        on: enabled(),
        title: document.title,
        armedTitle: S.armed,
        savedTitle: S.savedTitle,
        lastFireAt: S.lastFireAt,
        listening: !!S.conn
      };
    }
  };

  if (!install()) {
    document.addEventListener('DOMContentLoaded', function () { install(); }, { once: true });
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { syncSetting(); }, { once: true });
  } else {
    try { syncSetting(); } catch (e) {}
  }
})();
