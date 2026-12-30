/* ============================================================================
   path30 — «مسار ٣٠ يوم» + «سيناريوهات تحدي».

   ملف واحد فيه الحاجتين، ومفيش أي تعديل على أي ملف قديم:
   • index.html فيه سطرين بس: لينك css/path30.css وسكريبت js/path30.js.
   • sw.js فيه سطرين بس جوه PRECACHE (نفس الملفين)، و VERSION زي ما هو.
   • الربط وقت التشغيل: بلفّ App.render (زي js/trainers.js) عشان أضيف
     راوتات جديدة (#/path30 و #/scenarios و #/scenario/<id>)، وبزرع كروت
     الدخول في الرئيسية بعد ما الأصل يرسمها.

   ١) مسار ٣٠ يوم: ٣٠ يوم مرتب من الصفر، كل يوم فيه مهمة صغيرة + درس/لغز
      مرتبط + مقياس إنجاز. شريط تقدم، فتح تدريجي لليوم اللي بعده، وحفظ.
   ٢) سيناريوهات تحدي: ٤ أوضاع جاهزة ضد المحرك المحلي (js/engine.js عن
      طريق js/game.js)، ولكل سيناريو نتيجة محفوظة.

   الرقعة والقطع من الموقع نفسه (Board + PIECE_SVG)، والصوت من Sound،
   والستايل كله من css/path30.css. مفيش أي طلب شبكة.
   ========================================================================== */
