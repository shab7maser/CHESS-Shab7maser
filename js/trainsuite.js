/* ============================================================================
   trainsuite — حزمة «التدريب الذكي» لموقع شطرنج Shab7maser (v57).
   ملف مستقل بالكامل: مابيلمسش أي ملف من ملفات الموقع. كل الربط بيتم وقت
   التشغيل (wrapping) على App و Play، والنصوص كلها جواه (مصري + إنجليزي).
   فيه:
     ١) مدرّب افتتاحيات: اسم الافتتاح أثناء اللعب + تنبيه هادي لما تخرج منه
        (اختياري من الإعدادات، مقفول افتراضيًا) بالنقلة الأحسن من محرك الموقع.
     ٢) تمارين مخصصة على أكتر ٣ أنواع أخطاء عند اللاعب، من تحليل مبارياته
        المحفوظ (rec.analysis) + مكتبة صغيرة مدمجة لو مش كفاية.
     ٣) ورقة تدريب تتطبع / تتحفظ PDF: أكبر ١٠ أخطاء + التمارين + خطة الأسبوع.
     ٤) شرح سطرين لكل غلطة كبيرة: «الأحسن كان … لأن …» من بيانات التحليل.
     ٥) تحدي «مات في ٣ نقلات» يومي بستريك، منفصل عن لغز اليوم.
     ٦) خطة أسبوعية شخصية بتتحفظ وبتظهر في الرئيسية.
   كل حاجة أوفلاين: مفيش مكتبات ولا خطوط ولا طلبات شبكة.
   ========================================================================== */
