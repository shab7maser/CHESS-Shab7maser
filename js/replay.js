/* «العب من هنا» — v36.
   A button on the analysis page that starts a bot game from the exact position
   on the board, so a mistake can be practised right away.
   New file: it hooks the existing code from the outside only (App.render is
   wrapped, the analysis page's own buttons are left untouched, and the game is
   launched through the existing Play.pending / #/game/open route). */
(function () {
  'use strict';

  var START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
  var DEFAULT_LEVEL = 3;                 // «متوسط» — the level used when the game's own level is unknown
  var TRAIN_NAME = { ar: 'بوت · تدريب', eg: 'بوت · تدريب', en: 'Bot · practice' };

  /* ---------- the words ---------- */
  var STR = {
    ar: {
      go: 'العب من هنا',
      at: 'الموقف {n} من {t} · دورك {side}',
      sideW: 'بالأبيض',
      sideB: 'بالأسود',
      start0: 'قف على نقلة أولًا، ثم اضغط الزر.',
      bad: 'هذا الموقف غير صالح للعب: المباراة انتهت فيه.',
      preview: 'أنت تشاهد خط معاينة. ارجع إلى النقلة الأساسية أولًا.',
      started: 'المباراة بدأت من هذا الموقف — دورك الآن.',
      fail: 'تعذّر بدء المباراة من هذا الموقف.'
    },
    eg: {
      go: 'العب من هنا',
      at: 'الموقف {n} من {t} · دورك {side}',
      sideW: 'بالأبيض',
      sideB: 'بالأسود',
      start0: 'قف على نقلة الأول، وبعدين دوس.',
      bad: 'الموقف ده مش صالح للعب، الماتش خلص فيه.',
      preview: 'إنت بتشوف خط معاينة، ارجع للنقلة الأساسية الأول.',
      started: 'يلا دورك، الماتش بدأ من الموقف ده.',
      fail: 'مش عارف أبدأ من الموقف ده.'
    },
    en: {
      go: 'Play from here',
      at: 'Position {n} of {t} · you play {side}',
      sideW: 'White',
      sideB: 'Black',
      start0: 'Pick a move first, then press the button.',
      bad: 'This position cannot be played: the game is already over.',
      preview: 'You are viewing a preview line. Go back to the real move first.',
      started: 'Game started from this position — your turn.',
      fail: 'Could not start a game from this position.'
    }
  };

  function langKey() {
    var l = (window.I18N && I18N.getLang && I18N.getLang()) || 'ar';
    if (l === 'eg') return 'eg';
    if (String(l).indexOf('en') === 0) return 'en';
    return 'ar';
  }

  function s(key, params) {
    var table = STR[langKey()] || STR.ar;
    var out = table[key] != null ? table[key] : (STR.ar[key] != null ? STR.ar[key] : key);
    if (params) {
      out = out.replace(/\{(\w+)\}/g, function (m, k) {
        return params[k] != null ? params[k] : m;
      });
    }
    return out;
  }

  /* ---------- reading the page ---------- */
  function currentRec() {
    var m = /^#\/analysis\/(.+)$/.exec(location.hash || '');
    if (!m) return null;
    var id = m[1];
    try { id = decodeURIComponent(id); } catch (e) {}
    if (!window.History || !History.get) return null;
    return History.get(id);
  }

  /* the ply the analysis page is parked on: the "5 / 20" label it paints */
  function plyNow() {
    var nav = document.querySelector('.analysis-page #anNav');
    if (!nav) return null;
    var txt = String(nav.textContent || '').replace(/[\u2066-\u2069]/g, ' ');
    var m = /(\d+)\s*\/\s*(\d+)/.exec(txt);
    if (!m) return null;
    return { ply: +m[1], total: +m[2] };
  }

  /* every position of the game, exactly as the analysis page builds them:
     fens[i] is the board before ply i, fens[n] after the last ply */
  function positions(rec) {
    var c = new Chess();
    try {
      c.load((rec && rec.startFen) || START);
    } catch (e) {
      /* chess.js throws on a broken FEN: fall back to the normal start */
      try { c.load(START); } catch (e2) { return null; }
    }
    var fens = [c.fen()];
    var moves = (rec && rec.moves) || [];
    for (var i = 0; i < moves.length; i++) {
      var mv = null;
      try { mv = c.move({ from: moves[i][0], to: moves[i][1], promotion: moves[i][2] || 'q' }); } catch (e) { mv = null; }
      if (!mv) continue;                     // a broken ply is skipped, same as the analysis board
      fens.push(c.fen());
    }
    return fens;
  }

  /* the pieces as they are actually drawn, in FEN order */
  function drawnPlacement() {
    var layer = document.querySelector('.analysis-page .board-pieces');
    if (!layer) return null;
    var map = {};
    var nodes = layer.querySelectorAll('.pc');
    for (var i = 0; i < nodes.length; i++) {
      var sq = nodes[i].dataset.sq;
      var type = nodes[i].dataset.type;
      var color = nodes[i].dataset.color;
      if (!sq || !type || !color) continue;
      map[sq] = color === 'w' ? type.toUpperCase() : type;
    }
    var rows = [];
    for (var r = 8; r >= 1; r--) {
      var row = '', gap = 0;
      for (var f = 0; f < 8; f++) {
        var cell = map['abcdefgh'.charAt(f) + r];
        if (cell) {
          if (gap) { row += gap; gap = 0; }
          row += cell;
        } else {
          gap++;
        }
      }
      if (gap) row += gap;
      rows.push(row);
    }
    return rows.join('/');
  }

  function placementOf(fen) {
    return String(fen || '').split(' ')[0];
  }

  /* a position is playable when chess.js accepts it and the game is not over */
  function playable(fen) {
    var c = new Chess();
    /* chess.js v1 throws on a bad FEN and returns nothing on a good one */
    try { c.load(fen); } catch (e) { return false; }
    if (!c.fen()) return false;
    try {
      if (c.isCheckmate() || c.isStalemate() || c.isInsufficientMaterial()) return false;
      if (c.isThreefoldRepetition && c.isThreefoldRepetition()) return false;
      if (c.isDrawByFiftyMoves && c.isDrawByFiftyMoves()) return false;
      if (c.isGameOver && c.isGameOver()) return false;
      if (!c.moves().length) return false;
    } catch (e) { return false; }
    return true;
  }

  function sideOf(fen) {
    return String(fen || '').split(' ')[1] === 'b' ? 'b' : 'w';
  }

  function levelOf(rec) {
    var n = rec && rec.level;
    n = n == null ? DEFAULT_LEVEL : Math.round(+n);
    if (!isFinite(n) || n < 1 || n > 6) n = DEFAULT_LEVEL;
    return n;
  }

  /* ---------- the state behind the button ---------- */
  function read() {
    var rec = currentRec();
    if (!rec) return { ok: false, why: '' };
    var at = plyNow();
    if (!at) return { ok: false, why: '' };
    if (!at.ply) return { ok: false, why: s('start0'), ply: 0, total: at.total };
    var fens = positions(rec);
    if (!fens) return { ok: false, why: s('bad'), ply: at.ply, total: at.total };
    var fen = fens[at.ply];
    if (!fen) return { ok: false, why: s('bad'), ply: at.ply, total: at.total };
    if (!playable(fen)) return { ok: false, why: s('bad'), ply: at.ply, total: at.total, fen: fen };
    /* the board can show a preview line from the explorer; the button must
       follow the board, so a different placement means "not the real move" */
    var drawn = drawnPlacement();
    if (drawn && placementOf(fen) !== drawn) {
      return { ok: false, why: s('preview'), ply: at.ply, total: at.total, fen: fen };
    }
    return { ok: true, why: '', rec: rec, fen: fen, ply: at.ply, total: at.total, side: sideOf(fen) };
  }

  /* ---------- starting the training game ---------- */
  function launch(st) {
    if (!window.Play || !window.App) { App.toast(s('fail')); return; }
    var level = levelOf(st.rec);
    var cfg = {
      mode: 'open',                                  // an open bot game: it is saved and listed in the history
      level: level,
      playerColor: st.side,                          // the side to move in that position plays it
      startFen: st.fen,
      clock: null,                                   // practice: no clock ticking on the player
      takebacks: (window.Engine && Engine.takebacksFor) ? Engine.takebacksFor(level) : 3,
      trainFrom: { id: st.rec.id, ply: st.ply, fen: st.fen }
    };
    if (window.Sound && Sound.click) Sound.click();
    Play.pending = cfg;
    App.go('#/game/open');
    App.toast(s('started'), 2600);
  }

  /* ---------- the row on the page ---------- */
  var live = null;

  function unmount() {
    if (live && live.mo) live.mo.disconnect();
    live = null;
  }

  function mount() {
    var page = document.querySelector('.analysis-page');
    if (!page) return;
    var controls = page.querySelector('.an-controls');
    if (!controls || !controls.parentNode) return;
    if (page.querySelector('#rpGo')) return;        // already there

    var box = App.h('<div class="rpz-box" id="rpBox">' +
      '<button type="button" class="btn primary rpz-go" id="rpGo">' +
      '<span class="rpz-ic" aria-hidden="true">♟</span>' +
      '<span class="rpz-lab">' + App.esc(s('go')) + '</span>' +
      '</button>' +
      '<span class="rpz-note" id="rpNote"></span>' +
      '</div>');
    controls.parentNode.insertBefore(box, controls.nextSibling);

    var btn = box.querySelector('#rpGo');
    var note = box.querySelector('#rpNote');

    function paint() {
      var st;
      try { st = read(); } catch (e) { st = { ok: false, why: '' }; }
      btn.disabled = !st.ok;
      box.classList.toggle('rpz-off', !st.ok);
      if (st.ok) {
        note.textContent = s('at', { n: st.ply, t: st.total, side: st.side === 'w' ? s('sideW') : s('sideB') });
      } else {
        note.textContent = st.why || '';
      }
    }

    btn.addEventListener('click', function (e) {
      e.preventDefault();
      var st;
      try { st = read(); } catch (err) { st = { ok: false, why: s('fail') }; }
      if (!st.ok) {
        if (st.why) App.toast(st.why);
        paint();
        return;
      }
      launch(st);
    });

    /* the page repaints the "n / total" label and the board on every step,
       so watching those two spots keeps the button honest */
    var mo = new MutationObserver(function () { paint(); });
    var nav = page.querySelector('#anNav');
    if (nav) mo.observe(nav, { childList: true, characterData: true, subtree: true });
    var layer = page.querySelector('.board-pieces');
    if (layer) mo.observe(layer, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-sq'] });
    live = { mo: mo };

    paint();
  }

  /* ---------- the history entry ---------- */
  function patchHistory() {
    var H = window.History;
    if (!H || H._replayPatched) return;
    H._replayPatched = true;

    var origAdd = H.add;
    H.add = function (rec) {
      try {
        var g = window.App && App.currentGame && App.currentGame();
        var from = g && g.cfg && g.cfg.trainFrom;
        if (rec && from) {
          rec.opponentName = TRAIN_NAME[langKey()] || TRAIN_NAME.ar;
          rec.trainFrom = { id: from.id, ply: from.ply, fen: from.fen };
        }
      } catch (e) {}
      return origAdd.apply(H, arguments);
    };

    var origOpp = H.opponentText;
    H.opponentText = function (rec) {
      /* an open bot game that was started from a position says so in the list */
      if (rec && rec.mode === 'open' && rec.opponentName) return String(rec.opponentName);
      return origOpp.apply(H, arguments);
    };
  }

  /* ---------- hooking the router ---------- */
  function install() {
    if (!window.App || !App.render) return false;
    if (App._replayHooked) return true;
    App._replayHooked = true;
    /* patched now, before the first page is drawn, so a reload straight on
       #/history already shows the training games by their own name */
    patchHistory();
    var origRender = App.render;
    App.render = function () {
      unmount();
      var out = origRender.apply(App, arguments);
      try { mount(); } catch (e) {}
      return out;
    };
    return true;
  }

  /* this file is loaded after app.js and before the first render, so the hook
     is in place for the very first page too */
  if (install()) {
    try { mount(); } catch (e) {}
  } else {
    document.addEventListener('DOMContentLoaded', function () {
      if (install()) { try { mount(); } catch (e) {} }
    });
  }

  window.Replay = { mount: mount, read: read };
})();