(function () {
  'use strict';

  var KEY = 'shab7maser_path30_v1';       /* مفتاح خاص بينا — مش بنلمس مفاتيح الموقع */
  var ROUTES = { path30: 1, scenarios: 1, scenario: 1 };

  /* ---------------------------------------------------------------- helpers */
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
  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  function click() { if (window.Sound && Sound.click) { try { Sound.click(); } catch (e) {} } }
  function toast(msg) { if (window.App && App.toast) { try { App.toast(msg); } catch (e) {} } }
  function ar(n) { return String(n); }      /* الأرقام لاتينية زي باقي الموقع */
  /* «كسبت في نقلة واحدة / نقلتين / 5 نقلات / 12 نقلة» */
  function movesText(n) {
    n = +n || 0;
    if (n === 1) return 'نقلة واحدة';
    if (n === 2) return 'نقلتين';
    if (n >= 3 && n <= 10) return ar(n) + ' نقلات';
    return ar(n) + ' نقلة';
  }

  /* ---------------------------------------------------------------- storage */
  function blank() { return { path: { done: {}, base: {}, started: 0 }, scen: {} }; }
  function load() {
    var raw = null;
    try { raw = window.localStorage.getItem(KEY); } catch (e) { return blank(); }
    if (!raw) return blank();
    var d;
    try { d = JSON.parse(raw); } catch (e) { return blank(); }
    if (!d || typeof d !== 'object') return blank();
    if (!d.path || typeof d.path !== 'object') d.path = { done: {}, base: {}, started: 0 };
    if (!d.path.done || typeof d.path.done !== 'object') d.path.done = {};
    if (!d.path.base || typeof d.path.base !== 'object') d.path.base = {};
    d.path.started = +d.path.started || 0;
    if (!d.scen || typeof d.scen !== 'object') d.scen = {};
    return d;
  }
  function save(d) {
    try { window.localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {}
  }
  var S = load();
  function store() { return S; }

  /* ------------------------------------------------------- أرقام ومقاييس */
  function stats() {
    var s = (window.Store && Store.get('stats')) || {};
    return { wins: +s.wins || 0, losses: +s.losses || 0, draws: +s.draws || 0 };
  }
  function counter(kind) {
    if (kind === 'stages') return window.Store ? Store.stagesDone() : 0;
    if (kind === 'mate1' || kind === 'mate2') {
      return (window.Training && Training.solvedCount) ? Training.solvedCount(kind) : 0;
    }
    if (kind === 'puzzles') return window.Store ? Store.puzzlesSolved() : 0;
    if (kind === 'wins') return stats().wins;
    if (kind === 'games') { var s = stats(); return s.wins + s.losses + s.draws; }
    return 0;
  }
  function isCounted(kind) {
    return kind === 'stages' || kind === 'mate1' || kind === 'mate2' ||
      kind === 'puzzles' || kind === 'wins' || kind === 'games';
  }

  /* ------------------------------------------------------------ مسار ٣٠ يوم */
  /* كل يوم: n، عنوان، مهمة، لينك (درس/لغز/سيناريو)، ومقياس.
     المقياس: {k:'stages'|'mate1'|'mate2'|'puzzles'|'wins'|'games'|'daily'|
                  'scen'|'allscen'|'self', n?, id?, t} */
  var DAYS = [
    { n: 1, t: 'أول مرة تشوف الرقعة',
      task: 'افتح «المراحل» والعب أول مرحلة على المستوى ١. مش مهم تكسب بسرعة — المهم تفهم إزاي القطع بتتحرك.',
      link: { t: 'افتح المراحل', r: '#/stages' },
      m: { k: 'stages', n: 1, t: 'خلّص مرحلة واحدة' } },

    { n: 2, t: 'مات في نقلة',
      task: 'حل أول لغز «مات في نقلة». دوّر على كش مفيش منه هروب للشاه.',
      link: { t: 'افتح اللغز', r: '#/train/mate1/0' },
      m: { k: 'mate1', n: 1, t: 'حل لغز مات واحد' } },

    { n: 3, t: 'مات في نقلة — تاني',
      task: 'لغز مات تاني. قبل أي نقلة، عُدّ مربعات هروب الشاه واحد واحد.',
      link: { t: 'افتح ألغاز المات', r: '#/train' },
      m: { k: 'mate1', n: 2, t: 'حل لغزين مات' } },

    { n: 4, t: 'مباراة كاملة',
      task: 'العب مباراة كاملة ضد البوت على المستوى ١ من الأول للآخر. حتى لو خسرت، كمّل لحد النهاية.',
      link: { t: 'العب مباراة', r: '#/play' },
      m: { k: 'games', n: 1, t: 'كمّل مباراة واحدة' } },

    { n: 5, t: 'الطالب والوسط',
      task: 'افتح الافتتاح الإيطالي واقرا أول نقلتين. بعدها جرّبهم في مباراة.',
      link: { t: 'افتح الإيطالي', r: '#/openings/italian' },
      m: { k: 'self', t: 'اقرا الدرس وجرّب النقلات' } },

    { n: 6, t: 'ثلاث ألغاز مات',
      task: 'تالت لغز مات في نقلة. لو غلطت، ارجع وحاول تاني — الغلط مش مشكلة.',
      link: { t: 'افتح الألغاز', r: '#/train/mate1/2' },
      m: { k: 'mate1', n: 3, t: 'حل ٣ ألغاز مات' } },

    { n: 7, t: 'لغز اليوم',
      task: 'حل «لغز اليوم» من الرئيسية. لغز جديد كل يوم — حل النهاردة واحد بس.',
      link: { t: 'افتح لغز اليوم', r: '#/daily' },
      m: { k: 'daily', t: 'حل لغز النهاردة' } },

    { n: 8, t: 'مات في نقلتين',
      task: 'أول لغز «مات في نقلتين». النقلة الأولى غالبًا مش كش — اقفل مربع هروب.',
      link: { t: 'افتح اللغز', r: '#/train/mate2/0' },
      m: { k: 'mate2', n: 1, t: 'حل لغز مات في نقلتين' } },

    { n: 9, t: 'اكسب مباراة',
      task: 'اكسب مباراة على المستوى ١. ركّز على حاجة واحدة: ما تسيبش قطعة تتاكل من غير مقابل.',
      link: { t: 'العب', r: '#/play' },
      m: { k: 'wins', n: 1, t: 'اكسب مباراة واحدة' } },

    { n: 10, t: 'نهاية الملك والبيدق',
      task: 'العب سيناريو «اكسب ببيدق واحد». الملك لازم يفضل قدام البيدق.',
      link: { t: 'افتح السيناريو', r: '#/scenario/s4' },
      m: { k: 'scen', id: 's4', t: 'اكسب سيناريو البيدق' } },

    { n: 11, t: 'مات في نقلتين — تاني',
      task: 'لغز مات في نقلتين تاني. جرّب تلاقي النقلة الهادية اللي بتقفل مربع الهروب.',
      link: { t: 'افتح اللغز', r: '#/train/mate2/1' },
      m: { k: 'mate2', n: 2, t: 'حل لغزين مات في نقلتين' } },

    { n: 12, t: 'الشوكة',
      task: 'افتح تدريب «عينك على الرقعة» وحل ١٠ أسئلة. ده بيقوّي نظرك للمربعات.',
      link: { t: 'افتح التدريب', r: '#/vision' },
      m: { k: 'self', t: 'خلّص جلسة تدريب واحدة' } },

    { n: 13, t: 'خمس ألغاز مات',
      task: 'خمس ألغاز مات في نقلة. السرعة مش مهم — ١٠٠٪ صح أحسن من سريع.',
      link: { t: 'افتح الألغاز', r: '#/train/mate1/4' },
      m: { k: 'mate1', n: 5, t: 'حل ٥ ألغاز مات' } },

    { n: 14, t: 'مباراة على المستوى ٢',
      task: 'اكسب على المستوى ٢. البوت هنا بيبدأ ياخد قطع مجانية — بص على كل قطعة بتاعتك قبل ما تتحرك.',
      link: { t: 'العب', r: '#/play' },
      m: { k: 'wins', n: 2, t: 'اكسب مباراتين' } },

    { n: 15, t: 'اكسب في ٢٠ نقلة',
      task: 'سيناريو «اكسب في ٢٠ نقلة». عندك قلعة زيادة — بسّط وبعدها اعمل مات.',
      link: { t: 'افتح السيناريو', r: '#/scenario/s1' },
      m: { k: 'scen', id: 's1', t: 'اكسب السيناريو' } },

    { n: 16, t: 'الافتتاح الإسباني',
      task: 'اقرا الافتتاح الإسباني، وبعدها العب مباراة واحدة بيه.',
      link: { t: 'افتح الإسباني', r: '#/openings/spanish' },
      m: { k: 'self', t: 'اقرا وجرّب الافتتاح' } },

    { n: 17, t: 'اعمل مات في ٤ نقلات',
      task: 'سيناريو المات. عندك ٤ نقلات بالظبط — المات موجود، بس لازم تلاقيه.',
      link: { t: 'افتح السيناريو', r: '#/scenario/s2' },
      m: { k: 'scen', id: 's2', t: 'اعمل المات في ٤ نقلات' } },

    { n: 18, t: 'نهاية الرخ',
      task: 'افتح نهاية الرخ واقرا الفكرة. الرخ لوحده بيعمل مات لو الشاه اتحبست على الحرف.',
      link: { t: 'افتح النهاية', r: '#/endgames/rook' },
      m: { k: 'self', t: 'اقرا نهاية الرخ' } },

    { n: 19, t: 'اكسب وأنت ناقص قطعة',
      task: 'سيناريو «ناقص قطعة». انت فعلاً أقل من الخصم قطعة — عوّضها بالهجوم، مش بالمادة.',
      link: { t: 'افتح السيناريو', r: '#/scenario/s3' },
      m: { k: 'scen', id: 's3', t: 'اكسب وانت ناقص قطعة' } },

    { n: 20, t: '٨ ألغاز',
      task: 'كمّل لحد ٨ ألغاز محلولة في أي قسم. الألغاز اللي حلتها قبل كده محسوبة.',
      link: { t: 'افتح التدريب', r: '#/train' },
      m: { k: 'puzzles', n: 8, t: 'حل ٨ ألغاز' } },

    { n: 21, t: 'مباراة على المستوى ٣',
      task: 'اكسب على المستوى ٣. هنا لازم تخطط: هجوم على الشاه أحسن من أكل بيادق.',
      link: { t: 'العب', r: '#/play' },
      m: { k: 'wins', n: 3, t: 'اكسب ٣ مباريات' } },

    { n: 22, t: 'نهاية الوزير',
      task: 'افتح نهاية الوزير. الوزير لوحده بيعمل مات، بس محتاج ملكك يفضل قريب.',
      link: { t: 'افتح النهاية', r: '#/endgames/queen' },
      m: { k: 'self', t: 'اقرا نهاية الوزير' } },

    { n: 23, t: 'دفاع متين',
      task: 'العب مباراة على المستوى ٢ وخد قرار واحد: ما تتحركش بقطعة إلا لما تعرف هي رايحة فين.',
      link: { t: 'العب', r: '#/play' },
      m: { k: 'games', n: 3, t: 'كمّل ٣ مباريات' } },

    { n: 24, t: 'ألغاز المات في نقلتين',
      task: 'خمستهم كلهم: كل ألغاز «مات في نقلتين» اللي في التدريب.',
      link: { t: 'افتح اللغز الأول', r: '#/train/mate2/0' },
      m: { k: 'mate2', n: 5, t: 'حل ٥ ألغاز مات في نقلتين' } },

    { n: 25, t: 'مباراة من غير تراجع',
      task: 'العب مباراة كاملة من غير ما تستخدم «تراجع» ولا مرة. النقلة اللي لعبتها خلاص لعبتها.',
      link: { t: 'العب', r: '#/play' },
      m: { k: 'self', t: 'كمّل مباراة من غير تراجع' } },

    { n: 26, t: 'راجع مبارياتك',
      task: 'افتح «السجل»، افتح آخر مباراة وحلّلها. شوف النقلة اللي ضيّعت فيها أحسن قطعة.',
      link: { t: 'افتح السجل', r: '#/history' },
      m: { k: 'self', t: 'حلّل مباراة واحدة' } },

    { n: 27, t: 'كل السيناريوهات',
      task: 'اكسب الأربع سيناريوهات. أي واحد لسه ما كسبتوش، رجّع جرّبه تاني.',
      link: { t: 'افتح السيناريوهات', r: '#/scenarios' },
      m: { k: 'allscen', t: 'اكسب الأربع سيناريوهات' } },

    { n: 28, t: '١٠ ألغاز مات',
      task: '١٠ ألغاز مات في نقلة. المفروض بقيت سريع فيهم — لو لأ، عيد اللي غلطت فيه.',
      link: { t: 'افتح الألغاز', r: '#/train/mate1/0' },
      m: { k: 'mate1', n: 10, t: 'حل ١٠ ألغاز مات' } },

    { n: 29, t: 'مباراة على المستوى ٤',
      task: 'اكسب على المستوى ٤. المستوى ده مابيغلطش كتير — لازم تلعب نضيف من الأول.',
      link: { t: 'العب', r: '#/play' },
      m: { k: 'wins', n: 4, t: 'اكسب ٤ مباريات' } },

    { n: 30, t: 'ختام المسار',
      task: 'العب مباراة كاملة على المستوى ٤، واكسبها، وبعدها حلّل النقلة اللي كانت أحسن نقلة في المباراة.',
      link: { t: 'العب', r: '#/play' },
      m: { k: 'self', t: 'العب وحلّل — وده آخر يوم' } }
  ];

  function dayOf(n) {
    for (var i = 0; i < DAYS.length; i++) if (DAYS[i].n === n) return DAYS[i];
    return null;
  }
  function doneDay(n) { return !!S.path.done[n]; }
  function unlocked(n) { return n === 1 || doneDay(n - 1); }
  function doneCount() {
    var c = 0;
    for (var i = 0; i < DAYS.length; i++) if (doneDay(DAYS[i].n)) c++;
    return c;
  }
  function currentDay() {
    for (var i = 0; i < DAYS.length; i++) if (!doneDay(DAYS[i].n)) return DAYS[i].n;
    return 0;
  }

  /* تقدّم اليوم: {have, need, text} — المقاييس التراكمية بتقاس من لحظة فتح اليوم */
  function measureState(day) {
    var m = day.m || {};
    if (m.k === 'self') return { have: doneDay(day.n) ? 1 : 0, need: 1, text: m.t, manual: true };
    if (m.k === 'daily') {
      var ok = false;
      try { ok = !!(window.DailyPuzzle && DailyPuzzle.state().solved); } catch (e) { ok = false; }
      return { have: ok ? 1 : 0, need: 1, text: m.t };
    }
    if (m.k === 'scen') {
      var sc = S.scen[m.id];
      return { have: (sc && sc.won) ? 1 : 0, need: 1, text: m.t };
    }
    if (m.k === 'allscen') {
      var w = 0;
      for (var i = 0; i < SCEN_LIST.length; i++) {
        var s = S.scen[SCEN_LIST[i].id];
        if (s && s.won) w++;
      }
      return { have: w, need: SCEN_LIST.length, text: m.t };
    }
    var now = counter(m.k);
    var base = S.path.base[day.n];
    if (typeof base !== 'number') base = now;      /* أول مرة: نقطة البداية من هنا */
    return { have: Math.max(0, now - base), need: m.n || 1, text: m.t };
  }

  function ensureBase(day) {
    if (!day || !isCounted((day.m || {}).k)) return;
    if (typeof S.path.base[day.n] === 'number') return;
    S.path.base[day.n] = counter(day.m.k);
    if (!S.path.started) S.path.started = Date.now();
    save(S);
  }

  function markDay(n, silent) {
    if (doneDay(n)) return false;
    S.path.done[n] = Date.now();
    if (!S.path.started) S.path.started = Date.now();
    /* اليوم اللي بعده: نقطة بدايته من اللحظة دي */
    var next = dayOf(n + 1);
    if (next && isCounted((next.m || {}).k) && typeof S.path.base[next.n] !== 'number') {
      S.path.base[next.n] = counter(next.m.k);
    }
    save(S);
    if (!silent) {
      if (n === DAYS.length) toast('خلصت المسار كله! 30 يوم 🎉');
      else toast('خلصت يوم ' + ar(n) + ' — فتحت يوم ' + ar(n + 1));
    }
    return true;
  }

  /* بيقفل الأيام اللي مقياسها اتحقق لوحده */
  function syncDone(silent) {
    var changed = false;
    for (var i = 0; i < DAYS.length; i++) {
      var d = DAYS[i];
      if (doneDay(d.n)) continue;
      if (!unlocked(d.n)) continue;
      var ms = measureState(d);
      if (ms.have >= ms.need) changed = markDay(d.n, silent) || changed;
    }
    return changed;
  }

  /* ---------------------------------------------------- سيناريوهات التحدي */
  var SCEN_LIST = [
    {
      id: 's1', name: 'اكسب في ٢٠ نقلة', glyph: '⏱',
      goal: 'اكسب المباراة في ٢٠ نقلة أو أقل',
      hint: 'عندك قلعة زيادة. بسّط: طلّع القلعة على الصف السابع، شيل بيادقه، وبعدها المات بيبقى سهل.',
      fen: '8/5pk1/6p1/8/8/2R5/5PPP/6K1 w - - 0 1',
      level: 2, moves: 20, kind: 'win'
    },
    {
      id: 's2', name: 'اعمل مات في ٤ نقلات', glyph: '♛',
      goal: 'كش مات في ٤ نقلات أو أقل',
      hint: 'الرخ اللي على h7 قافل على الشاه. فكّر في كش على الصف التامن، وخلّي الوزير يغطي مربع الهروب.',
      fen: '4k3/r1p2ppR/8/p7/4P3/P5P1/bB3P2/3QK2R w K - 0 1',
      level: 4, moves: 4, kind: 'mate'
    },
    {
      id: 's3', name: 'اكسب وأنت ناقص قطعة', glyph: '♞',
      goal: 'اكسب المباراة وانت أقل من الخصم قطعة',
      hint: 'انت فعلاً ناقص حصان. التعويض عندك في البيادق والهجوم على f7 — ما تسيبش المبادرة.',
      fen: 'r1bq1rk1/1ppp1pp1/2n5/4P3/2B5/8/PP3PPP/R1BQ1RK1 w - - 0 1',
      level: 3, moves: 40, kind: 'win'
    },
    {
      id: 's4', name: 'اكسب ببيدق واحد', glyph: '♟',
      goal: 'اكسب وانت معاك بيدق واحد بس',
      hint: 'الملك لازم يفضل قدام البيدق، مش وراه. لو البيدق وصل لآخر الصف، الوزير بيكسب لوحده.',
      fen: '8/8/8/1k2K3/4P3/8/8/8 w - - 0 1',
      level: 3, moves: 40, kind: 'win'
    }
  ];

  function scenOf(id) {
    for (var i = 0; i < SCEN_LIST.length; i++) if (SCEN_LIST[i].id === id) return SCEN_LIST[i];
    return null;
  }
  function scenState(id) {
    var s = S.scen[id];
    return { won: !!(s && s.won), moves: (s && s.moves) || 0, tries: (s && s.tries) || 0, at: (s && s.at) || 0 };
  }
  function recordScen(id, won, moves) {
    var cur = S.scen[id] || { tries: 0 };
    cur.tries = (+cur.tries || 0) + 1;
    cur.at = Date.now();
    if (won) {
      cur.won = true;
      /* أفضل نتيجة = أقل عدد نقلات */
      if (!cur.moves || moves < cur.moves) cur.moves = moves;
    }
    S.scen[id] = cur;
    save(S);
  }

  /* ------------------------------------------------------------ نصوص الواجهة */
  var TXT = {
    pathTitle: 'مسار 30 يوم',
    pathSub: 'من الصفر لحد ما تلعب لوحدك. كل يوم: مهمة صغيرة، درس أو لغز مرتبط، ومقياس بيقولك خلصت ولا لأ.',
    progress: 'خلصت {n} من 30 يوم',
    today: 'النهاردة',
    locked: 'مقفول',
    done: 'خلص',
    lockedNote: 'مقفول — خلّص اليوم اللي قبله الأول',
    measure: 'المقياس',
    markDone: 'علّم إنك خلّصت',
    savedNote: 'تقدمك محفوظ على جهازك، وبيكمّل من مكانه.',
    nextUp: 'يومك الجاي',
    allDone: 'خلصت المسار كله 🎉',
    backHome: 'الرئيسية',
    backScen: 'رجوع للسيناريوهات',
    scenTitle: 'سيناريوهات تحدي',
    scenSub: 'أربع أوضاع جاهزة ضد المحرك. كل واحد ليه هدف ونتيجة بتتحفظ.',
    play: 'العب',
    replay: 'إعادة',
    yourTurn: 'دورك',
    thinking: 'المحرك بيفكر…',
    yourMoveOf: 'نقلتك {a} من {b}',
    noLimit: 'من غير حد للنقلات',
    goal: 'الهدف',
    idea: 'فكرة',
    won: 'كسبت ✓',
    lost: 'خسرت',
    drew: 'تعادل',
    notYet: 'لسه ما كسبتش',
    best: 'أفضل نتيجة: كسبت في {m}',
    bestNoMoves: 'أفضل نتيجة: كسبت',
    tries: 'جرّبتها {n} مرة',
    resCheckmate: 'بال مات',
    resMoves: 'خلصت النقلات المسموحة قبل ما تكسب',
    resGoal: 'خلصت النقلات المسموحة قبل المات',
    resResign: 'استسلمت',
    resStalemate: 'تعادل بالحصار',
    resInsufficient: 'قطع مش كفاية للمات',
    resRepetition: 'تعادل بتكرار الوضع',
    resFifty: 'تعادل بقاعدة الخمسين نقلة',
    resTimeout: 'خلص الوقت',
    homePath: 'مسار 30 يوم',
    homePathSub: 'من الصفر — يوم ورا يوم',
    homeScen: 'سيناريوهات تحدي',
    homeScenSub: 'أوضاع جاهزة ضد المحرك'
  };
  function T(k, p) {
    var s = TXT[k] || k;
    if (p) for (var key in p) if (Object.prototype.hasOwnProperty.call(p, key)) {
      s = s.replace('{' + key + '}', String(p[key]));
    }
    return s;
  }

  /* ------------------------------------------------------------ صفحة المسار */
  function renderPath(view) {
    syncDone(false);
    var cur = currentDay();
    if (cur) ensureBase(dayOf(cur));

    var done = doneCount();
    var pct = Math.round(done / DAYS.length * 100);

    var wrap = h('<div class="page pc-page pc-path" dir="rtl">' +
      '<div class="pc-head">' +
      '  <h2 class="pc-title">' + esc(T('pathTitle')) + '</h2>' +
      '  <p class="pc-sub">' + esc(T('pathSub')) + '</p>' +
      '</div>' +
      '<section class="pc-prog">' +
      '  <div class="pc-prog-top">' +
      '    <span class="pc-prog-count">' + esc(T('progress', { n: ar(done) })) + '</span>' +
      '    <span class="pc-prog-pct">' + pct + '%</span>' +
      '  </div>' +
      '  <div class="pc-bar" role="progressbar" aria-valuemin="0" aria-valuemax="30" aria-valuenow="' + done + '">' +
      '    <i style="width:' + pct + '%"></i>' +
      '  </div>' +
      '  <div class="pc-prog-note">' + esc(T('savedNote')) + '</div>' +
      '</section>' +
      '<div class="pc-days" id="pcDays"></div>' +
      '<div class="pc-foot"><button class="btn ghost" id="pcHome">← ' + esc(T('backHome')) + '</button></div>' +
      '</div>');

    var list = wrap.querySelector('#pcDays');
    for (var i = 0; i < DAYS.length; i++) list.appendChild(dayCard(DAYS[i], cur, wrap));

    wrap.querySelector('#pcHome').addEventListener('click', function () { click(); App.go('#/home'); });
    view.appendChild(wrap);
  }

  function dayCard(d, cur, root) {
    var isDone = doneDay(d.n);
    var open = unlocked(d.n);
    var ms = open ? measureState(d) : { have: 0, need: 1, text: (d.m || {}).t || '' };
    var cls = 'pc-day' + (isDone ? ' is-done' : '') + (!open ? ' is-locked' : '') +
      (!isDone && open && d.n === cur ? ' is-now' : '');

    var card = h('<article class="' + cls + '" data-day="' + d.n + '">' +
      '<div class="pc-day-num">' + (isDone ? '✓' : ar(d.n)) + '</div>' +
      '<div class="pc-day-body">' +
      '  <div class="pc-day-top">' +
      '    <span class="pc-day-title">' + esc(d.t) + '</span>' +
      (isDone ? '    <span class="pc-tag ok">' + esc(T('done')) + '</span>' : '') +
      (!open ? '    <span class="pc-tag lock">' + esc(T('locked')) + '</span>' : '') +
      (!isDone && open && d.n === cur ? '    <span class="pc-tag now">' + esc(T('today')) + '</span>' : '') +
      '  </div>' +
      '  <p class="pc-day-task">' + esc(open ? d.task : T('lockedNote')) + '</p>' +
      '  <div class="pc-day-foot">' +
      '    <span class="pc-measure">' + esc(T('measure')) + ': ' + esc(ms.text) +
      (ms.need > 1 ? ' <b class="pc-count">' + ar(Math.min(ms.have, ms.need)) + '/' + ar(ms.need) + '</b>' : '') +
      '    </span>' +
      '    <span class="pc-day-actions"></span>' +
      '  </div>' +
      '</div>' +
      '</article>');

    var actions = card.querySelector('.pc-day-actions');
    if (open) {
      if (d.link && d.link.r) {
        var a = el('button', 'btn pc-mini', esc(d.link.t));
        a.addEventListener('click', function () { click(); App.go(d.link.r); });
        actions.appendChild(a);
      }
      if ((d.m || {}).k === 'self' && !isDone) {
        var b = el('button', 'btn primary pc-mini', esc(T('markDone')));
        b.addEventListener('click', function () {
          click();
          markDay(d.n, false);
          App.render();
        });
        actions.appendChild(b);
      }
      if ((d.m || {}).k !== 'self' && !isDone && ms.have > 0) {
        var c = el('span', 'pc-hint-line', 'كمّل لحد ' + ar(ms.need));
        actions.appendChild(c);
      }
    }
    return card;
  }

  /* -------------------------------------------------------- صفحة السيناريوهات */
  function renderScenList(view) {
    var wrap = h('<div class="page pc-page pc-scens" dir="rtl">' +
      '<div class="pc-head">' +
      '  <h2 class="pc-title">' + esc(T('scenTitle')) + '</h2>' +
      '  <p class="pc-sub">' + esc(T('scenSub')) + '</p>' +
      '</div>' +
      '<div class="pc-scen-grid" id="pcScenGrid"></div>' +
      '<div class="pc-foot"><button class="btn ghost" id="pcBack">← ' + esc(T('backHome')) + '</button></div>' +
      '</div>');
    var grid = wrap.querySelector('#pcScenGrid');
    SCEN_LIST.forEach(function (sc) {
      var st = scenState(sc.id);
      var line = st.won
        ? (st.moves ? T('best', { m: movesText(st.moves) }) : T('bestNoMoves'))
        : T('notYet');
      var card = h('<article class="pc-scard' + (st.won ? ' is-won' : '') + '">' +
        '<span class="pc-sc-glyph">' + sc.glyph + '</span>' +
        '<span class="pc-sc-name">' + esc(sc.name) + '</span>' +
        '<span class="pc-sc-goal">' + esc(sc.goal) + '</span>' +
        '<span class="pc-sc-res' + (st.won ? ' ok' : '') + '">' + esc(line) + '</span>' +
        (st.tries ? '<span class="pc-sc-tries">' + esc(T('tries', { n: ar(st.tries) })) + '</span>' : '') +
        '</article>');
      var b = el('button', 'btn primary pc-sc-play', esc(st.tries ? T('replay') : T('play')));
      b.addEventListener('click', function () { click(); App.go('#/scenario/' + sc.id); });
      card.appendChild(b);
      grid.appendChild(card);
    });
    wrap.querySelector('#pcBack').addEventListener('click', function () { click(); App.go('#/home'); });
    view.appendChild(wrap);
  }

  /* ------------------------------------------------------ صفحة لعب سيناريو */
  var live = null;      /* {game, sc, prevSaved, wrap, ...} */

  function teardown() {
    if (!live) return;
    var g = live.game;
    live = null;
    try { if (g) g.destroy(); } catch (e) {}
    try { if (window.App && App.setGame) App.setGame(null); } catch (e) {}
    try { if (window.Play) Play.game = null; } catch (e) {}
    /* اللعبة دي مش لعبة المستخدم: نرجّع اللي كان محفوظ قبله */
    try {
      if (window.Store) Store.set('savedGame', prevSaved);
    } catch (e) {}
    prevSaved = null;
  }
  var prevSaved = null;

  function renderScen(id, view) {
    var sc = scenOf(id);
    if (!sc) { App.go('#/scenarios'); return; }

    var wrap = h('<div class="page pc-page pc-play" dir="rtl">' +
      '<div class="pc-play-head">' +
      '  <button class="btn ghost pc-back" id="pcBack">→ ' + esc(T('backScen')) + '</button>' +
      '  <h2 class="pc-title">' + esc(sc.name) + '</h2>' +
      '  <p class="pc-sub">' + esc(sc.goal) + '</p>' +
      '</div>' +
      '<div class="pc-play-grid">' +
      '  <div class="pc-board-col">' +
      '    <div class="pc-board" id="pcBoard"><div class="pc-board-host" id="pcHost"></div></div>' +
      '    <div class="pc-status" id="pcStatus">' + esc(T('yourTurn')) + '</div>' +
      '  </div>' +
      '  <aside class="pc-side">' +
      '    <div class="pc-side-goal"><span class="pc-lab">' + esc(T('goal')) + '</span>' +
      '      <span class="pc-goal-text">' + esc(sc.goal) + '</span></div>' +
      '    <div class="pc-counter" id="pcCounter">' + esc(counterText(sc, 0)) + '</div>' +
      '    <div class="pc-idea"><span class="pc-lab">' + esc(T('idea')) + '</span>' +
      '      <span class="pc-idea-text">' + esc(sc.hint) + '</span></div>' +
      '    <div class="pc-result" id="pcResult" hidden></div>' +
      '    <div class="pc-side-actions">' +
      '      <button class="btn" id="pcRetry">' + esc(T('replay')) + '</button>' +
      '      <button class="btn ghost" id="pcLeave">' + esc(T('backScen')) + '</button>' +
      '    </div>' +
      '  </aside>' +
      '</div>' +
      '</div>');
    view.appendChild(wrap);

    wrap.querySelector('#pcBack').addEventListener('click', function () { click(); App.go('#/scenarios'); });
    wrap.querySelector('#pcLeave').addEventListener('click', function () { click(); App.go('#/scenarios'); });
    wrap.querySelector('#pcRetry').addEventListener('click', function () { click(); App.render(); });

    startGame(sc, wrap);
  }

  function counterText(sc, playerMoves) {
    if (sc.kind === 'mate') return T('yourMoveOf', { a: ar(Math.min(playerMoves + 1, sc.moves)), b: ar(sc.moves) });
    return T('yourMoveOf', { a: ar(Math.min(playerMoves + 1, sc.moves)), b: ar(sc.moves) });
  }

  function startGame(sc, wrap) {
    var host = wrap.querySelector('#pcHost');
    if (!host || !window.Game) return;
    prevSaved = window.Store ? Store.get('savedGame') : null;

    var statusEl = wrap.querySelector('#pcStatus');
    var counterEl = wrap.querySelector('#pcCounter');
    var resultEl = wrap.querySelector('#pcResult');

    function paint(g) {
      if (!live || live.game !== g) return;
      if (g.over) return;
      if (g.thinking || g.isBotTurn()) statusEl.textContent = T('thinking');
      else statusEl.textContent = T('yourTurn');
      statusEl.classList.toggle('is-bot', !!(g.thinking || g.isBotTurn()));
      counterEl.textContent = counterText(sc, g.playerMoves);
      /* حد النقلات لسيناريوهات «اكسب في كذا نقلة» */
      if (sc.kind === 'win' && g.playerMoves >= sc.moves && !g.chess.isCheckmate()) {
        g.finish({ outcome: 'loss', reason: 'moves' });
      }
    }

    var cfg = {
      mode: 'open',
      level: sc.level,
      playerColor: 'w',
      startFen: sc.fen,
      goal: sc.kind === 'mate' ? 'mate' : 'win',
      goalValue: sc.kind === 'mate' ? sc.moves : 0,
      clock: null,
      takebacks: 0,
      onboardFirst: true          /* مباراة سيناريو: مش بتتحسب في إحصائيات الموقع */
    };

    var g;
    try {
      g = new Game({
        host: host,
        cfg: cfg,
        onUpdate: function (game) { paint(game); },
        onEnd: function (res) { finishGame(res, g, sc, resultEl, statusEl); },
        onPromotion: function (color, cb) {
          if (window.Play && Play.pickPromotion) Play.pickPromotion(color, cb);
          else cb('q');
        },
        onHint: function () {}
      });
    } catch (e) {
      statusEl.textContent = '⚠';
      return;
    }
    live = { game: g, sc: sc, wrap: wrap };
    try { if (window.App && App.setGame) App.setGame(g); } catch (e) {}
    paint(g);
  }

  function finishGame(res, g, sc, resultEl, statusEl) {
    var won = res.outcome === 'win';
    var drew = res.outcome === 'draw';
    recordScen(sc.id, won, g ? g.playerMoves : 0);
    /* مباراة السيناريو مش لعبة المستخدم: نرجّع اللي كان محفوظ قبلها */
    if (prevSaved) { try { if (window.Store) Store.set('savedGame', prevSaved); } catch (e) {} }
    statusEl.textContent = won ? T('won') : drew ? T('drew') : T('lost');
    statusEl.classList.remove('is-bot');
    statusEl.classList.add(won ? 'is-won' : drew ? 'is-draw' : 'is-lost');

    var reason = res.reason;
    var rk = reason === 'checkmate' ? 'resCheckmate'
      : reason === 'moves' ? 'resMoves'
        : reason === 'goal' ? 'resGoal'
          : reason === 'resign' ? 'resResign'
            : reason === 'stalemate' ? 'resStalemate'
              : reason === 'insufficient' ? 'resInsufficient'
                : reason === 'repetition' ? 'resRepetition'
                  : reason === 'fifty' ? 'resFifty'
                    : reason === 'timeout' ? 'resTimeout' : '';
    var st = scenState(sc.id);
    var line = st.won && st.moves ? T('best', { m: movesText(st.moves) }) : '';
    resultEl.hidden = false;
    resultEl.className = 'pc-result ' + (won ? 'is-won' : drew ? 'is-draw' : 'is-lost');
    resultEl.innerHTML = '<b>' + esc(won ? T('won') : drew ? T('drew') : T('lost')) + '</b>' +
      (rk ? '<span class="pc-rr">' + esc(T(rk)) + '</span>' : '') +
      (line ? '<span class="pc-rr">' + esc(line) + '</span>' : '');
    if (won) { try { syncDone(false); } catch (e) {} }
  }

  /* ------------------------------------------------------- كروت الرئيسية */
  function injectHome() {
    var page = document.querySelector('#view .page.home');
    try { syncDone(true); } catch (e) {}
    if (!page || page.querySelector('[data-pc-home]')) return;
    var done = doneCount();
    var cur = currentDay();
    var pct = Math.round(done / DAYS.length * 100);
    var wonSc = 0;
    for (var i = 0; i < SCEN_LIST.length; i++) if (scenState(SCEN_LIST[i].id).won) wonSc++;

    var sec = h('<section class="pc-home" data-pc-home="1">' +
      '<button class="pc-hcard" id="pcHomePath">' +
      '  <span class="pc-hglyph">30</span>' +
      '  <span class="pc-htitle">' + esc(T('homePath')) + '</span>' +
      '  <span class="pc-hsub">' + esc(cur ? ('يوم ' + ar(cur) + ' من 30 — ' + ar(done) + ' خلصوا') : T('allDone')) + '</span>' +
      '  <span class="pc-hbar"><i style="width:' + pct + '%"></i></span>' +
      '</button>' +
      '<button class="pc-hcard" id="pcHomeScen">' +
      '  <span class="pc-hglyph">★</span>' +
      '  <span class="pc-htitle">' + esc(T('homeScen')) + '</span>' +
      '  <span class="pc-hsub">' + esc(ar(wonSc) + ' من ' + ar(SCEN_LIST.length) + ' اتكسبوا') + '</span>' +
      '</button>' +
      '</section>');
    /* الكروت تحت الهيرو على طول، قبل كارت لغز اليوم وقبل كروت الأوضاع */
    var pz = page.querySelector('[data-pz-home]');
    if (pz && pz.parentNode === page) { page.insertBefore(sec, pz); return bind(); }
    var firstModes = page.querySelector('.modes');
    var strip = page.querySelector('.stat-strip');
    if (firstModes && firstModes.parentNode === page) page.insertBefore(sec, firstModes);
    else if (strip && strip.parentNode === page) page.insertBefore(sec, strip);
    else page.appendChild(sec);
    bind();

    function bind() {
      sec.querySelector('#pcHomePath').addEventListener('click', function () { click(); App.go('#/path30'); });
      sec.querySelector('#pcHomeScen').addEventListener('click', function () { click(); App.go('#/scenarios'); });
    }
  }

  /* ------------------------------------------------------------- الراوتر */
  function routeParts() {
    return (location.hash || '#/home').replace(/^#\/?/, '').split('/');
  }

  var tries = 0;
  function install() {
    /* window.App لسه مش موجود؟ نعيد المحاولة بعد شوية (زي ما الطلب) */
    if (!window.App || !App.render) {
      if (tries++ < 40) setTimeout(install, 250);
      return;
    }
    if (App.render.__pcWrapped) return;
    var orig = App.render;
    App.render = function () {
      var p = routeParts();
      var name = p[0] || 'home';
      if (ROUTES[name]) {
        try { teardown(); } catch (e) {}
        document.body.classList.remove('game-mode');
        try { if (App.applyLang) App.applyLang(); } catch (e) {}
        try { if (App.renderShell) App.renderShell(); } catch (e) {}
        var view = document.getElementById('view');
        if (view) view.innerHTML = '';
        try {
          if (name === 'path30') renderPath(view);
          else if (name === 'scenarios') renderScenList(view);
          else renderScen(p[1], view);
        } catch (e) { if (window.console) console.error('path30', e); }
        try { window.scrollTo(0, 0); } catch (e) {}
        return;
      }
      try { teardown(); } catch (e) {}
      var r = orig.apply(App, arguments);
      try { injectHome(); } catch (e) { if (window.console) console.error('path30', e); }
      return r;
    };
    App.render.__pcWrapped = 1;

    /* أول تحميل: الرئيسية بتترسم من DOMContentLoaded جوه app.js */
    setTimeout(function () {
      try {
        var n = routeParts()[0] || 'home';
        if (n === 'home') injectHome();
      } catch (e) {}
    }, 400);
  }

  window.Path30 = {
    days: DAYS,
    scenarios: SCEN_LIST,
    state: function () { return S; },
    counter: counter,
    measure: function (n) { var d = dayOf(n); return d ? measureState(d) : null; },
    sync: function () { return syncDone(true); },
    game: function () { return live && live.game; },
    doneCount: doneCount,
    current: currentDay,
    unlockAll: function () { for (var i = 1; i <= 30; i++) S.path.done[i] = Date.now(); save(S); },
    reset: function () { S = blank(); save(S); }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', install);
  else install();
  document.addEventListener('DOMContentLoaded', install);
  window.addEventListener('hashchange', install);
})();
