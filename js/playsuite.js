/* «حزمة اللعب» (play suite) — v56 for Shab7maser chess.

   Five things the game page did not have, added without touching the
   existing files: js/playsuite.js and css/playsuite.css are new, and the
   only edits elsewhere are the two <script>/<link> lines in index.html and
   the two PRECACHE lines in sw.js.

   Everything hooks in at run time, the same way js/premove.js does:
     Play.renderGame / refresh / tickClock / startOnline / renderFriend,
     App.renderOpenSetup / renderSettings,
     Game.prototype.handleUserMove / clockCues.

   1. تقييم مباشر: شريط صغير جنب الرقعة + سهم أفضل نقلة (مقفول افتراضيًا).
   2. ساعة لكل لاعب: بوليت/بليتز/كلاسيك/بدون وقت، مع الإنكريمنت وتنبيه الـ30 ثانية.
   3. إعادة المباراة نقلة نقلة (1x/2x/4x) في نافذة لوحدها، من غير ما تلمس المباراة.
   4. وضع المبتدئ: تحذير قبل نقلة بتخسر قطعة ببلاش.
   5. ارجّع نقلة في اللعب الحر بس.
*/
(function () {
  'use strict';

  var NS = 'http://www.w3.org/2000/svg';

  /* ==================== text (the site has no i18n keys for this yet) ===== */
  var TEXT = {
    ar: {
      timeTitle: 'الوقت',
      none: 'بدون وقت',
      bullet: 'بوليت',
      blitz: 'بليتز',
      classic: 'كلاسيك',
      custom: 'مخصص',
      customMin: 'دقايق',
      customInc: 'زيادة (ثانية)',
      timeHint: 'الساعة بتتنازل لكل لاعب، والزيادة بتتضاف بعد كل نقلة.',
      friendNote: 'لعب الصحاب محتاج وقت — لو اخترت «بدون وقت» هيبدأ ١٠ دقايق.',
      evalLabel: 'شريط التقييم أثناء اللعب',
      evalHint: 'شريط صغير جنب الرقعة بمحرك الموقع، بيتحدّث كل كام نقلة، وفيه سهم أفضل نقلة. مقفول افتراضيًا.',
      begLabel: 'وضع المبتدئ',
      begHint: 'قبل ما تلعب نقلة بتخسر قطعة ببلاش، يظهر تحذير صغير مع زرار «العبها برضه». ميمنعكش.',
      warn: 'النقلة دي بتخسر ',
      playAnyway: 'العبها برضه',
      cancel: 'إلغاء',
      undo: 'ارجّع نقلة',
      replay: 'إعادة المباراة',
      replayTitle: 'إعادة المباراة نقلة نقلة',
      close: 'إغلاق',
      play: 'شغّل',
      pause: 'وقف',
      noMoves: 'لسه مفيش نقلات',
      start: 'من الأول',
      undoWait: 'استنى البوت يخلّص نقلته',
      undoNone: 'مفيش نقلة ترجعها',
      lowTime: 'أقل من ٣٠ ثانية',
      evalAria: 'شريط التقييم',
      p: 'البيدق', n: 'الحصان', b: 'الفيل', r: 'الرخ', q: 'الملكة'
    },
    en: {
      timeTitle: 'Time',
      none: 'No clock',
      bullet: 'Bullet',
      blitz: 'Blitz',
      classic: 'Classic',
      custom: 'Custom',
      customMin: 'minutes',
      customInc: 'increment (sec)',
      timeHint: 'The clock counts down for each player, and the increment is added after every move.',
      friendNote: 'Friend games need a clock — picking “No clock” starts a 10 minute game.',
      evalLabel: 'Live evaluation bar',
      evalHint: 'A small bar beside the board, powered by the site engine, updated every few moves, with an arrow for the best move. Off by default.',
      begLabel: 'Beginner mode',
      begHint: 'Before a move that loses a piece for free, a small warning appears with a “Play it anyway” button. It never blocks you.',
      warn: 'This move loses your ',
      playAnyway: 'Play it anyway',
      cancel: 'Cancel',
      undo: 'Take back a move',
      replay: 'Replay the game',
      replayTitle: 'Replay the game move by move',
      close: 'Close',
      play: 'Play',
      pause: 'Pause',
      noMoves: 'No moves yet',
      start: 'Back to the start',
      undoWait: 'Wait for the bot to finish its move',
      undoNone: 'Nothing to take back',
      lowTime: 'Under 30 seconds',
      evalAria: 'Evaluation bar',
      p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen'
    }
  };

  function langKey() {
    var l = '';
    try { l = (window.I18N && I18N.getLang && I18N.getLang()) || ''; } catch (e) {}
    if (!l) return 'ar';
    return (l === 'ar' || l === 'eg' || l.indexOf('ar') === 0) ? 'ar' : 'en';
  }
  function s(k) {
    var d = TEXT[langKey()] || TEXT.ar;
    return d[k] != null ? d[k] : (TEXT.ar[k] != null ? TEXT.ar[k] : '');
  }
  function esc(v) {
    if (window.App && App.esc) return App.esc(String(v == null ? '' : v));
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }
  function sfx(name, arg) {
    try { if (window.Sound && Sound[name]) Sound[name](arg); } catch (e) {}
  }

  /* ==================== settings ==================== */
  var K = { eval: 'psEval', beg: 'psBeginner', time: 'psTime', cmin: 'psCustomMin', cinc: 'psCustomInc' };

  function flag(key, def) {
    if (!window.Store) return !!def;
    var v = Store.get(key);
    if (v === undefined || v === null) return !!def;
    return !!v;
  }
  function evalOn() { return flag(K.eval, false); }
  function beginnerOn() { return flag(K.beg, false); }

  /* ==================== time control ==================== */
  /* base and increment in seconds, exactly what Game.clockCfg expects */
  var PRESETS = [
    { id: 'none', cat: 'none', base: 0, inc: 0 },
    { id: '1+0', cat: 'bullet', base: 60, inc: 0 },
    { id: '2+1', cat: 'bullet', base: 120, inc: 1 },
    { id: '3+2', cat: 'blitz', base: 180, inc: 2 },
    { id: '5+0', cat: 'blitz', base: 300, inc: 0 },
    { id: '10+0', cat: 'classic', base: 600, inc: 0 },
    { id: '15+10', cat: 'classic', base: 900, inc: 10 }
  ];
  var CATS = [
    { cat: 'none', ids: ['none'] },
    { cat: 'bullet', ids: ['1+0', '2+1'] },
    { cat: 'blitz', ids: ['3+2', '5+0'] },
    { cat: 'classic', ids: ['10+0', '15+10'] }
  ];
  var CUSTOM = 'custom';

  function presetId() {
    var id = window.Store ? Store.get(K.time) : null;
    if (!id) return '10+0';
    if (id === CUSTOM) return CUSTOM;
    for (var i = 0; i < PRESETS.length; i++) if (PRESETS[i].id === id) return id;
    return '10+0';
  }
  function customBase() {
    var n = +(window.Store ? Store.get(K.cmin) : 5);
    if (!isFinite(n) || n < 1) n = 5;
    if (n > 120) n = 120;
    return Math.round(n) * 60;
  }
  function customInc() {
    var n = +(window.Store ? Store.get(K.cinc) : 0);
    if (!isFinite(n) || n < 0) n = 0;
    if (n > 60) n = 60;
    return Math.round(n);
  }
  /* the clock the next match starts with; null means no clock at all */
  function presetClock() {
    var id = presetId();
    if (id === CUSTOM) return { base: customBase(), inc: customInc() };
    for (var i = 0; i < PRESETS.length; i++) {
      if (PRESETS[i].id !== id) continue;
      if (!PRESETS[i].base) return null;
      return { base: PRESETS[i].base, inc: PRESETS[i].inc };
    }
    return null;
  }
  function presetLabel(id) {
    if (id === CUSTOM) return customInc() ? (customBase() / 60) + '+' + customInc() : (customBase() / 60) + '+0';
    for (var i = 0; i < PRESETS.length; i++) if (PRESETS[i].id === id) {
      return PRESETS[i].base ? id : s('none');
    }
    return id;
  }
  function presetCatName(id) {
    if (id === CUSTOM) return s('custom');
    for (var i = 0; i < PRESETS.length; i++) if (PRESETS[i].id === id) return s(PRESETS[i].cat);
    return '';
  }

  function timeBoxHTML(opts) {
    var cur = presetId();
    var groups = CATS.map(function (g) {
      return '<div class="ps-tgroup">' +
        '<span class="ps-tlab">' + esc(s(g.cat)) + '</span>' +
        '<div class="ps-tchips">' + g.ids.map(function (id) {
          return '<button type="button" class="ps-tchip' + (id === cur ? ' on' : '') + '" data-preset="' + esc(id) + '">' +
            esc(presetLabel(id)) + '</button>';
        }).join('') + '</div></div>';
    }).join('');
    groups += '<div class="ps-tgroup">' +
      '<span class="ps-tlab">' + esc(s('custom')) + '</span>' +
      '<div class="ps-tchips"><button type="button" class="ps-tchip' + (cur === CUSTOM ? ' on' : '') + '" data-preset="' + CUSTOM + '">' +
      esc(presetLabel(CUSTOM)) + '</button></div></div>';

    return '<div class="ps-time" id="psTimeBox">' +
      '<div class="ps-time-head">' +
      '<span class="ps-time-title">' + esc(s('timeTitle')) + '</span>' +
      '<span class="ps-time-val" id="psTimeVal">' + esc(presetLabel(cur)) + ' · ' + esc(presetCatName(cur)) + '</span>' +
      '</div>' +
      '<div class="ps-time-groups">' + groups + '</div>' +
      '<div class="ps-custom" id="psCustom"' + (cur === CUSTOM ? '' : ' hidden') + '>' +
      '<label>' + esc(s('customMin')) + ' <input type="number" id="psCustomMin" min="1" max="120" inputmode="numeric" value="' + (customBase() / 60) + '"></label>' +
      '<label>' + esc(s('customInc')) + ' <input type="number" id="psCustomInc" min="0" max="60" inputmode="numeric" value="' + customInc() + '"></label>' +
      '</div>' +
      '<div class="ps-time-note">' + esc(s('timeHint')) + (opts && opts.friend ? ' ' + s('friendNote') : '') + '</div>' +
      '</div>';
  }

  function bindTimeBox(box) {
    if (!box) return;
    var val = box.querySelector('#psTimeVal');
    var cust = box.querySelector('#psCustom');
    var minEl = box.querySelector('#psCustomMin');
    var incEl = box.querySelector('#psCustomInc');

    function sync() {
      var id = presetId();
      box.querySelectorAll('.ps-tchip').forEach(function (b) {
        b.classList.toggle('on', b.dataset.preset === id);
      });
      if (cust) cust.hidden = id !== CUSTOM;
      if (val) val.textContent = presetLabel(id) + ' · ' + presetCatName(id);
    }

    box.querySelectorAll('.ps-tchip').forEach(function (b) {
      b.addEventListener('click', function () {
        sfx('click');
        Store.set(K.time, b.dataset.preset);
        sync();
      });
    });
    if (minEl) minEl.addEventListener('change', function () {
      var n = Math.round(+minEl.value || 5);
      n = Math.max(1, Math.min(120, n));
      minEl.value = n;
      Store.set(K.cmin, n);
      sync();
    });
    if (incEl) incEl.addEventListener('change', function () {
      var n = Math.round(+incEl.value || 0);
      n = Math.max(0, Math.min(60, n));
      incEl.value = n;
      Store.set(K.cinc, n);
      sync();
    });
    sync();
  }

  /* ==================== state ==================== */
  var S = {
    warned: { w: false, b: false },   // 30-second cue, once per side per game
    evalTimer: null,
    evalSeq: 0,
    lastFen: null,
    lastEval: null,
    evalTries: 0,
    warn: null,                        // the held move waiting for «العبها برضه»
    force: false,                      // bypass the beginner check for one move
    replay: null,
    undoBusy: false,
    fitFn: null
  };

  /* ==================== helpers on the live game ==================== */
  function game() {
    var g = window.Play && Play.game;
    if (!g || !g.chess || !g.board || g.destroyed) return null;
    return g;
  }
  function pageEl() { return document.querySelector('#view .game-page'); }

  function clockText(ms) {
    if (window.App && App.fmtClock) return App.fmtClock(ms);
    return String(Math.max(0, Math.ceil(ms / 1000)));
  }

  /* ==================== 1) the evaluation bar ==================== */
  function removeEval() {
    var row = document.querySelector('#view .ps-row');
    if (row) {
      var wrap = row.querySelector('.board-wrap');
      var main = row.parentNode;
      if (wrap && main) main.insertBefore(wrap, row);
      if (row.parentNode) row.parentNode.removeChild(row);
    }
    document.body.classList.remove('ps-eval-on');
  }

  function ensureEval(wrapEl) {
    if (!evalOn()) { removeEval(); return; }
    document.body.classList.add('ps-eval-on');
    var boardWrap = wrapEl.querySelector('.board-wrap');
    if (!boardWrap) return;
    if (boardWrap.parentNode && boardWrap.parentNode.classList.contains('ps-row')) return;

    var row = document.createElement('div');
    row.className = 'ps-row';
    boardWrap.parentNode.insertBefore(row, boardWrap);
    row.appendChild(boardWrap);

    var col = document.createElement('div');
    col.className = 'ps-eval';
    col.id = 'psEval';
    col.setAttribute('role', 'img');
    col.setAttribute('aria-label', s('evalAria'));
    col.innerHTML = '<div class="ps-eval-num" id="psEvalNum">–</div>' +
      '<div class="ps-eval-track"><div class="ps-eval-fill" id="psEvalFill"></div></div>';
    row.appendChild(col);
  }

  /* the board is a square inside a wider column: pin it to the eval bar so the
     bar sits against the board's edge instead of floating away on a laptop */
  function fitEval(wrapEl) {
    var row = wrapEl && wrapEl.querySelector('.ps-row');
    if (!row) return;
    var bw = row.querySelector('.board-wrap');
    var host = row.querySelector('.board-host');
    var ev = row.querySelector('.ps-eval');
    if (!bw || !host) return;
    bw.style.width = '';
    bw.style.flex = '';
    var r = bw.getBoundingClientRect();
    var size = Math.floor(Math.min(r.width, r.height));
    if (!size || size < 120) return;
    host.style.width = size + 'px';
    host.style.height = size + 'px';
    bw.style.flex = '0 0 auto';
    bw.style.width = size + 'px';
    if (ev) ev.style.height = size + 'px';
  }

  function paintEval(e) {
    var fill = document.querySelector('#psEvalFill');
    var num = document.querySelector('#psEvalNum');
    if (!fill || !num) return;
    var sign = e.turn === 'w' ? 1 : -1;      // the engine scores for the side to move
    var text, pct;
    if (e.mate != null) {
      var m = e.mate * sign;
      text = (m > 0 ? '+M' : '-M') + Math.abs(e.mate);
      pct = m > 0 ? 100 : 0;
    } else if (e.cp != null) {
      var cp = e.cp * sign;
      text = (cp >= 0 ? '+' : '') + (cp / 100).toFixed(1);
      pct = 100 / (1 + Math.pow(10, -cp / 400));
    } else {
      return;
    }
    pct = Math.max(3, Math.min(97, pct));
    fill.style.height = pct.toFixed(1) + '%';
    num.textContent = text;
    num.classList.toggle('neg', text.charAt(0) === '-');
    drawBestArrow(e.move);
  }

  function clearArrow() {
    var host = document.querySelector('#view .board-host');
    var svg = host && host.querySelector('.ps-arrow');
    if (svg && svg.parentNode) svg.parentNode.removeChild(svg);
  }

  function drawBestArrow(move) {
    var g = game();
    if (!g || !move || !move.from || !move.to) { clearArrow(); return; }
    var host = document.querySelector('#view .board-host');
    if (!host) return;
    var a = g.board.squareToPos(move.from);
    var b = g.board.squareToPos(move.to);
    if (!a || !b) return;
    clearArrow();
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'ps-arrow');
    svg.setAttribute('viewBox', '0 0 8 8');
    svg.setAttribute('preserveAspectRatio', 'none');
    svg.setAttribute('aria-hidden', 'true');

    var x1 = a.col + 0.5, y1 = a.row + 0.5, x2 = b.col + 0.5, y2 = b.row + 0.5;
    var dx = x2 - x1, dy = y2 - y1;
    var len = Math.sqrt(dx * dx + dy * dy) || 1;
    var ux = dx / len, uy = dy / len;
    var head = 0.46, wide = 0.24;
    var bx = x2 - ux * head, by = y2 - uy * head;

    var line = document.createElementNS(NS, 'line');
    line.setAttribute('class', 'ps-arrow-line');
    line.setAttribute('x1', x1.toFixed(3));
    line.setAttribute('y1', y1.toFixed(3));
    line.setAttribute('x2', (bx - ux * 0.02).toFixed(3));
    line.setAttribute('y2', (by - uy * 0.02).toFixed(3));

    var tri = document.createElementNS(NS, 'polygon');
    tri.setAttribute('class', 'ps-arrow-head');
    tri.setAttribute('points',
      x2.toFixed(3) + ',' + y2.toFixed(3) + ' ' +
      (bx - uy * wide).toFixed(3) + ',' + (by + ux * wide).toFixed(3) + ' ' +
      (bx + uy * wide).toFixed(3) + ',' + (by - ux * wide).toFixed(3));

    svg.appendChild(line);
    svg.appendChild(tri);
    host.appendChild(svg);
  }

  /* one analysis at a time, and never while the bot is thinking: the engine
     is a single worker, so a queued search would sit in front of the bot */
  function scheduleEval(delay) {
    if (!evalOn()) return;
    if (!game()) return;
    clearTimeout(S.evalTimer);
    S.evalTimer = setTimeout(runEval, delay == null ? 650 : delay);
  }

  function runEval() {
    var g = game();
    if (!evalOn() || !g) return;
    if (g.over || g.thinking || (window.Play && Play._preview != null)) {
      if (S.evalTries++ < 6) scheduleEval(900);
      return;
    }
    var fen = g.chess.fen();
    if (fen === S.lastFen && S.lastEval) { paintEval(S.lastEval); return; }
    var seq = ++S.evalSeq;
    Engine.bestMove(fen, { depth: 12, movetime: 300 }).then(function (res) {
      if (seq !== S.evalSeq) return;
      var live = game();
      if (!live || live !== g || live.chess.fen() !== fen) return;
      S.lastFen = fen;
      S.lastEval = { cp: res.cp, mate: res.mate, move: res.move, turn: fen.split(' ')[1] };
      S.evalTries = 0;
      paintEval(S.lastEval);
    }).catch(function () {});
  }

  /* ==================== 2) the clock: 30-second cue ==================== */
  /* the built-in cue at 30s only fires when the tick lands exactly on 30;
     this one fires the first time a clock drops under 30s, and lights it */
  function clockWatch(g, wrapEl) {
    if (!g || !g.clocks || !wrapEl) return;
    ['w', 'b'].forEach(function (c) {
      var ms = g.clocks[c];
      if (!(ms > 0) || ms > 30000 || S.warned[c]) return;
      S.warned[c] = true;
      sfx('clockWarn');
      var el = wrapEl.querySelector(c === g.playerColor ? '#barBottom .clock' : '#barTop .clock');
      if (el) {
        el.classList.add('ps-low');
        el.setAttribute('title', s('lowTime'));
      }
      if (window.App && App.toast) App.toast('⏳ ' + s('lowTime'));
    });
  }

  /* ==================== 5) take back a move (free play only) ==================== */
  function freePlay(g) { return !!g && g.mode === 'open'; }

  function takeBack(g) {
    if (!freePlay(g) || g.over || S.undoBusy) return false;
    if (g.thinking) { if (window.App) App.toast(s('undoWait')); return false; }
    if (!g.chess.history().length) { if (window.App) App.toast(s('undoNone')); return false; }

    /* one press = back to the player's own turn, at most two half-moves:
       the bot's reply and then our move (or just ours if it has not replied) */
    var plies = 0;
    while (plies < 2 && g.chess.history().length) {
      g.chess.undo();
      plies++;
      if (g.chess.turn() === g.playerColor) break;
    }
    if (!plies) return false;

    g.playerMoves = g.countPlayerMoves();
    g.board.setPosition(g.chess);
    var h = g.chess.history({ verbose: true });
    if (h.length) g.board.highlightLast(h[h.length - 1].from, h[h.length - 1].to);
    g.board.setCheck(g.chess.inCheck() ? g.findKing(g.chess.turn()) : null);
    g.board.setInteractive(g.chess.turn() === g.playerColor);
    g.save();
    g.onUpdate(g);
    sfx('click');
    return true;
  }

  /* ==================== 3) replay the game ==================== */
  function openReplay() {
    var g = game();
    if (!g) return;
    var hist = g.chess.history({ verbose: true });
    if (!hist.length) { if (window.App) App.toast(s('noMoves')); return; }
    if (S.replay) closeReplay();

    var overlay = App.modal({
      title: s('replayTitle'),
      html: '<div class="ps-replay">' +
        '<div class="ps-rb-board" id="psRbBoard"></div>' +
        '<div class="ps-rb-side">' +
        '  <div class="ps-rb-move"><span class="ps-rb-num" id="psRbNum">0 / ' + hist.length + '</span>' +
        '    <span class="ps-rb-san" id="psRbSan">—</span></div>' +
        '  <input class="ps-rb-range" id="psRbRange" type="range" min="0" max="' + hist.length + '" value="0" step="1" dir="ltr" aria-label="' + esc(s('replayTitle')) + '">' +
        '  <div class="ps-rb-row">' +
        '    <button type="button" class="btn ghost" id="psRbStart" title="' + esc(s('start')) + '">⏮</button>' +
        '    <button type="button" class="btn primary" id="psRbPlay">▶ ' + esc(s('play')) + '</button>' +
        '  </div>' +
        '  <div class="ps-rb-speed" id="psRbSpeed">' +
        '    <button type="button" class="ps-tchip on" data-x="1">1x</button>' +
        '    <button type="button" class="ps-tchip" data-x="2">2x</button>' +
        '    <button type="button" class="ps-tchip" data-x="4">4x</button>' +
        '  </div>' +
        '</div>' +
        '</div>',
      actions: [{
        label: s('close'), kind: 'ghost', onClick: function () { closeReplay(); }
      }]
    });
    overlay.classList.add('ps-replay-overlay');

    var host = overlay.querySelector('#psRbBoard');
    var sideLen = Math.min(Math.max(220, Math.floor(Math.min(window.innerWidth - 70, window.innerHeight * 0.55))), 320);
    host.style.width = sideLen + 'px';
    host.style.height = sideLen + 'px';

    var board = new Board(host, { orientation: g.board.orientation, interactive: false });
    var startFen = g.startFen || g.chess.fen();
    var range = overlay.querySelector('#psRbRange');
    var num = overlay.querySelector('#psRbNum');
    var sanEl = overlay.querySelector('#psRbSan');
    var playBtn = overlay.querySelector('#psRbPlay');

    S.replay = {
      overlay: overlay, board: board, hist: hist, startFen: startFen,
      at: 0, speed: 1, timer: null, playing: false
    };

    function posAt(n) {
      var c = new Chess();
      try { c.load(startFen); } catch (e) { c = new Chess(); }
      for (var i = 0; i < n; i++) {
        try { c.move({ from: hist[i].from, to: hist[i].to, promotion: hist[i].promotion || 'q' }); } catch (e) { break; }
      }
      return c;
    }

    function show(n) {
      var R = S.replay;
      if (!R) return;
      n = Math.max(0, Math.min(hist.length, n));
      R.at = n;
      var c = posAt(n);
      R.board.setPosition(c);
      for (var i = 0; i < R.board.squares.length; i++) R.board.squares[i].classList.remove('sq-last');
      if (n > 0) R.board.highlightLast(hist[n - 1].from, hist[n - 1].to);
      range.value = String(n);
      num.textContent = n + ' / ' + hist.length;
      sanEl.textContent = n > 0 ? (n + '. ' + hist[n - 1].san) : '—';
    }

    function stop() {
      var R = S.replay;
      if (!R) return;
      R.playing = false;
      clearTimeout(R.timer);
      R.timer = null;
      playBtn.textContent = '▶ ' + s('play');
    }

    function tick() {
      var R = S.replay;
      if (!R || !R.playing) return;
      if (!document.body.contains(R.overlay)) { closeReplay(); return; }
      if (R.at >= hist.length) { stop(); return; }
      show(R.at + 1);
      R.timer = setTimeout(tick, Math.round(900 / R.speed));
    }

    playBtn.addEventListener('click', function () {
      var R = S.replay;
      if (!R) return;
      if (R.playing) { stop(); return; }
      if (R.at >= hist.length) show(0);
      R.playing = true;
      playBtn.textContent = '⏸ ' + s('pause');
      R.timer = setTimeout(tick, 120);
    });
    overlay.querySelector('#psRbStart').addEventListener('click', function () { stop(); show(0); });
    range.addEventListener('input', function () { stop(); show(+range.value || 0); });
    overlay.querySelectorAll('#psRbSpeed .ps-tchip').forEach(function (b) {
      b.addEventListener('click', function () {
        var R = S.replay;
        if (!R) return;
        R.speed = +b.dataset.x || 1;
        overlay.querySelectorAll('#psRbSpeed .ps-tchip').forEach(function (x) { x.classList.toggle('on', x === b); });
      });
    });

    show(0);
  }

  function closeReplay() {
    var R = S.replay;
    if (!R) return;
    R.playing = false;
    clearTimeout(R.timer);
    try { R.board.destroy(); } catch (e) {}
    if (R.overlay && R.overlay.parentNode) R.overlay.parentNode.removeChild(R.overlay);
    S.replay = null;
  }

  /* ==================== 4) beginner warning ==================== */
  var VAL = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };

  /* the biggest piece of `color` the other side is attacking, whether or not
     it is defended — the cheap "what was already loose" baseline */
  function hangingValue(chess, color) {
    var opp = color === 'w' ? 'b' : 'w';
    var best = { value: 0, piece: null, square: null };
    var rows = chess.board();
    for (var r = 0; r < 8; r++) {
      for (var f = 0; f < 8; f++) {
        var cell = rows[r][f];
        if (!cell || cell.color !== color || cell.type === 'k') continue;
        var atk = chess.attackers(cell.square, opp) || [];
        if (!atk.length) continue;
        var def = chess.attackers(cell.square, color) || [];
        var victim = VAL[cell.type] || 0;
        var lowest = 99;
        for (var i = 0; i < atk.length; i++) {
          var a = chess.get(atk[i]);
          if (a && (VAL[a.type] || 0) < lowest) lowest = VAL[a.type] || 0;
        }
        var gain = def.length ? (victim - lowest) : victim;
        if (gain > best.value) best = { value: gain, piece: cell.type, square: cell.square };
      }
    }
    return best;
  }

  /* what the side to move wins by capturing on this square, exchanges counted
     down the way a player would (a small static exchange evaluation) */
  function seeGain(chess, sq, depth) {
    if (depth <= 0) return 0;
    var caps = chess.moves({ verbose: true }).filter(function (m) { return m.to === sq; });
    if (!caps.length) return 0;
    caps.sort(function (a, b) { return (VAL[a.piece] || 0) - (VAL[b.piece] || 0); });
    var best = 0;
    for (var i = 0; i < caps.length; i++) {
      var m = caps[i];
      var victim = VAL[m.captured] || 0;
      try { chess.move({ from: m.from, to: m.to, promotion: 'q' }); } catch (e) { continue; }
      var back = seeGain(chess, sq, depth - 1);
      chess.undo();
      var gain = victim - back;
      if (gain > best) best = gain;
    }
    return best;
  }

  /* the biggest piece of `color` the other side can take for free right now,
     measured on legal moves only, so a pinned attacker is not counted */
  function freeWin(chess, color) {
    var best = { value: 0, piece: null, square: null };
    var caps = chess.moves({ verbose: true }).filter(function (m) { return !!m.captured; });
    for (var i = 0; i < caps.length; i++) {
      var cap = caps[i];
      var victim = VAL[cap.captured] || 0;
      if (!victim) continue;
      var c = new Chess(chess.fen());
      try { c.move({ from: cap.from, to: cap.to, promotion: 'q' }); } catch (e) { continue; }
      var back = seeGain(c, cap.to, 4);
      var gain = victim - back;
      if (gain > best.value) best = { value: gain, piece: cap.captured, square: cap.to };
    }
    return best;
  }

  /* would this move leave a piece of ours to be taken for free? A piece that
     was already loose on the same square is not the move's fault, so it does
     not warn again — moving it to another square that is also attacked does */
  function losePiece(g, from, to) {
    var after;
    try {
      after = new Chess(g.chess.fen());
      after.move({ from: from, to: to, promotion: 'q' });
    } catch (e) { return null; }
    if (after.inCheck()) return null;          // they have to answer the check first
    if (after.isCheckmate()) return null;
    var was = hangingValue(g.chess, g.playerColor);
    var will = freeWin(after, g.playerColor);
    if (will.value < 3) return null;
    if (was.piece === will.piece && was.square === will.square && will.value <= was.value + 0.5) return null;
    return will;
  }

  function clearWarn() {
    if (S.warn && S.warn.el && S.warn.el.parentNode) S.warn.el.parentNode.removeChild(S.warn.el);
    S.warn = null;
  }

  function showWarn(g, from, to, meta, info) {
    clearWarn();
    var wrapEl = pageEl();
    var side = wrapEl && wrapEl.querySelector('.game-side');
    var boardWrap = wrapEl && wrapEl.querySelector('.board-wrap');
    if (!side && !boardWrap) return;
    var el = document.createElement('div');
    el.className = 'ps-warn';
    el.setAttribute('role', 'status');
    el.innerHTML = '<span class="ps-warn-ico" aria-hidden="true">⚠</span>' +
      '<span class="ps-warn-txt">' + esc(s('warn') + (s(info.piece) || info.piece)) + '</span>' +
      '<span class="ps-warn-acts">' +
      '<button type="button" class="btn primary ps-warn-go">' + esc(s('playAnyway')) + '</button>' +
      '<button type="button" class="btn ghost ps-warn-no">' + esc(s('cancel')) + '</button>' +
      '</span>';
    if (side) side.insertBefore(el, side.firstChild);
    else boardWrap.appendChild(el);
    S.warn = { el: el, from: from, to: to, meta: meta, game: g };

    el.querySelector('.ps-warn-go').addEventListener('click', function () {
      var w = S.warn;
      clearWarn();
      if (!w || w.game !== game()) return;
      S.force = true;
      try { w.game.handleUserMove(w.from, w.to, w.meta); } finally { S.force = false; }
    });
    el.querySelector('.ps-warn-no').addEventListener('click', function () {
      sfx('click');
      clearWarn();
      var gg = game();
      if (gg) {
        gg.board.clearSelection();
        gg.board.setPosition(gg.chess);
        var h = gg.chess.history({ verbose: true });
        if (h.length) gg.board.highlightLast(h[h.length - 1].from, h[h.length - 1].to);
        gg.board.setInteractive(!gg.over && (gg.mode === 'local' || gg.chess.turn() === gg.playerColor));
      }
    });
  }

  /* ==================== the game page chrome ==================== */
  function ensureButtons(g, wrapEl) {
    var acts = wrapEl.querySelector('.side-actions');
    if (!acts) return;

    if (freePlay(g) && !acts.querySelector('#psUndo')) {
      var u = document.createElement('button');
      u.className = 'btn';
      u.id = 'psUndo';
      u.type = 'button';
      u.innerHTML = '<span aria-hidden="true">↶</span> ' + esc(s('undo'));
      u.addEventListener('click', function () {
        var live = game();
        if (live) takeBack(live);
      });
      acts.insertBefore(u, acts.firstChild);
    }
    /* free play keeps one undo button, ours: the built-in one is limited by
       the level's takebacks and would sit next to ours doing the same job */
    var builtin = wrapEl.querySelector('#btnUndo');
    var note = wrapEl.querySelector('#tbNote');
    if (builtin) builtin.classList.toggle('ps-hide', freePlay(g));
    if (note) note.classList.toggle('ps-hide', freePlay(g));
    if (!freePlay(g)) {
      var old = acts.querySelector('#psUndo');
      if (old && old.parentNode) old.parentNode.removeChild(old);
    }

    if (!acts.querySelector('#psReplay')) {
      var r = document.createElement('button');
      r.className = 'btn';
      r.id = 'psReplay';
      r.type = 'button';
      r.innerHTML = '<span aria-hidden="true">▶</span> ' + esc(s('replay'));
      r.addEventListener('click', function () { openReplay(); });
      acts.appendChild(r);
    }
  }

  function syncButtons(g, wrapEl) {
    var u = wrapEl.querySelector('#psUndo');
    if (u) u.disabled = !freePlay(g) || g.over || g.thinking || !g.chess.history().length;
    var r = wrapEl.querySelector('#psReplay');
    if (r) r.disabled = !g.chess.history().length;
  }

  function afterRender() {
    var g = game();
    var wrapEl = pageEl();
    if (!wrapEl) return;
    clearWarn();
    clearArrow();
    S.warned = { w: false, b: false };
    S.lastFen = null;
    S.lastEval = null;
    S.evalTries = 0;
    if (g) {
      ensureEval(wrapEl);
      ensureButtons(g, wrapEl);
      syncButtons(g, wrapEl);
      if (evalOn()) {
        if (window.requestAnimationFrame) requestAnimationFrame(function () { try { fitEval(wrapEl); } catch (e) {} });
        else fitEval(wrapEl);
      }
      scheduleEval(500);
    }
  }

  /* ==================== install: wrap, never edit ==================== */
  var installed = false;

  function install() {
    if (installed || !window.Play || !window.Game || !window.App || !window.Board) return false;
    installed = true;

    /* ---- the game page ---- */
    var renderGame = Play.renderGame;
    Play.renderGame = function () {
      var cfg = Play.pending;
      /* a fresh free game starts on the clock picked on the setup page */
      if (cfg && (cfg.mode === 'open' || cfg.mode === 'local') &&
        !cfg.resume && !(cfg.moves && cfg.moves.length)) {
        cfg.clock = presetClock();
      }
      var out = renderGame.apply(this, arguments);
      try { afterRender(); } catch (e) {}
      return out;
    };

    var refresh = Play.refresh;
    Play.refresh = function () {
      var out = refresh.apply(this, arguments);
      try {
        var g = game();
        var wrapEl = pageEl();
        if (g && wrapEl) {
          syncButtons(g, wrapEl);
          scheduleEval();
        }
      } catch (e) {}
      return out;
    };

    var tick = Play.tickClock;
    Play.tickClock = function (g, wrap) {
      var out = tick.apply(this, arguments);
      try { clockWatch(g, wrap); } catch (e) {}
      return out;
    };

    /* the 30s cue is ours now: the built-in one only fires on the exact tick */
    var cues = Game.prototype.clockCues;
    Game.prototype.clockCues = function (side) {
      if (!this.clocks || this.over) return;
      var ms = this.clocks[side];
      if (!(ms > 0)) return;
      if (!this._cue) this._cue = { w: null, b: null };
      var sec = Math.ceil(ms / 1000);
      if (this._cue[side] === sec) return;
      this._cue[side] = sec;
      if (sec <= 10) sfx('clockTick', sec);
    };

    /* ---- beginner warning sits in front of the player's own move ---- */
    var handleUserMove = Game.prototype.handleUserMove;
    Game.prototype.handleUserMove = function (from, to, meta) {
      if (!S.force && beginnerOn() && this === game() && !this.over) {
        var info = null;
        try { info = losePiece(this, from, to); } catch (e) { info = null; }
        if (info) { showWarn(this, from, to, meta, info); return; }
      }
      return handleUserMove.apply(this, arguments);
    };

    /* a friend match: the host's clock comes from the picker */
    var startOnline = Play.startOnline;
    Play.startOnline = function (role, wrap, code, clock) {
      if (role === 'host') clock = presetClock() || { base: 600, inc: 0 };
      return startOnline.call(this, role, wrap, code, clock);
    };

    /* the board has to be refitted when the eval bar is on: run after the
       site's own resize pass so the hugging width wins */
    var watchFit = Play.watchFit;
    Play.watchFit = function (wrap) {
      var out = watchFit.apply(this, arguments);
      if (evalOn()) {
        if (S.fitFn) {
          window.removeEventListener('resize', S.fitFn);
          window.removeEventListener('orientationchange', S.fitFn);
        }
        S.fitFn = function () { try { fitEval(wrap); } catch (e) {} };
        window.addEventListener('resize', S.fitFn);
        window.addEventListener('orientationchange', S.fitFn);
      }
      return out;
    };

    /* ---- the setup page: the time picker ---- */
    var renderOpenSetup = App.renderOpenSetup;
    App.renderOpenSetup = function () {
      var out = renderOpenSetup.apply(this, arguments);
      try { injectSetup(); } catch (e) {}
      return out;
    };

    var renderFriend = Play.renderFriend;
    Play.renderFriend = function () {
      var out = renderFriend.apply(this, arguments);
      try { injectFriend(); } catch (e) {}
      return out;
    };

    /* ---- settings rows ---- */
    var renderSettings = App.renderSettings;
    App.renderSettings = function () {
      var out = renderSettings.apply(this, arguments);
      try { settingsRows(); } catch (e) {}
      return out;
    };

    return true;
  }

  function hideIfLabel(el) {
    if (!el || !el.classList) return;
    if (el.classList.contains('page-sub') || el.classList.contains('chip-row')) el.classList.add('ps-hide');
  }

  function hideEl(el, hide) {
    if (!el) return;
    el.classList.toggle('ps-hide', hide !== false);
  }

  function injectSetup() {
    var page = document.querySelector('#view .page.setup');
    if (!page || page.querySelector('#psTimeBox')) return;
    var row = page.querySelector('#timeRow');
    var custom = page.querySelector('#customTime');
    var anchor = row || custom || page.querySelector('.setup-actions');
    if (!anchor || !anchor.parentNode) return;

    var holder = document.createElement('div');
    holder.innerHTML = timeBoxHTML();
    var box = holder.firstElementChild;
    anchor.parentNode.insertBefore(box, anchor);
    bindTimeBox(box);

    /* the old chip row is replaced by the picker (custom time lives inside it) */
    hideEl(row);
    hideEl(custom);
  }

  function injectFriend() {
    var row = document.querySelector('#view #friendTime');
    if (!row || !row.parentNode || document.querySelector('#view #psTimeBox')) return;
    var incRow = document.querySelector('#view #friendInc');

    var holder = document.createElement('div');
    holder.innerHTML = timeBoxHTML({ friend: true });
    var box = holder.firstElementChild;
    row.parentNode.insertBefore(box, row);
    bindTimeBox(box);

    hideEl(row);
    hideEl(incRow);
    /* the labels and the note that belonged to the old rows */
    hideIfLabel(row.previousElementSibling);
    if (incRow) {
      hideIfLabel(incRow.previousElementSibling);
      hideIfLabel(incRow.nextElementSibling);
    }
  }

  function settingsRows() {
    var page = document.querySelector('#view .page.settings');
    if (!page || page.querySelector('#chkPsEval')) return;
    var group = document.createElement('div');
    group.className = 'set-group ps-setgroup';
    group.innerHTML =
      '<div class="set-row"><div class="set-lab">' + esc(s('evalLabel')) + '</div>' +
      '<label class="switch"><input type="checkbox" id="chkPsEval"' + (evalOn() ? ' checked' : '') + '><span></span></label></div>' +
      '<div class="set-hint">' + esc(s('evalHint')) + '</div>' +
      '<div class="set-row"><div class="set-lab">' + esc(s('begLabel')) + '</div>' +
      '<label class="switch"><input type="checkbox" id="chkPsBeg"' + (beginnerOn() ? ' checked' : '') + '><span></span></label></div>' +
      '<div class="set-hint">' + esc(s('begHint')) + '</div>';

    var groups = page.querySelectorAll('.set-group');
    var last = groups[groups.length - 1];
    if (last && last.parentNode) last.parentNode.insertBefore(group, last);
    else page.appendChild(group);

    var ev = group.querySelector('#chkPsEval');
    ev.addEventListener('change', function () {
      Store.set(K.eval, !!ev.checked);
      sfx('click');
      if (!ev.checked) {
        removeEval();
        clearArrow();
      } else {
        var wrapEl = pageEl();
        if (wrapEl && game()) {
          ensureEval(wrapEl);
          scheduleEval(300);
        }
      }
    });
    var bg = group.querySelector('#chkPsBeg');
    bg.addEventListener('change', function () {
      Store.set(K.beg, !!bg.checked);
      sfx('click');
      if (!bg.checked) clearWarn();
    });
  }

  /* ==================== boot ==================== */
  if (!install()) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', function () { install(); }, { once: true });
    }
  }

  /* a small surface for the tests */
  window.PlaySuite = {
    install: install,
    evalOn: evalOn,
    beginnerOn: beginnerOn,
    presetId: presetId,
    presetClock: presetClock,
    setPreset: function (id) { Store.set(K.time, id); },
    takeBack: function () { var g = game(); return g ? takeBack(g) : false; },
    openReplay: openReplay,
    closeReplay: closeReplay,
    lastEval: function () { return S.lastEval; },
    warning: function () { return S.warn ? { from: S.warn.from, to: S.warn.to, text: S.warn.el.querySelector('.ps-warn-txt').textContent } : null; },
    acceptWarning: function () {
      var b = S.warn && S.warn.el.querySelector('.ps-warn-go');
      if (b) { b.click(); return true; }
      return false;
    }
  };
})();