(function () {
  'use strict';

  var STORE_COACH = 'tsCoach';     // true/false — مدرّب الافتتاحيات
  var STORE_PLAN = 'tsPlan';       // {ts, days:[{type, n, done}]}
  var STORE_MATE = 'tsMate';       // {day, key, solved, streak, lastDone}
  var STORE_DONE = 'tsDone';       // {exKey: true}
  var WINDOW_PLIES = 24;           // أول ١٢ نقلة كاملة

  /* ---------------- النصوص ---------------- */
  var T = {
    eg: {
      suite: 'التدريب الذكي',
      suiteSub: 'تمارين على نوع غلطك، من مبارياتك انت — وورقة تدريب تنزّلها وتطبعها.',
      back: 'رجوع للتمرين',
      noAnalysis: 'لسه مفيش مباراة محلَّلة. خلّص مباراة، وافتح «تحليل المباراة» من نتيجتها، وبعدها التمارين بتتولّد من غلطك انت.',
      analysed: 'مباريات محلَّلة: {n}',
      topTypes: 'أكتر ٣ أنواع أخطاء عندك',
      type_fork: 'شوكة',
      type_pin: 'تثبيت',
      type_hang: 'قطعة معلقة',
      type_check: 'إهمال كش',
      type_material: 'تضييع مادة',
      times: '{n} مرة',
      startEx: 'ابدأ التمارين',
      exTitle: 'تمارين على نوع غلطك',
      exCount: 'تمرين {i} من {n}',
      exFromGame: 'من مبارياتك — {opp} · نقلة {n}',
      exFromLib: 'من مكتبة التدريب',
      fromLib: 'من المكتبة',
      openPage: 'افتح',
      exTurnW: 'دور الأبيض',
      exTurnB: 'دور الأسود',
      exAsk: 'إيه أحسن نقلة هنا؟',
      exRight: 'صح — أحسنت',
      exWrong: 'مش الصح',
      exBestWas: 'الأحسن كان {san}',
      exWhy: 'ليه؟',
      exShow: 'شوف الحل',
      exNext: 'اللي بعده',
      exDone: 'خلصت التمارين — تمام',
      exAgain: 'جرّب تاني',
      exFinished: 'خلّصت {n} تمرين على «{type}».',
      pickType: 'اختار نوع الغلط',
      sheetBtn: 'نزّل ورقة تدريب (PDF)',
      sheetTitle: 'ورقة تدريب',
      sheetSub: 'أكبر ١٠ أخطاء، والتمارين المخصصة، وخطة الأسبوع.',
      sheetMistakes: 'أكبر ١٠ أخطاء',
      sheetEx: 'تمارين مخصصة',
      sheetPlan: 'خطة الأسبوع',
      sheetEmpty: 'لسه مفيش أخطاء مسجّلة — العب مباراة وحلّلها.',
      print: 'اطبع / احفظ PDF',
      printHint: 'من نافذة الطباعة اختار «حفظ كـ PDF» أو «Save as PDF».',
      sheetFor: 'اللاعب',
      sheetDate: 'التاريخ',
      moveWord: 'نقلة',
      bestWas: 'الأحسن كان',
      played: 'اللي لعبته',
      planTitle: 'خطة تدريب الأسبوع',
      planSub: '٧ أيام، كل يوم تمرين على نوع من أنواع غلطك.',
      planMake: 'اعمل خطة الأسبوع',
      planRemake: 'جدّد الخطة',
      planDay: 'يوم {n}',
      planDone: 'خلّصته',
      planDoneYes: '✓ خلص',
      planToday: 'النهاردة',
      planEmpty: 'مفيش خطة لسه.',
      homePlan: 'خطة تدريب الأسبوع',
      homePlanLine: 'يوم {n}: تمارين «{type}» × {n2}',
      homePlanAll: 'خلّصت خطة الأسبوع كلها ✓',
      mateTitle: 'مات في ٣ نقلات — كل يوم',
      mateOpen: 'افتح تحدي النهاردة',
      mateSub: 'لغز مات قصير، بيتغير كل يوم. منفصل عن لغز اليوم.',
      mateStreak: 'ستريك {n} يوم',
      mateSolved: 'حلّيتها النهاردة ✓',
      mateAsk: 'دور {side} — لاقي المات في ٣',
      mateRight: 'صح — المات في ٣',
      mateWrong: 'مش الصح — جرّب تاني',
      mateLine: 'الخط: {line}',
      mateDone: 'تمام، رجّع بكرة للغز جديد',
      loading: 'بيحمّل…',
      mateNoData: 'بيانات الألغاز مش موجودة.',
      coachTitle: 'مدرّب الافتتاحيات',
      coachHint: 'لما تلعب نقلة برّه الافتتاح المعروف في أول ١٢ نقلة، يظهرلك تنبيه هادي بالنقلة الأحسن. مقفول افتراضيًا.',
      coachOn: 'شغّل مدرّب الافتتاحيات',
      openingNow: 'الافتتاح: {name}',
      leftBook: 'خرجت من الافتتاح',
      bestWasSan: 'النقلة الأحسن كانت {san}',
      coachThinking: 'بيسأل المحرك…',
      coachOff: 'مقفول',
      white: 'الأبيض',
      black: 'الأسود',
      pieces: { p: 'بيدق', n: 'حصان', b: 'فيل', r: 'رخ', q: 'وزير', k: 'ملك' },
      why_mate: 'كش مات — الملك مش لاقي مربع آمن ومفيش حاجة تتصدى.',
      why_capture: 'بتشيل {p} من {sq}.',
      why_check: 'وبتدّي كش، فالخصم لازم يرد قبل ما يعمل حاجة.',
      why_fork: 'وبتعمل شوكة: القطعة على {sq} بتهدد أكتر من قطعة في نفس الوقت.',
      why_pin: 'وبتثبّت {p} على {sq} — مش قادر يتحرك من مكانه.',
      why_castle: 'وبتأمّن الملك بالتبييت.',
      why_save: 'وبتنقذ {p} اللي كان هيتاكل.',
      why_center: 'وبتحتل مركز الرقعة.',
      why_develop: 'وبطوّر قطعة جديدة بدل ما تفضل واقفة.',
      why_plain: 'وبتحسّن وضعك من غير ما تسيب حاجة معلقة.',
      fault_hang: 'سيبت {p} على {sq} من غير حماية.',
      fault_fork: 'الخصم بقى عنده شوكة من {sq}.',
      fault_pin: 'قطعتك على {sq} اتثبتت ومش قادرة تتحرك.',
      fault_material: 'خسرت مادة في مقايضة غلط.',
      fault_check: 'فاتك كش كان هيقلب الوضع.',
      fault_plain: 'النقلة دي ضيّعت أفضلية.'
    },
    en: {
      suite: 'Smart Training',
      suiteSub: 'Drills built from your own mistakes, plus a printable training sheet.',
      back: 'Back to training',
      noAnalysis: 'No analysed games yet. Finish a game, open its analysis, and the drills will be built from your own mistakes.',
      analysed: 'Analysed games: {n}',
      topTypes: 'Your top 3 mistake types',
      type_fork: 'Fork',
      type_pin: 'Pin',
      type_hang: 'Hanging piece',
      type_check: 'Missed check',
      type_material: 'Material loss',
      times: '{n}×',
      startEx: 'Start drills',
      exTitle: 'Drills for your mistakes',
      exCount: 'Drill {i} of {n}',
      exFromGame: 'From your games — {opp} · move {n}',
      exFromLib: 'From the training library',
      fromLib: 'from the library',
      openPage: 'Open',
      exTurnW: 'White to move',
      exTurnB: 'Black to move',
      exAsk: 'What is the best move here?',
      exRight: 'Correct',
      exWrong: 'Not the move',
      exBestWas: 'The best move was {san}',
      exWhy: 'Why?',
      exShow: 'Show the solution',
      exNext: 'Next',
      exDone: 'Drills finished',
      exAgain: 'Try again',
      exFinished: 'You finished {n} drills on “{type}”.',
      pickType: 'Pick a mistake type',
      sheetBtn: 'Download the training sheet (PDF)',
      sheetTitle: 'Training sheet',
      sheetSub: 'Your 10 biggest mistakes, your drills, and the week plan.',
      sheetMistakes: '10 biggest mistakes',
      sheetEx: 'Custom drills',
      sheetPlan: 'Week plan',
      sheetEmpty: 'No mistakes recorded yet — play a game and analyse it.',
      print: 'Print / save as PDF',
      printHint: 'In the print dialog choose “Save as PDF”.',
      sheetFor: 'Player',
      sheetDate: 'Date',
      moveWord: 'move',
      bestWas: 'best was',
      played: 'you played',
      planTitle: 'Training week plan',
      planSub: '7 days, each one drilling a type of your own mistakes.',
      planMake: 'Build the week plan',
      planRemake: 'Rebuild',
      planDay: 'Day {n}',
      planDone: 'Done',
      planDoneYes: '✓ done',
      planToday: 'Today',
      planEmpty: 'No plan yet.',
      homePlan: 'Training week plan',
      homePlanLine: 'Day {n}: “{type}” drills × {n2}',
      homePlanAll: 'Week plan complete ✓',
      mateTitle: 'Mate in 3 — daily',
      mateOpen: 'Open today’s challenge',
      mateSub: 'A short mate puzzle, new every day. Separate from the daily puzzle.',
      mateStreak: 'Streak {n} days',
      mateSolved: 'Solved today ✓',
      mateAsk: '{side} to move — find mate in 3',
      mateRight: 'Correct — mate in 3',
      mateWrong: 'Not the move — try again',
      mateLine: 'Line: {line}',
      mateDone: 'Done — come back tomorrow',
      loading: 'Loading…',
      mateNoData: 'Puzzle data is missing.',
      coachTitle: 'Opening coach',
      coachHint: 'If you leave the known opening in the first 12 moves, a quiet note shows the best move. Off by default.',
      coachOn: 'Turn the opening coach on',
      openingNow: 'Opening: {name}',
      leftBook: 'You left the opening',
      bestWasSan: 'The best move was {san}',
      coachThinking: 'Asking the engine…',
      coachOff: 'Off',
      white: 'White',
      black: 'Black',
      pieces: { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen', k: 'king' },
      why_mate: 'Checkmate — the king has no safe square and nothing can block.',
      why_capture: 'You take the {p} on {sq}.',
      why_check: 'And it gives check, so the opponent must answer first.',
      why_fork: 'And it forks: the piece on {sq} hits more than one target at once.',
      why_pin: 'And it pins the {p} on {sq} — it cannot move.',
      why_castle: 'And it castles the king to safety.',
      why_save: 'And it saves the {p} that was about to be taken.',
      why_center: 'And it takes the centre.',
      why_develop: 'And it develops a piece that was still sitting at home.',
      why_plain: 'And it improves your position without leaving anything hanging.',
      fault_hang: 'You left the {p} on {sq} undefended.',
      fault_fork: 'The opponent now has a fork from {sq}.',
      fault_pin: 'Your piece on {sq} got pinned and could not move.',
      fault_material: 'You lost material in a bad trade.',
      fault_check: 'You missed a check that would have turned it around.',
      fault_plain: 'The move gave away the advantage.'
    }
  };

  function lang() {
    var l = (window.I18N && I18N.getLang && I18N.getLang()) || 'ar';
    return String(l).indexOf('en') === 0 ? 'en' : 'eg';
  }
  function t(key, params) {
    var tab = T[lang()] || T.eg;
    var s = tab[key];
    if (s == null) s = (T.eg[key] != null ? T.eg[key] : key);
    if (params) {
      s = String(s).replace(/\{(\w+)\}/g, function (m, k) {
        return params[k] == null ? m : String(params[k]);
      });
    }
    return s;
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function h(html) {
    var d = document.createElement('div');
    d.innerHTML = String(html).trim();
    return d.firstElementChild;
  }
  function click() {
    try { if (window.Sound && Sound.click) Sound.click(); } catch (e) {}
  }

  /* ---------------- شطرنج: أدوات صغيرة على نفس محرك الموقع ---------------- */
  var VAL = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
  var RAYS = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
  var START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

  function chessFrom(fen) {
    var c = new Chess();
    try { c.load(fen); } catch (e) { return null; }
    return c;
  }
  function other(color) { return color === 'w' ? 'b' : 'w'; }
  function sq2rc(sq) { return [sq.charCodeAt(0) - 97, +sq[1] - 1]; }
  function rc2sq(f, r) {
    if (f < 0 || f > 7 || r < 0 || r > 7) return null;
    return String.fromCharCode(97 + f) + (r + 1);
  }
  function pieceName(type) {
    var tab = T[lang()] || T.eg;
    return (tab.pieces && tab.pieces[type]) || type;
  }
  function sideName(color) { return color === 'b' ? t('black') : t('white'); }

  function piecesOf(c, color) {
    var out = [];
    var rows = c.board();
    for (var r = 0; r < 8; r++) {
      for (var k = 0; k < 8; k++) {
        var cell = rows[r][k];
        if (cell && cell.color === color) out.push({ square: cell.square, type: cell.type, value: VAL[cell.type] });
      }
    }
    return out;
  }
  function attackersOf(c, square, color) {
    try { return c.attackers(square, color) || []; } catch (e) { return []; }
  }
  function defendersOf(c, square, color) {
    return attackersOf(c, square, color).filter(function (s) { return s !== square; });
  }

  /* أسوأ قطعة معلقة لصاحب اللون: قيمة الخسارة (0 = مفيش) */
  function looseLoss(c, color) {
    var worst = 0, best = null;
    var mine = piecesOf(c, color);
    for (var i = 0; i < mine.length; i++) {
      var p = mine[i];
      if (p.type === 'k') continue;
      var atk = attackersOf(c, p.square, other(color));
      if (!atk.length) continue;
      var def = defendersOf(c, p.square, color);
      var cheapest = 99;
      for (var j = 0; j < atk.length; j++) {
        var a = c.get(atk[j]);
        if (a) cheapest = Math.min(cheapest, VAL[a.type]);
      }
      var loss = 0;
      if (!def.length) loss = p.value;
      else if (cheapest < p.value) loss = p.value - cheapest;
      if (loss > worst) { worst = loss; best = { square: p.square, type: p.type, loss: loss }; }
    }
    return { loss: worst, piece: best };
  }

  /* هل فيه قطعة واحدة بتهدد أكتر من هدف معتبر؟ (شوكة) */
  function forkBy(c, color) {
    var foe = other(color);
    var map = {};
    var mine = piecesOf(c, color);
    for (var i = 0; i < mine.length; i++) {
      var me = mine[i];
      var targets = attackersOf(c, me.square, foe);
      for (var j = 0; j < targets.length; j++) {
        var sq = targets[j];
        var tgt = c.get(sq);
        if (!tgt) continue;
        if (tgt.type !== 'k' && VAL[tgt.type] < 3) continue;
        (map[me.square] = map[me.square] || []).push(sq);
      }
    }
    var best = null;
    for (var s in map) {
      if (!Object.prototype.hasOwnProperty.call(map, s)) continue;
      if (map[s].length >= 2 && (!best || map[s].length > best.targets.length)) {
        best = { square: s, targets: map[s] };
      }
    }
    return best;
  }

  /* القطع المثبتة لصاحب اللون (مثبتة على الملك أو الوزير) */
  function pinnedOf(c, color) {
    var out = [];
    var sliders = piecesOf(c, other(color));
    for (var i = 0; i < sliders.length; i++) {
      var sl = sliders[i];
      if (sl.type !== 'b' && sl.type !== 'r' && sl.type !== 'q') continue;
      var rc = sq2rc(sl.square);
      for (var d = 0; d < RAYS.length; d++) {
        var df = RAYS[d][0], dr = RAYS[d][1];
        if (sl.type === 'b' && Math.abs(df) !== Math.abs(dr)) continue;
        if (sl.type === 'r' && Math.abs(df) === Math.abs(dr)) continue;
        var f = rc[0] + df, r = rc[1] + dr, first = null, second = null;
        while (true) {
          var sq = rc2sq(f, r);
          if (!sq) break;
          var pc = c.get(sq);
          if (pc) {
            if (!first) first = { square: sq, piece: pc };
            else { second = { square: sq, piece: pc }; break; }
          }
          f += df; r += dr;
        }
        if (first && second && first.piece.color === color && second.piece.color === color &&
            (second.piece.type === 'k' || second.piece.type === 'q')) {
          out.push({ square: first.square, type: first.piece.type });
        }
      }
    }
    return out;
  }

  function givesCheck(fen, from, to, promotion) {
    var c = chessFrom(fen);
    if (!c) return false;
    try {
      var mv = c.move({ from: from, to: to, promotion: promotion || 'q' });
      if (!mv) return false;
    } catch (e) { return false; }
    return c.inCheck();
  }
  function uciParts(uci) {
    if (!uci || uci.length < 4) return null;
    return { from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci.length > 4 ? uci.slice(4, 5) : null };
  }
  function sanOfMove(fen, mv) {
    var c = chessFrom(fen);
    if (!c || !mv) return '';
    var out = null;
    try { out = c.move({ from: mv.from, to: mv.to, promotion: mv.promotion || 'q' }); } catch (e) { return ''; }
    return out ? out.san : '';
  }

  /* ---------------- دفتر الافتتاحيات (من anplus لو موجود، وإلا نسخة صغيرة) ---------------- */
  var BOOK = null;
  var MINI_BOOK = [
    ['e4 e5 Nf3 Nc6 Bb5', 'الفتحة الإسبانية', 'Ruy Lopez'],
    ['e4 e5 Nf3 Nc6 Bc4', 'الفتحة الإيطالية', 'Italian Game'],
    ['e4 e5 Nf3 Nc6 d4', 'الفتحة الاسكتلندية', 'Scotch Game'],
    ['e4 e5 Nf3 Nf6', 'الفتحة الروسية', 'Petrov Defence'],
    ['e4 e5 Nf3', 'الافتتاح المفتوح', 'Open Game'],
    ['e4 e5', 'الافتتاح المفتوح', 'Open Game'],
    ['e4 c5 Nf3 d6', 'الصقلية', 'Sicilian Defence'],
    ['e4 c5 Nf3 Nc6', 'الصقلية: القديمة', 'Sicilian: Old'],
    ['e4 c5', 'الدفاع الصقلي', 'Sicilian Defence'],
    ['e4 e6', 'الدفاع الفرنسي', 'French Defence'],
    ['e4 c6', 'الدفاع الكارو-كان', 'Caro-Kann Defence'],
    ['e4 d5', 'الدفاع الاسكندنافي', 'Scandinavian Defence'],
    ['e4 d6', 'الدفاع البيركي', 'Pirc Defence'],
    ['e4 g6', 'الدفاع الحديث', 'Modern Defence'],
    ['e4 Nf6', 'دفاع أليخين', 'Alekhine Defence'],
    ['e4', 'افتتاح بيدق الملك', "King's Pawn"],
    ['d4 d5 c4', 'جامبت الوزير', "Queen's Gambit"],
    ['d4 d5 Bf4', 'نظام لندن', 'London System'],
    ['d4 d5', 'الافتتاح المغلق', 'Closed Game'],
    ['d4 Nf6 c4 g6', 'الدفاع الهندي الملكي', "King's Indian"],
    ['d4 Nf6 c4 e6', 'الدفاعات الهندية', 'Indian Defence'],
    ['d4 Nf6', 'الدفاع الهندي', 'Indian Defence'],
    ['d4', 'افتتاح بيدق الوزير', "Queen's Pawn"],
    ['c4', 'الافتتاح الإنجليزي', 'English Opening'],
    ['Nf3', 'افتتاح ريتي', 'Réti Opening'],
    ['g3', 'افتتاح بينكو', 'Benko Opening'],
    ['b3', 'نيمزوفيتش-لارسن', 'Nimzo-Larsen'],
    ['f4', 'افتتاح بيرد', "Bird's Opening"]
  ];

  function book() {
    if (BOOK) return BOOK;
    var src = (window.AnPlus && window.AnPlus.openings) || [];
    var list = [];
    for (var i = 0; i < src.length; i++) {
      var row = src[i];
      if (!row || !row[0]) continue;
      list.push({ sans: String(row[0]).split(' '), ar: row[1] || '', en: row[2] || '' });
    }
    if (list.length < 5) {
      list = [];
      for (var j = 0; j < MINI_BOOK.length; j++) {
        list.push({ sans: MINI_BOOK[j][0].split(' '), ar: MINI_BOOK[j][1], en: MINI_BOOK[j][2] });
      }
    }
    BOOK = list;
    return BOOK;
  }
  function prefix(a, b) {
    if (a.length > b.length) return false;
    for (var i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
    return true;
  }
  /* أطول اسم افتتاح بيطابق بداية النقلات */
  function bookMatch(sans) {
    var list = book(), best = null;
    for (var i = 0; i < list.length; i++) {
      var l = list[i];
      if (l.sans.length > sans.length) continue;
      if (!prefix(l.sans, sans)) continue;
      if (!best || l.sans.length > best.sans.length) best = l;
    }
    return best;
  }
  /* هل الدفتر عنده تكملة معروفة لهذه البداية؟ */
  function bookHasNext(sans) {
    var list = book();
    for (var i = 0; i < list.length; i++) {
      var l = list[i];
      if (l.sans.length <= sans.length) continue;
      if (prefix(sans, l.sans)) return true;
    }
    return false;
  }
  function bookName(entry) {
    if (!entry) return '';
    return lang() === 'en' ? (entry.en || entry.ar) : (entry.ar || entry.en);
  }

  /* ---------------- ١) مدرّب الافتتاحيات ---------------- */
  var coachCache = {};        // fen -> san
  var coachBox = null;

  function coachOn() { return Store.get(STORE_COACH) === true; }

  function askBest(fen) {
    if (coachCache[fen] != null) return Promise.resolve(coachCache[fen]);
    return Promise.resolve()
      .then(function () {
        if (!window.Engine || !Engine.bestMove) return null;
        return Engine.bestMove(fen, { depth: 12, movetime: 350 });
      })
      .then(function (res) {
        var mv = res && res.move;
        var san = mv ? sanOfMove(fen, mv) : '';
        if (san) coachCache[fen] = san;
        return san;
      })
      .catch(function () { return null; });
  }

  function ensureCoachBox(wrap) {
    if (!wrap || !wrap.querySelector) return null;
    var box = wrap.querySelector('#tsCoachBox');
    if (box) return box;
    var status = wrap.querySelector('#sideStatus');
    if (!status || !status.parentNode) return null;
    box = document.createElement('div');
    box.id = 'tsCoachBox';
    box.className = 'ts-coach';
    status.parentNode.insertBefore(box, status.nextSibling);
    return box;
  }

  function paintCoach(wrap, state) {
    var box = ensureCoachBox(wrap);
    if (!box) return;
    var sig = JSON.stringify(state || {});
    if (box.dataset.sig === sig) return;
    box.dataset.sig = sig;
    if (!state || (!state.name && !state.left)) { box.innerHTML = ''; box.style.display = 'none'; return; }
    box.style.display = '';
    if (state.left) {
      box.className = 'ts-coach left';
      box.innerHTML = '<div class="ts-coach-title">' + esc(t('leftBook')) + '</div>' +
        (state.best
          ? '<div class="ts-coach-line">' + esc(t('bestWasSan', { san: state.best })) + '</div>'
          : '<div class="ts-coach-line ts-dim">' + esc(t('coachThinking')) + '</div>');
      return;
    }
    box.className = 'ts-coach book';
    box.innerHTML = '<div class="ts-coach-line">' + esc(t('openingNow', { name: state.name })) + '</div>';
  }

  /* بيتنادى بعد كل تحديث للعبة (بعد Play.refresh الأصلية) */
  function coachTick(g, wrap) {
    if (!g || !g.chess || !g.playerColor) return;
    var hist = g.chess.history({ verbose: true });
    var sans = [];
    for (var i = 0; i < hist.length; i++) sans.push(hist[i].san);
    var st = g.__ts;
    if (!st) st = g.__ts = { left: false, best: '', asked: false };

    /* اسم الافتتاح: طول ما إحنا في الدفتر وفي أول ١٢ نقلة */
    var match = sans.length && sans.length <= WINDOW_PLIES ? bookMatch(sans) : null;

    if (!st.left && sans.length && sans.length <= WINDOW_PLIES) {
      var k = sans.length;
      var last = hist[k - 1];
      var mine = last && last.color === g.playerColor;
      var wasIn = k > 1 ? bookHasNext(sans.slice(0, k - 1)) : true;
      var stillIn = bookHasNext(sans);
      if (mine && wasIn && !stillIn) {
        st.left = true;
        st.before = last.before;
        if (coachOn() && !st.asked) {
          st.asked = true;
          askBest(st.before).then(function (san) {
            st.best = san || '';
            if (wrap && wrap.isConnected) paintCoach(wrap, coachState(g, wrap));
          });
        }
      }
    }

    if (st.left) {
      /* لو المدرّب مقفول، مفيش تنبيه — بس اسم الافتتاح يفضل يظهر وهو في الدفتر.
         ولو اتشغّل بعد ما اللاعب خرج من الافتتاح، بيسأل المحرك وقتها. */
      if (coachOn() && !st.asked && st.before) {
        st.asked = true;
        askBest(st.before).then(function (san) {
          st.best = san || '';
          if (wrap && wrap.isConnected) paintCoach(wrap, coachState(g, wrap));
        });
      }
      if (coachOn()) paintCoach(wrap, { left: true, best: st.best });
      else if (match) paintCoach(wrap, { name: bookName(match) });
      else paintCoach(wrap, null);
      return;
    }
    if (match) paintCoach(wrap, { name: bookName(match) });
    else paintCoach(wrap, null);
  }

  function coachState(g) {
    var st = g && g.__ts;
    if (!st || !st.left) return null;
    return { left: true, best: st.best || '' };
  }

  /* ---------------- ٢) استخراج الأخطاء من التحليل المحفوظ ---------------- */
  var TYPES = ['fork', 'pin', 'hang', 'check', 'material'];

  function analysedGames() {
    var out = [];
    if (!window.History || !window.Analysis) return out;
    var list = History.all();
    for (var i = 0; i < list.length; i++) {
      var rec = list[i];
      if (!rec || !rec.moves || !rec.moves.length) continue;
      var data = null;
      try { data = Analysis.data(rec); } catch (e) { data = null; }
      if (data && data.m) out.push({ rec: rec, data: data });
    }
    return out;
  }

  /* نقلات المباراة مع الوضع قبل وبعد كل نقلة */
  function pliesOf(rec) {
    var c = new Chess();
    var start = (rec && rec.startFen) || START;
    try { c.load(start); } catch (e) { try { c.load(START); } catch (e2) { return []; } }
    var out = [];
    var moves = (rec && rec.moves) || [];
    for (var i = 0; i < moves.length; i++) {
      var before = c.fen();
      var mv = null;
      try { mv = c.move({ from: moves[i][0], to: moves[i][1], promotion: moves[i][2] || 'q' }); } catch (e) { mv = null; }
      if (!mv) break;
      out.push({
        i: i, before: before, after: c.fen(), san: mv.san,
        color: mv.color, captured: mv.captured || null,
        from: mv.from, to: mv.to, promotion: mv.promotion || null
      });
    }
    return out;
  }

  /* نوع الغلطة من الوضع اللي بعد النقلة (حقائق الرقعة، مفيش تخمين).
     القطعة المعلقة لازم تكون بقت معلقة بالنقلة دي — مش كانت معلقة قبلها. */
  function classify(ply, row) {
    if (!row || row.d < 8) return null;
    var c0 = chessFrom(ply.before);
    var c2 = chessFrom(ply.after);
    var us = ply.color;
    if (!c2) return null;
    var before = c0 ? looseLoss(c0, us).loss : 0;
    var after = looseLoss(c2, us).loss;
    if (row.f === 'hang' || (after >= 2 && after > before)) return 'hang';
    if (row.d >= 10 && forkBy(c2, other(us)) && !(c0 && forkBy(c0, other(us)))) return 'fork';
    if (row.d >= 10 && pinnedOf(c2, us).length && !(c0 && pinnedOf(c0, us).length)) return 'pin';
    if (row.f === 'lose' || row.d >= 15) return 'material';
    if (row.bu && givesCheck(ply.before, row.bu.slice(0, 2), row.bu.slice(2, 4), row.bu.slice(4, 5))) {
      if (!givesCheck(ply.before, ply.from, ply.to, ply.promotion)) return 'check';
    }
    return null;
  }

  /* شرح سطرين لكل غلطة كبيرة: الأحسن كان … / اللي لعبته … */
  function whyBest(fen, mv) {
    var c = chessFrom(fen);
    if (!c || !mv) return t('why_plain');
    var us = c.turn();
    /* اللي كان موجود قبل النقلة مش من صنعها: الشوكة أو التثبيت لازم يكونوا جدد */
    var forkBefore = !!forkBy(c, us);
    var pinBefore = pinnedOf(c, other(us)).length;
    var out = null;
    try { out = c.move({ from: mv.from, to: mv.to, promotion: mv.promotion || 'q' }); } catch (e) { return t('why_plain'); }
    if (!out) return t('why_plain');
    if (c.isCheckmate()) return t('why_mate');
    var parts = [];
    if (out.captured) parts.push(t('why_capture', { p: pieceName(out.captured), sq: mv.to }));
    if (c.inCheck()) parts.push(t('why_check'));
    var f = forkBy(c, us);
    if (f && !forkBefore) parts.push(t('why_fork', { sq: f.square }));
    var pins = pinnedOf(c, other(us));
    if (pins.length > pinBefore) {
      var np = pins[pins.length - 1];
      parts.push(t('why_pin', { p: pieceName(np.type), sq: np.square }));
    }
    if (out.flags && (out.flags.indexOf('k') > -1 || out.flags.indexOf('q') > -1)) parts.push(t('why_castle'));
    if (!parts.length) {
      var back = /[18]/.test(mv.from) && /[nbq]/.test(out.piece || '');
      if (back) parts.push(t('why_develop'));
      else if (/^[cdef][3456]$/.test(mv.to)) parts.push(t('why_center'));
      else parts.push(t('why_plain'));
    }
    return parts.join(' ');
  }

  function faultText(type, ply, row) {
    if (type === 'hang') {
      var c2 = chessFrom(ply.after);
      var loose = c2 ? looseLoss(c2, ply.color) : null;
      if (loose && loose.piece) return t('fault_hang', { p: pieceName(loose.piece.type), sq: loose.piece.square });
      return t('fault_hang', { p: pieceName(ply.promotion ? 'q' : 'p'), sq: ply.to });
    }
    if (type === 'fork') {
      var c3 = chessFrom(ply.after);
      var f = c3 ? forkBy(c3, other(ply.color)) : null;
      return t('fault_fork', { sq: f ? f.square : ply.to });
    }
    if (type === 'pin') {
      var c4 = chessFrom(ply.after);
      var ps = c4 ? pinnedOf(c4, ply.color) : [];
      return t('fault_pin', { sq: ps.length ? ps[0].square : ply.to });
    }
    if (type === 'material') return t('fault_material');
    if (type === 'check') return t('fault_check');
    return t('fault_plain');
  }

  /* كل الأخطاء الكبيرة في كل المباريات المحلَّلة، الأكبر الأول */
  function allMistakes() {
    var games = analysedGames();
    var out = [];
    for (var gi = 0; gi < games.length; gi++) {
      var rec = games[gi].rec, data = games[gi].data;
      var me = (data.sum && data.sum.me) || (rec.playerColor === 'b' ? 'b' : 'w');
      var plies = pliesOf(rec);
      for (var i = 0; i < plies.length; i++) {
        var ply = plies[i];
        if (ply.color !== me) continue;
        var row = data.m[i];
        if (!row || !row.k) continue;
        if (row.k !== 'm' && row.k !== 'b' && row.k !== 'i') continue;
        var type = classify(ply, row);
        if (!type) continue;
        var best = uciParts(row.bu);
        out.push({
          gameId: rec.id,
          ts: rec.ts || 0,
          opp: (window.History && History.opponentText) ? History.opponentText(rec) : '',
          moveNo: Math.floor(i / 2) + 1,
          plyIndex: i,
          drop: row.d || 0,
          kind: row.k,
          type: type,
          san: ply.san,
          fen: ply.before,
          best: best,
          bestSan: best ? sanOfMove(ply.before, best) : '',
          why1: best ? whyBest(ply.before, best) : t('why_plain'),
          why2: faultText(type, ply, row)
        });
      }
    }
    out.sort(function (a, b) { return b.drop - a.drop || b.ts - a.ts; });
    return out;
  }

  function typeStats(mistakes) {
    var count = {};
    for (var i = 0; i < mistakes.length; i++) {
      var ty = mistakes[i].type;
      count[ty] = (count[ty] || 0) + 1;
    }
    var arr = [];
    for (var k in count) if (Object.prototype.hasOwnProperty.call(count, k)) arr.push({ type: k, n: count[k] });
    arr.sort(function (a, b) { return b.n - a.n || TYPES.indexOf(a.type) - TYPES.indexOf(b.type); });
    return arr;
  }
  function topTypes(mistakes) {
    var arr = typeStats(mistakes).slice(0, 3);
    if (!arr.length) return TYPES.slice(0, 3).map(function (x) { return { type: x, n: 0 }; });
    return arr;
  }

  /* ---------------- ٣) مكتبة صغيرة مدمجة (احتياطي) ---------------- */
  var LIB = [
    { type: 'fork', fen: 'r3k3/8/8/1N6/8/8/8/4K3 w - - 0 1', best: 'b5c7' },
    { type: 'fork', fen: '4k3/8/8/8/1b6/8/4Q3/7K w - - 0 1', best: 'e2b5' },
    { type: 'pin', fen: '3k4/8/5n2/6B1/4P3/6P1/8/4K3 w - - 0 1', best: 'e4e5' },
    { type: 'pin', fen: '4k3/8/2n5/1B6/3P4/8/8/4K3 w - - 0 1', best: 'd4d5' },
    { type: 'hang', fen: '4k3/8/8/3n4/8/8/8/3QK3 w - - 0 1', best: 'd1d5' },
    { type: 'hang', fen: 'r3k3/8/8/8/8/8/8/Q5K1 w - - 0 1', best: 'a1a8' },
    { type: 'check', fen: '6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1', best: 'a1a8' },
    { type: 'check', fen: '6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1', best: 'd1d8' },
    { type: 'material', fen: '4k3/8/8/8/8/1b6/8/3QK3 w - - 0 1', best: 'd1b3' },
    { type: 'material', fen: '4k3/8/8/8/2b5/8/8/2R3K1 w - - 0 1', best: 'c1c4' }
  ];

  function exercisesFor(type, mistakes, limit) {
    var out = [], seen = {}, i;
    for (i = 0; i < mistakes.length && out.length < limit; i++) {
      var m = mistakes[i];
      if (m.type !== type || !m.best) continue;
      if (seen[m.fen]) continue;
      seen[m.fen] = 1;
      out.push({
        key: 'g:' + m.gameId + ':' + m.plyIndex,
        type: type, fen: m.fen, best: m.best, san: m.bestSan,
        why: m.why1, src: 'game', opp: m.opp, moveNo: m.moveNo
      });
    }
    for (i = 0; i < LIB.length && out.length < limit; i++) {
      var l = LIB[i];
      if (l.type !== type) continue;
      if (seen[l.fen]) continue;
      seen[l.fen] = 1;
      var bm = uciParts(l.best);
      out.push({
        key: 'l:' + l.fen, type: type, fen: l.fen, best: bm,
        san: sanOfMove(l.fen, bm), why: whyBest(l.fen, bm), src: 'lib'
      });
    }
    return out;
  }

  /* ---------------- حالة الصفحات ---------------- */
  var EX = { type: null, list: [], idx: 0, answered: false, tries: 0, board: null, wrap: null };
  var MATE = { board: null, puzzle: null, done: false };
  var sheetPrint = false;

  function destroyBoard() {
    if (EX.board) { try { EX.board.destroy(); } catch (e) {} EX.board = null; }
    if (MATE.board) { try { MATE.board.destroy(); } catch (e) {} MATE.board = null; }
  }

  function pageShell(title, sub, backHash) {
    var wrap = h('<div class="page ts-page">' +
      '<div class="ts-head">' +
      '  <button class="btn link ts-back" id="tsBack">← ' + esc(t('back')) + '</button>' +
      '  <h2 class="page-title">' + esc(title) + '</h2>' +
      '  <p class="page-sub">' + esc(sub) + '</p>' +
      '</div>' +
      '<div id="tsBody"></div>' +
      '</div>');
    wrap.querySelector('#tsBack').addEventListener('click', function () {
      click();
      App.go(backHash || '#/trainsuite');
    });
    return wrap;
  }

  function typeLabel(type) { return t('type_' + type); }

  /* ---------------- صفحة التمارين ---------------- */
  function renderExercisePage(type) {
    destroyBoard();
    var mistakes = allMistakes();
    var tops = topTypes(mistakes);
    var chosen = type || (tops[0] && tops[0].type) || 'hang';
    if (TYPES.indexOf(chosen) < 0) chosen = 'hang';
    EX.type = chosen;
    EX.list = exercisesFor(chosen, mistakes, 5);
    EX.idx = 0;
    EX.answered = false;
    EX.tries = 0;

    var wrap = pageShell(t('exTitle'), t('exCount', { i: 1, n: Math.max(1, EX.list.length) }), '#/trainsuite');
    wrap.classList.add('ts-ex-page');
    document.getElementById('view').appendChild(wrap);
    EX.wrap = wrap;
    var body = wrap.querySelector('#tsBody');

    var chips = '<div class="ts-chips">' + tops.map(function (x) {
      return '<button class="chip' + (x.type === chosen ? ' on' : '') + '" data-ts-type="' + x.type + '">' +
        esc(typeLabel(x.type)) + (x.n ? ' <b>' + x.n + '</b>' : '') + '</button>';
    }).join('') + '</div>';

    body.innerHTML = chips +
      '<div class="ts-ex-grid">' +
      '  <div class="ts-board"><div id="tsExBoard" class="board-host"></div></div>' +
      '  <div class="ts-side">' +
      '    <div class="ts-card">' +
      '      <div class="ts-ex-num" id="tsExNum"></div>' +
      '      <div class="ts-ex-ask" id="tsExAsk"></div>' +
      '      <div class="ts-ex-from" id="tsExFrom"></div>' +
      '      <div class="ts-status" id="tsExStatus"></div>' +
      '      <div class="ts-ex-actions">' +
      '        <button class="btn" id="tsShow">' + esc(t('exShow')) + '</button>' +
      '        <button class="btn primary" id="tsNext">' + esc(t('exNext')) + '</button>' +
      '      </div>' +
      '    </div>' +
      '  </div>' +
      '</div>';

    body.querySelectorAll('[data-ts-type]').forEach(function (b) {
      b.addEventListener('click', function () { click(); App.go('#/trainsuite/ex/' + b.dataset.tsType); });
    });
    body.querySelector('#tsShow').addEventListener('click', function () { click(); revealEx(); });
    body.querySelector('#tsNext').addEventListener('click', function () { click(); nextEx(); });

    paintEx();
  }

  function exCurrent() { return EX.list[EX.idx] || null; }

  function paintEx() {
    var ex = exCurrent();
    var num = EX.wrap.querySelector('#tsExNum');
    var ask = EX.wrap.querySelector('#tsExAsk');
    var from = EX.wrap.querySelector('#tsExFrom');
    var status = EX.wrap.querySelector('#tsExStatus');
    var show = EX.wrap.querySelector('#tsShow');
    var next = EX.wrap.querySelector('#tsNext');
    var host = EX.wrap.querySelector('#tsExBoard');
    EX.answered = false;
    EX.tries = 0;
    status.className = 'ts-status';
    status.innerHTML = '';
    show.disabled = false;
    next.disabled = true;

    if (!ex) {
      num.textContent = '';
      ask.textContent = t('exDone');
      from.textContent = '';
      show.disabled = true;
      if (host) host.innerHTML = '';
      return;
    }
    num.textContent = t('exCount', { i: EX.idx + 1, n: EX.list.length }) + ' · ' + typeLabel(ex.type);
    var c = chessFrom(ex.fen);
    var turn = c ? c.turn() : 'w';
    ask.textContent = (turn === 'b' ? t('exTurnB') : t('exTurnW')) + ' — ' + t('exAsk');
    from.textContent = ex.src === 'game'
      ? t('exFromGame', { opp: ex.opp || '—', n: ex.moveNo })
      : t('exFromLib');

    if (EX.board) { try { EX.board.destroy(); } catch (e) {} EX.board = null; }
    if (host) host.innerHTML = '';
    var chess = chessFrom(ex.fen);
    if (!chess || !host) return;
    EX.board = new Board(host, {
      orientation: turn === 'b' ? 'b' : 'w',
      canSelect: function (sq, color) { return !EX.answered && color === chess.turn(); },
      getMoves: function (sq) { return chess.moves({ square: sq, verbose: true }); },
      onMove: function (from2, to2) { onExMove(from2, to2); }
    });
    EX.board.setPosition(chess);
  }

  function onExMove(from, to) {
    var ex = exCurrent();
    if (!ex || EX.answered) return;
    var best = ex.best;
    if (!best) return;
    var ok = (from === best.from && to === best.to);
    var chess = chessFrom(ex.fen);
    var played = null;
    if (chess) {
      try { played = chess.move({ from: from, to: to, promotion: best.promotion || 'q' }); } catch (e) { played = null; }
    }
    if (ok) {
      EX.answered = true;
      if (EX.board) {
        EX.board.setPosition(chess);
        EX.board.highlightLast(best.from, best.to);
        EX.board.setInteractive(false);
      }
      var st = EX.wrap.querySelector('#tsExStatus');
      st.className = 'ts-status good';
      st.innerHTML = '<b>' + esc(t('exRight')) + '</b><br>' +
        esc(ex.san ? ex.san + ' — ' : '') + esc(ex.why);
      var nx = EX.wrap.querySelector('#tsNext');
      nx.disabled = false;
      EX.wrap.querySelector('#tsShow').disabled = true;
      markDone(ex.key);
      return;
    }
    EX.tries++;
    var box = EX.wrap.querySelector('#tsExStatus');
    box.className = 'ts-status bad';
    box.innerHTML = '<b>' + esc(t('exWrong')) + '</b> — ' + esc(t('exAgain')) + '.';
    if (EX.board) { EX.board.setPosition(chessFrom(ex.fen)); }
    if (EX.tries >= 2) revealEx();
  }

  function revealEx() {
    var ex = exCurrent();
    if (!ex || !ex.best) return;
    EX.answered = true;
    var chess = chessFrom(ex.fen);
    if (chess) {
      try { chess.move({ from: ex.best.from, to: ex.best.to, promotion: ex.best.promotion || 'q' }); } catch (e) {}
    }
    if (EX.board) {
      EX.board.setPosition(chess);
      EX.board.highlightLast(ex.best.from, ex.best.to);
      EX.board.setInteractive(false);
    }
    var st = EX.wrap.querySelector('#tsExStatus');
    st.className = 'ts-status';
    st.innerHTML = '<b>' + esc(t('exBestWas', { san: ex.san || '' })) + '</b><br>' + esc(ex.why);
    EX.wrap.querySelector('#tsShow').disabled = true;
    EX.wrap.querySelector('#tsNext').disabled = false;
    markDone(ex.key);
  }

  function nextEx() {
    if (EX.idx + 1 >= EX.list.length) {
      var msg = t('exFinished', { n: EX.list.length, type: typeLabel(EX.type) });
      EX.idx = EX.list.length;
      paintEx();
      var st = EX.wrap.querySelector('#tsExStatus');
      st.className = 'ts-status good';
      st.textContent = msg;
      return;
    }
    EX.idx++;
    paintEx();
  }

  function markDone(key) {
    if (!key) return;
    var d = Store.get(STORE_DONE);
    if (!d || typeof d !== 'object') d = {};
    if (!d[key]) { d[key] = true; Store.set(STORE_DONE, d); }
  }

  /* ---------------- ٥) تحدي مات في ٣ نقلات اليومي ---------------- */
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function dayKey(d) {
    d = d || new Date();
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }
  function mateState() {
    var s = Store.get(STORE_MATE);
    if (!s || typeof s !== 'object') s = { day: '', key: '', solved: false, streak: 0, lastDone: '' };
    if (typeof s.streak !== 'number') s.streak = 0;
    return s;
  }
  function matePick() {
    var arr = (window.PUZZLES && window.PUZZLES.mate3) || [];
    if (!arr.length) return null;
    var today = dayKey();
    var s = mateState();
    var idx;
    if (s.day === today && s.key) {
      idx = parseInt(String(s.key).split(':')[1], 10);
      if (!isFinite(idx) || idx < 0 || idx >= arr.length) idx = 0;
    } else {
      var seed = 0;
      for (var i = 0; i < today.length; i++) seed = (seed * 31 + today.charCodeAt(i)) % 100000;
      idx = seed % arr.length;
    }
    return { key: 'mate3:' + idx, entry: arr[idx] };
  }
  function mateSolve(key) {
    var s = mateState();
    var today = dayKey();
    if (s.day === today && s.solved) {
      if (key && !s.key) { s.key = key; Store.set(STORE_MATE, s); }
      return s;
    }
    var yest = dayKey(new Date(Date.now() - 86400000));
    s.streak = (s.lastDone === yest) ? (s.streak || 0) + 1 : 1;
    s.day = today;
    s.key = key || '';
    s.solved = true;
    s.lastDone = today;
    Store.set(STORE_MATE, s);
    return s;
  }

  function renderMatePage() {
    destroyBoard();
    var wrap = pageShell(t('mateTitle'), t('mateSub'), '#/trainsuite');
    document.getElementById('view').appendChild(wrap);
    var body = wrap.querySelector('#tsBody');

    /* لغز النهاردة من نفس بيانات ألغاز الموقع (data/puzzles.js) — تتحمّل مرة واحدة */
    if (!window.PUZZLES) {
      body.innerHTML = '<div class="loading-inline">' + esc(t('loading')) + '</div>';
      if (window.Training && Training.load) {
        Training.load().then(function () { renderMatePage(); })
          .catch(function () { body.innerHTML = '<div class="ts-note">' + esc(t('mateNoData')) + '</div>'; });
      } else {
        body.innerHTML = '<div class="ts-note">' + esc(t('mateNoData')) + '</div>';
      }
      return;
    }
    body.innerHTML = '<div class="ts-ex-grid">' +
      '<div class="ts-board"><div id="tsMateBoard" class="board-host"></div></div>' +
      '<div class="ts-side"><div class="ts-card">' +
      '  <div class="ts-ex-num" id="tsMateHead"></div>' +
      '  <div class="ts-ex-ask" id="tsMateAsk"></div>' +
      '  <div class="ts-status" id="tsMateStatus"></div>' +
      '  <div class="ts-ex-actions"><button class="btn primary" id="tsMateAgain">' + esc(t('exAgain')) + '</button></div>' +
      '</div></div></div>';

    var data = matePick();
    var st = mateState();
    var head = body.querySelector('#tsMateHead');
    var ask = body.querySelector('#tsMateAsk');
    var status = body.querySelector('#tsMateStatus');
    head.textContent = t('mateStreak', { n: st.streak || 0 }) + (st.day === dayKey() && st.solved ? ' · ' + t('mateSolved') : '');

    if (!data) {
      ask.textContent = t('noAnalysis');
      return;
    }
    var entry = data.entry;
    var fen = entry[0], line = entry[1] || [], side = entry[3] || 'w';
    MATE.puzzle = { fen: fen, line: line, side: side, key: data.key, done: false };
    ask.textContent = t('mateAsk', { side: sideName(side) });

    var chess = chessFrom(fen);
    var host = body.querySelector('#tsMateBoard');
    MATE.board = new Board(host, {
      orientation: side === 'b' ? 'b' : 'w',
      canSelect: function (sq, color) { return !MATE.puzzle.done && color === chess.turn(); },
      getMoves: function (sq) { return chess.moves({ square: sq, verbose: true }); },
      onMove: function (from, to) { onMateMove(from, to); }
    });
    MATE.board.setPosition(chess);

    body.querySelector('#tsMateAgain').addEventListener('click', function () { click(); renderMatePage(); });

    function onMateMove(from, to) {
      if (!MATE.puzzle || MATE.puzzle.done) return;
      var first = line[0] || '';
      var ok = (from === first.slice(0, 2) && to === first.slice(2, 4));
      if (!ok) {
        status.className = 'ts-status bad';
        status.textContent = t('mateWrong');
        MATE.board.setPosition(chessFrom(fen));
        return;
      }
      MATE.puzzle.done = true;
      var c2 = chessFrom(fen);
      var sans = [];
      for (var i = 0; i < line.length; i++) {
        var mv = null;
        try { mv = c2.move({ from: line[i].slice(0, 2), to: line[i].slice(2, 4), promotion: line[i][4] || 'q' }); } catch (e) { mv = null; }
        if (!mv) break;
        sans.push(mv.san);
      }
      if (MATE.board) {
        MATE.board.setPosition(c2);
        MATE.board.highlightLast(first.slice(0, 2), first.slice(2, 4));
        MATE.board.setInteractive(false);
      }
      var s2 = mateSolve(data.key);
      status.className = 'ts-status good';
      status.innerHTML = '<b>' + esc(t('mateRight')) + '</b><br>' +
        esc(t('mateLine', { line: sans.join(' ') })) + '<br>' +
        esc(t('mateStreak', { n: s2.streak || 0 })) + ' · ' + esc(t('mateDone'));
      head.textContent = t('mateStreak', { n: s2.streak || 0 }) + ' · ' + t('mateSolved');
    }
  }

  /* ---------------- ٦) خطة الأسبوع ---------------- */
  function planState() {
    var p = Store.get(STORE_PLAN);
    if (!p || !Array.isArray(p.days) || p.days.length !== 7) return null;
    return p;
  }
  function makePlan() {
    var mistakes = allMistakes();
    var tops = topTypes(mistakes);
    var types = [];
    for (var i = 0; i < tops.length; i++) if (types.indexOf(tops[i].type) < 0) types.push(tops[i].type);
    if (!types.length) types = ['hang', 'fork', 'pin'];
    var days = [];
    var counts = [8, 4, 6, 4, 6, 5, 10];
    for (var d = 0; d < 7; d++) {
      days.push({ type: types[d % types.length], n: counts[d], done: false });
    }
    var p = { ts: Date.now(), days: days };
    Store.set(STORE_PLAN, p);
    return p;
  }
  function planToday(plan) {
    if (!plan) return -1;
    for (var i = 0; i < plan.days.length; i++) if (!plan.days[i].done) return i;
    return -1;
  }
  function planRows(plan, interactive) {
    if (!plan) return '<div class="ts-dim">' + esc(t('planEmpty')) + '</div>';
    var today = planToday(plan);
    var html = '';
    for (var i = 0; i < plan.days.length; i++) {
      var d = plan.days[i];
      html += '<div class="ts-plan-row' + (i === today ? ' today' : '') + (d.done ? ' done' : '') + '">' +
        '<span class="ts-plan-day">' + esc(t('planDay', { n: i + 1 })) + '</span>' +
        '<span class="ts-plan-type">' + esc(typeLabel(d.type)) + '</span>' +
        '<span class="ts-plan-n">' + esc(String(d.n)) + ' ' + esc(t('times', { n: '' }).replace('{n}', '').trim() || '') + '</span>' +
        (interactive
          ? '<button class="ts-plan-tick" data-plan-day="' + i + '">' + esc(d.done ? t('planDoneYes') : t('planDone')) + '</button>'
          : '<span class="ts-plan-tick">' + esc(d.done ? t('planDoneYes') : '') + '</span>') +
        '</div>';
    }
    return html;
  }

  /* ---------------- رقعة صغيرة ساكنة للورقة ---------------- */
  function miniBoard(fen) {
    var rows = String(fen || '').split(' ')[0].split('/');
    var html = '';
    for (var r = 0; r < 8; r++) {
      var row = rows[r] || '8';
      var col = 0;
      for (var i = 0; i < row.length; i++) {
        var ch = row[i];
        if (ch >= '1' && ch <= '8') {
          for (var k = 0; k < +ch; k++) { html += '<span class="ts-mc ' + (((r + col) % 2) ? 'd' : 'l') + '"></span>'; col++; }
        } else {
          var white = ch === ch.toUpperCase();
          var key = (white ? 'w' : 'b') + ch.toUpperCase();
          html += '<span class="ts-mc ' + (((r + col) % 2) ? 'd' : 'l') + '">' +
            '<svg viewBox="0 0 45 45" aria-hidden="true">' + ((window.PIECE_SVG && window.PIECE_SVG[key]) || '') + '</svg></span>';
          col++;
        }
      }
    }
    return '<div class="ts-mini" dir="ltr">' + html + '</div>';
  }

  /* ---------------- الصفحة الرئيسية للحزمة ---------------- */
  function renderSuite() {
    destroyBoard();
    var mistakes = allMistakes();
    var games = analysedGames();
    var tops = topTypes(mistakes);
    var plan = planState();
    var mate = mateState();

    var wrap = pageShell(t('suite'), t('suiteSub'), '#/train');
    wrap.classList.add('ts-suite');
    document.getElementById('view').appendChild(wrap);
    var body = wrap.querySelector('#tsBody');

    var maxN = 1;
    for (var i = 0; i < tops.length; i++) maxN = Math.max(maxN, tops[i].n);

    var typeRows = tops.map(function (x) {
      var pct = Math.round((x.n / maxN) * 100);
      return '<div class="ts-type-row">' +
        '<span class="ts-type-name">' + esc(typeLabel(x.type)) + '</span>' +
        '<span class="ts-type-bar"><i style="width:' + pct + '%"></i></span>' +
        '<span class="ts-type-n">' + esc(x.n ? t('times', { n: x.n }) : t('fromLib')) + '</span>' +
        '<button class="btn ts-type-go" data-ts-go="' + x.type + '">' + esc(t('startEx')) + '</button>' +
        '</div>';
    }).join('');

    body.innerHTML =
      '<div class="ts-statline">' + esc(t('analysed', { n: games.length })) + '</div>' +
      (games.length
        ? ''
        : '<div class="ts-note">' + esc(t('noAnalysis')) + '</div>') +
      '<div class="ts-cards">' +
      '  <section class="ts-card ts-span2">' +
      '    <div class="ts-card-title">' + esc(t('topTypes')) + '</div>' +
      '    <div class="ts-typelist">' + typeRows + '</div>' +
      '  </section>' +
      '  <section class="ts-card">' +
      '    <div class="ts-card-title">' + esc(t('planTitle')) + '</div>' +
      '    <div class="ts-plan" id="tsPlanBox">' + planRows(plan, true) + '</div>' +
      '    <button class="btn" id="tsPlanMake">' + esc(plan ? t('planRemake') : t('planMake')) + '</button>' +
      '  </section>' +
      '  <section class="ts-card">' +
      '    <div class="ts-card-title">' + esc(t('mateTitle')) + '</div>' +
      '    <div class="ts-plan-n" style="font-size:13px;color:var(--muted)">' +
      esc(t('mateStreak', { n: mate.streak || 0 })) + (mate.day === dayKey() && mate.solved ? ' · ' + esc(t('mateSolved')) : '') + '</div>' +
      '    <button class="btn" id="tsMateGo">' + esc(t('mateOpen')) + '</button>' +
      '  </section>' +
      '  <section class="ts-card">' +
      '    <div class="ts-card-title">' + esc(t('sheetTitle')) + '</div>' +
      '    <div class="ts-plan-n" style="font-size:13px;color:var(--muted)">' + esc(t('sheetSub')) + '</div>' +
      '    <button class="btn primary" id="tsSheet">' + esc(t('sheetBtn')) + '</button>' +
      '  </section>' +
      '</div>';

    body.querySelectorAll('[data-ts-go]').forEach(function (b) {
      b.addEventListener('click', function () { click(); App.go('#/trainsuite/ex/' + b.dataset.tsGo); });
    });
    var mateBtn = body.querySelector('#tsMateGo');
    if (mateBtn) mateBtn.addEventListener('click', function () { click(); App.go('#/trainsuite/mate'); });
    var sheetBtn = body.querySelector('#tsSheet');
    if (sheetBtn) sheetBtn.addEventListener('click', function () { click(); sheetPrint = true; App.go('#/trainsuite/sheet'); });
    var makeBtn = body.querySelector('#tsPlanMake');
    if (makeBtn) makeBtn.addEventListener('click', function () {
      click();
      var p = makePlan();
      body.querySelector('#tsPlanBox').innerHTML = planRows(p, true);
      bindPlanTicks();
    });
    bindPlanTicks();

    function bindPlanTicks() {
      body.querySelectorAll('[data-plan-day]').forEach(function (b) {
        b.addEventListener('click', function () {
          click();
          var p = planState();
          if (!p) return;
          var i = +b.dataset.planDay;
          p.days[i].done = !p.days[i].done;
          Store.set(STORE_PLAN, p);
          body.querySelector('#tsPlanBox').innerHTML = planRows(p, true);
          bindPlanTicks();
        });
      });
    }
  }

  /* ---------------- ورقة التدريب ---------------- */
  function renderSheet() {
    destroyBoard();
    var all = allMistakes();
    var mistakes = all.slice(0, 10);
    var tops = topTypes(all);
    var plan = planState();
    var name = (Store.get('playerName') || '').trim() || '—';
    var now = new Date();
    var stamp = pad2(now.getDate()) + '/' + pad2(now.getMonth() + 1) + '/' + now.getFullYear();

    var wrap = h('<div class="page ts-page ts-sheet-page">' +
      '<div class="ts-sheet-bar no-print">' +
      '  <button class="btn link" id="tsSheetBack">← ' + esc(t('back')) + '</button>' +
      '  <button class="btn primary" id="tsSheetPrint">🖨 ' + esc(t('print')) + '</button>' +
      '</div>' +
      '<div class="ts-print-hint no-print">' + esc(t('printHint')) + '</div>' +
      '<article class="ts-sheet" id="tsSheetBody"></article>' +
      '</div>');
    document.getElementById('view').appendChild(wrap);

    var rows = '';
    for (var i = 0; i < mistakes.length; i++) {
      var m = mistakes[i];
      rows += '<tr>' +
        '<td class="ts-td-n">' + (i + 1) + '</td>' +
        '<td class="ts-td-type"><span class="ts-tag ts-tag-' + m.type + '">' + esc(typeLabel(m.type)) + '</span></td>' +
        '<td class="ts-td-mv"><b>' + esc(m.san) + '</b><br><span class="ts-dim">' + esc(t('bestWas')) + ' ' + esc(m.bestSan || '—') + '</span></td>' +
        '<td class="ts-td-why">' + esc(m.why1) + '<br><span class="ts-dim">' + esc(m.why2) + '</span></td>' +
        '</tr>';
    }
    if (!rows) rows = '<tr><td colspan="4" class="ts-dim">' + esc(t('sheetEmpty')) + '</td></tr>';

    var exHtml = '';
    for (var k = 0; k < tops.length; k++) {
      var ty = tops[k].type;
      var list = exercisesFor(ty, all, 4);
      if (!list.length) continue;
      exHtml += '<div class="ts-sheet-exgroup">' +
        '<div class="ts-sheet-extype">' + esc(typeLabel(ty)) + '</div>' +
        '<div class="ts-sheet-exlist">';
      for (var j = 0; j < list.length; j++) {
        var ex = list[j];
        exHtml += '<div class="ts-sheet-ex">' +
          miniBoard(ex.fen) +
          '<div class="ts-sheet-extxt">' +
          '<div><b>' + esc(t('bestWas')) + ' ' + esc(ex.san || '') + '</b></div>' +
          '<div class="ts-dim">' + esc(ex.why) + '</div>' +
          '</div></div>';
      }
      exHtml += '</div></div>';
    }
    if (!exHtml) exHtml = '<div class="ts-dim">' + esc(t('sheetEmpty')) + '</div>';

    var sheet = wrap.querySelector('#tsSheetBody');
    sheet.innerHTML =
      '<header class="ts-sheet-head">' +
      '  <div class="ts-sheet-brand">♞ Shab7maser</div>' +
      '  <div class="ts-sheet-title">' + esc(t('sheetTitle')) + '</div>' +
      '  <div class="ts-sheet-meta">' + esc(t('sheetFor')) + ': ' + esc(name) + ' · ' + esc(t('sheetDate')) + ': ' + esc(stamp) + '</div>' +
      '</header>' +
      '<h3 class="ts-sheet-h">' + esc(t('sheetMistakes')) + '</h3>' +
      '<table class="ts-sheet-table"><tbody>' + rows + '</tbody></table>' +
      '<h3 class="ts-sheet-h">' + esc(t('sheetEx')) + '</h3>' + exHtml +
      '<h3 class="ts-sheet-h">' + esc(t('sheetPlan')) + '</h3>' +
      '<div class="ts-plan">' + planRows(plan, false) + '</div>' +
      '<footer class="ts-sheet-foot">Shab7maser · ' + esc(stamp) + '</footer>';

    wrap.querySelector('#tsSheetBack').addEventListener('click', function () { click(); App.go('#/trainsuite'); });
    wrap.querySelector('#tsSheetPrint').addEventListener('click', function () { click(); doPrint(); });

    if (sheetPrint) {
      sheetPrint = false;
      setTimeout(function () { doPrint(); }, 350);
    }
  }

  function doPrint() {
    try {
      if (navigator.webdriver) return;   // الاختبار الآلي مابيفتحش نافذة طباعة
      window.print();
    } catch (e) {}
  }

  /* ---------------- الربط وقت التشغيل ---------------- */
  function routeParts() {
    var r = (location.hash || '#/home').replace(/^#\/?/, '');
    return r.split('/');
  }

  function renderRoute(sub, extra) {
    if (sub === 'ex') renderExercisePage(extra);
    else if (sub === 'sheet') renderSheet();
    else if (sub === 'mate') renderMatePage();
    else renderSuite();
  }

  /* كارت خطة الأسبوع في الرئيسية */
  function injectHomePlan() {
    var page = document.querySelector('#view .page.home');
    if (!page) return;
    var plan = planState();
    if (!plan) return;
    if (page.querySelector('#tsHomePlan')) return;
    var today = planToday(plan);
    var line;
    if (today < 0) line = t('homePlanAll');
    else line = t('homePlanLine', { n: today + 1, type: typeLabel(plan.days[today].type), n2: plan.days[today].n });
    var card = h('<button class="ts-homeplan" id="tsHomePlan">' +
      '<span class="ts-hp-title">' + esc(t('homePlan')) + '</span>' +
      '<span class="ts-hp-line">' + esc(line) + '</span>' +
      '</button>');
    card.addEventListener('click', function () { click(); App.go('#/trainsuite'); });
    var strip = page.querySelector('.stat-strip');
    if (strip && strip.parentNode) strip.parentNode.insertBefore(card, strip);
    else page.appendChild(card);
  }

  /* بلوك الإعدادات: مفتاح مدرّب الافتتاحيات + دخول للتدريب الذكي */
  function injectSettings() {
    var page = document.querySelector('#view .page.settings');
    if (!page) return;
    if (page.querySelector('#tsSetBlock')) return;
    var on = coachOn();
    var block = h('<div class="set-group" id="tsSetBlock">' +
      '<div class="set-row"><div class="set-lab">' + esc(t('coachTitle')) + '</div>' +
      '<label class="switch"><input type="checkbox" id="tsCoachChk" ' + (on ? 'checked' : '') + '><span></span></label></div>' +
      '<div class="set-hint">' + esc(t('coachHint')) + '</div>' +
      '<div class="set-row"><div class="set-lab">' + esc(t('suite')) + '</div>' +
      '<button class="btn" id="tsOpen" style="margin-inline-start:auto">' + esc(t('openPage')) + '</button></div>' +
      '</div>');
    var host = page.querySelector('.set-group.danger');
    if (host && host.parentNode) host.parentNode.insertBefore(block, host);
    else page.appendChild(block);
    block.querySelector('#tsCoachChk').addEventListener('change', function () {
      Store.set(STORE_COACH, this.checked === true);
      App.toast(this.checked ? t('coachTitle') + ' ✓' : t('coachOff'));
    });
    block.querySelector('#tsOpen').addEventListener('click', function () { click(); App.go('#/trainsuite'); });
  }

  /* كارت في شبكة صفحة التمرين */
  function injectTrainCard() {
    var grid = document.getElementById('trainGrid');
    if (!grid || grid.querySelector('#tsTrainCard')) return;
    var card = h('<button class="train-card ts-train-card">' +
      '<span class="tr-title">' + esc(t('suite')) + '</span>' +
      '<span class="tr-sub">' + esc(t('suiteSub')) + '</span>' +
      '</button>');
    card.id = 'tsTrainCard';
    card.addEventListener('click', function () { click(); App.go('#/trainsuite'); });
    grid.appendChild(card);
  }

  function install() {
    if (!window.App || window.App.__tsInstalled) return;
    window.App.__tsInstalled = true;

    var origRender = App.render;
    App.render = function () {
      var parts = routeParts();
      if (parts[0] === 'trainsuite') {
        destroyBoard();
        try {
          var g = App.currentGame && App.currentGame();
          if (g && g.destroy) g.destroy();
          if (App.setGame) App.setGame(null);
          if (window.Play) Play.game = null;
        } catch (e) {}
        document.body.classList.remove('game-mode');
        try { App.applyLang(); App.renderShell(); } catch (e) {}
        var view = document.getElementById('view');
        if (view) view.innerHTML = '';
        renderRoute(parts[1], parts[2]);
        window.scrollTo(0, 0);
        return;
      }
      destroyBoard();
      return origRender.apply(App, arguments);
    };

    if (App.renderHome) {
      var origHome = App.renderHome;
      App.renderHome = function () {
        var r = origHome.apply(App, arguments);
        try { injectHomePlan(); } catch (e) {}
        return r;
      };
    }
    if (App.renderSettings) {
      var origSettings = App.renderSettings;
      App.renderSettings = function () {
        var r = origSettings.apply(App, arguments);
        try { injectSettings(); } catch (e) {}
        return r;
      };
    }
    if (window.Play && Play.renderTraining) {
      var origTrain = Play.renderTraining;
      Play.renderTraining = function (section) {
        var r = origTrain.apply(Play, arguments);
        try { if (!section) injectTrainCard(); } catch (e) {}
        return r;
      };
    }
    if (window.Play && Play.refresh) {
      var origRefresh = Play.refresh;
      Play.refresh = function (g, wrap) {
        var r = origRefresh.apply(Play, arguments);
        try { coachTick(g, wrap); } catch (e) {}
        return r;
      };
    }
  }

  window.TrainSuite = {
    render: renderRoute,
    mistakes: allMistakes,
    types: TYPES,
    topTypes: function () { return topTypes(allMistakes()); },
    exercises: exercisesFor,
    classify: classify,
    book: book,
    bookMatch: bookMatch,
    makePlan: makePlan,
    plan: planState,
    sheet: renderSheet,
    coach: function (on) {
      if (on == null) return coachOn();
      Store.set(STORE_COACH, on === true);
      return coachOn();
    },
    _lib: LIB,
    _ex: function () { return { board: EX.board, idx: EX.idx, list: EX.list, answered: EX.answered }; },
    _mate: function () { return { board: MATE.board, puzzle: MATE.puzzle }; }
  };

  /* أول فتحة للصفحة: app.js بيرسم قبل ما الملف ده يتحمّل، فبنكمّل الشغل
     الناقص على المسار اللي اتفتح على طول. */
  /* js/app.js بيتحمّل بعد الملف ده: بنحاول لحد ما يظهر (بحد أقصى ~10 ثواني)،
     وإلا الصفحة بترجع للرئيسية زي ما كانت قبل التوصيل. */
  var done = false;
  function afterInstall() {
    install();
    if (!window.App) return false;
    if (done) return true;
    done = true;
    var parts = routeParts();
    if (parts[0] === 'trainsuite') { try { App.render(); } catch (e) {} return true; }
    if (parts[0] === 'settings') { try { injectSettings(); } catch (e) {} return true; }
    if (parts[0] === 'home') { try { injectHomePlan(); } catch (e) {} return true; }
    if (parts[0] === 'train' || parts[0] === 'training') { try { injectTrainCard(); } catch (e) {} }
    return true;
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', afterInstall);
  } else {
    afterInstall();
  }
  (function retry(n) {
    if (afterInstall()) return;
    if (n > 50) return;
    setTimeout(function () { retry(n + 1); }, 200);
  })(0);
})();
