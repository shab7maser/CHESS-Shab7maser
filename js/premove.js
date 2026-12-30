/* «تحضير النقلة» (premove) — friend (online) games only.

   Nothing in js/board.js or js/play.js is edited: this file wraps the public
   functions it needs (Board.prototype.setInteractive / setOrientation,
   Game.prototype.remoteMove / finish / destroy, Play.renderGame / refresh /
   App.renderSettings) and listens on the board element in the capture phase,
   so a tap during the friend's turn is read as a premove and never reaches
   the board's own pointer handler. During the player's own turn the handler
   returns at once and the board behaves exactly as before. */
(function () {
  'use strict';

  var KEY = 'premove';          // the switch lives in the site Store
  var DEFAULT_ON = true;        // a fresh profile has it on

  var TEXT = {
    ar: {
      label: 'تحضير النقلة في لعب الصحاب',
      hint: 'لما يكون الدور على صاحبك، دوس على قطعتك وبعدها على المربع الهدف — النقلة تتنفذ أول ما يجي دورك، ودوس عليها تاني تلغيها.',
      illegal: 'النقلة المحضّرة مش قانونية — اتلغت',
      notePm: 'نقلة محضّرة',
      notePick: 'اختار المربع الهدف',
      noteCancel: 'الضغط عليها تاني يلغيها'
    },
    en: {
      label: 'Premove in friend games',
      hint: 'While it is your friend\'s turn, tap your piece and then the target square — the move plays as soon as your turn comes, and tapping it again cancels it.',
      illegal: 'The prepared move was not legal — canceled',
      notePm: 'Prepared move',
      notePick: 'Pick the target square',
      noteCancel: 'tap it again to cancel'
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

  /* ---------- state ---------- */
  var S = {
    g: null,        // the game this state belongs to
    host: null,     // its board element (where the listener sits)
    src: null,      // chosen piece, waiting for a target square
    pm: null,       // the finished premove {from, to, promo}
    overlay: null,  // the arrow layer
    timer: null     // cheap poll while something is armed
  };

  function enabled() {
    if (!window.Store) return false;
    var v = Store.get(KEY);
    return (v === undefined || v === null) ? DEFAULT_ON : !!v;
  }

  function game() {
    var g = window.Play && Play.game;
    if (!g || !g.chess || !g.board || g.destroyed) return null;
    if (!g.board.host) return null;
    return g;
  }

  /* a premove only makes sense while the line to the friend is alive: a move
     played while the connection is down would not reach them */
  function live() {
    var o = window.Play && Play.online;
    return !!(o && o.conn && o.conn.open && !o.dead);
  }

  function canPremove(g) {
    return !!(g && g.mode === 'online' && !g.over && !g.__netPaused && enabled() && live());
  }

  function movesTo(g, from, to) {
    var list;
    try { list = g.chess.moves({ square: from, verbose: true }) || []; } catch (e) { return []; }
    var out = [];
    for (var i = 0; i < list.length; i++) if (list[i] && list[i].to === to) out.push(list[i]);
    return out;
  }

  function pieceAt(g, sq) {
    var node = g.board.pieces && g.board.pieces[sq];
    if (node && node.dataset && node.dataset.color) return node.dataset.color;
    try {
      var p = g.chess.get(sq);
      if (p && p.color) return p.color;
    } catch (e) {}
    return null;
  }

  function typeAt(g, sq) {
    var node = g.board.pieces && g.board.pieces[sq];
    if (node && node.dataset && node.dataset.type) return node.dataset.type;
    try {
      var p = g.chess.get(sq);
      if (p && p.type) return p.type;
    } catch (e) {}
    return null;
  }

  function isMine(g, sq) {
    return pieceAt(g, sq) === g.playerColor;
  }

  /* a pawn heading for the last rank promotes; the move list cannot answer
     this while it is the friend's turn, so it is read off the geometry */
  function willPromote(g, from, to) {
    if (typeAt(g, from) !== 'p') return false;
    return g.playerColor === 'w' ? to.charAt(1) === '8' : to.charAt(1) === '1';
  }

  /* ---------- the drawing ---------- */
  function clearVisuals() {
    var g = S.g;
    if (g && g.board) {
      var b = g.board;
      if (b.squares) {
        for (var i = 0; i < b.squares.length; i++) {
          b.squares[i].classList.remove('pm-src', 'pm-dst', 'pm-cap');
        }
      }
      for (var k in b.pieces) {
        if (Object.prototype.hasOwnProperty.call(b.pieces, k) && b.pieces[k]) {
          b.pieces[k].classList.remove('pm-pc');
        }
      }
    }
    if (S.overlay && S.overlay.parentNode) S.overlay.parentNode.removeChild(S.overlay);
    S.overlay = null;
  }

  function drawArrow(from, to) {
    var g = S.g;
    if (!g || !g.board || !S.host) return;
    var a = g.board.squareToPos(from);
    var z = g.board.squareToPos(to);
    if (!a || !z) return;

    var NS = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'pm-arrow');
    svg.setAttribute('viewBox', '0 0 8 8');
    svg.setAttribute('preserveAspectRatio', 'none');
    svg.setAttribute('aria-hidden', 'true');

    var x1 = a.col + 0.5, y1 = a.row + 0.5;
    var x2 = z.col + 0.5, y2 = z.row + 0.5;
    var dx = x2 - x1, dy = y2 - y1;
    var len = Math.sqrt(dx * dx + dy * dy) || 1;
    var ux = dx / len, uy = dy / len;

    var headLen = 0.40, headW = 0.23;
    var hx = x2 - ux * (headLen + 0.12), hy = y2 - uy * (headLen + 0.12);
    var bx = hx - ux * headLen, by = hy - uy * headLen;

    var line = document.createElementNS(NS, 'line');
    line.setAttribute('class', 'pm-line');
    line.setAttribute('x1', x1.toFixed(3));
    line.setAttribute('y1', y1.toFixed(3));
    line.setAttribute('x2', (hx - ux * 0.06).toFixed(3));
    line.setAttribute('y2', (hy - uy * 0.06).toFixed(3));
    svg.appendChild(line);

    var head = document.createElementNS(NS, 'polygon');
    head.setAttribute('class', 'pm-head');
    head.setAttribute('points',
      hx.toFixed(3) + ',' + hy.toFixed(3) + ' ' +
      (bx - uy * headW).toFixed(3) + ',' + (by + ux * headW).toFixed(3) + ' ' +
      (bx + uy * headW).toFixed(3) + ',' + (by - ux * headW).toFixed(3));
    svg.appendChild(head);

    S.host.appendChild(svg);
    S.overlay = svg;
  }

  function draw() {
    var g = S.g;
    if (!g || !g.board) return;
    clearVisuals();
    var b = g.board;
    var from = S.pm ? S.pm.from : S.src;
    var to = S.pm ? S.pm.to : null;

    if (from) {
      var e1 = b.squareEl(from);
      if (e1) e1.classList.add('pm-src');
      if (b.pieces[from]) b.pieces[from].classList.add('pm-pc');
    }
    if (to) {
      var e2 = b.squareEl(to);
      if (e2) {
        e2.classList.add('pm-dst');
        if (pieceAt(g, to) && !isMine(g, to)) e2.classList.add('pm-cap');
      }
      drawArrow(from, to);
    }
    updateNote();
  }

  /* a small line in the game panel, so the state is readable on a phone too */
  function updateNote() {
    var st = document.querySelector('#view .game-page #sideStatus');
    if (!st) return;
    var have = st.querySelector('.pm-note');
    var show = !!(S.g && S.g === game() && (S.pm || S.src));
    if (!show) {
      if (have && have.parentNode) have.parentNode.removeChild(have);
      return;
    }
    if (have && have.parentNode) have.parentNode.removeChild(have);
    var d = document.createElement('div');
    d.className = 'pm-note';
    if (S.pm) {
      d.innerHTML = '<span class="pm-note-t">' + esc(s('notePm')) + '</span>' +
        '<span class="pm-note-mv" dir="ltr">' + esc(S.pm.from) + ' → ' + esc(S.pm.to) + '</span>' +
        '<span class="pm-note-x">' + esc(s('noteCancel')) + '</span>';
    } else {
      d.innerHTML = '<span class="pm-note-t">' + esc(s('notePick')) + '</span>' +
        '<span class="pm-note-mv" dir="ltr">' + esc(S.src) + ' → ?</span>';
    }
    st.appendChild(d);
  }

  /* ---------- state changes ---------- */
  function clearAll() {
    S.src = null;
    S.pm = null;
    clearVisuals();
    updateNote();
  }

  function setSource(g, sq) {
    S.src = sq || null;
    S.pm = null;
    draw();
    if (S.src) ensureTimer(); else stopTimer();
  }

  /* a premove whose target promotes: pick the piece now, so the move can play
     by itself the moment the turn comes */
  function tryCommit(g, from, to) {
    if (willPromote(g, from, to) && window.Play && Play.pickPromotion) {
      Play.pickPromotion(g.playerColor, function (pc) {
        if (!pc) { S.src = null; S.pm = null; draw(); return; }
        commit(g, from, to, pc);
      });
      return;
    }
    commit(g, from, to, null);
  }

  function commit(g, from, to, promo) {
    S.src = null;
    S.pm = { from: from, to: to, promo: promo || null };
    draw();
    ensureTimer();
  }

  function cancel() {
    if (!S.pm && !S.src) return;
    clearAll();
    if (window.Sound && Sound.click) Sound.click();
  }

  /* ---------- running the premove ---------- */
  function run(g) {
    var pm = S.pm;
    if (!pm) return;
    var list = movesTo(g, pm.from, pm.to);
    if (!list.length) {
      clearAll();
      stopTimer();
      if (window.App && App.toast) App.toast(s('illegal'));
      return;
    }
    var promo = pm.promo;
    var needs = false;
    for (var i = 0; i < list.length; i++) if (list[i].promotion) needs = true;
    if (needs && !promo) promo = 'q';

    /* drop the marks before the move animates, so the arrow does not ride along */
    S.pm = null;
    S.src = null;
    clearVisuals();
    updateNote();
    stopTimer();

    try { g.doMove(pm.from, pm.to, promo, false); } catch (e) {}
  }

  function maybeRun() {
    var g = game();
    if (!S.pm) return;
    if (!g || g !== S.g) { clearAll(); stopTimer(); return; }
    if (g.mode !== 'online' || g.over) { clearAll(); stopTimer(); return; }
    if (g.chess.turn() !== g.playerColor) return;   // still the friend's turn
    if (!live() || g.__netPaused) return;           // frozen: wait for the line
    run(g);
  }

  function tick() {
    if (!S.pm && !S.src) { stopTimer(); return; }
    var g = game();
    if (!g || g !== S.g || g.mode !== 'online' || g.over || !enabled()) {
      clearAll();
      stopTimer();
      return;
    }
    if (S.pm) maybeRun();
  }

  function ensureTimer() {
    if (S.timer) return;
    S.timer = setInterval(tick, 200);
  }

  function stopTimer() {
    if (S.timer) { clearInterval(S.timer); S.timer = null; }
  }

  /* ---------- input ---------- */
  function onDown(e) {
    var g = game();
    if (!g) return;
    if (S.g !== g) attach(g);
    if (!canPremove(g)) return;                     // our turn / bot / local: the board handles it
    if (g.chess.turn() === g.playerColor) return;   // just to be sure
    if (e && e.button != null && e.button > 0) return;

    var sq = g.board.eventSquare(e);
    if (!sq) return;

    e.preventDefault();
    if (e.stopPropagation) e.stopPropagation();
    if (e.stopImmediatePropagation) e.stopImmediatePropagation();
    tap(g, sq);
  }

  function tap(g, sq) {
    var mine = isMine(g, sq);

    if (S.pm) {
      if (sq === S.pm.from || sq === S.pm.to) { cancel(); return; }
      if (mine) { setSource(g, sq); return; }
      tryCommit(g, S.pm.from, sq);
      return;
    }

    if (S.src) {
      if (sq === S.src) { cancel(); return; }
      if (mine) { setSource(g, sq); return; }
      tryCommit(g, S.src, sq);
      return;
    }

    if (mine) setSource(g, sq);
  }

  /* ---------- attaching to a game ---------- */
  function attach(g) {
    if (!g || !g.board || !g.board.host) return;
    if (S.g === g) return;
    detach();
    S.g = g;
    S.host = g.board.host;
    S.host.addEventListener('pointerdown', onDown, true);
  }

  function detach() {
    stopTimer();
    clearAll();
    if (S.host) {
      try { S.host.removeEventListener('pointerdown', onDown, true); } catch (e) {}
    }
    S.host = null;
    S.g = null;
  }

  /* ---------- the wraps ---------- */
  function install() {
    if (!window.Board || !window.Game || !window.Play || !window.App || !window.Store) return false;
    if (window.__premoveInstalled) return true;
    window.__premoveInstalled = true;

    /* the turn came back to the player: let the board finish its own update
       first, then play the prepared move */
    var setInteractive = Board.prototype.setInteractive;
    Board.prototype.setInteractive = function (v) {
      var out = setInteractive.apply(this, arguments);
      if (v && S.pm && S.g && this === S.g.board) setTimeout(maybeRun, 0);
      return out;
    };

    /* a flip moves every square: the arrow has to follow */
    var setOrientation = Board.prototype.setOrientation;
    Board.prototype.setOrientation = function () {
      var out = setOrientation.apply(this, arguments);
      if (S.g && this === S.g.board && (S.pm || S.src)) draw();
      return out;
    };

    var remoteMove = Game.prototype.remoteMove;
    Game.prototype.remoteMove = function () {
      var out = remoteMove.apply(this, arguments);
      if (S.pm && S.g === this) setTimeout(maybeRun, 0);
      return out;
    };

    var finish = Game.prototype.finish;
    Game.prototype.finish = function () {
      var out = finish.apply(this, arguments);
      if (S.g === this) { clearAll(); stopTimer(); }
      return out;
    };

    var destroy = Game.prototype.destroy;
    Game.prototype.destroy = function () {
      if (S.g === this) detach();
      return destroy.apply(this, arguments);
    };

    /* a new game page: pick the new board up */
    var renderGame = Play.renderGame;
    Play.renderGame = function () {
      var out = renderGame.apply(this, arguments);
      try {
        var g = game();
        if (g && g !== S.g) attach(g);
      } catch (e) {}
      return out;
    };

    /* the panel is rebuilt on every update: put the note back */
    var refresh = Play.refresh;
    Play.refresh = function () {
      var out = refresh.apply(this, arguments);
      try { updateNote(); } catch (e) {}
      return out;
    };

    /* the switch: the settings page is built by App.renderSettings, so the row
       joins it afterwards instead of editing js/app.js */
    var renderSettings = App.renderSettings;
    App.renderSettings = function () {
      var out = renderSettings.apply(this, arguments);
      try { settingsRow(); } catch (e) {}
      return out;
    };

    return true;
  }

  function settingsRow() {
    var anchor = document.querySelector('#view .page.settings #chkCoords');
    if (!anchor) return;
    var row = anchor.closest ? anchor.closest('.set-row') : null;
    if (!row || !row.parentNode) return;
    if (document.getElementById('chkPremove')) return;

    var box = document.createElement('div');
    box.className = 'set-row col pm-setrow';
    box.innerHTML =
      '<div class="set-lab">' + esc(s('label')) + '</div>' +
      '<div class="pm-setrow-line"><label class="switch">' +
      '<input type="checkbox" id="chkPremove"' + (enabled() ? ' checked' : '') + '><span></span></label></div>' +
      '<div class="set-hint">' + esc(s('hint')) + '</div>';

    row.parentNode.insertBefore(box, row.nextSibling);
    var input = box.querySelector('#chkPremove');
    input.addEventListener('change', function () {
      Store.set(KEY, !!this.checked);
      if (window.Sound && Sound.click) Sound.click();
      if (!this.checked) { clearAll(); stopTimer(); }
      if (window.App && App.toast) App.toast(this.checked ? '✓' : '—');
    });
  }

  /* the panel can be open while the setting changes elsewhere: keep it honest */
  function syncSetting() {
    var input = document.getElementById('chkPremove');
    if (input) input.checked = enabled();
  }

  if (!install()) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', function () { install(); }, { once: true });
    }
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      try { syncSetting(); } catch (e) {}
    }, { once: true });
  } else {
    try { syncSetting(); } catch (e) {}
  }

  /* a small surface for the tests */
  window.Premove = {
    enabled: enabled,
    state: function () {
      return { from: S.pm ? S.pm.from : S.src, to: S.pm ? S.pm.to : null, armed: !!S.pm, selected: !!S.src };
    },
    cancel: function () { cancel(); },
    install: install
  };
})();
