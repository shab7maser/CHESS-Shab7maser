/* تدريب متقدم — تلات أوضاع: تحدي الألغاز (سريع/طويل)، عينك على الرقعة، وخمّن النقلة.
   ملف مستقل: كل النصوص جواه (مصري + إنجليزي) زي js/learn.js، ومش بيلمس js/i18n.js.
   الرقعة والمحرك من ملفات الموقع نفسها (chess.min.js + board.js)، والألغاز من
   js/training.js / data/puzzles.js. */
(function () {
  'use strict';

  var KEY_RUSH = 'rushBest';   // { 3: n, 5: n } — أفضل نتيجة لكل وقت
  var VISION_COUNT = 10;

  /* ---------- النصوص: مصري + إنجليزي ---------- */
  var UI = {
    eg: {
      back: 'رجوع للتمرين',
      loading: 'بيحمّل...',
      noData: 'بيانات الألغاز مش موجودة',
      rushTitle3: 'تحدي الألغاز السريع',
      rushTitle5: 'تحدي الألغاز الطويل',
      rushCardTitle: 'تحدي الألغاز السريع',
      rushSub: 'حلّ ألغاز ورا بعض قبل ما الوقت يخلص. كل لغز صح +1، وكل غلطة −1 ثانية.',
      rushCardSub: '3 دقايق — أو 5 دقايق في التحدي الطويل',
      pickTime: 'اختار الوقت',
      min3: '3 دقايق',
      min5: '5 دقايق',
      start: 'ابدأ',
      score: 'النتيجة',
      time: 'الوقت',
      best: 'أفضل نتيجة',
      puzzlesSolved: 'لغز صح',
      again: 'تاني',
      timeUp: 'خلص الوقت',
      mateIn: 'كش مات في {n}',
      correct: 'صح',
      wrongPen: 'غلط −1 ثانية',
      newBest: 'أحسن نتيجة لحد دلوقتي!',
      visionTitle: 'عينك على الرقعة',
      visionSub: '10 أسئلة على الرقعة. بص كويس ودوس على المربع الصح.',
      visionCardSub: '10 أسئلة — دوس على المربع الصح',
      qKingW: 'فين الملك الأبيض؟',
      qKingB: 'فين الملك الأسود؟',
      qLoose: 'مين القطعة اللي مش محمية؟',
      qCheck: 'فين الكش؟',
      qOf: 'سؤال {n} من {t}',
      right: 'صح',
      wrongWas: 'غلط — الصح على {sq}',
      tapSquare: 'دوس على المربع اللي إجابته',
      explKing: 'الملك {name} واقف على {sq}.',
      explLoose: 'القطعة على {sq} ({piece}) مهاجَمة من غير أي حماية من قطعتها.',
      explCheck: 'القطعة على {sq} هي اللي بتدي كش للملك.',
      guessTitle: 'خمّن النقلة',
      guessSub: 'أول نقلتين من الحل ظاهرين على الرقعة — اختار النقلة اللي بعدهم.',
      guessCardSub: '3 اختيارات + شرح ليه الصح صح',
      pickMove: 'اختار النقلة اللي بعد كده',
      rightMove: 'صح — دي النقلة',
      wrongMove: 'مش الصح — النقلة كانت {san}',
      why: 'ليه؟',
      explMate: 'كش مات: الملك مش لاقي مربع آمن ومفيش قطعة تقدر تتصدى أو تتاخد.',
      explCheckMove: 'بيدي كش، فالملك لازم يتحرك أو يتغطى — وده اللي بيكمّل الهجوم.',
      explTake: 'وبتشيل {piece} من {sq}.',
      explFollow: 'وهي النقلة اللي بتكمّل الكش مات في {n} نقلات.',
      next: 'التالي',
      done: 'خلص',
      result: '{n} من {t} صح',
      pieceW: 'الأبيض',
      pieceB: 'الأسود',
      pieces: { p: 'بيدق', n: 'حصان', b: 'فيل', r: 'رخ', q: 'وزير', k: 'ملك' }
    },
    en: {
      back: 'Back to training',
      loading: 'Loading...',
      noData: 'Puzzle data is missing',
      rushTitle3: 'Quick Puzzle Challenge',
      rushTitle5: 'Long Puzzle Challenge',
      rushCardTitle: 'Quick Puzzle Challenge',
      rushSub: 'Solve puzzles back to back before the clock runs out. Right +1, a wrong move −1 second.',
      rushCardSub: '3 min — or 5 min in the long challenge',
      pickTime: 'Pick the time',
      min3: '3 min',
      min5: '5 min',
      start: 'Start',
      score: 'Score',
      time: 'Time',
      best: 'Best',
      puzzlesSolved: 'puzzles solved',
      again: 'Again',
      timeUp: "Time's up",
      mateIn: 'Mate in {n}',
      correct: 'Correct',
      wrongPen: 'Wrong −1 second',
      newBest: 'New best score!',
      visionTitle: 'Board Eye',
      visionSub: '10 questions on the board. Look closely and tap the right square.',
      visionCardSub: '10 questions — tap the right square',
      qKingW: 'Where is the White king?',
      qKingB: 'Where is the Black king?',
      qLoose: 'Which piece is unprotected?',
      qCheck: 'Where is the check?',
      qOf: 'Question {n} of {t}',
      right: 'Right',
      wrongWas: 'Wrong — it was {sq}',
      tapSquare: 'Tap the square that answers it',
      explKing: 'The {name} king stands on {sq}.',
      explLoose: 'The piece on {sq} ({piece}) is attacked with nothing defending it.',
      explCheck: 'The piece on {sq} is the one giving check to the king.',
      guessTitle: 'Guess the Move',
      guessSub: 'The first two moves of the solution are already played — pick the move that comes next.',
      guessCardSub: '3 choices + why the right one works',
      pickMove: 'Pick the next move',
      rightMove: 'Right — that is the move',
      wrongMove: 'Not quite — the move was {san}',
      why: 'Why?',
      explMate: 'It is mate: the king has no safe square and nothing can block or take the piece.',
      explCheckMove: 'It gives check, so the king has to move or block, which keeps the attack going.',
      explTake: 'It also takes the {piece} on {sq}.',
      explFollow: 'And it is the move that keeps the forced mate in {n} moves.',
      next: 'Next',
      done: 'Done',
      result: '{n} of {t} right',
      pieceW: 'White',
      pieceB: 'Black',
      pieces: { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen', k: 'king' }
    }
  };

  /* ---------- helpers ---------- */
  function lang() {
    var l = (window.I18N && window.I18N.getLang) ? window.I18N.getLang() : 'ar';
    return (l === 'ar' || l === 'eg') ? 'eg' : 'en';
  }
  function t(key, params) {
    var d = UI[lang()] || UI.eg;
    var s = d[key];
    if (s == null) s = UI.en[key];
    if (s == null) return key;
    if (params) s = s.replace(/\{(\w+)\}/g, function (m, k) { return params[k] != null ? params[k] : m; });
    return s;
  }
  /* المربعات والنقلات لاتينية: نعزلها LRI/PDI عشان ما تتقلبش في RTL */
  function ltr(s) {
    return '\u2066' + s + '\u2069';
  }
  function pieceName(type) {
    var d = UI[lang()] || UI.eg;
    return (d.pieces && d.pieces[type]) || type;
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  function snd(name) {
    if (window.Sound && typeof window.Sound[name] === 'function') {
      try { window.Sound[name](); } catch (e) {}
    }
  }
  function fmtTime(ms) {
    if (ms < 0) ms = 0;
    var s = Math.ceil(ms / 1000);
    var m = Math.floor(s / 60), r = s % 60;
    return m + ':' + (r < 10 ? '0' : '') + r;
  }
  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var x = a[i]; a[i] = a[j]; a[j] = x;
    }
    return a;
  }
  function moveObj(u) {
    return { from: u.slice(0, 2), to: u.slice(2, 4), promotion: u.length > 4 ? u[4] : 'q' };
  }
  function kingSquare(chess, color) {
    var rows = chess.board();
    for (var r = 0; r < 8; r++) {
      for (var c = 0; c < 8; c++) {
        var cell = rows[r][c];
        if (cell && cell.type === 'k' && cell.color === color) return cell.square;
      }
    }
    return null;
  }
  /* كل قطع اللاعب اللي عليها هجوم من الخصم ومفيش حاجة من قطعها بتحميها */
  function loosePieces(chess, color) {
    var out = [];
    var rows = chess.board();
    var opp = color === 'w' ? 'b' : 'w';
    for (var r = 0; r < 8; r++) {
      for (var c = 0; c < 8; c++) {
        var cell = rows[r][c];
        if (!cell || cell.color !== color || cell.type === 'k') continue;
        if (chess.attackers(cell.square, opp).length && !chess.attackers(cell.square, color).length) {
          out.push({ square: cell.square, type: cell.type });
        }
      }
    }
    return out;
  }
  function allPuzzles() {
    var out = [];
    var data = window.PUZZLES;
    if (!data) return out;
    ['mate1', 'mate2', 'mate3'].forEach(function (sec) {
      var arr = data[sec] || [];
      for (var i = 0; i < arr.length; i++) {
        out.push({ sec: sec, index: i, fen: arr[i][0], line: arr[i][1], mate: arr[i][2], side: arr[i][3] || 'w' });
      }
    });
    return out;
  }
  function bestScore(minutes) {
    var b = Store.get(KEY_RUSH);
    if (!b || typeof b !== 'object') b = {};
    return b[minutes] || 0;
  }
  function saveBest(minutes, n) {
    var b = Store.get(KEY_RUSH);
    if (!b || typeof b !== 'object') b = {};
    if ((b[minutes] || 0) >= n) return false;
    b[minutes] = n;
    Store.set(KEY_RUSH, b);
    return true;
  }

  /* ---------- صفحة مشتركة ---------- */
  function pageShell(titleKey, subKey) {
    var wrap = el('div', 'page tr-page');
    wrap.innerHTML =
      '<div class="tr-head">' +
      '<button class="btn link tr-back" id="trBack">← ' + esc(t('back')) + '</button>' +
      '<h2 class="page-title" id="trTitle">' + esc(t(titleKey)) + '</h2>' +
      '<p class="page-sub">' + esc(t(subKey)) + '</p>' +
      '</div>' +
      '<div class="tr-main">' +
      '<div class="tr-board"><div id="trBoard" class="board-host"></div></div>' +
      '<div class="tr-side" id="trSide"></div>' +
      '</div>';
    document.getElementById('view').appendChild(wrap);
    wrap.querySelector('#trBack').addEventListener('click', function () { snd('click'); App.go('#/train'); });
    return wrap;
  }
  function setText(sel, v) {
    var e = document.querySelector(sel);
    if (e) e.textContent = v;
  }
  /* الضغط على مربع من غير تحريك قطعة (أوضاع الرؤية والتخمين) */
  function onSquareTap(board, cb) {
    var host = board.host;
    host.addEventListener('pointerdown', function (e) {
      var sq = board.eventSquare(e);
      if (!sq) sq = board.squareAtPoint(e.clientX, e.clientY);
      if (!sq) return;
      e.preventDefault();
      cb(sq);
    });
  }
  function markSquare(board, sq, cls) {
    var e = board.squareEl(sq);
    if (e) e.classList.add(cls);
  }

  /* ============ ١. تحدي الألغاز — ٣ دقايق (سريع) و٥ دقايق (طويل) ============ */
  function rushTitle(min) {
    var e = document.getElementById('trTitle');
    if (e) e.textContent = t(min === 5 ? 'rushTitle5' : 'rushTitle3');
  }
  var rush = { timer: null, board: null, S: null, side: null };

  function rushHud() {
    var S = rush.S;
    rush.side.innerHTML =
      '<div class="tr-card">' +
      '<div class="tr-hud">' +
      '<div class="tr-stat"><span class="tr-lab">' + esc(t('score')) + '</span><b class="tr-val" id="rScore">' + S.score + '</b></div>' +
      '<div class="tr-stat"><span class="tr-lab">' + esc(t('time')) + '</span><b class="tr-val" id="rTime">' + fmtTime(S.endAt - Date.now()) + '</b></div>' +
      '<div class="tr-stat"><span class="tr-lab">' + esc(t('best')) + '</span><b class="tr-val" id="rBest">' + Math.max(bestScore(S.minutes), S.score) + '</b></div>' +
      '</div>' +
      '<div class="tr-status" id="rStatus"></div>' +
      '</div>';
  }
  function rushStatus(text, kind) {
    var e = document.querySelector('#rStatus');
    if (!e) return;
    e.textContent = text;
    e.className = 'tr-status' + (kind ? ' ' + kind : '');
  }
  function rushTick() {
    var S = rush.S;
    if (!S || !S.live) return;
    var left = S.endAt - Date.now();
    setText('#rTime', fmtTime(left));
    if (left <= 0) rushEnd();
  }
  function rushPenalty() {
    var S = rush.S;
    if (!S || !S.live) return;
    S.wrong++;
    S.endAt -= 1000;
    rush.board.setPosition(S.chess);
    rush.board.flashIllegal();
    snd('illegal');
    rushStatus(t('wrongPen'), 'bad');
    rushTick();
  }
  function rushSolved() {
    var S = rush.S;
    S.score++;
    snd('win');
    setText('#rScore', S.score);
    setText('#rBest', Math.max(bestScore(S.minutes), S.score));
    rushStatus(t('correct'), 'good');
    rush.board.setInteractive(false);
    setTimeout(function () { if (rush.S && rush.S.live) rushNext(); }, 320);
  }
  function rushNext() {
    var S = rush.S;
    if (!S || !S.live) return;
    S.qi++;
    if (S.qi >= S.queue.length) { S.queue = shuffle(allPuzzles()); S.qi = 0; }
    var p = S.queue[S.qi];
    S.p = p;
    S.step = 0;
    try { S.chess = new Chess(p.fen); } catch (e) { S.chess = null; }
    if (!S.chess) { rushNext(); return; }
    rush.board.setOrientation(p.side === 'w' ? 'w' : 'b');
    rush.board.setPosition(S.chess);
    rush.board.setInteractive(true);
    rushStatus(t('mateIn', { n: p.mate }));
  }
  function rushMove(from, to) {
    var S = rush.S;
    if (!S || !S.live || !S.p) return;
    var exp = S.p.line[S.step];
    if (!exp || exp.slice(0, 2) !== from || exp.slice(2, 4) !== to) { rushPenalty(); return; }
    var mv = null;
    try { mv = S.chess.move(moveObj(exp)); } catch (e) { mv = null; }
    if (!mv) { rushPenalty(); return; }
    rush.board.animateMove(mv);
    snd(mv.captured ? 'capture' : 'move');
    S.step++;
    if (S.step >= S.p.line.length) { rushSolved(); return; }
    // رد الخصم من الحل نفسه
    rush.board.setInteractive(false);
    setTimeout(function () {
      var s = rush.S;
      if (!s || !s.live || !s.p) return;
      var rep = s.p.line[s.step];
      var rmv = null;
      try { rmv = s.chess.move(moveObj(rep)); } catch (e) { rmv = null; }
      if (!rmv) { rushNext(); return; }
      rush.board.animateMove(rmv);
      snd(rmv.captured ? 'capture' : 'move');
      s.step++;
      if (s.step >= s.p.line.length) { rushSolved(); return; }
      rush.board.setInteractive(true);
    }, 380);
  }
  function rushEnd() {
    var S = rush.S;
    if (!S || !S.live) return;
    S.live = false;
    if (rush.timer) { clearInterval(rush.timer); rush.timer = null; }
    rush.board.setInteractive(false);
    var prev = bestScore(S.minutes);
    var isNew = saveBest(S.minutes, S.score);
    snd(isNew ? 'win' : 'draw');
    rush.side.innerHTML =
      '<div class="tr-card tr-end">' +
      '<div class="tr-end-lab">' + esc(t('timeUp')) + '</div>' +
      '<div class="tr-end-score">' + S.score + '</div>' +
      '<div class="tr-end-sub">' + esc(t('puzzlesSolved')) + '</div>' +
      '<div class="tr-end-best">' + esc(t('best')) + ': <b>' + Math.max(prev, S.score) + '</b></div>' +
      (isNew ? '<div class="tr-new">' + esc(t('newBest')) + '</div>' : '') +
      '<div class="tr-end-actions">' +
      '<button class="btn primary big" id="trAgain">' + esc(t('again')) + '</button>' +
      '<button class="btn ghost" id="trHome">' + esc(t('back')) + '</button>' +
      '</div></div>';
    rush.side.querySelector('#trAgain').addEventListener('click', function () {
      snd('click');
      rushStart(S.minutes);
    });
    rush.side.querySelector('#trHome').addEventListener('click', function () {
      snd('click');
      App.go('#/train');
    });
  }
  function rushStart(minutes) {
    rushTitle(minutes);
    var queue = shuffle(allPuzzles());
    if (!queue.length) { App.toast(t('noData')); return; }
    rush.S = {
      minutes: minutes, score: 0, wrong: 0, qi: -1, step: 0,
      queue: queue, chess: null, p: null,
      endAt: Date.now() + minutes * 60000, live: true
    };
    rushHud();
    rushNext();
    if (rush.timer) clearInterval(rush.timer);
    rush.timer = setInterval(rushTick, 200);
    rushTick();
  }
  function renderRush() {
    var wrap = pageShell('rushTitle3', 'rushSub');
    rush.side = wrap.querySelector('#trSide');
    rush.board = new Board(wrap.querySelector('#trBoard'), {
      orientation: 'w',
      interactive: false,
      canSelect: function (sq, color) { return !!(rush.S && rush.S.live && rush.S.p && color === rush.S.p.side); },
      getMoves: function (sq) {
        return (rush.S && rush.S.chess) ? rush.S.chess.moves({ square: sq, verbose: true }) : [];
      },
      onMove: function (from, to) { rushMove(from, to); }
    });
    // before the run starts the board shows the normal starting position
    try { rush.board.setPosition(new Chess()); } catch (e) {}
    rush.side.innerHTML =
      '<div class="tr-card">' +
      '<div class="tr-card-title">' + esc(t('pickTime')) + '</div>' +
      '<div class="chip-row tr-times">' +
      '<button class="chip on" data-min="3">' + esc(t('min3')) + '</button>' +
      '<button class="chip" data-min="5">' + esc(t('min5')) + '</button>' +
      '</div>' +
      '<button class="btn primary big tr-go" id="trStart">' + esc(t('start')) + '</button>' +
      '<div class="tr-note">' + esc(t('best')) + ': <b id="rBestIdle">' + bestScore(3) + '</b></div>' +
      '</div>';
    var chosen = 3;
    var chips = rush.side.querySelectorAll('[data-min]');
    Array.prototype.forEach.call(chips, function (b) {
      b.addEventListener('click', function () {
        chosen = +b.dataset.min;
        Array.prototype.forEach.call(chips, function (x) { x.classList.toggle('on', x === b); });
        rushTitle(chosen);
        snd('click');
        var idle = rush.side.querySelector('#rBestIdle');
        if (idle) idle.textContent = bestScore(chosen);
      });
    });
    rush.side.querySelector('#trStart').addEventListener('click', function () {
      snd('click');
      rushStart(chosen);
    });
  }

  function clearMarks(board) {
    var sqs = board.host.querySelectorAll('.sq');
    for (var i = 0; i < sqs.length; i++) {
      sqs[i].classList.remove('sq-last', 'sq-check', 'sq-best', 'tr-ok', 'tr-bad');
    }
  }

  /* ============ ٢. عينك على الرقعة ============ */
  var vision = { board: null, Q: null, i: 0, score: 0, side: null, locked: true };

  function visionPool() {
    var pool = { king: [], loose: [], check: [] };
    allPuzzles().forEach(function (p) {
      var ch;
      try { ch = new Chess(p.fen); } catch (e) { return; }
      ['w', 'b'].forEach(function (c) {
        var ks = kingSquare(ch, c);
        if (ks) pool.king.push({ type: 'king', fen: p.fen, color: c, answer: ks, side: ch.turn() });
        var found = loosePieces(ch, c);
        if (found.length === 1) {
          pool.loose.push({ type: 'loose', fen: p.fen, color: c, answer: found[0].square, piece: found[0].type, side: ch.turn() });
        }
      });
      try {
        var c2 = new Chess(p.fen);
        var mv = c2.move(moveObj(p.line[0]));
        if (!mv || !c2.inCheck()) return;
        var turn = c2.turn();
        var att = c2.attackers(kingSquare(c2, turn), turn === 'w' ? 'b' : 'w');
        if (att.length === 1) {
          pool.check.push({ type: 'check', fen: c2.fen(), color: turn === 'w' ? 'b' : 'w', answer: att[0], side: turn });
        }
      } catch (e) {}
    });
    return pool;
  }
  function buildVision() {
    var pool = visionPool();
    var qs = [];
    [['king', 4], ['loose', 3], ['check', 3]].forEach(function (plan) {
      var arr = shuffle(pool[plan[0]].slice());
      for (var i = 0; i < plan[1] && i < arr.length; i++) qs.push(arr[i]);
    });
    if (qs.length < VISION_COUNT) {
      var rest = shuffle(pool.king.concat(pool.loose, pool.check));
      for (var i = 0; i < rest.length && qs.length < VISION_COUNT; i++) {
        var q = rest[i];
        var dup = false;
        for (var j = 0; j < qs.length; j++) {
          if (qs[j].type === q.type && qs[j].fen === q.fen && qs[j].answer === q.answer) { dup = true; break; }
        }
        if (!dup) qs.push(q);
      }
    }
    return shuffle(qs).slice(0, VISION_COUNT);
  }
  function visionQuestion(q) {
    if (q.type === 'king') return t(q.color === 'w' ? 'qKingW' : 'qKingB');
    if (q.type === 'loose') return t('qLoose');
    return t('qCheck');
  }
  function visionExplain(q) {
    if (q.type === 'king') return t('explKing', { name: t(q.color === 'w' ? 'pieceW' : 'pieceB'), sq: ltr(q.answer) });
    if (q.type === 'loose') return t('explLoose', { sq: ltr(q.answer), piece: pieceName(q.piece) });
    return t('explCheck', { sq: ltr(q.answer) });
  }
  function visionStatus(text, kind) {
    var e = document.querySelector('#vStatus');
    if (!e) return;
    e.textContent = text;
    e.className = 'tr-status' + (kind ? ' ' + kind : '');
  }
  function visionAsk() {
    var v = vision;
    if (!v.board) return;
    if (v.i >= v.Q.length) { visionEnd(); return; }
    var q = v.Q[v.i];
    var ch;
    try { ch = new Chess(q.fen); } catch (e) { v.i++; visionAsk(); return; }
    v.locked = false;
    v.board.setOrientation(q.side === 'w' ? 'w' : 'b');
    v.board.setPosition(ch);
    clearMarks(v.board);
    v.side.innerHTML =
      '<div class="tr-card">' +
      '<div class="tr-qmeta">' + esc(t('qOf', { n: v.i + 1, t: v.Q.length })) + ' · ' +
      esc(t('right')) + ' <b>' + v.score + '</b></div>' +
      '<div class="tr-question">' + esc(visionQuestion(q)) + '</div>' +
      '<div class="tr-status" id="vStatus">' + esc(t('tapSquare')) + '</div>' +
      '</div>';
  }
  function visionTap(sq) {
    var v = vision;
    if (!v.board || v.locked || v.i >= v.Q.length) return;
    var q = v.Q[v.i];
    v.locked = true;
    var ok = sq === q.answer;
    if (ok) {
      v.score++;
      markSquare(v.board, sq, 'tr-ok');
      snd('win');
      visionStatus(t('right') + ' — ' + visionExplain(q), 'good');
    } else {
      markSquare(v.board, sq, 'tr-bad');
      markSquare(v.board, q.answer, 'tr-ok');
      snd('illegal');
      visionStatus(t('wrongWas', { sq: ltr(q.answer) }) + ' — ' + visionExplain(q), 'bad');
    }
    var live = v.side.querySelector('.tr-qmeta b');
    if (live) live.textContent = v.score;
    v.i++;
    setTimeout(function () { if (vision.board) visionAsk(); }, ok ? 1200 : 2000);
  }
  function visionEnd() {
    var v = vision;
    v.locked = true;
    v.side.innerHTML =
      '<div class="tr-card tr-end">' +
      '<div class="tr-end-lab">' + esc(t('visionTitle')) + '</div>' +
      '<div class="tr-end-score">' + v.score + '<span class="tr-end-of">/' + v.Q.length + '</span></div>' +
      '<div class="tr-end-sub">' + esc(t('result', { n: v.score, t: v.Q.length })) + '</div>' +
      '<div class="tr-end-actions">' +
      '<button class="btn primary big" id="vAgain">' + esc(t('again')) + '</button>' +
      '<button class="btn ghost" id="vHome">' + esc(t('back')) + '</button>' +
      '</div></div>';
    v.side.querySelector('#vAgain').addEventListener('click', function () { snd('click'); App.go('#/vision'); });
    v.side.querySelector('#vHome').addEventListener('click', function () { snd('click'); App.go('#/train'); });
  }
  function renderVision() {
    var wrap = pageShell('visionTitle', 'visionSub');
    vision.side = wrap.querySelector('#trSide');
    vision.board = new Board(wrap.querySelector('#trBoard'), { orientation: 'w', interactive: false });
    var Q = buildVision();
    if (!Q.length) {
      vision.side.innerHTML = '<div class="tr-card"><div class="tr-note">' + esc(t('noData')) + '</div></div>';
      return;
    }
    vision.Q = Q;
    vision.i = 0;
    vision.score = 0;
    onSquareTap(vision.board, visionTap);
    visionAsk();
  }

  /* ============ ٣. خمّن النقلة ============ */
  var guess = { board: null, Q: null, i: 0, score: 0, side: null, locked: true };

  /* قد إيه النقلة دي قريبة من الصح — عشان الاختيارات الغلط تبقى معقولة */
  function closeness(m, c) {
    var s = 0;
    if (m.from === c.from) s += 4;
    if (m.to === c.to) s += 4;
    if (m.piece === c.piece) s += 3;
    if (!!m.captured === !!c.captured) s += 1;
    if (m.san.indexOf('#') > -1) s += 2;
    else if (m.san.indexOf('+') > -1) s += 1;
    return s;
  }
  function buildGuess() {
    var out = [];
    allPuzzles().forEach(function (p) {
      if (!p.line || p.line.length < 3) return;
      var ch;
      try { ch = new Chess(p.fen); } catch (e) { return; }
      for (var i = 0; i < 2; i++) {
        var mv = null;
        try { mv = ch.move(moveObj(p.line[i])); } catch (e) { mv = null; }
        if (!mv) return;
      }
      var answer = moveObj(p.line[2]);
      var legal = ch.moves({ verbose: true });
      var correct = null;
      for (var j = 0; j < legal.length; j++) {
        if (legal[j].from === answer.from && legal[j].to === answer.to) { correct = legal[j]; break; }
      }
      if (!correct) return;
      var others = legal.filter(function (m) { return m !== correct; });
      others.sort(function (a, b) { return closeness(b, correct) - closeness(a, correct); });
      var picks = shuffle(others.slice(0, 6)).slice(0, 2);
      if (picks.length < 2) return;
      out.push({
        fen: ch.fen(),
        side: ch.turn(),
        mate: p.mate,
        lastFrom: p.line[1].slice(0, 2),
        lastTo: p.line[1].slice(2, 4),
        correct: correct,
        options: shuffle([correct].concat(picks))
      });
    });
    return out;
  }
  function guessExplain(q) {
    var parts = [];
    var c;
    try { c = new Chess(q.fen); } catch (e) { return ''; }
    var mv = null;
    try { mv = c.move({ from: q.correct.from, to: q.correct.to, promotion: q.correct.promotion || 'q' }); } catch (e) {}
    var mate = !!(c.isCheckmate && c.isCheckmate());
    if (mate) parts.push(t('explMate'));
    else if (c.inCheck()) parts.push(t('explCheckMove'));
    if (mv && mv.captured) parts.push(t('explTake', { piece: pieceName(mv.captured), sq: ltr(q.correct.to) }));
    if (!mate) parts.push(t('explFollow', { n: q.mate }));
    return parts.join(' ');
  }
  function guessAsk() {
    var g = guess;
    if (!g.board) return;
    if (g.i >= g.Q.length) { guessEnd(); return; }
    var q = g.Q[g.i];
    var ch;
    try { ch = new Chess(q.fen); } catch (e) { g.i++; guessAsk(); return; }
    g.locked = false;
    g.board.setOrientation(q.side === 'w' ? 'w' : 'b');
    g.board.setPosition(ch);
    clearMarks(g.board);
    g.board.highlightLast(q.lastFrom, q.lastTo);
    g.side.innerHTML =
      '<div class="tr-card">' +
      '<div class="tr-qmeta">' + esc(t('qOf', { n: g.i + 1, t: g.Q.length })) + ' · ' +
      esc(t('right')) + ' <b>' + g.score + '</b></div>' +
      '<div class="tr-question">' + esc(t('pickMove')) + '</div>' +
      '<div class="tr-opts">' + q.options.map(function (m, k) {
        return '<button class="tr-opt" data-k="' + k + '">' + esc(ltr(m.san)) + '</button>';
      }).join('') + '</div>' +
      '<div class="tr-status" id="gStatus"></div>' +
      '<div class="tr-foot" id="gFoot"></div>' +
      '</div>';
    var btns = g.side.querySelectorAll('.tr-opt');
    Array.prototype.forEach.call(btns, function (b) {
      b.addEventListener('click', function () { guessPick(+b.dataset.k); });
    });
  }
  function guessPick(k) {
    var g = guess;
    if (!g.board || g.locked || g.i >= g.Q.length) return;
    var q = g.Q[g.i];
    g.locked = true;
    var picked = q.options[k];
    var ok = picked === q.correct;
    var btns = g.side.querySelectorAll('.tr-opt');
    Array.prototype.forEach.call(btns, function (b) {
      b.disabled = true;
      var m = q.options[+b.dataset.k];
      if (m === q.correct) b.classList.add('ok');
      else if (+b.dataset.k === k) b.classList.add('bad');
    });
    if (ok) { g.score++; snd('win'); } else { snd('illegal'); }
    var st = g.side.querySelector('#gStatus');
    st.className = 'tr-status ' + (ok ? 'good' : 'bad');
    st.innerHTML = '<b>' + esc(ok ? t('rightMove') : t('wrongMove', { san: ltr(q.correct.san) })) + '</b>' +
      '<div class="tr-why"><span class="tr-why-lab">' + esc(t('why')) + '</span> ' + esc(guessExplain(q)) + '</div>';
    try {
      var c = new Chess(q.fen);
      var mv = c.move({ from: q.correct.from, to: q.correct.to, promotion: q.correct.promotion || 'q' });
      g.board.animateMove(mv);
      g.board.setCheck(c.inCheck() ? kingSquare(c, c.turn()) : null);
    } catch (e) {}
    var live = g.side.querySelector('.tr-qmeta b');
    if (live) live.textContent = g.score;
    try { st.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (e) {}
    g.i++;
    var next = el('button', 'btn primary tr-next', esc(g.i >= g.Q.length ? t('done') : t('next')));
    next.addEventListener('click', function () { snd('click'); guessAsk(); });
    g.side.querySelector('#gFoot').appendChild(next);
  }
  function guessEnd() {
    var g = guess;
    g.locked = true;
    g.side.innerHTML =
      '<div class="tr-card tr-end">' +
      '<div class="tr-end-lab">' + esc(t('guessTitle')) + '</div>' +
      '<div class="tr-end-score">' + g.score + '<span class="tr-end-of">/' + g.Q.length + '</span></div>' +
      '<div class="tr-end-sub">' + esc(t('result', { n: g.score, t: g.Q.length })) + '</div>' +
      '<div class="tr-end-actions">' +
      '<button class="btn primary big" id="gAgain">' + esc(t('again')) + '</button>' +
      '<button class="btn ghost" id="gHome">' + esc(t('back')) + '</button>' +
      '</div></div>';
    g.side.querySelector('#gAgain').addEventListener('click', function () { snd('click'); App.go('#/guess'); });
    g.side.querySelector('#gHome').addEventListener('click', function () { snd('click'); App.go('#/train'); });
  }
  function renderGuess() {
    var wrap = pageShell('guessTitle', 'guessSub');
    guess.side = wrap.querySelector('#trSide');
    guess.board = new Board(wrap.querySelector('#trBoard'), { orientation: 'w', interactive: false });
    var Q = buildGuess();
    if (!Q.length) {
      guess.side.innerHTML = '<div class="tr-card"><div class="tr-note">' + esc(t('noData')) + '</div></div>';
      return;
    }
    guess.Q = shuffle(Q);
    guess.i = 0;
    guess.score = 0;
    guessAsk();
  }

  /* ---------- الربط مع الراوتر ---------- */
  var ROUTES = { rush: renderRush, vision: renderVision, guess: renderGuess };

  function routeParts() {
    var r = (location.hash || '#/home').replace(/^#\/?/, '');
    return r.split('/');
  }
  function teardown() {
    if (rush.timer) { clearInterval(rush.timer); rush.timer = null; }
    if (rush.S) rush.S.live = false;
    if (rush.board) { rush.board.destroy(); rush.board = null; }
    if (vision.board) { vision.board.destroy(); vision.board = null; }
    if (guess.board) { guess.board.destroy(); guess.board = null; }
    vision.locked = true;
    guess.locked = true;
  }

  var Trainers = {
    routes: ['rush', 'vision', 'guess'],
    teardown: teardown,
    label: function (mode) {
      return t(mode === 'rush' ? 'rushCardTitle' : mode === 'vision' ? 'visionTitle' : 'guessTitle');
    },
    sub: function (mode) {
      return t(mode === 'rush' ? 'rushCardSub' : mode === 'vision' ? 'visionCardSub' : 'guessCardSub');
    },
    render: function (mode) { if (ROUTES[mode]) ROUTES[mode](); }
  };

  function install() {
    if (!window.App || window.App.__trainersInstalled) return;
    window.App.__trainersInstalled = true;
    var origRender = window.App.render;
    window.App.render = function () {
      var name = routeParts()[0];
      if (ROUTES[name]) {
        teardown();
        if (window.Learn && window.Learn.teardown) { try { window.Learn.teardown(); } catch (e) {} }
        try {
          var g = window.App.currentGame && window.App.currentGame();
          if (g && g.destroy) g.destroy();
          if (window.App.setGame) window.App.setGame(null);
        } catch (e) {}
        if (window.Play) window.Play.game = null;
        document.body.classList.remove('game-mode');
        if (window.App.applyLang) window.App.applyLang();
        if (window.App.renderShell) window.App.renderShell();
        var view = document.getElementById('view');
        if (view) view.innerHTML = '';
        ROUTES[name]();
        window.scrollTo(0, 0);
        return;
      }
      teardown();
      return origRender.apply(window.App, arguments);
    };
  }

  window.Trainers = Trainers;

  /* js/app.js بيتحمّل بعد الملف ده، فـ install() وقت التحميل مش بتلاقي App.
     قبل كده كان فيه فرع واحد بس بيحاول تاني، فالمسارات التلاتة (rush/vision/guess)
     كانت بتوقع على الرئيسية. دلوقتي بنحاول لحد ما App يظهر (بحد أقصى ~10 ثواني). */
  var booted = false;
  function afterInstall() {
    install();
    if (!window.App || !window.App.__trainersInstalled) return false;
    if (!booted) {
      booted = true;
      if (ROUTES[routeParts()[0]]) { try { window.App.render(); } catch (e) {} }
    }
    return true;
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', afterInstall);
  else afterInstall();
  (function retry(n) {
    if (afterInstall()) return;
    if (n > 50) return;
    setTimeout(function () { retry(n + 1); }, 200);
  })(0);
})();
