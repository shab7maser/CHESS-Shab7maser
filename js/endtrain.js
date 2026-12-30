/* «تدريب إضافي» — حزمة مستقلة عن باقي الموقع:
   ١) تدريب النهايات: مولّد أوضاع نهاية (ملكة / قلعة / بيدق / بيدقين / بيدقين
      للطرفين) بمستويات صعوبة، اللاعب بيلعبها ضد المحرك لحد كش مات حقيقي،
      مع عدّاد نقلات وأفضل نتيجة محفوظة لكل وضع ومستوى.
   ٢) كوتش يومي: كارت في الرئيسية بتمرين صغير مبني على أضعف نوع خطأ من
      تحليل آخر مبارياته، مع سلسلة أيام (ستريك) وزرار «ابدأ التمرين».
   ٣) تلميح بصري: إطار نابض على المربع الصح + سهم، مرة واحدة وبعدها يختفي،
      في تدريب الألغاز (/train)، لغز اليوم (/daily)، وتمارين الحزمة دي.
   كل الربط مع الموقع بلَفّ (wrapping) وقت التشغيل — مفيش ملف تاني اتلمس.
   الرقعة من board.js، المحرك من engine.js، اللغز اليومي من puzzle.js. */
(function () {
  'use strict';

  var KEY = 'shab7maser_endtrain_v1';
  var FILES = 'abcdefgh';
  var VAL = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
  var BOT = { 1: 1, 2: 2, 3: 3 };

  /* ---------------- النصوص ---------------- */
  var UI = {
    ar: {
      title: 'تدريب إضافي',
      sub: 'نهايات متولّدة تتلعب ضد المحرك لحد كش مات، وكوتش يومي على أضعف حاجة في لعبك.',
      open: 'ابدأ',
      back: 'رجوع',
      backAll: 'كل الأوضاع',
      levels: 'مستوى الصعوبة',
      lv1: 'مبتدئ', lv2: 'متوسط', lv3: 'متقدم',
      goal: 'الهدف: كش مات لملك الأسود.',
      yourTurn: 'دورك.',
      botThinking: 'البوت بيفكر…',
      engineWait: 'بجهّز المحرك…',
      moves: 'نقلاتك: {n}',
      best: 'أفضل نتيجة: {n} نقلة',
      noBest: 'لسه ما خلصتهاش',
      win: 'كش مات! تمام كده.',
      winSub: 'خلصتها في {n} نقلة.',
      record: 'أحسن من آخر مرة!',
      stalemate: 'تعادل بالزنقة: الملك مالوش نقلة ومش في كش. جرّب تاني.',
      draw: 'تعادل. جرّب تاني.',
      lost: 'خسرت القطعة. من الأول أحب.',
      botWin: 'البوت عملك مات. من الأول.',
      reset: 'من الأول',
      newPos: 'وضع جديد',
      hint: 'تلميح',
      hintUsed: 'شوف السهم على الرقعة.',
      hintNone: 'مفيش تلميح أحسن من كده.',
      hintOnce: 'التلميح ظهر مرة واحدة بس.',
      done: 'خلص',
      progress: 'خلصت {n} من {t} وضع',
      coachTitle: 'كوتش اليوم',
      coachStart: 'ابدأ التمرين',
      coachDone: 'تمرين النهاردة خلص ✓',
      coachAgain: 'التمرين خلص — تقدر تعيده براحتك',
      streak: 'سلسلة: {n} يوم ورا بعض',
      streak0: 'ابدأ السلسلة النهاردة',
      coachTipHang: 'أكبر غلطة عندك: بتسيب قطعتك مكشوفة. قبل أي نقلة اسأل نفسك: القطعة دي محمية؟',
      coachTipMisscapture: 'أكبر غلطة عندك: بتفوّت أكل مجاني. بص على كل أكل متاح قبل ما تلعب.',
      coachTipLose: 'أكبر غلطة عندك: بتبادل غلط. قبل التبادل احسب: هو بيدّي إيه وأنا باخد إيه.',
      coachTipGeneric: 'لسه مفيش تحليل كفاية. العب مباراة وشوف التحليل، وهنا هيطلع أضعف حاجة عندك.',
      coachFrom: 'من {g} تحليل: {n} مرة',
      coachGoalHang: 'حرّك القطعة اللي عليها الضغط قبل ما تتاكل.',
      coachGoalMisscapture: 'خد القطعة اللي من غير حماية.',
      coachGoalLose: 'متاخدش الطعم — القطعة دي محمية.',
      coachGoalGeneric: 'خد القطعة المجانية.',
      coachSolved: 'تمام! ده بالظبط اللي محتاج تتمرن عليه.',
      coachWrong: 'لسه. جرّب تاني.',
      typeQueen: 'ملكة ضد ملك', typeQueenSub: 'أسهل مات: قرّب ملكك وخلي الوزير يضيّق، وخد بالك من الزنقة.',
      typeRook: 'قلعة ضد ملك', typeRookSub: 'القلعة بتقص المساحة والملك بيسند. صبر مش سرعة.',
      typePawn: 'بيدق ضد ملك', typePawnSub: 'قدّم ملكك قبل البيدق، ولما يبقى حر رقّيه.',
      typeTwoPa: 'بيدقين ضد ملك', typeTwoPaSub: 'بيدقين بيفتحوا الطريق لبعض — قدام واحد ورا التاني.',
      typePawnPa: 'بيدقين للطرفين', typePawnPaSub: 'بيدقك والبيدق التاني قدامه: كول التاني ورقّي بتاعك.',
      noEngine: 'المحرك مش راضي يشتغل — جرّب تحديث الصفحة.'
    },
    eg: {
      title: 'تدريب إضافي',
      sub: 'نهايات متولّدة تلعبها ضد المحرك لحد كش مات، وكوتش يومي على أضعف حاجة عندك.',
      open: 'ابدأ',
      back: 'رجوع',
      backAll: 'كل الأوضاع',
      levels: 'الصعوبة',
      lv1: 'مبتدئ', lv2: 'متوسط', lv3: 'متقدم',
      goal: 'الهدف: كش مات لملك الأسود.',
      yourTurn: 'دورك.',
      botThinking: 'البوت بيفكر…',
      engineWait: 'بجهّز المحرك…',
      moves: 'نقلاتك: {n}',
      best: 'أحسن نتيجة: {n} نقلة',
      noBest: 'لسه ما خلصتهاش',
      win: 'كش مات! تمام كده.',
      winSub: 'خلصتها في {n} نقلة.',
      record: 'أحسن من المرة اللي فاتت!',
      stalemate: 'تعادل بالزنقة: الملك مالوش نقلة ومش في كش. جرّب تاني.',
      draw: 'تعادل. جرّب تاني.',
      lost: 'خسرت القطعة. من الأول أحسن.',
      botWin: 'البوت عملك مات. من الأول.',
      reset: 'من الأول',
      newPos: 'وضع جديد',
      hint: 'تلميح',
      hintUsed: 'بص على السهم اللي على الرقعة.',
      hintNone: 'مفيش تلميح أحسن من كده.',
      hintOnce: 'التلميح ظهر مرة واحدة بس.',
      done: 'خلص',
      progress: 'خلصت {n} من {t} وضع',
      coachTitle: 'كوتش اليوم',
      coachStart: 'ابدأ التمرين',
      coachDone: 'تمرين النهاردة خلص ✓',
      coachAgain: 'التمرين خلص — تعيده براحتك',
      streak: 'سلسلة: {n} يوم ورا بعض',
      streak0: 'ابدأ السلسلة النهاردة',
      coachTipHang: 'أكبر غلطة عندك: بتسيب قطعتك مكشوفة. قبل أي نقلة اسأل: القطعة دي محمية؟',
      coachTipMisscapture: 'أكبر غلطة عندك: بتفوّت أكل مجاني. بص على كل أكل متاح قبل ما تلعب.',
      coachTipLose: 'أكبر غلطة عندك: بتبادل غلط. قبل التبادل احسب: هو بيدّي إيه وأنا باخد إيه.',
      coachTipGeneric: 'لسه مفيش تحليل كفاية. العب مباراة وشوف التحليل، وهنا هيطلع أضعف حاجة عندك.',
      coachFrom: 'من {g} تحليل: {n} مرة',
      coachGoalHang: 'حرّك القطعة اللي عليها الضغط قبل ما تتاكل.',
      coachGoalMisscapture: 'خد القطعة اللي من غير حماية.',
      coachGoalLose: 'متاخدش الطعم — القطعة دي محمية.',
      coachGoalGeneric: 'خد القطعة المجانية.',
      coachSolved: 'تمام! ده بالظبط اللي محتاج تتمرن عليه.',
      coachWrong: 'لسه. جرّب تاني.',
      typeQueen: 'ملكة ضد ملك', typeQueenSub: 'أسهل مات: قرّب ملكك والوزير يضيّق، وخد بالك من الزنقة.',
      typeRook: 'قلعة ضد ملك', typeRookSub: 'القلعة تقص المساحة والملك يسند. صبر مش سرعة.',
      typePawn: 'بيدق ضد ملك', typePawnSub: 'قدّم ملكك قبل البيدق، ولما يبقى حر رقّيه.',
      typeTwoPa: 'بيدقين ضد ملك', typeTwoPaSub: 'بيدقين يفتحوا الطريق لبعض — واحد قدام التاني.',
      typePawnPa: 'بيدقين للطرفين', typePawnPaSub: 'بيدقك والتاني قدامه: خد التاني ورقّي بتاعك.',
      noEngine: 'المحرك مش شغال — جرّب تحديث الصفحة.'
    },
    en: {
      title: 'Extra training',
      sub: 'Generated endgames you play out against the engine until mate, plus a daily coach on your weakest habit.',
      open: 'Start',
      back: 'Back',
      backAll: 'All positions',
      levels: 'Difficulty',
      lv1: 'Easy', lv2: 'Normal', lv3: 'Hard',
      goal: 'Goal: checkmate the black king.',
      yourTurn: 'Your move.',
      botThinking: 'The bot is thinking…',
      engineWait: 'Warming up the engine…',
      moves: 'Your moves: {n}',
      best: 'Best: {n} moves',
      noBest: 'Not finished yet',
      win: 'Checkmate! Done.',
      winSub: 'You finished it in {n} moves.',
      record: 'Better than last time!',
      stalemate: 'Stalemate: the king has no move and is not in check. Try again.',
      draw: 'A draw. Try again.',
      lost: 'You lost the piece. Start over.',
      botWin: 'The bot mated you. Start over.',
      reset: 'Start over',
      newPos: 'New position',
      hint: 'Hint',
      hintUsed: 'Watch the arrow on the board.',
      hintNone: 'No better hint than that.',
      hintOnce: 'The hint shows once.',
      done: 'Done',
      progress: '{n} of {t} positions finished',
      coachTitle: "Today's coach",
      coachStart: 'Start the drill',
      coachDone: "Today's drill is done ✓",
      coachAgain: 'Drill finished — replay it any time',
      streak: 'Streak: {n} days in a row',
      streak0: 'Start the streak today',
      coachTipHang: 'Your biggest leak: you leave pieces hanging. Before every move ask: is this piece defended?',
      coachTipMisscapture: 'Your biggest leak: you miss free captures. Check every capture before you move.',
      coachTipLose: 'Your biggest leak: bad trades. Count what you give and what you get.',
      coachTipGeneric: 'Not enough analysis yet. Play a game and read the report — your weakest habit shows up here.',
      coachFrom: 'from {g} reports: {n} times',
      coachGoalHang: 'Move the pressured piece before it is taken.',
      coachGoalMisscapture: 'Take the undefended piece.',
      coachGoalLose: 'Do not take the bait — that piece is defended.',
      coachGoalGeneric: 'Take the free piece.',
      coachSolved: 'That is exactly what you need to practise.',
      coachWrong: 'Not yet. Try again.',
      typeQueen: 'Queen vs king', typeQueenSub: 'The easiest mate: walk your king up, squeeze with the queen, mind stalemate.',
      typeRook: 'Rook vs king', typeRookSub: 'The rook cuts space, the king supports. Patience, not speed.',
      typePawn: 'Pawn vs king', typePawnSub: 'Lead with the king, then push the pawn and promote.',
      typeTwoPa: 'Two pawns vs king', typeTwoPaSub: 'Two pawns help each other: one in front, one behind.',
      typePawnPa: 'Pawn vs pawn', typePawnPaSub: 'Your pawn with theirs in front: take theirs, promote yours.',
      noEngine: 'The engine did not start — reload the page.'
    }
  };

  function lang() {
    var l = (window.I18N && window.I18N.getLang) ? window.I18N.getLang() : 'ar';
    if (l === 'ar') return 'ar';
    if (l === 'eg') return 'eg';
    return 'en';
  }
  function t(key, p) {
    var d = UI[lang()] || UI.eg;
    var s = d[key];
    if (s == null) s = UI.en[key];
    if (s == null) s = UI.eg[key];
    if (s == null) return key;
    if (p) s = s.replace(/\{(\w+)\}/g, function (m, k) { return p[k] != null ? p[k] : m; });
    return s;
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
  function toast(msg) {
    if (window.App && window.App.toast) { try { window.App.toast(msg); } catch (e) {} }
  }

  /* ---------------- الحفظ ---------------- */
  function blankState() {
    return { v: 1, best: {}, done: {}, coach: { day: '', streak: 0, last: '', type: '' } };
  }
  var st = loadState();
  function loadState() {
    var empty = blankState();
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return empty;
      var d = JSON.parse(raw);
      if (!d || typeof d !== 'object') return empty;
      if (!d.best || typeof d.best !== 'object') d.best = {};
      if (!d.done || typeof d.done !== 'object') d.done = {};
      if (!d.coach || typeof d.coach !== 'object') d.coach = empty.coach;
      return d;
    } catch (e) { return empty; }
  }
  function saveState() {
    try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {}
  }
  function ymd(d) {
    function p2(n) { return (n < 10 ? '0' : '') + n; }
    return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate());
  }
  function yesterday() {
    var d = new Date();
    d.setDate(d.getDate() - 1);
    return ymd(d);
  }
  function coachStreak() {
    var c = st.coach || {};
    if (c.last === ymd(new Date()) || c.last === yesterday()) return c.streak || 0;
    return 0;
  }

  /* ---------------- عشوائية قابلة للتكرار ---------------- */
  function seedOf(str) {
    var h = 2166136261;
    str = String(str);
    for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function rngFrom(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function ri(rnd, a, b) { return a + Math.floor(rnd() * (b - a + 1)); }
  function one(rnd, arr) { return arr[Math.floor(rnd() * arr.length)]; }

  /* ---------------- أدوات الرقعة ---------------- */
  function sqName(f, r) { return FILES.charAt(f) + r; }
  function fileOf(s) { return FILES.indexOf(String(s).charAt(0)); }
  function rankOf(s) { return parseInt(String(s).charAt(1), 10); }
  function cheb(a, b) {
    return Math.max(Math.abs(fileOf(a) - fileOf(b)), Math.abs(rankOf(a) - rankOf(b)));
  }
  function allSquares() {
    var out = [];
    for (var r = 1; r <= 8; r++) for (var f = 0; f < 8; f++) out.push(sqName(f, r));
    return out;
  }
  function mapToFen(map, turn) {
    var rows = [];
    for (var r = 8; r >= 1; r--) {
      var row = '', empty = 0;
      for (var f = 0; f < 8; f++) {
        var p = map[sqName(f, r)];
        if (!p) { empty++; continue; }
        if (empty) { row += empty; empty = 0; }
        row += p;
      }
      if (empty) row += empty;
      rows.push(row);
    }
    return rows.join('/') + ' ' + (turn || 'w') + ' - - 0 1';
  }
  function newChess(fen) {
    try { return new window.Chess(fen); } catch (e) { return null; }
  }
  /* وضع قانوني: الأبيض عليه الدور، مش في كش، ومفيش كش على الأسود، وفيه نقلات */
  function legalStart(map) {
    var c = newChess(mapToFen(map, 'w'));
    if (!c) return null;
    if (c.inCheck()) return null;
    if (!c.moves().length) return null;
    if (c.isCheckmate && c.isCheckmate()) return null;
    if (c.isStalemate && c.isStalemate()) return null;
    var cb = newChess(mapToFen(map, 'b'));
    if (!cb || cb.inCheck()) return null;
    if (kingsTouch(map)) return null;
    return mapToFen(map, 'w');
  }
  function kingsTouch(map) {
    var w = null, b = null;
    for (var s in map) {
      if (!Object.prototype.hasOwnProperty.call(map, s)) continue;
      if (map[s] === 'K') w = s;
      if (map[s] === 'k') b = s;
    }
    return !!(w && b && cheb(w, b) < 2);
  }
  function materialOf(c, color) {
    var sum = 0;
    c.board().forEach(function (row) {
      row.forEach(function (cell) {
        if (cell && cell.color === color) sum += VAL[cell.type] || 0;
      });
    });
    return sum;
  }
  /* أكبر مكسب مادي ممكن للطرف اللي عليه الدور بأكل واحد */
  function bestGain(c) {
    var best = 0;
    var list = [];
    try { list = c.moves({ verbose: true }); } catch (e) { list = []; }
    var mover = c.turn();
    var other = mover === 'w' ? 'b' : 'w';
    for (var i = 0; i < list.length; i++) {
      var m = list[i];
      if (!m.captured) continue;
      var gain = VAL[m.captured] || 0;
      var defs = [];
      try { defs = c.attackers(m.to, other) || []; } catch (e) { defs = []; }
      if (defs.length) gain -= (VAL[m.piece] || 0);
      if (gain > best) best = gain;
    }
    return best;
  }
  /* نفس الحساب لكن لطرف مش شرط يكون عليه الدور (بنقلب الدور في FEN) */
  function bestGainFor(fen, side) {
    var parts = String(fen).split(' ');
    if (parts.length < 4) return 0;
    parts[1] = side;
    parts[3] = '-';
    var c = newChess(parts.join(' '));
    if (!c) return 0;
    return bestGain(c);
  }
  /* ---------------- المولّد ---------------- */
  var TYPES = [
    { id: 'queen', name: 'typeQueen', sub: 'typeQueenSub', glyph: '♛' },
    { id: 'rook', name: 'typeRook', sub: 'typeRookSub', glyph: '♜' },
    { id: 'pawn', name: 'typePawn', sub: 'typePawnSub', glyph: '♟' },
    { id: 'twopa', name: 'typeTwoPa', sub: 'typeTwoPaSub', glyph: '♟♟' },
    { id: 'pawnpa', name: 'typePawnPa', sub: 'typePawnPaSub', glyph: '♟♚' }
  ];
  var LEVELS = [1, 2, 3];
  function levelName(l) { return t(l === 1 ? 'lv1' : l === 2 ? 'lv2' : 'lv3'); }

  /* ملك الأسود: على الحرف في السهل، وفي النص في الصعب */
  function placeBlackKing(rnd, level) {
    var pool = allSquares().filter(function (s) {
      var f = fileOf(s), r = rankOf(s);
      if (level === 1) return f === 0 || f === 7 || r === 1 || r === 8;
      if (level === 3) return f >= 2 && f <= 5 && r >= 3 && r <= 6;
      return true;
    });
    return one(rnd, pool);
  }
  /* مربع للأبيض بعيد عن ملك الأسود بالمسافة المطلوبة */
  function placeWhiteKing(rnd, bk, minD, maxD) {
    var pool = allSquares().filter(function (s) {
      var d = cheb(s, bk);
      return d >= minD && d <= maxD;
    });
    return pool.length ? one(rnd, pool) : null;
  }
  function buildQueen(map, rnd, level) {
    var bk = placeBlackKing(rnd, level);
    map[bk] = 'k';
    var wk = placeWhiteKing(rnd, bk, level === 1 ? 2 : 4, level === 1 ? 3 : 7);
    if (!wk) return false;
    map[wk] = 'K';
    var qs = allSquares().filter(function (s) {
      if (s === bk || s === wk) return false;
      var d = cheb(s, bk);
      return d >= 2 && d <= (level === 1 ? 3 : 7);
    });
    if (!qs.length) return false;
    map[one(rnd, qs)] = 'Q';
    return true;
  }
  function buildRook(map, rnd, level) {
    var bk = placeBlackKing(rnd, level);
    map[bk] = 'k';
    var wk = placeWhiteKing(rnd, bk, level === 1 ? 3 : 5, 7);
    if (!wk) return false;
    map[wk] = 'K';
    var rs = allSquares().filter(function (s) {
      if (s === bk || s === wk) return false;
      var d = cheb(s, bk);
      return d >= 2 && d <= (level === 1 ? 4 : 7);
    });
    if (!rs.length) return false;
    map[one(rnd, rs)] = 'R';
    return true;
  }
  /* ملك وبيدق ضد ملك: الملك قدام البيدق وملك الأسود بعيد عن عمود الترقية */
  function buildPawn(map, rnd, level) {
    var pf = ri(rnd, 1, 6);                       /* b..g: مفيش بيدق طرفي */
    var pr = level === 1 ? ri(rnd, 4, 5) : ri(rnd, 2, 4);
    var ps = sqName(pf, pr);
    map[ps] = 'P';
    var wkSquares = [];
    for (var df = -1; df <= 1; df++) {
      for (var dr = 1; dr <= 2; dr++) {
        var f = pf + df, r = pr + dr;
        if (f < 0 || f > 7 || r > 8) continue;
        wkSquares.push(sqName(f, r));
      }
    }
    if (!wkSquares.length) return false;
    var wk = one(rnd, wkSquares);
    map[wk] = 'K';
    var bkPool = allSquares().filter(function (s) {
      if (s === wk || s === ps) return false;
      if (fileOf(s) === pf) return false;          /* مش على عمود البيدق */
      return cheb(s, wk) >= (level === 1 ? 4 : 3);
    });
    if (!bkPool.length) return false;
    map[one(rnd, bkPool)] = 'k';
    return true;
  }
  function buildTwoPawns(map, rnd, level) {
    var files = [1, 2, 3, 4, 5, 6];
    var f1 = one(rnd, files), f2 = one(rnd, files.filter(function (f) { return f !== f1; }));
    var r1 = level === 1 ? ri(rnd, 3, 5) : ri(rnd, 2, 4);
    var r2 = level === 1 ? ri(rnd, 3, 5) : ri(rnd, 2, 4);
    var p1 = sqName(f1, r1), p2 = sqName(f2, r2);
    map[p1] = 'P';
    map[p2] = 'P';
    var wkPool = allSquares().filter(function (s) {
      if (s === p1 || s === p2) return false;
      return cheb(s, p1) <= 2 || cheb(s, p2) <= 2;
    });
    if (!wkPool.length) return false;
    var wk = one(rnd, wkPool);
    map[wk] = 'K';
    var bkPool = allSquares().filter(function (s) {
      if (s === wk || s === p1 || s === p2) return false;
      if (fileOf(s) === f1 || fileOf(s) === f2) return false;
      return cheb(s, wk) >= (level === 1 ? 5 : 4);
    });
    if (!bkPool.length) return false;
    map[one(rnd, bkPool)] = 'k';
    return true;
  }
  /* ملكين وبيدقين: بيدقك والبيدق التاني قدامه، وملكك جنبه فياكله ويترقى */
  function buildPawnVsPawn(map, rnd, level) {
    var pf = ri(rnd, 1, 6);
    var pr = level === 1 ? ri(rnd, 5, 6) : ri(rnd, 4, 5);
    if (pr + 1 > 7) return false;
    var ps = sqName(pf, pr);
    var bs = sqName(pf, pr + 1);
    map[ps] = 'P';
    map[bs] = 'p';
    var sides = [-1, 1].filter(function (d) { return pf + d >= 0 && pf + d <= 7; });
    if (!sides.length) return false;
    var wk = sqName(pf + one(rnd, sides), pr + 1);
    if (wk === bs) return false;
    map[wk] = 'K';
    var bkPool = allSquares().filter(function (s) {
      if (s === wk || s === ps || s === bs) return false;
      if (fileOf(s) === pf) return false;
      return cheb(s, wk) >= (level === 1 ? 5 : 4);
    });
    if (!bkPool.length) return false;
    map[one(rnd, bkPool)] = 'k';
    return true;
  }
  var BUILDERS = {
    queen: buildQueen, rook: buildRook, pawn: buildPawn,
    twopa: buildTwoPawns, pawnpa: buildPawnVsPawn
  };
  var FALLBACK = {
    queen: '8/8/8/4k3/8/8/8/3QK3 w - - 0 1',
    rook: '8/8/8/4k3/8/8/8/R3K3 w - - 0 1',
    pawn: 'k7/8/8/8/8/8/3KP3/8 w - - 0 1',
    twopa: 'k7/8/8/8/8/8/3PP3/3K4 w - - 0 1',
    pawnpa: '7k/8/3Kp3/4P3/8/8/8/8 w - - 0 1'
  };
  function genEndgame(type, level, rnd) {
    var build = BUILDERS[type] || buildQueen;
    for (var i = 0; i < 400; i++) {
      var map = {};
      if (!build(map, rnd, level || 2)) continue;
      var fen = legalStart(map);
      if (!fen) continue;
      var c = newChess(fen);
      if (!c) continue;
      /* فايدة مادية للأبيض، ومفيش أكل مجاني عليه أول نقلة.
         في وضع البيدقين المتقابلين التعادل المادي مقصود: الفوز جاي من
         أكل البيدق اللي قدام بيدقك، فبنطلب بس إن بيدقك متقدم. */
      var diff = materialOf(c, 'w') - materialOf(c, 'b');
      if (type === 'pawnpa') {
        var myPawn = null;
        c.board().forEach(function (row) {
          row.forEach(function (cell) {
            if (cell && cell.type === 'p' && cell.color === 'w') myPawn = cell.square;
          });
        });
        if (!myPawn || rankOf(myPawn) < 4) continue;
      } else if (diff < 1) continue;
      if (bestGainFor(fen, 'b') >= 1) continue;
      if (c.isInsufficientMaterial && c.isInsufficientMaterial()) continue;
      return fen;
    }
    return FALLBACK[type] || FALLBACK.queen;
  }

  /* ---------------- تمارين الكوتش (توليد صغير) ---------------- */
  function sameLine(at, a, b) {
    var df = fileOf(b) - fileOf(a), dr = rankOf(b) - rankOf(a);
    if (!df && !dr) return false;
    if (at === 'r') return df === 0 || dr === 0;
    if (at === 'b') return Math.abs(df) === Math.abs(dr);
    return df === 0 || dr === 0 || Math.abs(df) === Math.abs(dr);
  }
  function pathClear(map, a, b) {
    var df = fileOf(b) - fileOf(a), dr = rankOf(b) - rankOf(a);
    var sf = df === 0 ? 0 : df > 0 ? 1 : -1;
    var sr = dr === 0 ? 0 : dr > 0 ? 1 : -1;
    var f = fileOf(a) + sf, r = rankOf(a) + sr, guard = 0;
    while ((f !== fileOf(b) || r !== rankOf(b)) && guard++ < 9) {
      if (map[sqName(f, r)]) return false;
      f += sf; r += sr;
    }
    return true;
  }
  /* الأبيض بياخد قطعة ساقطة: التمرين بيخلص لما يكسب مادة */
  function drillWin(rnd) {
    for (var i = 0; i < 300; i++) {
      var map = {};
      var bk = one(rnd, allSquares());
      map[bk] = 'k';
      var bt = one(rnd, ['n', 'b', 'r']);
      var bsPool = allSquares().filter(function (s) { return s !== bk && cheb(s, bk) >= 2; });
      if (!bsPool.length) continue;
      var bs = one(rnd, bsPool);
      map[bs] = bt;
      var at = one(rnd, ['r', 'b', 'q']);
      var asPool = allSquares().filter(function (s) {
        if (map[s]) return false;
        if (!sameLine(at, s, bs)) return false;
        return pathClear(map, s, bs);
      });
      if (!asPool.length) continue;
      var as = one(rnd, asPool);
      map[as] = at.toUpperCase();
      var wkPool = allSquares().filter(function (s) {
        if (map[s]) return false;
        return cheb(s, bk) >= 3 && cheb(s, bs) >= 3;
      });
      if (!wkPool.length) continue;
      map[one(rnd, wkPool)] = 'K';
      var fen = legalStart(map);
      if (!fen) continue;
      var c = newChess(fen);
      if (!c) continue;
      var take = c.moves({ verbose: true }).filter(function (m) { return m.to === bs && m.captured; });
      if (!take.length) continue;
      var after = newChess(fen);
      try { after.move({ from: take[0].from, to: take[0].to }); } catch (e) { continue; }
      if (bestGainFor(after.fen(), 'b') > 0) continue;   /* الأكل نفسه مش مجاني؟ بلاش */
      return { fen: fen, goal: 'win', watch: bs, piece: bt };
    }
    return null;
  }
  /* قطعتك تحت الضغط: التمرين بيخلص لما مفيش أكل مجاني على الأبيض */
  function drillSafe(rnd) {
    for (var i = 0; i < 300; i++) {
      var map = {};
      var bk = one(rnd, allSquares());
      map[bk] = 'k';
      var victim = one(rnd, ['n', 'b']);
      var vsPool = allSquares().filter(function (s) { return s !== bk && cheb(s, bk) >= 3; });
      if (!vsPool.length) continue;
      var vs = one(rnd, vsPool);
      map[vs] = victim.toUpperCase();
      var at = one(rnd, ['r', 'q']);
      var asPool = allSquares().filter(function (s) {
        if (map[s]) return false;
        if (!sameLine(at, s, vs)) return false;
        return pathClear(map, s, vs);
      });
      if (!asPool.length) continue;
      var as = one(rnd, asPool);
      map[as] = at.toUpperCase();
      var wkPool = allSquares().filter(function (s) {
        if (map[s]) return false;
        if (cheb(s, bk) < 3) return false;
        if (cheb(s, vs) < 3) return false;            /* ملكك مش بيحمي القطعة */
        if (cheb(s, as) < 3) return false;
        return true;
      });
      if (!wkPool.length) continue;
      map[one(rnd, wkPool)] = 'K';
      var fen = legalStart(map);
      if (!fen) continue;
      var c = newChess(fen);
      if (!c) continue;
      if (bestGainFor(fen, 'b') < 3) continue;        /* لازم يكون فيه تهديد حقيقي */
      return { fen: fen, goal: 'safe', watch: vs, piece: victim };
    }
    return null;
  }
  /* طعم: قطعة للخصم محمية، لو خدتها بتخسر */
  function drillTrade(rnd) {
    for (var i = 0; i < 300; i++) {
      var map = {};
      var bk = one(rnd, allSquares());
      map[bk] = 'k';
      var bait = one(rnd, ['n', 'b']);
      var bsPool = allSquares().filter(function (s) { return s !== bk && cheb(s, bk) >= 3; });
      if (!bsPool.length) continue;
      var bs = one(rnd, bsPool);
      map[bs] = bait;
      var defPool = allSquares().filter(function (s) {
        if (map[s]) return false;
        return Math.abs(fileOf(s) - fileOf(bs)) === 1 && Math.abs(rankOf(s) - rankOf(bs)) === 1;
      });
      if (!defPool.length) continue;
      map[one(rnd, defPool)] = 'p';                    /* بيدق بيحمي الطعم */
      var asPool = allSquares().filter(function (s) {
        if (map[s]) return false;
        if (!sameLine('r', s, bs)) return false;
        return pathClear(map, s, bs);
      });
      if (!asPool.length) continue;
      var as = one(rnd, asPool);
      map[as] = 'R';
      var wkPool = allSquares().filter(function (s) {
        if (map[s]) return false;
        return cheb(s, bk) >= 3 && cheb(s, as) >= 3;
      });
      if (!wkPool.length) continue;
      map[one(rnd, wkPool)] = 'K';
      var fen = legalStart(map);
      if (!fen) continue;
      var c = newChess(fen);
      if (!c) continue;
      if (bestGainFor(fen, 'b') > 0) continue;        /* الرخ مش تحت الضغط */
      var take = c.moves({ verbose: true }).filter(function (m) { return m.to === bs && m.captured; });
      if (!take.length) continue;
      var after = newChess(fen);
      try { after.move({ from: take[0].from, to: take[0].to }); } catch (e) { continue; }
      if (bestGainFor(after.fen(), 'b') < 2) continue; /* لازم يكون طعم خسران */
      return { fen: fen, goal: 'safe', watch: bs, piece: bait };
    }
    return null;
  }
  function coachDrill(type, seed) {
    var rnd = rngFrom(seedOf(seed));
    var out = null;
    if (type === 'misscapture' || type === 'generic') out = drillWin(rnd);
    else if (type === 'lose') out = drillTrade(rnd);
    else out = drillSafe(rnd);
    return out || { fen: FALLBACK.pawn, goal: 'safe', watch: '', piece: 'p' };
  }
  /* تمرين اتخلص؟ */
  function drillSolved(drill, before, after) {
    if (!after) return false;
    if (drill.goal === 'win') {
      /* المكسب = فرق المادة بيني وبين الخصم زاد نقطتين على الأقل */
      var d0 = materialOf(before, 'w') - materialOf(before, 'b');
      var d1 = materialOf(after, 'w') - materialOf(after, 'b');
      return d1 - d0 >= 2;
    }
    return bestGainFor(after.fen(), 'b') <= 0;
  }

  /* ---------------- أضعف نوع خطأ من التحليل ---------------- */
  var START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
  function faultStats() {
    var counts = { hang: 0, misscapture: 0, lose: 0 };
    var games = 0;
    var list = [];
    try {
      list = (window.History && History.all) ? History.all() : (window.Store ? Store.get('history') : []) || [];
    } catch (e) { list = []; }
    if (!Array.isArray(list)) list = [];
    for (var i = 0; i < list.length; i++) {
      var rec = list[i];
      var a = rec && rec.analysis;
      if (!a || !a.m || !a.sum || !a.sum.me) continue;
      games++;
      var me = a.sum.me === 'b' ? 'b' : 'w';
      var c = newChess(rec.startFen || START_FEN);
      if (!c) continue;
      var moves = rec.moves || [];
      for (var k = 0; k < moves.length; k++) {
        var turn = c.turn();
        var mv = null;
        try { mv = c.move({ from: moves[k][0], to: moves[k][1], promotion: moves[k][2] || 'q' }); } catch (e) { mv = null; }
        if (!mv) break;
        var row = a.m[k];
        if (turn === me && row && row.f) counts[row.f] = (counts[row.f] || 0) + 1;
      }
    }
    var best = 'generic', top = 0;
    ['hang', 'misscapture', 'lose'].forEach(function (k) {
      if (counts[k] > top) { top = counts[k]; best = k; }
    });
    return { type: best, n: top, counts: counts, games: games };
  }

  /* ---------------- التلميح البصري ---------------- */
  var hintCounts = {};
  function centerOf(sq, orient) {
    var f = fileOf(sq), r = rankOf(sq);
    if (orient === 'b') return { x: 7 - f + 0.5, y: r - 1 + 0.5 };
    return { x: f + 0.5, y: 8 - r + 0.5 };
  }
  function showHint(host, from, to, orient) {
    if (!host || !from || !to) return null;
    var old = host.querySelector('.et-hintlayer');
    if (old && old.parentNode) old.parentNode.removeChild(old);
    var a = centerOf(from, orient), b = centerOf(to, orient);
    var dx = b.x - a.x, dy = b.y - a.y;
    var len = Math.sqrt(dx * dx + dy * dy) || 1;
    var ux = dx / len, uy = dy / len;
    var sx = a.x + ux * 0.34, sy = a.y + uy * 0.34;
    var ex = b.x - ux * 0.46, ey = b.y - uy * 0.46;
    var hl = 0.26, hw = 0.15;
    var bx = ex - ux * hl, by = ey - uy * hl;
    var nx = -uy, ny = ux;
    function f3(n) { return n.toFixed(3); }
    var head = f3(ex) + ',' + f3(ey) + ' ' +
      f3(bx + nx * hw) + ',' + f3(by + ny * hw) + ' ' +
      f3(bx - nx * hw) + ',' + f3(by - ny * hw);
    var layer = el('div', 'et-hintlayer');
    layer.innerHTML = '<svg viewBox="0 0 8 8" preserveAspectRatio="none" aria-hidden="true">' +
      '<rect class="et-hint-ring" x="' + f3(b.x - 0.44) + '" y="' + f3(b.y - 0.44) + '" width="0.88" height="0.88" rx="0.14"></rect>' +
      '<line class="et-hint-arrow" x1="' + f3(sx) + '" y1="' + f3(sy) + '" x2="' + f3(bx) + '" y2="' + f3(by) + '"></line>' +
      '<polygon class="et-hint-head" points="' + head + '"></polygon>' +
      '</svg>';
    host.appendChild(layer);
    setTimeout(function () { if (layer.parentNode) layer.parentNode.removeChild(layer); }, 3400);
    return layer;
  }
  /* التلميح بيظهر مرة واحدة على النقلة الغلط وبعدها يختفي (٣ مرات كتير على الوضع) */
  function showHintOnce(key, host, from, to, orient) {
    var n = hintCounts[key] || 0;
    if (n >= 3) return false;
    hintCounts[key] = n + 1;
    showHint(host, from, to, orient);
    return true;
  }
  function resetHints(prefix) {
    Object.keys(hintCounts).forEach(function (k) {
      if (!prefix || k.indexOf(prefix) === 0) delete hintCounts[k];
    });
  }

  /* ---------------- رقعة صغيرة ساكنة ---------------- */
  function miniBoard(fen) {
    var rows = String(fen || '').split(' ')[0].split('/');
    var html = '';
    for (var r = 0; r < 8; r++) {
      var row = rows[r] || '8', col = 0;
      for (var i = 0; i < row.length; i++) {
        var ch = row.charAt(i);
        if (ch >= '1' && ch <= '8') {
          for (var k = 0; k < +ch; k++) { html += '<span class="et-mc ' + (((r + col) % 2) ? 'd' : 'l') + '"></span>'; col++; }
        } else {
          var white = ch === ch.toUpperCase();
          var key = (white ? 'w' : 'b') + ch.toUpperCase();
          html += '<span class="et-mc ' + (((r + col) % 2) ? 'd' : 'l') + '">' +
            '<svg viewBox="0 0 45 45" aria-hidden="true">' + (window.PIECE_SVG[key] || '') + '</svg></span>';
          col++;
        }
      }
    }
    return '<div class="et-mini" dir="ltr">' + html + '</div>';
  }

  /* ---------------- حالة الصفحة ---------------- */
  var live = { board: null, timers: [], onRoute: false, chess: null };
  function later(fn, ms) {
    var id = setTimeout(function () {
      var i = live.timers.indexOf(id);
      if (i > -1) live.timers.splice(i, 1);
      fn();
    }, ms);
    live.timers.push(id);
    return id;
  }
  function teardown() {
    live.timers.forEach(function (id) { clearTimeout(id); });
    live.timers = [];
    if (live.board && live.board.destroy) { try { live.board.destroy(); } catch (e) {} }
    live.board = null;
    live.chess = null;
    live.onRoute = false;
  }
  function go(hash) {
    if (location.hash === hash) { routeRender(); return; }
    location.hash = hash;
  }
  function routeRender() {
    var parts = (location.hash || '#/home').replace(/^#\/?/, '').split('/');
    if (parts[0] !== 'endtrain') return;
    renderRoute(parts[1] || '');
  }
  function renderRoute(part) {
    var host = document.getElementById('view');
    if (!host) return;
    teardown();
    host.innerHTML = '';
    if (!part) renderSection(host);
    else if (part === 'coach') renderCoach(host);
    else renderPlay(host, part, 0);
    window.scrollTo(0, 0);
  }

  function bestOf(type, level) {
    var v = st.best[type + ':' + level];
    return (typeof v === 'number' && v > 0) ? v : 0;
  }
  function bestAny(type) {
    var best = 0;
    LEVELS.forEach(function (l) {
      var v = bestOf(type, l);
      if (v && (!best || v < best)) best = v;
    });
    return best;
  }
  function doneCount() {
    var n = 0;
    TYPES.forEach(function (g) { if (bestAny(g.id)) n++; });
    return n;
  }
  var samples = {};
  function sampleFen(type) {
    if (!samples[type]) samples[type] = genEndgame(type, 2, rngFrom(seedOf('sample:' + type)));
    return samples[type];
  }

  /* ---------------- كارت الكوتش (الرئيسية + صفحة القسم) ---------------- */
  function coachToday() {
    var day = ymd(new Date());
    var stats = faultStats();
    var type = stats.type || 'generic';
    var drill = coachDrill(type, day + ':' + type);
    var c = st.coach || {};
    return {
      day: day, type: type, stats: stats, drill: drill,
      done: c.day === day && !!c.done,
      streak: coachStreak()
    };
  }
  function markCoachDone() {
    var day = ymd(new Date());
    if (!st.coach || typeof st.coach !== 'object') st.coach = { day: '', streak: 0, last: '' };
    var c = st.coach;
    if (c.last !== day) {
      c.streak = (c.last === yesterday() ? (c.streak || 0) : 0) + 1;
      c.last = day;
    }
    c.day = day;
    c.done = true;
    saveState();
    return c.streak || 0;
  }
  function tipKey(type) {
    return type === 'hang' ? 'coachTipHang' : type === 'misscapture' ? 'coachTipMisscapture'
      : type === 'lose' ? 'coachTipLose' : 'coachTipGeneric';
  }
  function goalKey(type) {
    return type === 'hang' ? 'coachGoalHang' : type === 'misscapture' ? 'coachGoalMisscapture'
      : type === 'lose' ? 'coachGoalLose' : 'coachGoalGeneric';
  }
  function coachCard() {
    var c = coachToday();
    var card = el('section', 'et-coach' + (c.done ? ' is-done' : ''));
    var from = (c.stats.n && c.stats.games)
      ? t('coachFrom', { g: c.stats.games, n: c.stats.n }) : '';
    card.innerHTML =
      '<div class="et-coach-head">' +
      '  <span class="et-badge">' + esc(t('coachTitle')) + '</span>' +
      '  <span class="et-streak">' + esc(c.streak ? t('streak', { n: c.streak }) : t('streak0')) + '</span>' +
      '</div>' +
      '<div class="et-coach-body">' +
      '  <p class="et-tip">' + esc(t(tipKey(c.type))) + (from ? ' <span class="et-from">' + esc(from) + '</span>' : '') + '</p>' +
      '  <p class="et-goal">' + esc(t(goalKey(c.type))) + '</p>' +
      '</div>' +
      '<div class="et-coach-foot">' +
      '  <button type="button" class="btn primary et-coach-btn">' + esc(c.done ? t('coachAgain') : t('coachStart')) + '</button>' +
      (c.done ? '<span class="et-done">' + esc(t('coachDone')) + '</span>' : '') +
      '</div>';
    var btn = card.querySelector('.et-coach-btn');
    if (btn) btn.addEventListener('click', function () { snd('click'); go('#/endtrain/coach'); });
    return card;
  }
  function homeBox() {
    var box = el('section', 'et-home');
    box.setAttribute('data-et-home', '1');
    box.appendChild(coachCard());
    var link = el('button', 'et-linkcard');
    link.type = 'button';
    link.innerHTML = '<span class="et-link-glyph">♚</span>' +
      '<span class="et-link-body"><span class="et-link-title">' + esc(t('title')) + '</span>' +
      '<span class="et-link-sub">' + esc(t('sub')) + '</span></span>';
    link.addEventListener('click', function () { snd('click'); go('#/endtrain'); });
    box.appendChild(link);
    return box;
  }
  function injectHome() {
    if (!window.Chess) return;
    var page = document.querySelector('#view .page.home');
    if (!page || page.querySelector('[data-et-home]')) return;
    var box = homeBox();
    var firstModes = page.querySelector('.modes');
    if (firstModes && firstModes.parentNode === page) page.insertBefore(box, firstModes);
    else page.appendChild(box);
  }

  /* ---------------- صفحة القسم ---------------- */
  function renderSection(host) {
    var wrap = el('div', 'page et-page');
    var done = doneCount(), total = TYPES.length;
    var pct = total ? Math.round(done / total * 100) : 0;
    wrap.innerHTML =
      '<section class="et-hero">' +
      '  <h1 class="et-h1">' + esc(t('title')) + '</h1>' +
      '  <p class="et-sub">' + esc(t('sub')) + '</p>' +
      '  <div class="et-bar"><i style="width:' + pct + '%"></i></div>' +
      '  <div class="et-bar-lab">' + esc(t('progress', { n: done, t: total })) + '</div>' +
      '</section>';
    var grid = el('div', 'et-grid');
    TYPES.forEach(function (g) {
      var best = bestAny(g.id);
      var card = el('button', 'et-card' + (best ? ' is-done' : ''));
      card.type = 'button';
      card.innerHTML =
        '<span class="et-card-board">' + miniBoard(sampleFen(g.id)) + '</span>' +
        '<span class="et-card-body">' +
        '  <span class="et-card-title">' + esc(t(g.name)) + '</span>' +
        '  <span class="et-card-sub">' + esc(t(g.sub)) + '</span>' +
        '  <span class="et-card-foot">' + (best ? '✓ ' + esc(t('best', { n: best })) : esc(t('noBest'))) + '</span>' +
        '</span>';
      card.addEventListener('click', function () { snd('click'); go('#/endtrain/' + g.id); });
      grid.appendChild(card);
    });
    wrap.appendChild(grid);
    var coachWrap = el('div', 'et-coach-slot');
    coachWrap.appendChild(coachCard());
    wrap.appendChild(coachWrap);
    host.appendChild(wrap);
  }

  /* ---------------- صفحة وضع النهاية ---------------- */
  function findKing(c, side) {
    var sq = null;
    c.board().forEach(function (row) {
      row.forEach(function (cell) { if (cell && cell.type === 'k' && cell.color === side) sq = cell.square; });
    });
    return sq;
  }
  function engineHintFrom(board, fen, key) {
    if (!board || !window.Engine || !Engine.bestMove) return;
    Engine.bestMove(fen, { depth: 10, movetime: 500 }).then(function (res) {
      if (!res || !res.move || !board.host || !board.host.parentNode) return;
      showHintOnce(key, board.host, res.move.from, res.move.to, board.orientation);
    }).catch(function () {});
  }

  function renderPlay(host, typeId, levelArg) {
    var type = null;
    TYPES.forEach(function (g) { if (g.id === typeId) type = g; });
    if (!type) { renderSection(host); return; }
    var lv = LEVELS.indexOf(levelArg) > -1 ? levelArg : 2;
    var wrap = el('div', 'page et-page et-play');
    wrap.innerHTML =
      '<div class="et-top"><button type="button" class="et-back" id="etBack">← ' + esc(t('backAll')) + '</button>' +
      '  <span class="et-crumb">' + esc(t('title')) + '</span></div>' +
      '<h1 class="et-h1">' + esc(t(type.name)) + '</h1>' +
      '<p class="et-sub">' + esc(t(type.sub)) + '</p>' +
      '<div class="et-layout">' +
      '  <div class="et-boardwrap"><div class="board-host" id="etBoard"></div></div>' +
      '  <aside class="et-side">' +
      '    <div class="et-side-lab">' + esc(t('levels')) + '</div>' +
      '    <div class="et-levels" id="etLevels">' + LEVELS.map(function (l) {
        return '<button type="button" class="et-chip' + (l === lv ? ' on' : '') + '" data-lv="' + l + '">' + esc(levelName(l)) + '</button>';
      }).join('') + '</div>' +
      '    <div class="et-status" id="etStatus" role="status" aria-live="polite"></div>' +
      '    <div class="et-counter"><span id="etMoves"></span><span id="etBest"></span></div>' +
      '    <div class="et-actions">' +
      '      <button type="button" class="btn primary" id="etHint">' + esc(t('hint')) + '</button>' +
      '      <button type="button" class="btn ghost" id="etReset">' + esc(t('reset')) + '</button>' +
      '      <button type="button" class="btn ghost" id="etNew">' + esc(t('newPos')) + '</button>' +
      '    </div>' +
      '  </aside>' +
      '</div>';
    host.appendChild(wrap);
    live.onRoute = true;

    var boardHost = wrap.querySelector('#etBoard');
    var statusEl = wrap.querySelector('#etStatus');
    var movesEl = wrap.querySelector('#etMoves');
    var bestEl = wrap.querySelector('#etBest');
    var levelsEl = wrap.querySelector('#etLevels');

    var chess = newChess(FALLBACK[type.id]);
    var startFen = chess.fen();
    var moves = 0, thinking = false, over = false;

    var board = new window.Board(boardHost, {
      orientation: 'w',
      getMoves: function (sq) { return (over || thinking) ? [] : chess.moves({ square: sq, verbose: true }); },
      canSelect: function (sq, color) { return !over && !thinking && color === 'w' && chess.turn() === 'w'; },
      onMove: function (from, to, meta) { if (!meta || !meta.illegal) playerMove(from, to); }
    });
    live.board = board;
    live.chess = chess;

    function setStatus(msg, kind) {
      statusEl.textContent = msg;
      statusEl.className = 'et-status' + (kind ? ' is-' + kind : '');
    }
    function refresh() {
      movesEl.textContent = t('moves', { n: moves });
      var b = bestOf(type.id, lv);
      bestEl.textContent = b ? t('best', { n: b }) : t('noBest');
    }
    function randomReply() {
      var all = chess.moves({ verbose: true });
      if (!all.length) return null;
      var kingMoves = all.filter(function (m) { return (m.piece || '').toLowerCase() === 'k'; });
      var pool = kingMoves.length ? kingMoves : all;
      return pool[Math.floor(Math.random() * pool.length)];
    }
    function finish(kind) {
      over = true;
      board.setInteractive(false);
      if (kind === 'win') {
        var key = type.id + ':' + lv;
        var prev = bestOf(type.id, lv);
        if (!prev || moves < prev) st.best[key] = moves;
        st.done[key] = 1;
        saveState();
        refresh();
        setStatus(t('win') + ' ' + t('winSub', { n: moves }), 'ok');
        snd('win');
        later(function () {
          if (!window.App || !App.modal) return;
          App.modal({
            title: t('win'),
            html: '<p class="res-sub">' + esc(t('winSub', { n: moves })) + '</p>' +
              (prev && moves < prev ? '<p class="et-rec">' + esc(t('record')) + '</p>' : ''),
            actions: [
              { label: t('newPos'), kind: 'primary', onClick: function () { start(lv); } },
              { label: t('backAll'), kind: 'ghost', onClick: function () { go('#/endtrain'); } }
            ]
          });
        }, 420);
        return;
      }
      setStatus(kind === 'stalemate' ? t('stalemate')
        : kind === 'lost' ? t('lost')
          : kind === 'botwin' ? t('botWin') : t('draw'), 'bad');
      snd('draw');
    }
    function checkEnd() {
      if (chess.isCheckmate()) {
        finish(chess.turn() === 'w' ? 'botwin' : 'win');
        return true;
      }
      if (chess.isStalemate()) { finish('stalemate'); return true; }
      if (chess.isInsufficientMaterial && chess.isInsufficientMaterial()) { finish('lost'); return true; }
      if (chess.isDraw && chess.isDraw()) { finish('draw'); return true; }
      return false;
    }
    function botMove() {
      if (over) return;
      thinking = true;
      board.setInteractive(false);
      setStatus(window.Engine && Engine.isReady && Engine.isReady() ? t('botThinking') : t('engineWait'));
      var fen = chess.fen();
      var started = Date.now();
      var ask;
      if (window.Engine && Engine.getMove) {
        ask = Engine.getMove({ fen: fen, level: BOT[lv], randomFn: Math.random, randomMove: randomReply })
          .catch(function () { return randomReply(); });
      } else {
        ask = Promise.resolve(randomReply());
      }
      ask.then(function (mv) {
        var wait = Math.max(0, 300 - (Date.now() - started));
        later(function () {
          thinking = false;
          if (over) return;
          if (!mv) { checkEnd(); return; }
          var done = null;
          try { done = chess.move({ from: mv.from, to: mv.to, promotion: mv.promotion || 'q' }); } catch (e) { done = null; }
          if (!done) { checkEnd(); return; }
          board.animateMove(done);
          snd(done.captured ? 'capture' : (chess.inCheck() ? 'check' : 'move'));
          if (chess.inCheck()) board.setCheck(findKing(chess, 'w'));
          if (checkEnd()) return;
          board.setInteractive(true);
          setStatus(t('yourTurn'));
          refresh();
        }, wait);
      });
    }
    function applyMove(from, to, promo) {
      var fenBefore = chess.fen();
      var mv = null;
      try { mv = chess.move({ from: from, to: to, promotion: promo || 'q' }); } catch (e) { mv = null; }
      if (!mv) { board.setPosition(chess); board.flashIllegal(); snd('illegal'); return; }
      board.animateMove(mv);
      snd(mv.captured ? 'capture' : (chess.inCheck() ? 'check' : 'move'));
      if (chess.inCheck()) board.setCheck(findKing(chess, 'b'));
      moves++;
      refresh();
      if (checkEnd()) return;
      /* نقلة غلط: سبت للمحرك أكل مجاني — يظهر السهم مرة واحدة على النقلة الصح */
      if (bestGainFor(chess.fen(), 'b') >= 3) engineHintFrom(board, fenBefore, 'et:' + type.id + ':' + fenBefore);
      board.setInteractive(false);
      botMove();
    }
    function playerMove(from, to) {
      if (over || thinking || chess.turn() !== 'w') return;
      var promos = chess.moves({ square: from, verbose: true }).filter(function (m) { return m.to === to && m.promotion; });
      if (promos.length && window.Play && Play.pickPromotion) {
        Play.pickPromotion('w', function (pc) { if (pc) applyMove(from, to, pc); });
        return;
      }
      applyMove(from, to, promos.length ? 'q' : null);
    }
    function place(fen) {
      chess = newChess(fen) || newChess(FALLBACK[type.id]);
      live.chess = chess;
      moves = 0;
      thinking = false;
      over = false;
      board.setPosition(chess);
      board.setCheck(null);
      board.markSquare(null);
      board.setInteractive(true);
      setStatus(t('goal') + ' ' + t('yourTurn'));
      refresh();
    }
    function start(level) {
      lv = LEVELS.indexOf(level) > -1 ? level : lv;
      levelsEl.querySelectorAll('.et-chip').forEach(function (b) {
        b.classList.toggle('on', +b.dataset.lv === lv);
      });
      var rnd = rngFrom(seedOf(type.id + ':' + lv + ':' + Date.now() + ':' + Math.random()));
      startFen = genEndgame(type.id, lv, rnd);
      resetHints('et:' + type.id);
      place(startFen);
    }

    levelsEl.addEventListener('click', function (e) {
      var b = e.target && e.target.closest ? e.target.closest('.et-chip') : null;
      if (!b) return;
      snd('click');
      start(+b.dataset.lv);
    });
    wrap.querySelector('#etBack').addEventListener('click', function () { snd('click'); go('#/endtrain'); });
    wrap.querySelector('#etReset').addEventListener('click', function () {
      snd('click');
      resetHints('et:' + type.id);
      place(startFen);
    });
    wrap.querySelector('#etNew').addEventListener('click', function () { snd('click'); start(lv); });
    wrap.querySelector('#etHint').addEventListener('click', function () {
      snd('click');
      if (over || thinking) return;
      engineHintFrom(board, chess.fen(), 'et:hint:' + chess.fen());
    });

    start(lv);
  }

  /* ---------------- صفحة تمرين الكوتش ---------------- */
  function renderCoach(host) {
    var today = coachToday();
    var drill = today.drill;
    var wrap = el('div', 'page et-page et-play et-coachpage');
    wrap.innerHTML =
      '<div class="et-top"><button type="button" class="et-back" id="etBack">← ' + esc(t('back')) + '</button>' +
      '  <span class="et-crumb">' + esc(t('coachTitle')) + '</span></div>' +
      '<h1 class="et-h1">' + esc(t('coachTitle')) + '</h1>' +
      '<p class="et-sub">' + esc(t(tipKey(today.type))) + '</p>' +
      '<div class="et-layout">' +
      '  <div class="et-boardwrap"><div class="board-host" id="etBoard"></div></div>' +
      '  <aside class="et-side">' +
      '    <div class="et-status" id="etStatus" role="status" aria-live="polite">' + esc(t(goalKey(today.type))) + '</div>' +
      '    <div class="et-counter"><span>' + esc(today.streak ? t('streak', { n: today.streak }) : t('streak0')) + '</span></div>' +
      '    <div class="et-actions">' +
      '      <button type="button" class="btn primary" id="etHint">' + esc(t('hint')) + '</button>' +
      '      <button type="button" class="btn ghost" id="etReset">' + esc(t('reset')) + '</button>' +
      '    </div>' +
      '    <button type="button" class="btn link" id="etAll">← ' + esc(t('title')) + '</button>' +
      '  </aside>' +
      '</div>';
    host.appendChild(wrap);
    live.onRoute = true;

    var boardHost = wrap.querySelector('#etBoard');
    var statusEl = wrap.querySelector('#etStatus');
    var chess = newChess(drill.fen) || newChess(FALLBACK.pawn);
    var solved = false;
    var board = new window.Board(boardHost, {
      orientation: 'w',
      getMoves: function (sq) { return solved ? [] : chess.moves({ square: sq, verbose: true }); },
      canSelect: function (sq, color) { return !solved && color === 'w' && chess.turn() === 'w'; },
      onMove: function (from, to, meta) { if (!meta || !meta.illegal) playerMove(from, to); }
    });
    live.board = board;
    live.chess = chess;
    board.setPosition(chess);

    function setStatus(msg, kind) {
      statusEl.textContent = msg;
      statusEl.className = 'et-status' + (kind ? ' is-' + kind : '');
    }
    function playerMove(from, to) {
      if (solved || chess.turn() !== 'w') return;
      var fenBefore = chess.fen();
      var before = newChess(fenBefore);
      var promos = chess.moves({ square: from, verbose: true }).filter(function (m) { return m.to === to && m.promotion; });
      var mv = null;
      try { mv = chess.move({ from: from, to: to, promotion: promos.length ? 'q' : 'q' }); } catch (e) { mv = null; }
      if (!mv) { board.setPosition(chess); board.flashIllegal(); snd('illegal'); return; }
      board.animateMove(mv);
      if (chess.inCheck()) board.setCheck(findKing(chess, 'b'));
      if (drillSolved(drill, before, chess)) {
        solved = true;
        board.setInteractive(false);
        snd('win');
        var streak = markCoachDone();
        setStatus(t('coachSolved'), 'ok');
        later(function () {
          if (!window.App || !App.modal) return;
          App.modal({
            title: t('coachSolved'),
            html: '<p class="res-sub">' + esc(t('coachDone')) + '</p>' +
              '<p class="et-rec">' + esc(streak ? t('streak', { n: streak }) : t('streak0')) + '</p>',
            actions: [
              { label: t('title'), kind: 'primary', onClick: function () { go('#/endtrain'); } },
              { label: t('back'), kind: 'ghost', onClick: function () { go('#/home'); } }
            ]
          });
        }, 380);
        return;
      }
      snd('illegal');
      setStatus(t('coachWrong'), 'bad');
      engineHintFrom(board, fenBefore, 'coach:' + today.day + ':' + fenBefore);
      later(function () {
        if (solved) return;
        try { chess.undo(); } catch (e) {}
        board.setPosition(chess);
        board.setCheck(null);
        board.setInteractive(true);
      }, 900);
    }
    wrap.querySelector('#etBack').addEventListener('click', function () { snd('click'); go('#/home'); });
    wrap.querySelector('#etAll').addEventListener('click', function () { snd('click'); go('#/endtrain'); });
    wrap.querySelector('#etReset').addEventListener('click', function () {
      snd('click');
      solved = false;
      chess = newChess(drill.fen) || newChess(FALLBACK.pawn);
      live.chess = chess;
      board.setPosition(chess);
      board.setCheck(null);
      board.setInteractive(true);
      setStatus(t(goalKey(today.type)));
    });
    wrap.querySelector('#etHint').addEventListener('click', function () {
      snd('click');
      if (solved) return;
      engineHintFrom(board, chess.fen(), 'coachhint:' + today.day + ':' + chess.fen());
    });
  }

  /* ---------------- تلميح في تدريب الألغاز (/train و /daily) ---------------- */
  var lastPuzzle = null;
  function trainingPuzzle() {
    var parts = (location.hash || '').replace(/^#\/?/, '').split('/');
    if (!window.Training || !Training.get) return null;
    if (parts[0] === 'train' && parts[1]) return Training.get(parts[1], +(parts[2] || 0));
    if (parts[0] === 'daily' && lastPuzzle && lastPuzzle.opts && lastPuzzle.opts.daily) {
      return Training.get(lastPuzzle.section, lastPuzzle.index);
    }
    return null;
  }
  function onIllegal(board) {
    var p = trainingPuzzle();
    if (!p || !p.line || !p.line.length) return;
    var chess = board.__etChess || null;
    var need = null;
    if (chess && chess.fen) {
      var c = newChess(p.fen);
      var step = 0;
      while (c && step <= p.line.length) {
        if (c.fen() === chess.fen()) break;
        if (step >= p.line.length) { c = null; break; }
        var u = p.line[step];
        try { c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u.charAt(4) || 'q' }); } catch (e) { c = null; break; }
        step++;
      }
      if (c && step < p.line.length) need = p.line[step];
    }
    if (!need) need = p.line[0];
    if (!need || need.length < 4) return;
    showHintOnce('train:' + p.id + ':' + p.index + ':' + (chess && chess.fen ? chess.fen() : '0'),
      board.host, need.slice(0, 2), need.slice(2, 4), board.orientation);
  }

  /* ---------------- تلميح في نافذة لغز اليوم (puzzle.js) ---------------- */
  var SVG_KEYS = null;
  function svgKeyMap() {
    if (SVG_KEYS) return SVG_KEYS;
    SVG_KEYS = {};
    var src = window.PIECE_SVG || {};
    var probe = document.createElement('div');
    Object.keys(src).forEach(function (k) {
      probe.innerHTML = '<svg viewBox="0 0 45 45">' + src[k] + '</svg>';
      var s = probe.firstChild;
      if (!s) return;
      SVG_KEYS[String(s.innerHTML).replace(/\s+/g, ' ').trim()] = k;
    });
    return SVG_KEYS;
  }
  function readPzBoard(boardEl) {
    var map = {}, keys = svgKeyMap();
    var cells = boardEl.querySelectorAll('[data-sq]');
    for (var i = 0; i < cells.length; i++) {
      var sq = cells[i].getAttribute('data-sq');
      var svg = cells[i].querySelector('svg');
      if (!svg) continue;
      var k = keys[String(svg.innerHTML).replace(/\s+/g, ' ').trim()];
      if (k) map[sq] = k;
    }
    return Object.keys(map).length ? map : null;
  }
  function boardMap(c) {
    var map = {};
    c.board().forEach(function (row) {
      row.forEach(function (cell) { if (cell) map[cell.square] = cell.color + cell.type.toUpperCase(); });
    });
    return map;
  }
  function samePlacement(c, domMap) {
    var m = boardMap(c);
    var a = Object.keys(m), b = Object.keys(domMap);
    if (a.length !== b.length) return false;
    for (var i = 0; i < a.length; i++) if (m[a[i]] !== domMap[a[i]]) return false;
    return true;
  }
  function hintPuzzleModal(overlay) {
    var p = (window.DailyPuzzle && DailyPuzzle.today) ? DailyPuzzle.today() : null;
    if (!p || !p.line || !p.line.length) return;
    var boardEl = overlay.querySelector('.pz-board');
    if (!boardEl) return;
    var domMap = readPzBoard(boardEl);
    if (!domMap) return;
    var c = newChess(p.fen);
    var step = 0, need = null;
    while (c) {
      if (samePlacement(c, domMap)) { need = p.line[step] || null; break; }
      if (step >= p.line.length) break;
      var u = p.line[step];
      try { c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u.charAt(4) || 'q' }); } catch (e) { c = null; }
      step++;
    }
    if (!need || need.length < 4) return;
    showHintOnce('pz:' + p.fen + ':' + step, boardEl, need.slice(0, 2), need.slice(2, 4), 'w');
  }
  var pzClickAt = 0, pzHandled = true;
  function hookPuzzleModal() {
    document.addEventListener('click', function (e) {
      var cell = e.target && e.target.closest ? e.target.closest('.pz-board [data-sq]') : null;
      if (!cell) return;
      pzClickAt = Date.now();
      pzHandled = false;
    }, true);
    if (!window.MutationObserver) return;
    var obs = new MutationObserver(function () {
      if (pzHandled) return;
      if (Date.now() - pzClickAt > 900) return;
      var overlay = document.querySelector('.pz-overlay');
      if (!overlay) return;
      if (!overlay.querySelector('.pz-msg.is-bad')) return;
      pzHandled = true;
      try { hintPuzzleModal(overlay); } catch (e) {}
    });
    obs.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
  }

  /* ---------------- الربط (wrapping) ---------------- */
  function hookBoard() {
    if (!window.Board || !Board.prototype) return;
    var proto = Board.prototype;
    if (!proto.setPosition.__et) {
      var origSet = proto.setPosition;
      proto.setPosition = function (c) {
        this.__etChess = c;
        return origSet.apply(this, arguments);
      };
      proto.setPosition.__et = 1;
    }
    if (!proto.flashIllegal.__et) {
      var origFlash = proto.flashIllegal;
      proto.flashIllegal = function () {
        var out = origFlash.apply(this, arguments);
        try { onIllegal(this); } catch (e) {}
        return out;
      };
      proto.flashIllegal.__et = 1;
    }
  }
  function addTrainingCard(section) {
    if (section) return;
    var grid = document.querySelector('#view #trainGrid');
    if (!grid || grid.querySelector('[data-et-drill]')) return;
    var card = el('button', 'train-card et-drill');
    card.type = 'button';
    card.setAttribute('data-et-drill', '1');
    card.innerHTML = '<span class="tr-title">' + esc(t('title')) + '</span>' +
      '<span class="tr-sub">' + esc(t('typeQueen')) + ' · ' + esc(t('typeRook')) + ' · ' + esc(t('typePawn')) + '</span>';
    card.addEventListener('click', function () { snd('click'); go('#/endtrain'); });
    grid.appendChild(card);
  }
  function hookPlay() {
    if (!window.Play) return;
    if (Play.renderPuzzle && !Play.renderPuzzle.__et) {
      var origPz = Play.renderPuzzle;
      Play.renderPuzzle = function (section, index, opts) {
        lastPuzzle = { section: section, index: index, opts: opts || {} };
        return origPz.apply(Play, arguments);
      };
      Play.renderPuzzle.__et = 1;
    }
    if (Play.renderTraining && !Play.renderTraining.__et) {
      var origTr = Play.renderTraining;
      Play.renderTraining = function (section) {
        var out = origTr.apply(Play, arguments);
        try { addTrainingCard(section); } catch (e) {}
        return out;
      };
      Play.renderTraining.__et = 1;
    }
  }
  function hookApp() {
    if (!window.App) return;
    if (App.render && !App.render.__et) {
      var origRender = App.render;
      App.render = function () {
        var out = origRender.apply(App, arguments);
        try {
          var parts = (location.hash || '#/home').replace(/^#\/?/, '').split('/');
          if (parts[0] === 'endtrain') renderRoute(parts[1] || '');
          else if (live.onRoute) teardown();
        } catch (e) { if (window.console) console.error('endtrain', e); }
        return out;
      };
      App.render.__et = 1;
    }
    if (App.renderHome && !App.renderHome.__et) {
      var origHome = App.renderHome;
      App.renderHome = function () {
        var out = origHome.apply(App, arguments);
        try { injectHome(); } catch (e) { if (window.console) console.error('endtrain', e); }
        return out;
      };
      App.renderHome.__et = 1;
    }
  }
  function hook() {
    try {
      hookApp();
      hookPlay();
      hookBoard();
    } catch (e) { if (window.console) console.error('endtrain', e); }
  }
  function boot() {
    hook();
    if (!location.hash || location.hash === '#/home' || location.hash === '#/') {
      try { injectHome(); } catch (e) {}
    }
  }

  /* ---------------- التصدير ---------------- */
  window.Endtrain = {
    types: TYPES,
    levels: LEVELS,
    gen: function (type, level, seed) {
      var s = String(seed == null ? (type + ':' + level + ':' + Math.random()) : seed);
      return genEndgame(type, level || 2, rngFrom(seedOf(s)));
    },
    drill: coachDrill,
    stats: faultStats,
    coach: coachToday,
    solved: drillSolved,
    hint: showHint,
    gain: bestGain,
    state: function () { return st; },
    live: function () { return { chess: live.chess, board: live.board, onRoute: live.onRoute }; }
  };

  hookPuzzleModal();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  document.addEventListener('DOMContentLoaded', hook);
  window.addEventListener('hashchange', hook);
  setTimeout(hook, 300);
  setTimeout(boot, 700);
})();
