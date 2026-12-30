/* ===== وضع المدرسة + امتحان شطرنج — إضافة v70 =====
   ملف جديد بالكامل: مش بيلمس أي حاجة في الموقع غير إنه بيلف App.render
   وقت التشغيل (زي باقي الإضافات: badges / quests / friendbook).
   كل البيانات محفوظة جوه نفس مفتاح الموقع shab7maser_chess_v1
   تحت اسم 'school' — من غير أي تعديل في js/store.js. */
(function () {
  'use strict';

  var ROUTE = 'school';
  var TOTAL_STARS = 30;          // ١٠ دروس × ٣ نجوم
  var EXAM_TIME = 15 * 60;       // ١٥ دقيقة
  var Q_POINTS = 5;              // ٢٠ سؤال × ٥ = ١٠٠

  var t = function (k, p) {
    return window.I18N ? window.I18N.t(k, p) : k;
  };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  /* ---------- الحالة ---------- */
  function blank() {
    return { lessons: {}, avatar: 0, examBest: 0, examBestDate: '', examRuns: 0 };
  }

  function state() {
    var s = window.Store ? Store.get('school') : null;
    if (!s || typeof s !== 'object') s = blank();
    if (!s.lessons || typeof s.lessons !== 'object') s.lessons = {};
    if (typeof s.avatar !== 'number' || s.avatar < 0) s.avatar = 0;
    if (typeof s.examBest !== 'number' || !isFinite(s.examBest)) s.examBest = 0;
    if (typeof s.examRuns !== 'number' || !isFinite(s.examRuns)) s.examRuns = 0;
    if (typeof s.examBestDate !== 'string') s.examBestDate = '';
    return s;
  }

  function saveState(s) {
    if (window.Store) Store.set('school', s);
  }

  function starsOf(id) {
    var n = state().lessons[id];
    return (typeof n === 'number' && n > 0) ? Math.min(3, n) : 0;
  }

  function totalStars() {
    var s = state().lessons, sum = 0;
    for (var k in s) if (Object.prototype.hasOwnProperty.call(s, k)) sum += Math.min(3, s[k] || 0);
    return sum;
  }

  function lessonsDone() {
    var s = state().lessons, n = 0;
    for (var k in s) if (Object.prototype.hasOwnProperty.call(s, k) && s[k] > 0) n++;
    return n;
  }

  /* الدرس المسموح: الأول، أو اللي بعده أول ما تخلص اللي قبله */
  function unlocked(id) {
    if (id <= 1) return true;
    return starsOf(id - 1) > 0 || starsOf(id) > 0;
  }

  function nextLesson() {
    for (var i = 0; i < LESSONS.length; i++) {
      if (starsOf(LESSONS[i].id) === 0) return LESSONS[i].id;
    }
    return LESSONS.length;
  }

  function setStars(id, n) {
    var s = state();
    var old = s.lessons[id] || 0;
    if (n > old) s.lessons[id] = Math.min(3, n);
    saveState(s);
  }

  function fmtDate(d) {
    if (!d) return '';
    var x = new Date(d);
    if (isNaN(x.getTime())) return '';
    function p2(n) { return (n < 10 ? '0' : '') + n; }
    return p2(x.getDate()) + '/' + p2(x.getMonth() + 1) + '/' + x.getFullYear();
  }

  /* أرقام عربية-هندية في كل اللي بيتحسب (السن، النجوم، الوقت…) */
  function num(n) {
    return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; });
  }

  function clockText(sec) {
    if (sec < 0) sec = 0;
    var m = Math.floor(sec / 60), s = sec % 60;
    return m + ':' + (s < 10 ? '0' : '') + s;
  }

  /* ---------- الأفاتار ---------- */
  var AVATARS = [
    { id: 'fox',   name: 'تعلب',  color: '#f97316' },
    { id: 'cat',   name: 'قطة',   color: '#38bdf8' },
    { id: 'bear',  name: 'دبدوب', color: '#b08050' },
    { id: 'frog',  name: 'ضفدع',  color: '#22c55e' },
    { id: 'owl',   name: 'بومة',  color: '#a78bfa' },
    { id: 'panda', name: 'باندا', color: '#cbd5e1' }
  ];

  function avatarSVG(i) {
    var a = AVATARS[(i || 0) % AVATARS.length];
    var ink = '#0f1620';
    var extra = '';
    if (a.id === 'fox' || a.id === 'cat') {
      extra = '<path d="M24 30 L30 8 L46 24 Z" fill="' + a.color + '"/>' +
              '<path d="M76 30 L70 8 L54 24 Z" fill="' + a.color + '"/>';
    } else if (a.id === 'bear') {
      extra = '<circle cx="26" cy="26" r="11" fill="' + a.color + '"/>' +
              '<circle cx="74" cy="26" r="11" fill="' + a.color + '"/>';
    } else if (a.id === 'frog') {
      extra = '<circle cx="32" cy="26" r="12" fill="' + a.color + '"/>' +
              '<circle cx="68" cy="26" r="12" fill="' + a.color + '"/>';
    } else if (a.id === 'owl') {
      extra = '<path d="M20 34 L24 10 L42 26 Z" fill="' + a.color + '"/>' +
              '<path d="M80 34 L76 10 L58 26 Z" fill="' + a.color + '"/>';
    } else {
      extra = '<circle cx="24" cy="28" r="12" fill="#334155"/>' +
              '<circle cx="76" cy="28" r="12" fill="#334155"/>';
    }
    var eyes = (a.id === 'owl')
      ? '<circle cx="40" cy="50" r="10" fill="#fff"/><circle cx="60" cy="50" r="10" fill="#fff"/>' +
        '<circle cx="40" cy="50" r="4.5" fill="' + ink + '"/><circle cx="60" cy="50" r="4.5" fill="' + ink + '"/>' +
        '<path d="M50 62 l-6 8 h12 z" fill="#f59e0b"/>'
      : '<circle cx="40" cy="50" r="4.6" fill="' + ink + '"/>' +
        '<circle cx="60" cy="50" r="4.6" fill="' + ink + '"/>' +
        '<path d="M40 63 q10 9 20 0" stroke="' + ink + '" stroke-width="3.4" fill="none" stroke-linecap="round"/>';
    var whisk = (a.id === 'cat')
      ? '<path d="M18 60 h12 M18 68 h12 M82 60 h-12 M82 68 h-12" stroke="' + ink + '" stroke-width="2" opacity=".55"/>'
      : '';
    return '<svg viewBox="0 0 100 100" aria-hidden="true">' + extra +
      '<circle cx="50" cy="56" r="31" fill="' + a.color + '"/>' + whisk + eyes + '</svg>';
  }

  /* ---------- الدروس ---------- */
  /* كل خطوة: say (كلام) / show (لوحة) / play (نقلة على اللوحة) /
     ask (اختيار من متعدد) / tap (دوس على مربع) */
  var LESSONS = [
    {
      id: 1,
      title: 'أسماء القطع',
      sub: 'تعرّف على كل قطعة في اللوحة',
      glyph: 'wQ',
      steps: [
        { k: 'say', t: 'الشطرنج لعبة بين اتنين', b: 'كل لاعب عنده ١٦ قطعة. اللوحة فيها ٦٤ مربع، بينهم فاتح وغامق.' },
        { k: 'show', fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
          t: 'دي القطع قبل ما نبدأ', b: 'الصف اللي قدام فيه البيادق. وراهم واقفين: الرخ، الحصان، الفيل، الوزير، الملك.' },
        { k: 'ask', t: 'كام قطعة لكل لاعب؟', o: ['٨', '١٦', '٣٢'], a: 1,
          why: 'كل لاعب عنده ١٦ قطعة: ٨ بيادق و٨ قطع كبيرة.' },
        { k: 'tap', fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', sq: 'd1',
          t: 'دوس على الوزير', b: 'الوزير واقف جنب الملك، وهو أقوى قطعة على اللوحة.' },
        { k: 'tap', fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', sq: 'e1',
          t: 'دوس على الملك', b: 'الملك أهم قطعة. لو حصل كش مات، اللعب يخلص.' },
        { k: 'ask', t: 'مين أهم قطعة في اللعب؟', o: ['الوزير', 'الملك', 'الرخ'], a: 1,
          why: 'الملك أهم قطعة، لأن اللعب يخلص لو اتحاصر.' }
      ]
    },
    {
      id: 2,
      title: 'حركة كل قطعة',
      sub: 'كل قطعة بتمشي إزاي',
      glyph: 'wN',
      steps: [
        { k: 'say', t: 'كل قطعة ليها مشية', b: 'تعالى نشوف كل قطعة بتمشي إزاي. المربعات اللي عليها علامة ده اللي القطعة تقدر تروحه.' },
        { k: 'show', fen: '7k/8/8/8/8/4P3/8/7K w - - 0 1', hl: ['e3', 'e4'],
          t: 'البيدق', b: 'البيدق بيمشي خطوة لقدام. أول نقلة ينفع خطوتين. وبياكل مايل، مش لقدام.' },
        { k: 'show', fen: '7k/8/8/8/8/4N3/8/7K w - - 0 1',
          hl: ['d5', 'f5', 'c4', 'g4', 'c2', 'g2', 'd1', 'f1'],
          t: 'الحصان', b: 'الحصان بيمشي على شكل حرف L: خطوتين في اتجاه وخطوة على الجنب. وبينط فوق القطع.' },
        { k: 'show', fen: '7k/8/8/8/8/4B3/8/K7 w - - 0 1',
          hl: ['d4', 'c5', 'b6', 'a7', 'f4', 'g5', 'h6', 'd2', 'c1', 'f2', 'g1'],
          t: 'الفيل', b: 'الفيل بيمشي مايل. وطول اللعب بيفضل على نفس اللون.' },
        { k: 'show', fen: '7k/8/8/8/8/4R3/8/K7 w - - 0 1',
          hl: ['e1', 'e2', 'e4', 'e5', 'e6', 'e7', 'e8', 'a3', 'b3', 'c3', 'd3', 'f3', 'g3', 'h3'],
          t: 'الرخ', b: 'الرخ بيمشي طول وعرض، أي عدد من المربعات.' },
        { k: 'show', fen: '7k/8/8/8/8/4Q3/8/K7 w - - 0 1',
          hl: ['e7', 'e8', 'e5', 'e1', 'a3', 'h3', 'b6', 'h6', 'd4', 'f2'],
          t: 'الوزير', b: 'الوزير بيمشي طول وعرض ومايل. أقوى قطعة.' },
        { k: 'show', fen: '7k/8/8/8/8/4K3/8/8 w - - 0 1',
          hl: ['d4', 'e4', 'f4', 'd3', 'f3', 'd2', 'e2', 'f2'],
          t: 'الملك', b: 'الملك بيمشي مربع واحد في أي اتجاه.' },
        { k: 'play', fen: '7k/8/8/8/8/8/8/6NK w - - 0 1', ok: ['g1f3'],
          t: 'دورك: حرّك الحصان لـ f3', b: 'دوس على الحصان، وبعدين دوس على المربع f3.' },
        { k: 'ask', t: 'مين اللي بينط فوق القطع؟', o: ['الفيل', 'الحصان', 'الرخ'], a: 1,
          why: 'الحصان هو الوحيد اللي بينط فوق القطع.' }
      ]
    },
    {
      id: 3,
      title: 'الأكل',
      sub: 'إزاي ناخد قطع الخصم',
      glyph: 'wB',
      steps: [
        { k: 'say', t: 'لما قطعة الخصم تقف في طريقك، ينفع تاكلها', b: 'بس لازم تكون مسموح لك توصل للمربع اللي هي واقفة عليه.' },
        { k: 'show', fen: '7k/8/8/8/8/4p3/3P4/K7 w - - 0 1', hl: ['e3'],
          t: 'البيدق بياكل مايل', b: 'البيدق اللي في d2 يقدر ياكل البيدق اللي في e3.' },
        { k: 'play', fen: '7k/8/8/8/4p3/3P4/8/K7 w - - 0 1', ok: ['d3e4'],
          t: 'دورك: كل البيدق', b: 'دوس على البيدق اللي في d3، وبعدين دوس على e4.' },
        { k: 'say', t: 'قيمة القطع', b: 'البيدق ١، الحصان ٣، الفيل ٣، الرخ ٥، الوزير ٩. يعني الوزير يساوي ٩ بيادق.' },
        { k: 'ask', t: 'القطعة اللي بتتاكل، بتفضل في اللعب؟', o: ['أيوه', 'لأ، بتخرج خلاص'], a: 1,
          why: 'القطعة المأكولة بتخرج من اللعب لحد آخر المباراة.' },
        { k: 'ask', t: 'الملك ينفع يتاكل؟', o: ['أيوه', 'لأ، بس لو اتحاصر خلاص يبقى كش مات'], a: 1,
          why: 'الملك مبيتاكلش. لو مش قادر يهرب من الكش، يبقى كش مات واللعب يخلص.' }
      ]
    },
    {
      id: 4,
      title: 'كش',
      sub: 'لما الملك يبقى في خطر',
      glyph: 'wR',
      steps: [
        { k: 'say', t: 'كش يعني الملك في خطر', b: 'ساعتها لازم تعمل حاجة: تهرب بالملك، أو تحمي، أو تاكل القطعة اللي بتعمل كش.' },
        { k: 'show', fen: '4k3/8/8/8/8/8/8/4R2K w - - 0 1', hl: ['e8'],
          t: 'الرخ بيعمل كش', b: 'الرخ اللي في e1 بيهدد الملك اللي في e8.' },
        { k: 'play', fen: '7k/8/8/8/8/8/8/R6K w - - 0 1', ok: ['a1a8'],
          t: 'دورك: اعمل كش', b: 'حرّك الرخ عشان يهدد الملك اللي في h8.' },
        { k: 'ask', t: 'لما يحصل كش، لازم تعمل إيه؟', o: ['أستنى', 'أهرب أو أحمي أو آكل القطعة', 'أقفل اللوحة'], a: 1,
          why: 'لازم تطلع ملكك من الكش بأي طريقة من التلاتة.' },
        { k: 'ask', t: 'ينفع تعمل نقلة تسيب ملكك في كش؟', o: ['أيوه', 'لأ، دي نقلة ممنوعة'], a: 1,
          why: 'ممنوع تمامًا. أي نقلة تسيب ملكك في كش مش مسموحة.' }
      ]
    },
    {
      id: 5,
      title: 'كش مات',
      sub: 'آخر نقلة في المباراة',
      glyph: 'wK',
      steps: [
        { k: 'say', t: 'كش مات يعني الملك في كش ومش قادر يهرب', b: 'ساعتها اللعب يخلص، واللي عمل الكش مات بيكسب.' },
        { k: 'play', fen: '6k1/5ppp/8/8/8/8/8/R6K w - - 0 1', ok: ['a1a8'], mate: true,
          t: 'دورك: اعمل كش مات', b: 'الرخ لو طلع لـ a8، الملك مش هيلاقي مكان يهرب فيه.' },
        { k: 'play', fen: '7k/8/6K1/8/8/8/8/Q7 w - - 0 1', ok: ['a1a8'], mate: true,
          t: 'دورك: كش مات بالوزير', b: 'الوزير يطلع لـ a8، والملك بتاعك بيحميه.' },
        { k: 'ask', t: 'كش مات معناها إيه؟', o: ['الملك في كش ومش قادر يهرب', 'الملك مش في كش', 'الوقت خلص'], a: 0,
          why: 'كش + مفيش هروب = كش مات.' },
        { k: 'ask', t: 'لما تعمل كش مات، اللعب...', o: ['يكمل', 'يخلص وتكسب'], a: 1,
          why: 'كش مات بيخلص المباراة فورًا.' }
      ]
    },
    {
      id: 6,
      title: 'الترقية',
      sub: 'البيدق يبقى قطعة كبيرة',
      glyph: 'wP',
      steps: [
        { k: 'say', t: 'البيدق لما يوصل لآخر صف، بيبقى قطعة كبيرة', b: 'تقدر تختار: وزير أو رخ أو فيل أو حصان. أغلب الناس بتختار الوزير.' },
        { k: 'show', fen: '7k/P7/8/8/8/8/8/K7 w - - 0 1', hl: ['a8'],
          t: 'البيدق قرب يوصل', b: 'البيدق اللي في a7 فاضل له خطوة واحدة على الآخر.' },
        { k: 'play', fen: '7k/P7/8/8/8/8/8/K7 w - - 0 1', ok: ['a7a8'], promo: true,
          t: 'دورك: وصّل البيدق', b: 'حرّك البيدق لـ a8، وبعدها على طول بيبقى وزير.' },
        { k: 'ask', t: 'البيدق لما يوصل الآخر يبقى إيه؟', o: ['بيدق تاني', 'أي قطعة تختارها', 'ملك تاني'], a: 1,
          why: 'بتختار أي قطعة كبيرة، وأشهر اختيار هو الوزير.' },
        { k: 'ask', t: 'ينفع البيدق يرجع لورا؟', o: ['أيوه', 'لأ، بيمشي لقدام بس'], a: 1,
          why: 'البيدق مبيرجعش لورا أبدًا.' }
      ]
    },
    {
      id: 7,
      title: 'التبييت',
      sub: 'نحمي الملك بدري',
      glyph: 'wR',
      steps: [
        { k: 'say', t: 'التبييت بيحمي الملك', b: 'الملك يتحرك خطوتين ناحية الرخ، والرخ ينط على الناحية التانية. مرة واحدة في المباراة.' },
        { k: 'show', fen: 'r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1', hl: ['g1', 'c1'],
          t: 'مكان الملك بعد التبييت', b: 'من ناحية الملك: الملك يروح g1 والرخ يروح f1. من ناحية الوزير: الملك يروح c1.' },
        { k: 'play', fen: 'r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1', ok: ['e1g1'],
          t: 'دورك: بيّت من ناحية الملك', b: 'دوس على الملك اللي في e1، وبعدين على g1.' },
        { k: 'ask', t: 'التبييت ينفع كام مرة؟', o: ['مرة واحدة', 'كل شوية', '١٠ مرات'], a: 0,
          why: 'مرة واحدة بس في المباراة.' },
        { k: 'ask', t: 'ينفع أبيّت لو في قطعة بين الملك والرخ؟', o: ['أيوه', 'لأ'], a: 1,
          why: 'لازم المكان بين الملك والرخ يبقى فاضي.' }
      ]
    },
    {
      id: 8,
      title: 'الشوكة',
      sub: 'قطعة واحدة تهدد اتنين',
      glyph: 'wN',
      steps: [
        { k: 'say', t: 'الشوكة: قطعة واحدة بتهدد قطعتين في نفس الوقت', b: 'الخصم يقدر يهرب بواحدة بس، فانت تاخد التانية.' },
        { k: 'show', fen: 'r3k3/8/8/1N6/8/8/8/7K w - - 0 1', hl: ['c7', 'a8', 'e8'],
          t: 'الحصان بيهدد الاتنين', b: 'لو الحصان راح c7، يبقى بيهدد الملك والرخ في نفس الوقت.' },
        { k: 'play', fen: 'r3k3/8/8/1N6/8/8/8/7K w - - 0 1', ok: ['b5c7'],
          t: 'دورك: اعمل شوكة', b: 'ودّي الحصان لـ c7.' },
        { k: 'ask', t: 'الشوكة بتهدد كام قطعة؟', o: ['واحدة', 'اتنين', 'تلاتة'], a: 1,
          why: 'اتنين في نفس الوقت، وده اللي بيخليها قوية.' },
        { k: 'ask', t: 'أحسن شوكة بتهدد إيه؟', o: ['قطعتين صغيرين', 'الملك وقطعة كبيرة', 'بيدق'], a: 1,
          why: 'لما تهدد الملك، الخصم لازم يهرب بالملك، وانت تاخد القطعة التانية.' }
      ]
    },
    {
      id: 9,
      title: 'التثبيت',
      sub: 'قطعة مش قادرة تتحرك',
      glyph: 'wB',
      steps: [
        { k: 'say', t: 'التثبيت بيمنع قطعة إنها تتحرك', b: 'لأن ورا القطعة دي حاجة مهمة، زي الملك.' },
        { k: 'show', fen: '4k3/8/8/8/8/4r3/4N3/4K3 w - - 0 1', hl: ['e2', 'e3'],
          t: 'الحصان مثبّت', b: 'الرخ بيهدد الحصان، وورا الحصان الملك. الحصان مش ينفع يتحرك.' },
        { k: 'play', fen: '4k3/8/8/4n3/8/1R6/8/7K w - - 0 1', ok: ['b3e3'],
          t: 'دورك: ثبّت الحصان', b: 'حرّك الرخ لـ e3 عشان يبقى قدام الحصان والملك.' },
        { k: 'ask', t: 'القطعة المثبتة ينفع تتحرك؟', o: ['أيوه براحتها', 'لأ، لأن الملك هيبقى في خطر'], a: 1,
          why: 'لو اتحركت، الملك يبقى في كش، وده ممنوع.' },
        { k: 'ask', t: 'التثبيت بيخلي القطعة...', o: ['متقدرش تتحرك', 'تتحرك أسرع'], a: 0,
          why: 'بتفضل مكانها طول ما هي مثبتة.' }
      ]
    },
    {
      id: 10,
      title: 'خطة أولى',
      sub: 'أول ٤ نقلات في المباراة',
      glyph: 'wQ',
      steps: [
        { k: 'say', t: 'خطة أولى سهلة', b: '١) حرّك بيدق النص. ٢) طلّع الحصان والفيل. ٣) بيّت. ٤) حطّ الرخ في عمود فاضي.' },
        { k: 'show', fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
          hl: ['e4', 'd4', 'f3', 'c4'],
          t: 'أحسن أول نقلات', b: 'e4 أو d4 بيفتحوا الطريق. وبعدين الحصان لـ f3 والفيل لـ c4.' },
        { k: 'play', fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
          ok: ['e2e4', 'd2d4'],
          t: 'دورك: ابدأ بنقلة في النص', b: 'حرّك بيدق النص خطوتين.' },
        { k: 'ask', t: 'أحسن حاجة تعملها في الأول؟', o: ['تطلّع الوزير بدري', 'تحرّك بيدق النص وتطلّع القطع', 'تحرّك نفس البيدق كتير'], a: 1,
          why: 'القطع بتطلع بسرعة، والملك بيبقى في أمان.' },
        { k: 'ask', t: 'لما قطعتك تبقى في خطر، تعمل إيه؟', o: ['تسيبها', 'تحميها أو تنقلها لمكان أأمن'], a: 1,
          why: 'بلاش تسيب قطعة كبيرة تتاكل من غير مقابل.' }
      ]
    }
  ];

  /* ---------- الامتحان ---------- */
  var EXAM = [
    { k: 'mcq', q: 'كام مربع في رقعة الشطرنج؟', o: ['٤٨', '٦٤', '١٠٠'], a: 1,
      why: 'الرقعة ٨ صفوف × ٨ أعمدة = ٦٤ مربع.' },
    { k: 'mcq', q: 'مين بيبدأ اللعب؟', o: ['الأبيض', 'الأسود', 'اللي يكسب القرعة'], a: 0,
      why: 'الأبيض هو اللي بيبدأ دايماً.' },
    { k: 'move', q: 'إيه أحسن نقلة للأبيض؟', fen: '6k1/5ppp/8/8/8/8/5PPP/3Q3K w - - 0 1',
      ok: ['d1d8'], best: 'الوزير ينزل d8 (كش مات)', why: 'الوزير بينزل على d8، والملك مش هيلاقي مكان يهرب فيه. دي كش مات.' },
    { k: 'mcq', q: 'كام بيدق لكل لاعب؟', o: ['٦', '٨', '١٦'], a: 1,
      why: '٨ بيادق لكل لاعب.' },
    { k: 'mcq', q: 'الحصان بيمشي إزاي؟', o: ['خط مستقيم', 'على شكل حرف L', 'مربعات مايلة'], a: 1,
      why: 'خطوتين في اتجاه وخطوة على الجنب، يعني شكل L.' },
    { k: 'move', q: 'إيه أحسن نقلة للأبيض؟', fen: '4k3/8/8/3q4/4P3/8/8/4K3 w - - 0 1',
      ok: ['e4d5'], best: 'البيدق ياكل الوزير في d5', why: 'البيدق في e4 يقدر ياكل الوزير اللي في d5. الوزير أغلى قطعة.' },
    { k: 'mcq', q: 'قيمة الوزير كام بيدق؟', o: ['٣', '٥', '٩'], a: 2,
      why: 'الوزير = ٩ بيادق، أقوى قطعة بعد الملك.' },
    { k: 'mcq', q: 'الفيل بيمشي إزاي؟', o: ['مايل ويفضل على نفس اللون', 'طول وعرض', 'زي الملك'], a: 0,
      why: 'الفيل مايل على طول، فبيفضل على لون واحد.' },
    { k: 'move', q: 'إيه أحسن نقلة للأبيض؟', fen: '3k3r/8/8/4N3/8/8/8/K7 w - - 0 1',
      ok: ['e5f7'], best: 'الحصان يروح f7 (شوكة)', why: 'الحصان في f7 بيهدد الملك والرخ في نفس الوقت، وده شوكة.' },
    { k: 'mcq', q: 'كش مات معناها إيه؟', o: ['الملك في كش ومش قادر يهرب', 'الملك مش في كش', 'تعادل'], a: 0,
      why: 'كش + مفيش هروب = كش مات، واللعب يخلص.' },
    { k: 'mcq', q: 'البيدق في أول نقلة ينفع يمشي كام مربع؟', o: ['١', '٢', '٣'], a: 1,
      why: 'أول نقلة بس ينفع خطوتين، وبعد كده خطوة واحدة.' },
    { k: 'move', q: 'إيه أحسن نقلة للأبيض؟', fen: '4k3/8/8/4q3/3P4/8/8/4K3 w - - 0 1',
      ok: ['d4e5'], best: 'البيدق ياكل الوزير في e5', why: 'البيدق في d4 ياكل الوزير، وكمان بيطلع ملكك من الكش.' },
    { k: 'mcq', q: 'التبييت ينفع كام مرة في المباراة؟', o: ['مرة واحدة', 'تلات مرات', 'كل نقلة'], a: 0,
      why: 'مرة واحدة بس، سواء من ناحية الملك أو الوزير.' },
    { k: 'mcq', q: 'البيدق لما يوصل لآخر صف يبقى إيه؟', o: ['أي قطعة تختارها', 'ملك تاني', 'بيدق أقوى'], a: 0,
      why: 'دي الترقية: بتختار وزير أو رخ أو فيل أو حصان.' },
    { k: 'move', q: 'إيه أحسن نقلة للأبيض؟', fen: '7k/8/6K1/8/8/8/8/R7 w - - 0 1',
      ok: ['a1a8'], best: 'الرخ يطلع a8 (كش مات)', why: 'الرخ بينزل على a8، والملك بتاعك في g6 بيسد كل مكان هروب.' },
    { k: 'mcq', q: 'ينفع تعمل نقلة تسيب ملكك في كش؟', o: ['أيوه', 'لأ'], a: 1,
      why: 'ممنوع. أي نقلة بتسيب الملك في كش مش مسموحة.' },
    { k: 'mcq', q: 'الرخ بيمشي إزاي؟', o: ['مايل', 'طول وعرض', 'على شكل L'], a: 1,
      why: 'الرخ بيمشي طول وعرض أي عدد من المربعات.' },
    { k: 'move', q: 'إيه أحسن نقلة للأبيض؟', fen: 'r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w KQkq - 0 1',
      ok: ['e1g1'], best: 'التبييت من ناحية الملك', why: 'التبييت بيحمي الملك وبيطلّع الرخ في نفس الوقت.' },
    { k: 'mcq', q: 'الملك بيمشي كام مربع؟', o: ['مربع واحد في أي اتجاه', 'مربعين', 'زي الوزير'], a: 0,
      why: 'خطوة واحدة بس، في أي اتجاه.' },
    { k: 'mcq', q: 'لما تلاقي قطعة كبيرة بتاعتك مكشوفة، تعمل إيه؟', o: ['تسيبها', 'تحميها أو تنقلها لمكان أأمن', 'تطلّع الوزير'], a: 1,
      why: 'بلاش تسيب قطعة كبيرة تتاكل من غير مقابل.' }
  ];

  /* ---------- أدوات الرسم ---------- */
  function viewEl() { return document.getElementById('view'); }

  function pieceGlyph(key, size) {
    var svg = (window.PIECE_SVG && window.PIECE_SVG[key]) || '';
    if (!svg) return '';
    return '<svg viewBox="0 0 45 45" width="' + (size || 40) + '" height="' + (size || 40) +
      '" aria-hidden="true">' + svg + '</svg>';
  }

  function starsHtml(n, max) {
    var m = max || 3, out = '';
    for (var i = 0; i < m; i++) out += (i < n ? '★' : '☆');
    return out;
  }

  function starsFilled(n, max) {
    var m = max || 3, out = '';
    for (var i = 0; i < m; i++) out += (i < n ? '★' : '☆');
    return '<b>' + out.slice(0, n) + '</b>' + out.slice(n);
  }

  /* لوحة صغيرة جوه الصفحة */
  function makeBoard(host, fen, opts) {
    opts = opts || {};
    var chess = new Chess(fen);
    var board = new Board(host, {
      orientation: opts.orientation || 'w',
      interactive: opts.interactive !== false,
      canSelect: opts.canSelect || function () { return true; },
      getMoves: opts.getMoves || function (sq) {
        return chess.moves({ square: sq, verbose: true });
      },
      onMove: opts.onMove || function () {}
    });
    board.setPosition(chess);
    if (opts.hl && opts.hl.length) {
      for (var i = 0; i < opts.hl.length; i++) {
        var el = board.squareEl(opts.hl[i]);
        if (el) el.classList.add('sm-mark');
      }
    }
    return { chess: chess, board: board };
  }

  /* ---------- الصفحة الرئيسية: الخريطة ---------- */
  function renderMap() {
    var s = state();
    var stars = totalStars();
    var done = lessonsDone();
    var nxt = nextLesson();
    var pct = Math.round(stars / TOTAL_STARS * 100);

    var nodes = LESSONS.map(function (l) {
      var got = starsOf(l.id);
      var open = unlocked(l.id);
      var cls = 'sm-node' + (got ? ' done' : '') + (!got && l.id === nxt && open ? ' next' : '') + (open ? '' : ' lock');
      return '<button type="button" class="' + cls + '" data-lesson="' + l.id + '">' +
        '<span class="sm-node-num"><span>' + num(l.id) + '</span></span>' +
        '<span class="sm-node-body">' +
          '<span class="sm-node-title">' + esc(l.title) + '</span>' +
          '<span class="sm-node-sub">' + esc(open ? l.sub : 'افتحه بعد ما تخلص الدرس اللي قبله') + '</span>' +
        '</span>' +
        '<span class="sm-node-stars">' + (got ? starsFilled(got, 3) : starsHtml(0, 3)) + '</span>' +
        '</button>';
    }).join('');

    var wrap = document.createElement('div');
    wrap.className = 'page sm';
    wrap.innerHTML =
      '<div class="sm-head"><div class="sm-head-txt">' +
        '<h1 class="sm-title">وضع المدرسة</h1>' +
        '<p class="sm-sub">١٠ دروس صغيرة، من أسماء القطع لحد أول خطة. خد وقتك، مفيش خسارة.</p>' +
      '</div></div>' +
      '<div class="sm-hero">' +
        '<div class="sm-avatar" id="smAvatar">' + avatarSVG(s.avatar) + '</div>' +
        '<div class="sm-hero-txt">' +
          '<p class="sm-hero-name">نجومك: ' + num(stars) + ' من ' + num(TOTAL_STARS) + '</p>' +
          '<p class="sm-stars-line">خلصت ' + num(done) + ' من ' + num(LESSONS.length) + ' دروس</p>' +
          '<div class="sm-bar"><i style="width:' + pct + '%"></i></div>' +
        '</div>' +
        '<button type="button" class="sm-btn ghost sm-hero-btn" id="smAvatarBtn">غيّر الأفاتار</button>' +
      '</div>' +
      '<div class="sm-card sm-exam-card">' +
        '<div class="sm-exam-glyph">' + pieceGlyph('wN', 44) + '</div>' +
        '<div class="sm-exam-txt">' +
          '<p class="sm-exam-t">امتحان شطرنج</p>' +
          '<p class="sm-exam-s">٢٠ سؤال · ١٥ دقيقة · الدرجة من ١٠٠' +
            (s.examBest ? ' · أفضل درجة: <span class="sm-best">' + num(s.examBest) + '</span>' : '') +
          '</p>' +
        '</div>' +
        '<button type="button" class="sm-btn primary" id="smExamBtn">' + (s.examBest ? 'جرّب تاني' : 'ابدأ الامتحان') + '</button>' +
      '</div>' +
      '<div class="sm-map-title">الدروس</div>' +
      '<div class="sm-map">' + nodes + '</div>';

    wrap.querySelector('#smAvatarBtn').addEventListener('click', function () {
      if (window.Sound) Sound.click();
      openAvatarPicker();
    });
    wrap.querySelector('#smExamBtn').addEventListener('click', function () {
      if (window.Sound) Sound.click();
      go('#/' + ROUTE + '/exam');
    });
    wrap.querySelectorAll('[data-lesson]').forEach(function (b) {
      b.addEventListener('click', function () {
        var id = +b.dataset.lesson;
        if (!unlocked(id)) {
          if (window.Sound) Sound.illegal();
          if (window.App) App.toast('خلص الدرس اللي قبله الأول');
          return;
        }
        if (window.Sound) Sound.click();
        go('#/' + ROUTE + '/lesson/' + id);
      });
    });
    return wrap;
  }

  function openAvatarPicker() {
    var cur = state().avatar;
    var html = '<p class="sm-step-body">اختار اللي يعجبك. هيفضل معاك في كل الدروس.</p>' +
      '<div class="sm-av-grid" id="smAvGrid">' + AVATARS.map(function (a, i) {
        return '<button type="button" class="sm-av-opt' + (i === cur ? ' on' : '') + '" data-av="' + i +
          '" title="' + esc(a.name) + '" aria-label="' + esc(a.name) + '">' + avatarSVG(i) + '</button>';
      }).join('') + '</div>';
    if (!window.App || !App.modal) return;
    var ov = App.modal({ title: 'أفاتارك', html: html, actions: [{ label: 'تمام', kind: 'primary' }] });
    ov.querySelectorAll('[data-av]').forEach(function (b) {
      b.addEventListener('click', function () {
        var i = +b.dataset.av;
        var s = state();
        s.avatar = i;
        saveState(s);
        if (window.Sound) Sound.click();
        ov.querySelectorAll('[data-av]').forEach(function (x) { x.classList.toggle('on', x === b); });
        var av = document.getElementById('smAvatar');
        if (av) av.innerHTML = avatarSVG(i);
      });
    });
  }

  /* ---------- الدرس ---------- */
  var live = { board: null, timer: null };

  function killBoard() {
    if (live.board) {
      try { live.board.destroy(); } catch (e) {}
      live.board = null;
    }
    var extra = live.extra || [];
    for (var i = 0; i < extra.length; i++) {
      try { extra[i].destroy(); } catch (e) {}
    }
    live.extra = [];
  }

  function renderLesson(id) {
    var lesson = null;
    for (var i = 0; i < LESSONS.length; i++) if (LESSONS[i].id === id) lesson = LESSONS[i];
    if (!lesson) { go('#/' + ROUTE); return; }
    if (!unlocked(id)) { go('#/' + ROUTE); return; }

    var st = { i: 0, mistakes: 0, ok: false };

    var wrap = document.createElement('div');
    wrap.className = 'page sm';
    wrap.innerHTML =
      '<div class="sm-lhead">' +
        '<button type="button" class="sm-back" id="smBack">→ الدروس</button>' +
        '<div class="sm-dots" id="smDots"></div>' +
      '</div>' +
      '<div id="smStep"></div>';

    wrap.querySelector('#smBack').addEventListener('click', function () {
      if (window.Sound) Sound.click();
      go('#/' + ROUTE);
    });

    function dots() {
      var box = wrap.querySelector('#smDots');
      var html = '';
      for (var i = 0; i < lesson.steps.length; i++) {
        html += '<span class="sm-dot' + (i < st.i ? ' done' : i === st.i ? ' on' : '') + '"></span>';
      }
      box.innerHTML = html;
    }

    function finish() {
      var stars = st.mistakes === 0 ? 3 : st.mistakes <= 2 ? 2 : 1;
      setStars(lesson.id, stars);
      if (window.Sound) Sound.win();
      var nxt = lesson.id < LESSONS.length ? lesson.id + 1 : 0;
      App.modal({
        title: 'خلصت الدرس!',
        html: '<div class="sm-score-wrap">' +
            '<div class="sm-score" style="font-size:38px">' + starsHtml(stars, 3) + '</div>' +
            '<p class="sm-verdict">' + esc(stars === 3 ? 'ممتاز! من غير ولا غلطة' : stars === 2 ? 'حلو جدًا! غلطة أو اتنين' : 'خلصته، وده أهم حاجة') + '</p>' +
            '<p class="sm-score-sub">نجومك كلها: ' + num(totalStars()) + ' من ' + num(TOTAL_STARS) + '</p>' +
          '</div>',
        actions: [
          nxt
            ? { label: 'الدرس اللي بعده', kind: 'primary', onClick: function () { go('#/' + ROUTE + '/lesson/' + nxt); } }
            : { label: 'تمام', kind: 'primary', onClick: function () { go('#/' + ROUTE); } },
          { label: 'للدروس', kind: 'ghost', onClick: function () { go('#/' + ROUTE); } }
        ]
      });
    }

    function next() {
      if (st.i >= lesson.steps.length - 1) { finish(); return; }
      st.i++;
      st.ok = false;
      draw();
    }

    function draw() {
      killBoard();
      var step = lesson.steps[st.i];
      var host = wrap.querySelector('#smStep');
      host.innerHTML = '';
      dots();

      var card = document.createElement('div');
      card.className = 'sm-card';
      var boardBox = null;

      var titleHtml = '<h2 class="sm-step-title">' + esc(step.t || lesson.title) + '</h2>';
      var bodyHtml = step.b ? '<p class="sm-step-body">' + step.b + '</p>' : '';
      var glyphHtml = '';

      if (step.k === 'ask') {
        card.innerHTML = titleHtml + bodyHtml +
          '<div class="sm-opts" id="smOpts">' + step.o.map(function (o, i) {
            return '<button type="button" class="sm-opt" data-o="' + i + '">' + esc(o) + '</button>';
          }).join('') + '</div>';
      } else if (step.k === 'say') {
        glyphHtml = lesson.glyph ? '<div class="sm-glyph">' + pieceGlyph(lesson.glyph, 40) + '<span>الدرس ' + num(lesson.id) + '</span></div>' : '';
        card.innerHTML = glyphHtml + titleHtml + bodyHtml;
      } else {
        card.innerHTML = '<div class="sm-lesson-grid">' +
            '<div class="sm-col-text">' + titleHtml + bodyHtml + '</div>' +
            '<div class="sm-board"><div class="board-host" id="smBoardBox"></div></div>' +
          '</div>';
        boardBox = card.querySelector('#smBoardBox');
      }

      var foot = document.createElement('div');
      foot.className = 'sm-foot';
      foot.innerHTML = '<div class="sm-foot-note" id="smNote"></div>' +
        '<button type="button" class="sm-btn primary" id="smNext">' + (st.i >= lesson.steps.length - 1 ? 'خلص الدرس' : 'التالي') + '</button>';
      card.appendChild(foot);

      host.appendChild(card);

      var note = card.querySelector('#smNote');
      var btn = card.querySelector('#smNext');
      btn.addEventListener('click', function () {
        if (window.Sound) Sound.click();
        next();
      });

      /* --- الاختيار من متعدد --- */
      if (step.k === 'ask') {
        btn.disabled = true;
        var opts = card.querySelector('#smOpts');
        opts.querySelectorAll('[data-o]').forEach(function (b) {
          b.addEventListener('click', function () {
            if (st.ok) return;
            var pick = +b.dataset.o;
            if (pick === step.a) {
              b.classList.add('ok');
              st.ok = true;
              btn.disabled = false;
              note.className = 'sm-foot-note ok';
              note.textContent = 'صح! ' + (step.why || '');
              if (window.Sound) Sound.win();
              opts.querySelectorAll('[data-o]').forEach(function (x) { x.disabled = true; });
            } else {
              b.classList.add('bad');
              b.disabled = true;
              st.mistakes++;
              note.className = 'sm-foot-note no';
              note.textContent = 'مش دي. جرّب تاني.';
              if (window.Sound) Sound.illegal();
            }
          });
        });
        return;
      }

      if (step.k === 'say') {
        note.textContent = 'اقرا الأول، وبعدين دوس التالي.';
        return;
      }

      /* --- لوحة للشرح بس (مفيش دور على اللاعب) --- */
      if (step.k === 'show') {
        var shown = makeBoard(boardBox, step.fen, { interactive: false, hl: step.hl });
        live.board = shown.board;
        note.textContent = 'بص على المربعات اللي عليها علامة، وبعدين دوس التالي.';
        return;
      }

      /* --- لوحة --- */
      var isTap = step.k === 'tap';
      var made = makeBoard(boardBox, step.fen, {
        interactive: !isTap,
        canSelect: function (sq, color) { return !st.ok && color === madeChessTurn(); },
        onMove: function (from, to) { onMove(from, to); }
      });
      live.board = made.board;
      var chess = made.chess;

      function madeChessTurn() { return chess.turn(); }

      if (isTap) {
        btn.disabled = true;
        note.textContent = 'دوس على المربع الصح في اللوحة.';
        var onDown = function (ev) {
          if (st.ok) return;
          var sq = made.board.eventSquare(ev);
          if (!sq) return;
          if (sq === step.sq) {
            st.ok = true;
            btn.disabled = false;
            made.board.markSquare(sq, 'sm-mark');
            note.className = 'sm-foot-note ok';
            note.textContent = 'صح! ' + (step.b || '');
            if (window.Sound) Sound.win();
          } else {
            st.mistakes++;
            made.board.flashIllegal();
            note.className = 'sm-foot-note no';
            note.textContent = 'مش هنا. جرّب تاني.';
            if (window.Sound) Sound.illegal();
          }
        };
        boardBox.addEventListener('pointerdown', onDown);
        return;
      }

      /* خطوة نقلة */
      btn.disabled = true;
      note.textContent = step.ok && step.ok.length > 1 ? 'في أكتر من نقلة صح.' : 'دورك تلعب النقلة على اللوحة.';

      function onMove(from, to) {
        if (st.ok) return;
        var legal = chess.moves({ square: from, verbose: true }).filter(function (m) { return m.to === to; });
        if (!legal.length) { made.board.flashIllegal(); if (window.Sound) Sound.illegal(); return; }
        var needPromo = legal.some(function (m) { return m.promotion; });
        var mv = chess.move({ from: from, to: to, promotion: needPromo ? 'q' : undefined });
        if (!mv) { made.board.flashIllegal(); return; }
        var uci = from + to + (mv.promotion || '');
        var plain = from + to;
        var good = (step.ok || []).indexOf(uci) > -1 || (step.ok || []).indexOf(plain) > -1;
        if (good) {
          st.ok = true;
          made.board.animateMove(mv);
          if (window.Sound) (step.mate ? Sound.win() : Sound.move());
          made.board.setInteractive(false);
          btn.disabled = false;
          note.className = 'sm-foot-note ok';
          note.textContent = step.mate ? 'كش مات! تمام.' : 'صح! كده بالظبط.';
          return;
        }
        chess.undo();
        made.board.setPosition(chess);
        made.board.flashIllegal();
        st.mistakes++;
        note.className = 'sm-foot-note no';
        note.textContent = 'النقلة دي مش أحسن حاجة. جرّب تاني.';
        if (window.Sound) Sound.illegal();
      }
    }

    draw();
    return wrap;
  }

  /* ---------- الامتحان ---------- */
  var exam = null;        // الجلسة الشغالة
  var lastResult = null;  // نتيجة آخر امتحان (لصفحة المراجعة)

  function go(hash) {
    if (window.App && App.go) { App.go(hash); return; }
    location.hash = hash;
  }

  function routeParts() {
    return (location.hash || '').replace(/^#\/?/, '').split('/');
  }

  function renderExamIntro() {
    var s = state();
    var wrap = document.createElement('div');
    wrap.className = 'page sm';
    wrap.innerHTML =
      '<div class="sm-lhead">' +
        '<button type="button" class="sm-back" id="smBack">→ الدروس</button>' +
      '</div>' +
      '<div class="sm-head"><div class="sm-head-txt">' +
        '<h1 class="sm-title">امتحان شطرنج</h1>' +
        '<p class="sm-sub">٢٠ سؤال على اللي اتعلمته في الدروس.</p>' +
      '</div></div>' +
      '<div class="sm-card">' +
        '<p class="sm-step-body">' +
          '· <b>٢٠</b> سؤال: اختيار من متعدد، وأحسن نقلة على لوحة صغيرة.<br>' +
          '· الوقت <b>١٥ دقيقة</b>، والدرجة من <b>١٠٠</b>.<br>' +
          '· تقدر ترجع تراجع كل إجابة غلط بعد الامتحان.' +
        '</p>' +
        (s.examBest ? '<p class="sm-stars-line">أفضل درجة لحد دلوقتي: <span class="sm-best">' + num(s.examBest) + ' من ١٠٠</span></p>' : '') +
        '<div class="sm-foot">' +
          '<div class="sm-foot-note">جاهز؟ الساعة بتبدأ أول ما تدوس ابدأ.</div>' +
          '<button type="button" class="sm-btn primary big" id="smStart">ابدأ الامتحان</button>' +
        '</div>' +
      '</div>';
    wrap.querySelector('#smBack').addEventListener('click', function () {
      if (window.Sound) Sound.click();
      go('#/' + ROUTE);
    });
    wrap.querySelector('#smStart').addEventListener('click', function () {
      if (window.Sound) Sound.click();
      startExam();
    });
    return wrap;
  }

  function startExam() {
    exam = { i: 0, answers: [], left: EXAM_TIME, correct: 0 };
    if (live.timer) { clearInterval(live.timer); live.timer = null; }
    live.timer = setInterval(function () {
      if (!exam) return;
      exam.left--;
      var el = document.getElementById('smTimer');
      if (el) {
        el.textContent = num(clockText(exam.left));
        el.classList.toggle('warn', exam.left <= 120);
      }
      if (exam.left <= 0) finishExam(true);
    }, 1000);
    drawQuestion();
  }

  function drawQuestion() {
    killBoard();
    if (!exam) return;
    var q = EXAM[exam.i];
    var host = viewEl();
    if (!host) return;
    var wrap = document.createElement('div');
    wrap.className = 'page sm';
    var pct = Math.round(exam.i / EXAM.length * 100);

    wrap.innerHTML =
      '<div class="sm-qhead">' +
        '<button type="button" class="sm-back" id="smQuit">→ خروج</button>' +
        '<div class="sm-qcount">سؤال ' + num(exam.i + 1) + ' من ' + num(EXAM.length) + '</div>' +
        '<div class="sm-timer' + (exam.left <= 120 ? ' warn' : '') + '" id="smTimer">' + num(clockText(exam.left)) + '</div>' +
      '</div>' +
      '<div class="sm-qbar"><i style="width:' + pct + '%"></i></div>' +
      '<div class="sm-card">' +
        (q.k === 'mcq'
          ? '<p class="sm-q">' + esc(q.q) + '</p>' +
            '<div class="sm-opts" id="smOpts">' + q.o.map(function (o, i) {
              return '<button type="button" class="sm-opt" data-o="' + i + '">' + esc(o) + '</button>';
            }).join('') + '</div>'
          : '<div class="sm-lesson-grid">' +
              '<div class="sm-col-text"><p class="sm-q">' + esc(q.q) + '</p></div>' +
              '<div class="sm-board"><div class="board-host" id="smQBoard"></div></div>' +
            '</div>') +
        '<div class="sm-foot">' +
          '<div class="sm-foot-note" id="smQNote">' + (q.k === 'mcq' ? 'اختار إجابة.' : 'العب النقلة على اللوحة.') + '</div>' +
          '<button type="button" class="sm-btn ghost" id="smSkip">تخطي</button>' +
          '<button type="button" class="sm-btn primary" id="smQNext">' + (exam.i === EXAM.length - 1 ? 'خلّص الامتحان' : 'التالي') + '</button>' +
        '</div>' +
      '</div>';

    host.innerHTML = '';
    host.appendChild(wrap);

    var nextBtn = wrap.querySelector('#smQNext');
    var note = wrap.querySelector('#smQNote');
    var ans = exam.answers[exam.i] || null;
    nextBtn.disabled = !ans;

    wrap.querySelector('#smQuit').addEventListener('click', function () {
      if (window.Sound) Sound.click();
      App.modal({
        title: 'تخرج من الامتحان؟',
        html: '<p class="sm-step-body">الامتحان هيتلغي ودرجتك مش هتتحفظ.</p>',
        actions: [
          { label: 'أكمل', kind: 'primary' },
          { label: 'أخرج', kind: 'danger', onClick: function () {
            if (live.timer) { clearInterval(live.timer); live.timer = null; }
            exam = null;
            go('#/' + ROUTE);
          } }
        ]
      });
    });

    wrap.querySelector('#smSkip').addEventListener('click', function () {
      if (window.Sound) Sound.click();
      advance();
    });

    nextBtn.addEventListener('click', function () {
      if (window.Sound) Sound.click();
      advance();
    });

    function advance() {
      if (exam.i >= EXAM.length - 1) { finishExam(false); return; }
      exam.i++;
      drawQuestion();
    }

    if (q.k === 'mcq') {
      var opts = wrap.querySelector('#smOpts');
      opts.querySelectorAll('[data-o]').forEach(function (b) {
        if (ans && ans.pick === +b.dataset.o) b.classList.add('sel');
        b.addEventListener('click', function () {
          opts.querySelectorAll('[data-o]').forEach(function (x) { x.classList.remove('sel'); });
          b.classList.add('sel');
          exam.answers[exam.i] = { pick: +b.dataset.o };
          nextBtn.disabled = false;
          note.className = 'sm-foot-note';
          note.textContent = 'اختارت: ' + q.o[+b.dataset.o] + ' — دوس التالي.';
          if (window.Sound) Sound.click();
        });
      });
      return;
    }

    /* سؤال نقلة */
    var box = wrap.querySelector('#smQBoard');
    var chess = new Chess(q.fen);
    var board = new Board(box, {
      orientation: 'w',
      interactive: !ans,
      canSelect: function (sq, color) { return color === chess.turn(); },
      getMoves: function (sq) { return chess.moves({ square: sq, verbose: true }); },
      onMove: function (from, to) { playIt(from, to); }
    });
    board.setPosition(chess);
    live.board = board;

    function playIt(from, to) {
      var legal = chess.moves({ square: from, verbose: true }).filter(function (m) { return m.to === to; });
      if (!legal.length) { board.flashIllegal(); if (window.Sound) Sound.illegal(); return; }
      var needPromo = legal.some(function (m) { return m.promotion; });
      var mv = chess.move({ from: from, to: to, promotion: needPromo ? 'q' : undefined });
      if (!mv) { board.flashIllegal(); return; }
      board.animateMove(mv);
      board.setInteractive(false);
      if (window.Sound) Sound.move();
      exam.answers[exam.i] = { from: from, to: to };
      nextBtn.disabled = false;
      note.className = 'sm-foot-note';
      note.innerHTML = 'نقلتك: <b>' + esc(mv.san) + '</b> · <button type="button" class="sm-back" id="smUndo" style="padding:2px 8px;font-size:13px">غيّر</button>';
      var undo = note.querySelector('#smUndo');
      if (undo) undo.addEventListener('click', function () {
        chess.undo();
        board.setPosition(chess);
        board.setInteractive(true);
        delete exam.answers[exam.i];
        nextBtn.disabled = true;
        note.className = 'sm-foot-note';
        note.textContent = 'العب النقلة على اللوحة.';
      });
    }

    if (ans) {
      /* رجوع لنفس السؤال: نعرض النقلة اللي اتلعبت قبل كده */
      var m2 = null;
      try { m2 = chess.move({ from: ans.from, to: ans.to, promotion: 'q' }); } catch (e) { m2 = null; }
      if (m2) {
        board.animateMove(m2);
        board.setInteractive(false);
        note.innerHTML = 'نقلتك: <b>' + esc(m2.san) + '</b>';
      }
    }
  }

  function sanOf(fen, from, to) {
    try {
      var c = new Chess(fen);
      var m = c.move({ from: from, to: to, promotion: 'q' });
      return m ? m.san : (from + '→' + to);
    } catch (e) { return from + '→' + to; }
  }

  function answerIsRight(q, a) {
    if (!a) return false;
    if (q.k === 'mcq') return a.pick === q.a;
    var uci = a.from + a.to;
    for (var i = 0; i < q.ok.length; i++) if (q.ok[i] === uci || q.ok[i].slice(0, 4) === uci) return true;
    return false;
  }

  function finishExam(byTime) {
    if (!exam) return;
    if (live.timer) { clearInterval(live.timer); live.timer = null; }
    var correct = 0;
    for (var i = 0; i < EXAM.length; i++) if (answerIsRight(EXAM[i], exam.answers[i])) correct++;
    var score = correct * Q_POINTS;
    var s = state();
    var prevBest = s.examBest || 0;
    s.examRuns = (s.examRuns || 0) + 1;
    if (score > prevBest) { s.examBest = score; s.examBestDate = new Date().toISOString(); }
    saveState(s);
    lastResult = {
      score: score, correct: correct, answers: exam.answers.slice(),
      byTime: !!byTime, prevBest: prevBest, when: new Date().toISOString()
    };
    exam = null;
    if (window.Sound) (score >= 50 ? Sound.win() : Sound.lose && Sound.lose());
    go('#/' + ROUTE + '/exam/result');
  }

  function renderResult() {
    if (!lastResult) { go('#/' + ROUTE + '/exam'); return null; }
    var r = lastResult;
    var verdict = r.score >= 90 ? 'ممتاز! بطل شطرنج' : r.score >= 75 ? 'جيد جدًا' : r.score >= 50 ? 'كويس، ولسه فيه تحسين' : 'كمّل الدروس وجرّب تاني';
    var wrong = [];
    for (var i = 0; i < EXAM.length; i++) {
      if (!answerIsRight(EXAM[i], r.answers[i])) wrong.push(i);
    }

    var wrap = document.createElement('div');
    wrap.className = 'page sm';
    var revHtml = '';
    if (!wrong.length) {
      revHtml = '<div class="sm-card"><p class="sm-step-body">كل الإجابات صح! مفيش حاجة تراجعها.</p></div>';
    } else {
      revHtml = '<div class="sm-list-title">راجع الإجابات الغلط (' + num(wrong.length) + ')</div>' +
        wrong.map(function (idx) {
          var q = EXAM[idx];
          var a = r.answers[idx];
          var mine, right;
          if (q.k === 'mcq') {
            mine = a ? q.o[a.pick] : 'مفيش إجابة';
            right = q.o[q.a];
          } else {
            mine = a ? sanOf(q.fen, a.from, a.to) : 'مفيش إجابة';
            right = q.best;
          }
          return '<div class="sm-rev-item">' +
            '<p class="sm-rev-q">سؤال ' + num(idx + 1) + ': ' + esc(q.q) + '</p>' +
            '<p class="sm-rev-line no">إجابتك: ' + esc(mine) + '</p>' +
            '<p class="sm-rev-line ok">الصح: ' + esc(right) + '</p>' +
            '<p class="sm-rev-why">' + esc(q.why) + '</p>' +
            (q.k === 'move' ? '<div class="sm-rev-board"><div class="board-host" data-fen="' + esc(q.fen) + '" data-mv="' + esc(q.ok[0]) + '"></div></div>' : '') +
            '</div>';
        }).join('');
    }

    wrap.innerHTML =
      '<div class="sm-head"><div class="sm-head-txt">' +
        '<h1 class="sm-title">نتيجة الامتحان</h1>' +
        '<p class="sm-sub">' + (r.byTime ? 'الوقت خلص، واتحسب اللي جاوبته.' : 'خلّصت الـ ٢٠ سؤال.') + '</p>' +
      '</div></div>' +
      '<div class="sm-card">' +
        '<div class="sm-score-wrap">' +
          '<div class="sm-score">' + num(r.score) + '<small>/' + num(100) + '</small></div>' +
          '<p class="sm-verdict">' + esc(verdict) + '</p>' +
          '<p class="sm-score-sub">جاوبت صح ' + num(r.correct) + ' من ' + num(EXAM.length) +
            ' · أفضل درجة: <span class="sm-best">' + num(Math.max(r.prevBest, r.score)) + '</span></p>' +
        '</div>' +
        '<div class="sm-foot">' +
          '<button type="button" class="sm-btn primary" id="smAgain">جرّب تاني</button>' +
          '<button type="button" class="sm-btn ghost" id="smToLessons">للدروس</button>' +
        '</div>' +
      '</div>' + revHtml;

    wrap.querySelector('#smAgain').addEventListener('click', function () {
      if (window.Sound) Sound.click();
      lastResult = null;
      go('#/' + ROUTE + '/exam');
    });
    wrap.querySelector('#smToLessons').addEventListener('click', function () {
      if (window.Sound) Sound.click();
      lastResult = null;
      go('#/' + ROUTE);
    });

    /* لوحات صغيرة بتوريك النقلة الصح في الأسئلة الغلط */
    wrap.querySelectorAll('.sm-rev-board .board-host').forEach(function (box) {
      var fen = box.dataset.fen, mv = box.dataset.mv;
      try {
        var made = makeBoard(box, fen, { interactive: false });
        made.board.highlightLast(mv.slice(0, 2), mv.slice(2, 4));
        (live.extra = live.extra || []).push(made.board);
      } catch (e) {}
    });
    return wrap;
  }

  /* ---------- التوصيل بالموقع ---------- */
  function injectNav() {
    var nav = document.getElementById('mainNav');
    if (!nav || nav.querySelector('[data-sm-nav]')) return;
    var b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('data-sm-nav', '1');
    b.textContent = 'المدرسة';
    b.addEventListener('click', function () {
      if (window.Sound) Sound.click();
      go('#/' + ROUTE);
    });
    nav.appendChild(b);
  }

  function syncNav() {
    var b = document.querySelector('[data-sm-nav]');
    if (!b) return;
    var on = routeParts()[0] === ROUTE;
    b.classList.toggle('active', on);
    if (on) { try { b.scrollIntoView({ block: 'nearest', inline: 'center' }); } catch (e) {} }
  }

  function cleanup() {
    if (live.timer) { clearInterval(live.timer); live.timer = null; }
    killBoard();
  }

  function mount() {
    var parts = routeParts();
    if (parts[0] !== ROUTE) { cleanup(); return; }
    var host = viewEl();
    if (!host) return;
    cleanup();

    /* أي صفحة تانية في المدرسة معناها إن الامتحان اللي كان شغال اتلغى */
    if (parts[1] !== 'exam' && exam) exam = null;

    var page = null;
    if (parts[1] === 'lesson') page = renderLesson(+parts[2] || 1);
    else if (parts[1] === 'exam' && parts[2] === 'result') page = lastResult ? renderResult() : renderExamIntro();
    else if (parts[1] === 'exam') {
      if (exam) { drawQuestion(); return; }   // الامتحان شغال: نرسم السؤال الحالي
      page = renderExamIntro();
    } else page = renderMap();

    if (!page) return;
    host.innerHTML = '';
    host.appendChild(page);
    window.scrollTo(0, 0);
  }

  function hook() {
    if (!window.App || !App.render || App.render.__smWrapped) return;
    var orig = App.render;
    App.render = function () {
      var out = orig.apply(App, arguments);
      try { mount(); } catch (e) { if (window.console) console.error('schoolmode', e); }
      try { injectNav(); syncNav(); } catch (e) {}
      return out;
    };
    App.render.__smWrapped = 1;
  }

  function boot() {
    hook();
    injectNav();
    syncNav();
    if (routeParts()[0] === ROUTE) {
      try { mount(); } catch (e) { if (window.console) console.error('schoolmode', e); }
    }
  }

  window.SchoolMode = {
    owns: function (name) { return name === ROUTE; },
    route: ROUTE,
    lessons: LESSONS,
    exam: EXAM,
    state: state,
    stars: totalStars,
    renderMap: renderMap,
    renderLesson: renderLesson,
    renderExamIntro: renderExamIntro,
    renderResult: renderResult,
    mount: mount,
    /* للمختبار بس: بنشوف جلسة الامتحان الشغالة (ولا حاجة لو مفيش) */
    _exam: function () { return exam; }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  window.addEventListener('hashchange', function () { hook(); injectNav(); syncNav(); });
  setTimeout(boot, 400);
})();
