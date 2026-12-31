/* ============================================================================
   xptree — «تقدمي»: نظام XP وشجرة مهارات وجلسة تمرين ١٥ دقيقة وشهادة إنجاز.
   ملف جديد بالكامل: مابيلمسش أي ملف من ملفات الموقع، وكل الربط بيتم وقت التشغيل
   بلفّ الدوال الموجودة (App.render / App.renderHome / App.dailyComplete /
   Training.markSolved / History.add / Openings.render / Endgames.render) مع
   setTimeout retry لو window.App لسه مش موجود. النصوص عربي مصري جوه الملف.
   المفاتيح بتاعتنا في localStorage لوحدها (shab7maser_xptree_v1) عشان
   مفيش أي تعارض مع مفاتيح الموقع القديمة.
   ========================================================================== */
(function () {
  'use strict';

  var ROUTE = 'mastery';
  var KEY = 'shab7maser_xptree_v1';
  /* نص عربي في الصفحة الإنجليزية: بنجيب الترجمة من جدول العبارات، ولو مش
     موجودة بنعرض النص الإنجليزي اللي بنمرره */
  function A(ar, en) {
    try { return String(window.I18N && I18N.getLang ? I18N.getLang() : 'ar').indexOf('ar') === 0 ? ar : en; } catch (e) { return ar; }
  }
  function tr(src) {
    try {
      var t = window.I18N_PHRASES && window.I18N_PHRASES.en;
      if (!t || !t.k) return src;
      var i = t.k.indexOf(src);
      return (i >= 0 && t.v[i]) ? t.v[i] : src;
    } catch (e) { return src; }
  }
  var LEARN_KEY = 'shab7maser_learn_v1';     // بنقراه بس (تقدم دروس «اتعلم»)
  var SESSION_MIN = 15;
  var SESSION_SEC = SESSION_MIN * 60;

  /* ---------------- الفروع ---------------- */
  var BRANCHES = [
    { id: 'tactics',  name: 'تكتيك',     glyph: '♞', hint: 'ألغاز وتمارين كش مات' },
    { id: 'openings', name: 'افتتاحيات', glyph: '♜', hint: 'دروس الفتحات وأفكارها' },
    { id: 'endgames', name: 'نهايات',    glyph: '♚', hint: 'دروس نهايات اللعب' },
    { id: 'speed',    name: 'سرعة',      glyph: '⚡', hint: 'قرارات سريعة وماتشات قصيرة' },
    { id: 'accuracy', name: 'دقة',       glyph: '◎', hint: 'قلة الأخطاء ودقة النقلات' },
    { id: 'invites',  name: 'دعوات',     glyph: '⚑', hint: 'أصحابك اللي دخلوا بكودك' }
  ];
  var BID = {};
  for (var bi = 0; bi < BRANCHES.length; bi++) BID[BRANCHES[bi].id] = BRANCHES[bi];

  /* عتبة كل عقدة: XP جوه الفرع + أقل مستوى للاعب */
  var NODE_XP = [30, 90, 200, 380, 620, 950];
  var NODE_LVL = [1, 2, 3, 5, 7, 9];
  var NODES = {
    tactics: ['الشوكة', 'التثبيت', 'كشف مزدوج', 'التضحية', 'حساب النقلات', 'مات في نقلتين'],
    openings: ['أول ٣ نقلات', 'تطوير القطع', 'السيطرة على المركز', 'أمان الشاه', 'ردود الخصم', 'خطة الافتتاح'],
    endgames: ['مات بالوزير', 'مات بالرخ', 'الملك والبيدق', 'نهايات متساوية', 'الزنقة والفخ', 'نهايات الحصان'],
    speed: ['٥ ألغاز في دقيقة', 'قرار في ١٠ ثواني', 'ماتش قصير', 'ضغط الوقت', 'توقع النقلات', 'سرعة بدون غلط'],
    accuracy: ['صفر أخطاء', 'نقلة أفضل', 'مراجعة ماتش', 'دقة ٧٠٪', 'دقة ٨٥٪', 'دقة ٩٠٪'],
    invites:  ['أول صاحب', '٢ أصحاب', '٤ أصحاب', '٨ أصحاب', '١٣ صاحب', '١٩ صاحب']
  };

  /* ---------------- الأوسمة الأسبوعية ---------------- */
  var MEDALS = [
    { id: 'sess3', glyph: '★', name: 'منتظم',  need: '٣ جلسات تمرين في الأسبوع' },
    { id: 'puz12', glyph: '♞', name: 'حلّال',  need: '١٢ لغز في الأسبوع' },
    { id: 'win3',  glyph: '♛', name: 'منتصر',  need: '٣ انتصارات في الأسبوع' },
    { id: 'xp300', glyph: '✦', name: 'مجتهد',  need: '٣٠٠ XP في الأسبوع' },
    { id: 'acc70', glyph: '◎', name: 'دقيق',   need: 'دقة ٧٠٪ أو أكتر في مبارياتك' },
    { id: 'days5', glyph: '▲', name: 'ملتزم',  need: '٥ أيام لعب في الأسبوع' }
  ];

  /* ---------------- أدوات صغيرة ---------------- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function h(html) {
    var d = document.createElement('div');
    d.innerHTML = String(html).trim();
    return d.firstElementChild;
  }
  function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }
  /* الأرقام مع كلمة لاتينية جوه نص عربي بتتقلب في العرض: بنعزلها */
  function ltr(s) { return '\u2066' + s + '\u2069'; }
  function p2(n) { return (n < 10 ? '0' : '') + n; }
  function ymd(d) { return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()); }
  function click() { if (window.Sound && Sound.click) { try { Sound.click(); } catch (e) {} } }
  function toast(msg) { if (window.App && App.toast) { try { App.toast(msg); } catch (e) {} } }
  function go(hash) {
    if (window.App && App.go) App.go(hash);
    else location.hash = hash;
  }
  function routeName() { return (location.hash || '').replace(/^#\/?/, '').split('/')[0] || 'home'; }
  function playerName() {
    var n = (window.Store && Store.get('playerName')) || '';
    return String(n).trim();
  }

  /* أول يوم في الأسبوع عندنا: السبت (زي مصر) */
  function weekStart(d) {
    var x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    var back = (x.getDay() + 1) % 7;         // سبت = 6 → 0
    x.setDate(x.getDate() - back);
    return x;
  }
  function weekKey(d) { return ymd(weekStart(d || new Date())); }

  /* ---------------- الحالة ---------------- */
  function blank() {
    return {
      v: 1,
      xp: 0,
      branches: { tactics: 0, openings: 0, endgames: 0, speed: 0, accuracy: 0 },
      seen: {},                 // مفتاح الحدث → true (عشان مفيش XP مكرر)
      log: [],                  // آخر ٣٠٠ حركة XP
      sessions: [],             // جلسات التمرين
      medals: {},               // weekKey → [ids]
      cert: { issued: 0, name: '' },
      sess: null,               // الجلسة الشغالة
      best: { acc: 0, puzzles: 0 }
    };
  }
  var S = blank();

  function num(v) { return (typeof v === 'number' && isFinite(v)) ? v : 0; }
  function obj(v) { return (v && typeof v === 'object' && !Array.isArray(v)) ? v : {}; }
  function arr(v) { return Array.isArray(v) ? v : []; }

  function load() {
    var d;
    try { d = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { d = null; }
    if (!d || typeof d !== 'object') { S = blank(); return; }
    var b = blank();
    S.v = 1;
    S.xp = Math.max(0, Math.round(num(d.xp)));
    S.branches = obj(d.branches);
    for (var i = 0; i < BRANCHES.length; i++) {
      var k = BRANCHES[i].id;
      S.branches[k] = Math.max(0, Math.round(num(S.branches[k])));
    }
    S.seen = obj(d.seen);
    S.log = arr(d.log).slice(-300);
    S.sessions = arr(d.sessions).filter(function (s) { return s && typeof s === 'object'; }).slice(-80);
    S.medals = obj(d.medals);
    S.cert = obj(d.cert);
    S.cert.issued = num(S.cert.issued);
    S.cert.name = String(S.cert.name || '');
    S.sess = (d.sess && typeof d.sess === 'object') ? d.sess : null;
    S.best = obj(d.best);
    S.best.acc = num(S.best.acc);
    S.best.puzzles = num(S.best.puzzles);
    /* لو الحالة اتحفظت قبل كده، محتاجين نعرف مين شاف إيه */
    S._dirty = false;
  }

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify({
      v: 1, xp: S.xp, branches: S.branches, seen: S.seen, log: S.log,
      sessions: S.sessions, medals: S.medals, cert: S.cert, sess: S.sess, best: S.best
    })); } catch (e) {}
  }
  load();

  /* ---------------- المستويات ---------------- */
  /* a level is 100 XP, so levels advance every 100 XP */
  function xpForLevel(l) { return 100 * (l - 1); }
  function levelOf(xp) {
    var l = 1;
    while (l < 99 && xp >= xpForLevel(l + 1)) l++;
    return l;
  }
  function levelInfo() {
    var l = levelOf(S.xp);
    var cur = xpForLevel(l), next = xpForLevel(l + 1);
    return { level: l, cur: cur, next: next, into: S.xp - cur, span: Math.max(1, next - cur), pct: clamp((S.xp - cur) / Math.max(1, next - cur) * 100, 0, 100) };
  }

  /* ---------------- XP ---------------- */
  var MAX_SEEN = 600;
  function pruneSeen() {
    var keys = Object.keys(S.seen);
    if (keys.length <= MAX_SEEN) return;
    keys.sort(function (a, b) { return num(S.seen[a]) - num(S.seen[b]); });
    while (keys.length > MAX_SEEN) delete S.seen[keys.shift()];
  }

  /* كل XP بيتحسب مرة واحدة لكل مفتاح — key بيمنع التكرار */
  function addXp(branch, amount, key, label) {
    if (!BID[branch] || !amount) return 0;
    if (key) {
      if (S.seen[key]) return 0;
      S.seen[key] = Date.now();
      pruneSeen();
    }
    var n = Math.round(amount);
    var beforeLvl = levelOf(S.xp);
    S.xp += n;
    S.branches[branch] = Math.max(0, Math.round(num(S.branches[branch]) + n));
    S.log.push({ ts: Date.now(), b: branch, n: n, s: String(label || '') });
    if (S.log.length > 300) S.log = S.log.slice(-300);
    save();
    var afterLvl = levelOf(S.xp);
    toast('+' + n + ' XP · ' + (label || BID[branch].name));
    if (afterLvl > beforeLvl) {
      setTimeout(function () {
        toast('وصلت مستوى ' + afterLvl + ' — شوف شجرة المهارات');
        refreshLive();
      }, 900);
    }
    refreshLive();
    return n;
  }

  /* XP حر من غير تكرار مفتاح */
  function addPlain(branch, amount, label) { return addXp(branch, amount, '', label); }

  /* ---------------- قراءة تقدم الموقع (من غير أي كتابة) ---------------- */
  function learnDone() {
    try {
      var d = JSON.parse(localStorage.getItem(LEARN_KEY) || 'null');
      if (!d || !d.done || typeof d.done !== 'object') return {};
      var out = {};
      for (var k in d.done) if (Object.prototype.hasOwnProperty.call(d.done, k) && d.done[k]) out[+k] = 1;
      return out;
    } catch (e) { return {}; }
  }
  function historyAll() {
    try { return (window.History && History.all) ? History.all() : arr(Store.get('history')); } catch (e) { return []; }
  }
  function playDays() { try { return obj(Store.get('playDays')); } catch (e) { return {}; } }
  function puzzleCount() { try { return (window.Store && Store.puzzlesSolved) ? Store.puzzlesSolved() : 0; } catch (e) { return 0; } }

  /* دقة المباريات: من تحليل المباراة المحفوظ */
  function weekStats() {
    var start = weekStart(new Date()).getTime();
    var hist = historyAll(), wins = 0, games = 0, accSum = 0, accN = 0;
    for (var i = 0; i < hist.length; i++) {
      var r = hist[i];
      if (!r || typeof r.ts !== 'number' || r.ts < start) continue;
      if (r.mode === 'imported') continue;
      games++;
      if (r.outcome === 'win' || r.outcome === 'white') wins++;
      if (r.analysis && typeof r.analysis.acc === 'number') { accSum += r.analysis.acc; accN++; }
    }
    var pd = playDays(), puzzles = 0, days = 0, wd = ymd(weekStart(new Date()));
    for (var k in pd) {
      if (!Object.prototype.hasOwnProperty.call(pd, k) || k < wd) continue;
      var e = pd[k];
      if (!e || typeof e !== 'object') continue;
      puzzles += num(e.p) + num(e.daily);
      if (e.g || e.p || e.daily) days++;
    }
    var sess = 0, xpWeek = 0;
    for (var j = 0; j < S.sessions.length; j++) {
      var s = S.sessions[j];
      if (s && num(s.ts) >= start) { sess++; xpWeek += num(s.xp); }
    }
    for (var m = 0; m < S.log.length; m++) {
      var l = S.log[m];
      if (l && num(l.ts) >= start) xpWeek += num(l.n);
    }
    return {
      games: games, wins: wins, puzzles: puzzles, days: days, sessions: sess,
      acc: accN ? Math.round(accSum / accN) : 0, xp: xpWeek, start: start
    };
  }

  /* ---------------- الأوسمة ---------------- */
  function medalsNow() {
    var st = weekStats();
    var hit = {
      sess3: st.sessions >= 3,
      puz12: st.puzzles >= 12,
      win3: st.wins >= 3,
      xp300: st.xp >= 300,
      acc70: st.acc >= 70,
      days5: st.days >= 5
    };
    return { stats: st, hit: hit };
  }
  /* بيثبت الوسام اللي اتحقق في الأسبوع ده، ومابيشيلهوش لو الدنيا قلت */
  function syncMedals() {
    var wk = weekKey(), got = arr(S.medals[wk]).slice(), now = medalsNow(), added = [];
    for (var i = 0; i < MEDALS.length; i++) {
      var id = MEDALS[i].id;
      if (now.hit[id] && got.indexOf(id) < 0) { got.push(id); added.push(MEDALS[i].name); }
    }
    if (added.length) {
      S.medals[wk] = got;
      /* مابنحفظش أكتر من ٢٦ أسبوع */
      var keys = Object.keys(S.medals).sort();
      while (keys.length > 26) delete S.medals[keys.shift()];
      save();
      setTimeout(function () { toast((window.PHRASE ? PHRASE('وسام أسبوعي: ') : 'وسام أسبوعي: ') + added.join('، ')); }, 500);
    }
    return got;
  }
  /* ---------------- شجرة المهارات: حالة كل عقدة ---------------- */
  function nodeStates(bid) {
    var xp = num(S.branches[bid]);
    var lvl = levelOf(S.xp);
    var names = NODES[bid] || [];
    var out = [], prevOn = true;
    for (var i = 0; i < names.length; i++) {
      var need = NODE_XP[i], needLvl = NODE_LVL[i];
      var on = prevOn && xp >= need && lvl >= needLvl;
      var next = false;
      if (!on && prevOn) {
        /* أول عقدة مقفولة في الفرع = «اللي جاي» */
        var firstLocked = true;
        for (var j = 0; j < i; j++) if (!out[j].on) firstLocked = false;
        next = firstLocked;
      }
      var missing = '';
      if (lvl < needLvl) missing = 'محتاج مستوى ' + needLvl;
      else if (xp < need) missing = 'ناقصك ' + (need - xp) + ' نقطة';
      out.push({
        i: i, name: names[i], need: need, needLvl: needLvl, on: on, next: next,
        missing: missing, pct: clamp(xp / need * 100, 0, 100)
      });
      if (!on) prevOn = false;
    }
    return out;
  }

  /* خريطة دروس «اتعلم» (٣٦ درس) على فروع الشجرة، من عناوين الدروس نفسها */
  var LESSON_BRANCH = {
    1: 'tactics', 2: 'tactics', 3: 'tactics', 4: 'tactics', 5: 'tactics', 6: 'tactics',
    7: 'tactics', 8: 'tactics', 9: 'endgames', 10: 'openings', 11: 'endgames', 12: 'tactics',
    13: 'endgames', 14: 'endgames', 15: 'tactics', 16: 'tactics', 17: 'tactics', 18: 'tactics',
    19: 'tactics', 20: 'tactics', 21: 'tactics', 22: 'tactics', 23: 'tactics', 24: 'tactics',
    25: 'tactics', 26: 'endgames', 27: 'openings', 28: 'openings', 29: 'openings', 30: 'openings',
    31: 'openings', 32: 'openings', 33: 'openings', 34: 'endgames', 35: 'tactics', 36: 'accuracy'
  };
  function lessonBranch(id) {
    return LESSON_BRANCH[id] || 'tactics';
  }

  /* ---------------- قيم XP لكل نوع ---------------- */
  var XP = {
    daily: 25,        // تمرين اليوم
    puzzle: 12,       // لغز تدريب
    lesson: 20,       // درس «اتعلم»
    opening: 10,      // درس افتتاح
    endgame: 12,      // درس نهاية
    session: 40,      // مكافأة إكمال جلسة ١٥ دقيقة
    sessionStep: 10   // كل خطوة جوه الجلسة
  };

  /* one finished game is worth 50–70 XP: fast enough that the first look opens
     after the first game and a level lands every game or two */
  function gameXp(rec) {
    var win = rec.outcome === 'win' || rec.outcome === 'white';
    var draw = rec.outcome === 'draw';
    if (rec.mode === 'stage') return { b: 'tactics', n: win ? 65 : (draw ? 58 : 52) };
    if (rec.mode === 'open') return { b: 'speed', n: win ? 60 : (draw ? 55 : 52) };
    return { b: 'speed', n: win ? 58 : (draw ? 54 : 50) };
  }

  /* ---------------- الربط وقت التشغيل ---------------- */
  function wrap(host, name, marker, after) {
    if (!host || typeof host[name] !== 'function') return false;
    if (host[name][marker]) return true;
    var orig = host[name];
    var fn = function () {
      var out = orig.apply(host, arguments);
      try { after(out, arguments); } catch (e) { if (window.console) console.warn('xptree', e); }
      return out;
    };
    fn[marker] = 1;
    fn.__xpOrig = orig;
    host[name] = fn;
    return true;
  }

  function installHooks() {
    if (!window.App || typeof App.render !== 'function') return false;

    /* ١) تمرين اليوم */
    wrap(window.App, 'dailyComplete', '__xpDaily', function () {
      addXp('tactics', XP.daily, 'daily:' + ymd(new Date()), 'تمرين اليوم');
      sessionNote('daily');
    });

    /* ٢) ألغاز التدريب */
    if (window.Training) {
      wrap(window.Training, 'markSolved', '__xpPuzzle', function (out, args) {
        var id = String(args[0] || 'p'), idx = String(args[1] == null ? '0' : args[1]);
        addXp('tactics', XP.puzzle, 'pz:' + id + ':' + idx, 'لغز');
        sessionNote('puzzle');
      });
    }

    /* ٣) المباريات: XP حسب النوع والنتيجة + دقة التحليل */
    if (window.History) {
      wrap(window.History, 'add', '__xpGame', function (out) {
        var rec = out;
        if (!rec || typeof rec !== 'object') return;
        if (rec.mode === 'imported') return;
        var g = gameXp(rec);
        addXp(g.b, g.n, 'game:' + (rec.id || rec.ts), rec.mode === 'stage' ? 'مرحلة' : 'مباراة');
        if (rec.analysis && typeof rec.analysis.acc === 'number') {
          var acc = clamp(Math.round(rec.analysis.acc), 0, 100);
          addXp('accuracy', Math.max(2, Math.round(acc / 10)), 'acc:' + (rec.id || rec.ts), 'دقة ' + acc + '٪');
          if (acc > num(S.best.acc)) { S.best.acc = acc; save(); }
        }
        sessionNote('match');
      });
    }

    /* ٤) دروس الفتحات والنهايات */
    if (window.Openings) {
      wrap(window.Openings, 'render', '__xpOpen', function (out, args) {
        var id = args[0];
        if (id) addXp('openings', XP.opening, 'op:' + id, 'درس افتتاح');
      });
    }
    if (window.Endgames) {
      wrap(window.Endgames, 'render', '__xpEnd', function (out, args) {
        var id = args[0];
        if (id) addXp('endgames', XP.endgame, 'eg:' + id, 'درس نهاية');
      });
    }

    /* ٥) الرئيسية: كارت صغير للصفحة */
    wrap(window.App, 'renderHome', '__xpHome', function () { injectHomeCard(); });

    /* ٦) الراوتر: صفحتنا بتترسم بعد ما الأصل يرسم */
    if (!App.render.__xpWrapped) {
      var origRender = App.render;
      var fn = function () {
        var out = origRender.apply(App, arguments);
        try {
          var name = routeName();
          if (name === ROUTE) mount();
          else injectNav();
          syncNav();
          attachBar();
          refreshLive();
        } catch (e) { if (window.console) console.warn('xptree', e); }
        return out;
      };
      fn.__xpWrapped = 1;
      fn.__xpOrig = origRender;
      App.render = fn;
    }
    return true;
  }

  /* ---------------- مراقب: دروس «اتعلم» وأفضل نتيجة في «السرعة» ---------------- */
  function watchLearn() {
    var done = learnDone(), changed = false;
    for (var k in done) {
      if (!Object.prototype.hasOwnProperty.call(done, k)) continue;
      var key = 'ln:' + k;
      if (S.seen[key]) continue;
      var b = lessonBranch(+k);
      addXp(b, XP.lesson, key, 'درس ' + k);
      sessionNote('lesson');
      changed = true;
    }
    return changed;
  }

  function watchRush() {
    var rb;
    try { rb = Store.get('rushBest'); } catch (e) { return; }
    if (!rb || typeof rb !== 'object') return;
    var keys = Object.keys(rb);
    for (var i = 0; i < keys.length; i++) {
      var dur = keys[i], best = Math.round(num(rb[dur]));
      if (best <= 0) continue;
      var key = 'rush:' + dur + ':' + best;
      if (S.seen[key]) continue;
      /* أول مرة بنشوف فيها النتيجة الحالية مابنمنحش XP عنها — بس بنسجلها */
      if (S.seen['rushSeen:' + dur]) {
        addXp('speed', clamp(best, 3, 25), key, 'سرعة ' + dur + ' دقيقة');
        sessionNote('speed');
      } else {
        S.seen['rushSeen:' + dur] = Date.now();
        save();
      }
    }
  }

  var watchTimer = null;
  function startWatch() {
    if (watchTimer) return;
    watchTimer = setInterval(function () {
      try { watchLearn(); watchRush(); syncMedals(); tickSession(); } catch (e) {}
    }, 4000);
  }

  /* ========================================================================
     الصفحة
     ====================================================================== */
  var TAB = 'me';

  function view() { return document.getElementById('view'); }

  function navBtn() { return document.querySelector('[data-xp-nav]'); }

  function injectNav() {
    var nav = document.getElementById('mainNav');
    if (!nav || nav.querySelector('[data-xp-nav]')) return;
    var b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('data-xp-nav', '1');
    b.textContent = 'تقدمي';
    b.addEventListener('click', function () { click(); go('#/' + ROUTE); });
    nav.appendChild(b);
  }

  function syncNav() {
    var b = navBtn();
    if (!b) return;
    var on = routeName() === ROUTE;
    b.classList.toggle('active', on);
    if (on) { try { b.scrollIntoView({ block: 'nearest', inline: 'center' }); } catch (e) {} }
  }

  /* ---------- كارت الرئيسية ---------- */
  function injectHomeCard() {
    if (routeName() !== 'home') return;
    var v = view();
    if (!v || v.querySelector('[data-xp-home]')) return;
    var li = levelInfo();
    var card = h('<section class="xp-home" data-xp-home="1">' +
      '<div class="xp-home-lvl">' + li.level + '</div>' +
      '<div class="xp-home-txt"><b>' + (window.I18N && I18N.t ? I18N.t('home.yourLevel') : 'مستواك') + ' ' + li.level + ' · ' + S.xp + ' XP</b>' +
      '<span>جلسة تمرين ١٥ دقيقة: لغز + درس + مباراة قصيرة</span></div>' +
      '<div class="xp-home-actions">' +
      '<button class="xp-btn sm" data-xp-start="1">جلسة ١٥ دقيقة</button>' +
      '<button class="xp-btn sm ghost" data-xp-open="1">تقدمي</button>' +
      '</div></section>');
    card.querySelector('[data-xp-start]').addEventListener('click', function () { click(); startSession(true); });
    card.querySelector('[data-xp-open]').addEventListener('click', function () { click(); go('#/' + ROUTE); });
    var modes = v.querySelector('.modes');
    if (modes && modes.parentNode) modes.parentNode.insertBefore(card, modes);
    else v.appendChild(card);
  }

  /* ---------- كروت الصفحة ---------- */
  function levelCard() {
    var li = levelInfo();
    return h('<div class="xp-card">' +
      '<h3><span class="xp-ico">★</span> خبرتك</h3>' +
      '<div class="xp-xpbar">' +
      '<div class="xp-xpbar-top"><span>المستوى <b>' + li.level + '</b></span>' +
      '<span>' + ltr(S.xp + ' XP') + ' · باقي ' + Math.max(0, li.next - S.xp) + ' للمستوى ' + (li.level + 1) + '</span></div>' +
      '<div class="xp-track"><i class="xp-fill" style="width:' + li.pct.toFixed(1) + '%"></i></div>' +
      '</div></div>');
  }

  function branchesCard() {
    var lvl = levelOf(S.xp);
    var rows = BRANCHES.map(function (b) {
      var xp = num(S.branches[b.id]);
      var nodes = nodeStates(b.id);
      var next = null;
      for (var i = 0; i < nodes.length; i++) if (!nodes[i].on) { next = nodes[i]; break; }
      var pct = next ? clamp(xp / next.need * 100, 0, 100) : 100;
      return '<div class="xp-branch">' +
        '<div class="xp-branch-top"><span class="xp-glyph">' + b.glyph + '</span>' + b.name + '</div>' +
        '<div class="xp-branch-xp"><span>' + ltr(xp + ' XP') + '</span><span>' + (next ? (nodes.filter(function (n) { return n.on; }).length + '/٦') : '٦/٦') + '</span></div>' +
        '<div class="xp-track"><i class="xp-fill" style="width:' + pct.toFixed(1) + '%"></i></div>' +
        '<div class="xp-need">' + (next ? (next.missing ? '<span>ناقصك</span> <b>' + esc(next.missing.replace('ناقصك ', '')) + '</b> <span>لـ</span> «<span>' + esc(next.name) + '</span>»' : '') : '<span>الفرع كامل ✓</span>') + '</div>' +
        '</div>';
    }).join('');
    return h('<div class="xp-card"><h3><span class="xp-ico">✦</span> الفروع — إيه اللي ناقصك</h3>' +
      '<div class="xp-branches">' + rows + '</div></div>');
  }

  function treeCard() {
    var cols = BRANCHES.map(function (b) {
      var nodes = nodeStates(b.id);
      var onN = nodes.filter(function (n) { return n.on; }).length;
      var body = nodes.map(function (n) {
        var cls = 'xp-node' + (n.on ? ' is-on' : (n.next ? ' is-next' : ''));
        var bar = n.on ? '' : '<span class="xp-nbar"><i style="width:' + n.pct.toFixed(0) + '%"></i></span>';
        var req = n.on ? 'مفتوح' : (n.missing || ('محتاج ' + n.need + ' نقطة'));
        return '<div class="' + cls + '"><b>' + esc(n.name) + '</b>' + bar +
          '<span class="xp-nreq">' + esc(req) + '</span></div>';
      }).join('');
      return '<div class="xp-col"><div class="xp-col-head">' + b.glyph + ' ' + b.name +
        '<span>' + onN + ' من ٦ · ' + ltr(num(S.branches[b.id]) + ' XP') + '</span></div>' + body + '</div>';
    }).join('');
    return h('<div class="xp-card"><h3><span class="xp-ico">♞</span> شجرة المهارات</h3>' +
      '<p>كل عقدة بتفتح لما تجمع XP في فرعها وتوصل للمستوى المطلوب. اللي جاي بحدود دهبية.</p>' +
      '<div class="xp-tree">' + cols + '</div></div>');
  }

  function medalsCard() {
    var got = syncMedals();
    var cells = MEDALS.map(function (m) {
      var on = got.indexOf(m.id) >= 0;
      return '<div class="xp-medal' + (on ? ' on' : '') + '"><span class="xp-mglyph">' + m.glyph + '</span>' +
        '<b>' + m.name + '</b><span>' + (on ? 'اتحقق الأسبوع ده' : esc(m.need)) + '</span></div>';
    }).join('');
    return h('<div class="xp-card"><h3><span class="xp-ico">⚑</span> أوسمة الأسبوع</h3>' +
      '<div class="xp-medals">' + cells + '</div></div>');
  }

  function sessionCard() {
    var live = S.sess && !S.sess.done;
    var wk = weekStats();
    return h('<div class="xp-card">' +
      '<h3><span class="xp-ico">◆</span> جلسة تمرين ١٥ دقيقة</h3>' +
      '<p>بضغطة واحدة: لغز + درس + مباراة قصيرة، بمؤقت وشريط تقدم. الجلسة اللي بتخلصها بتتسجل في تقريرك.</p>' +
      '<button class="xp-btn big" data-xp-start="1">' + (live ? 'كمّل الجلسة الشغالة' : 'ابدأ جلسة ١٥ دقيقة') + '</button>' +
      '<div class="xp-stats" style="margin-top:10px">' +
      '<div class="xp-stat"><b>' + wk.sessions + '</b><span>جلسة الأسبوع</span></div>' +
      '<div class="xp-stat"><b>' + wk.xp + '</b><span>خبرة الأسبوع</span></div>' +
      '<div class="xp-stat"><b>' + wk.puzzles + '</b><span>لغز الأسبوع</span></div>' +
      '<div class="xp-stat"><b>' + wk.days + '</b><span>يوم لعب</span></div>' +
      '</div></div>');
  }

  function reportCard() {
    var list = S.sessions.slice(-8).reverse();
    var body = list.length ? list.map(function (s) {
      var d = new Date(num(s.ts));
      var ok = s.steps && s.steps.puzzle && s.steps.lesson && s.steps.match;
      return '<div class="xp-branch" style="gap:4px"><div class="xp-branch-top">' +
        '<span class="xp-glyph">' + (ok ? '✓' : '·') + '</span>' +
        (d.getDate() + '/' + (d.getMonth() + 1)) + ' — ' + Math.round(num(s.used) / 60) + ' دقيقة</div>' +
        '<div class="xp-branch-xp"><span>' + (ok ? 'جلسة كاملة' : 'جلسة جزئية') + '</span><span>' + ltr('+' + num(s.xp) + ' XP') + '</span></div></div>';
    }).join('') : '<p>لسه مفيش جلسات. ابدأ أول جلسة من فوق.</p>';
    return h('<div class="xp-card"><h3><span class="xp-ico">●</span> تقرير الجلسات</h3>' +
      '<div class="xp-branches">' + body + '</div></div>');
  }

  /* ---------- الشهادة ---------- */
  function certNumbers() {
    var hist = historyAll(), games = 0, wins = 0;
    for (var i = 0; i < hist.length; i++) {
      var r = hist[i];
      if (!r || r.mode === 'imported') continue;
      games++;
      if (r.outcome === 'win' || r.outcome === 'white') wins++;
    }
    var done = learnDone();
    return {
      level: levelOf(S.xp), xp: S.xp,
      puzzles: puzzleCount(), games: games, wins: wins,
      lessons: Object.keys(done).length,
      sessions: S.sessions.filter(function (s) { return s && s.steps && s.steps.puzzle && s.steps.lesson && s.steps.match; }).length,
      acc: Math.round(num(S.best.acc)),
      medals: arr(S.medals[weekKey()]).length
    };
  }

  function serial(n) {
    var d = new Date();
    var s = 'S7-' + d.getFullYear() + '-' + p2(n.level) + '-' + (1000 + (S.xp * 7 + n.games * 13 + d.getDate()) % 9000);
    return s;
  }

  function certHtml(name, n) {
    var d = new Date();
    var dateTxt = d.getDate() + '/' + (d.getMonth() + 1) + '/' + d.getFullYear();
    var cells = [
      [n.level, 'المستوى'], [n.xp, 'إجمالي الخبرة'], [n.puzzles, 'لغز محلول'],
      [n.games, 'مباراة'], [n.wins, 'فوز'], [n.lessons, 'درس'],
      [n.sessions, 'جلسة كاملة'], [n.medals, 'وسام الأسبوع']
    ].map(function (c) {
      return '<div class="xp-cert-cell"><b>' + c[0] + '</b><span>' + c[1] + '</span></div>';
    }).join('');
    var branches = BRANCHES.map(function (b) {
      return '<div class="xp-cert-cell"><b>' + num(S.branches[b.id]) + '</b><span>' + b.name + '</span></div>';
    }).join('');
    return '<div class="xp-cert" id="xpCert">' +
      '<div class="xp-cert-brand">شطرنج — إعداد Shab7maser</div>' +
      '<h2>شهادة إنجاز</h2>' +
      '<div class="xp-cert-line">بتشهد إن</div>' +
      '<div class="xp-cert-name">' + esc(name || PHRASE('لاعب شطرنج')) + '</div>' +
      '<div class="xp-cert-line">كمّل رحلته على الموقع ووصل للمستوى ' + n.level + ' بـ ' + n.xp + ' نقطة خبرة</div>' +
      '<div class="xp-cert-grid">' + cells + '</div>' +
      '<div class="xp-cert-line" style="margin-top:6px">الفروع</div>' +
      '<div class="xp-cert-grid">' + branches + '</div>' +
      '<div class="xp-cert-seal">♞</div>' +
      '<div class="xp-cert-foot"><span>التاريخ: ' + dateTxt + '</span><span>رقم الشهادة: ' + serial(n) + '</span></div>' +
      '</div>';
  }

  function certCard() {
    var name = S.cert.name || playerName() || '';
    var n = certNumbers();
    var wrap = h('<div class="xp-card"><h3><span class="xp-ico">♛</span> شهادة إنجاز</h3>' +
      '<p>اسمك وتاريخك وأرقامك. اطبعها أو احفظها PDF من نافذة الطباعة.</p>' +
      '<div class="xp-cert-tools"><label class="xp-field">الاسم على الشهادة' +
      '<input type="text" id="xpName" maxlength="40" value="' + esc(name) + '" placeholder="اكتب اسمك"></label></div>' +
      '<div class="xp-ov-actions" style="margin-top:10px">' +
      '<button class="xp-btn" id="xpPrint">اطبع / احفظ PDF</button>' +
      '<button class="xp-btn ghost" id="xpSaveName">احفظ الاسم</button></div>' +
      '<div class="xp-cert-wrap" style="margin-top:14px" id="xpCertBox">' + certHtml(name, n) + '</div></div>');

    var input = wrap.querySelector('#xpName');
    function redraw() {
      wrap.querySelector('#xpCertBox').innerHTML = certHtml(input.value, certNumbers());
    }
    input.addEventListener('input', function () {
      S.cert.name = input.value.slice(0, 40);
      redraw();
    });
    input.addEventListener('change', function () { save(); });
    wrap.querySelector('#xpSaveName').addEventListener('click', function () {
      click();
      S.cert.name = input.value.slice(0, 40);
      save();
      toast('اتحفظ الاسم على الشهادة');
    });
    wrap.querySelector('#xpPrint').addEventListener('click', function () { printCert(input.value); });
    return wrap;
  }

  function printCert(name) {
    click();
    var host = document.getElementById('xpPrintHost');
    if (!host) {
      host = document.createElement('div');
      host.id = 'xpPrintHost';
      document.body.appendChild(host);
    }
    host.innerHTML = certHtml(name, certNumbers());
    document.body.classList.add('xp-printing');
    function done() {
      document.body.classList.remove('xp-printing');
      window.removeEventListener('afterprint', done);
    }
    window.addEventListener('afterprint', done);
    try { window.print(); } catch (e) { done(); toast('الطباعة مش متاحة هنا — جرّب من المتصفح'); }
    setTimeout(done, 4000);
  }

  /* ---------- تركيب الصفحة ---------- */
  function panelFor(tab) {
    var box = h('<div class="xp-panel" data-tab="' + tab + '"></div>');
    if (tab === 'me') {
      box.appendChild(levelCard());
      box.appendChild(sessionCard());
      box.appendChild(branchesCard());
      box.appendChild(medalsCard());
      box.appendChild(reportCard());
    } else if (tab === 'tree') {
      box.appendChild(treeCard());
    } else {
      box.appendChild(certCard());
    }
    return box;
  }

  function renderPage() {
    var li = levelInfo();
    var page = h('<div class="page xp-page">' +
      '<div class="xp-head">' +
      '<div class="xp-lvl"><b>' + li.level + '</b><span>مستوى</span></div>' +
      '<div class="xp-head-txt"><h1 class="xp-title">تقدمي وشجرة المهارات</h1>' +
      '<p class="xp-sub">' + ltr(S.xp + ' XP') + ' · ' + BRANCHES.length + ' فروع · جلسة تمرين ١٥ دقيقة · شهادة إنجاز</p></div>' +
      '</div>' +
      '<div class="xp-tabs">' +
      '<button class="xp-tab' + (TAB === 'me' ? ' on' : '') + '" data-tab-btn="me">نظرة عامة</button>' +
      '<button class="xp-tab' + (TAB === 'tree' ? ' on' : '') + '" data-tab-btn="tree">شجرة المهارات</button>' +
      '<button class="xp-tab' + (TAB === 'cert' ? ' on' : '') + '" data-tab-btn="cert">الشهادة</button>' +
      '</div>' +
      '<div class="xp-panels"></div>' +
      '</div>');
    var panels = page.querySelector('.xp-panels');
    panels.appendChild(panelFor(TAB));

    page.querySelectorAll('[data-tab-btn]').forEach(function (b) {
      b.addEventListener('click', function () {
        click();
        TAB = b.dataset.tabBtn;
        page.querySelectorAll('[data-tab-btn]').forEach(function (x) { x.classList.toggle('on', x === b); });
        panels.innerHTML = '';
        panels.appendChild(panelFor(TAB));
        bindPanel(panels);
      });
    });
    bindPanel(page);
    return page;
  }

  function bindPanel(root) {
    root.querySelectorAll('[data-xp-start]').forEach(function (b) {
      if (b.__xpBound) return;
      b.__xpBound = 1;
      b.addEventListener('click', function () { click(); startSession(true); });
    });
  }

  function mount() {
    var v = view();
    if (!v) return;
    v.innerHTML = '';
    v.appendChild(renderPage());
  }

  /* تحديث حي من غير ما نلمس مربع كتابة شغال */
  function refreshLive() {
    if (routeName() !== ROUTE) return;
    var v = view();
    if (!v || !v.querySelector('.xp-page')) return;
    var ae = document.activeElement;
    if (ae && ae.tagName === 'INPUT' && v.contains(ae)) return;
    var scroll = window.pageYOffset || 0;
    var box = v.querySelector('.xp-panels');
    if (!box) return;
    box.innerHTML = '';
    box.appendChild(panelFor(TAB));
    bindPanel(box);
    var head = v.querySelector('.xp-lvl b');
    if (head) head.textContent = levelInfo().level;
    var sub = v.querySelector('.xp-sub');
    if (sub) sub.textContent = ltr(S.xp + ' XP') + ' · ' + BRANCHES.length + ' فروع · جلسة تمرين ١٥ دقيقة · شهادة إنجاز';
    if (Math.abs((window.pageYOffset || 0) - scroll) > 4) window.scrollTo(0, scroll);
  }

  /* ========================================================================
     جلسة التمرين ١٥ دقيقة
     ====================================================================== */
  function nowMs() { return Date.now(); }

  function newSession() {
    return {
      start: nowMs(), ends: nowMs() + SESSION_SEC * 1000,
      used: 0, done: 0, xp: 0, ok: 0,
      steps: { puzzle: 0, lesson: 0, match: 0 },
      opened: { puzzle: 0, lesson: 0, match: 0 }
    };
  }

  function sessionLive() { return !!(S.sess && !S.sess.done); }

  function stepsDone() {
    if (!S.sess) return 0;
    var s = S.sess.steps;
    return (s.puzzle ? 1 : 0) + (s.lesson ? 1 : 0) + (s.match ? 1 : 0);
  }

  function startSession(openFirst) {
    if (sessionLive()) {
      attachBar();
      if (openFirst) openPuzzleStep();
      return;
    }
    S.sess = newSession();
    save();
    attachBar();
    startClock();
    toast('جلسة ١٥ دقيقة بدأت — لغز، بعدها درس، بعدها مباراة قصيرة');
    if (openFirst) openPuzzleStep();
  }

  function endSession(ok) {
    if (!S.sess) return;
    var s = S.sess;
    s.done = nowMs();
    s.used = Math.round((s.done - num(s.start)) / 1000);
    s.ok = ok ? 1 : 0;
    var bonus = 0;
    if (ok) bonus = XP.session;
    s.xp = num(s.xp) + bonus;
    if (bonus) addPlain('accuracy', bonus, 'مكافأة الجلسة');
    S.sessions.push({ ts: s.start, used: s.used, steps: s.steps, xp: num(s.xp), ok: s.ok ? 1 : 0 });
    if (S.sessions.length > 80) S.sessions = S.sessions.slice(-80);
    save();
    stopClock();
    removeBar();
    syncMedals();
    if (ok) {
      summaryModal(true, s);
    } else {
      toast('خلص الوقت — الجلسة اتسجلت جزئيًا (' + stepsDone() + '/٣)');
    }
    refreshLive();
  }

  /* كل خطوة بتخلص بتسجل نفسها */
  function sessionNote(kind) {
    if (!sessionLive()) return;
    var map = { daily: 'puzzle', puzzle: 'puzzle', lesson: 'lesson', match: 'match', speed: 'match' };
    var step = map[kind];
    if (!step) return;
    if (S.sess.steps[step]) return;
    S.sess.steps[step] = 1;
    S.sess.xp = num(S.sess.xp) + XP.sessionStep;
    save();
    var b = step === 'puzzle' ? 'tactics' : (step === 'lesson' ? 'accuracy' : 'speed');
    addPlain(b, XP.sessionStep, 'خطوة في الجلسة');
    renderBar();
    if (stepsDone() >= 3) endSession(true);
  }

  function tickSession() {
    if (!sessionLive()) { if (document.getElementById('xpBar')) removeBar(); return; }
    if (nowMs() > num(S.sess.ends)) {
      endSession(false);
      return;
    }
    var c = document.getElementById('xpClock');
    if (c) {
      var left = Math.max(0, Math.round((num(S.sess.ends) - nowMs()) / 1000));
      c.textContent = p2(Math.floor(left / 60)) + ':' + p2(left % 60);
      c.classList.toggle('low', left <= 120);
    }
  }

  var clockTimer = null;
  function startClock() {
    if (clockTimer) return;
    clockTimer = setInterval(tickSession, 1000);
  }
  function stopClock() {
    if (clockTimer) { clearInterval(clockTimer); clockTimer = null; }
  }

  /* ---------- الشريط ---------- */
  function barHtml() {
    var s = S.sess || { steps: {} };
    function cls(k) { return 'xp-step' + (s.steps && s.steps[k] ? ' done' : ''); }
    return '<button class="xp-bar-x" id="xpBarX" aria-label="إغلاق">×</button>' +
      '<div class="xp-bar-top"><span class="xp-bar-title">جلسة ١٥ دقيقة</span>' +
      '<span class="xp-clock" id="xpClock">15:00</span>' +
      '<span class="xp-clock" id="xpSteps">' + stepsDone() + '/٣</span></div>' +
      '<div class="xp-bar-steps">' +
      '<button class="' + cls('puzzle') + '" data-xp-step="puzzle">' + (s.steps && s.steps.puzzle ? '✓ ' : '') + 'لغز</button>' +
      '<button class="' + cls('lesson') + '" data-xp-step="lesson">' + (s.steps && s.steps.lesson ? '✓ ' : '') + 'درس</button>' +
      '<button class="' + cls('match') + '" data-xp-step="match">' + (s.steps && s.steps.match ? '✓ ' : '') + 'مباراة</button>' +
      '</div>' +
      '<div class="xp-bar-prog"><i id="xpBarFill" style="width:' + (stepsDone() / 3 * 100) + '%"></i></div>';
  }

  function buildBar() {
    var bar = document.createElement('div');
    bar.className = 'xp-bar';
    bar.id = 'xpBar';
    bar.innerHTML = barHtml();
    bindBar(bar);
    return bar;
  }

  function bindBar(bar) {
    var x = bar.querySelector('#xpBarX');
    if (x) x.addEventListener('click', function () {
      click();
      if (sessionLive() && !confirm('تسيب الجلسة؟ هتتسجل جزئيًا.')) return;
      endSession(false);
    });
    bar.querySelectorAll('[data-xp-step]').forEach(function (b) {
      b.addEventListener('click', function () {
        click();
        var k = b.dataset.xpStep;
        if (k === 'puzzle') openPuzzleStep();
        else if (k === 'lesson') goLesson();
        else goMatch();
      });
    });
  }

  function attachBar() {
    if (!sessionLive()) { removeBar(); return; }
    if (document.getElementById('xpBar')) return;
    if (!document.body) return;
    document.body.appendChild(buildBar());
    startClock();
  }

  function renderBar() {
    var bar = document.getElementById('xpBar');
    if (!bar || !S.sess) return;
    bar.innerHTML = barHtml();
    bindBar(bar);
  }

  function removeBar() {
    var bar = document.getElementById('xpBar');
    if (bar && bar.parentNode) bar.parentNode.removeChild(bar);
  }

  /* ---------- الخطوة ٢: درس ---------- */
  function goLesson() {
    var id = 1;
    try {
      var p = window.Learn && Learn.progress ? Learn.progress() : null;
      if (p && p.next) id = p.next;
      else if (p && p.total && p.done >= p.total) id = p.total;
    } catch (e) {}
    toast('الدرس: كمّله للآخر وبعدها نرجع للجلسة');
    go('#/learn/' + id);
    setTimeout(attachBar, 400);
  }

  /* ---------- الخطوة ٣: مباراة قصيرة ---------- */
  function goMatch() {
    var Play = window.Play;
    if (!Play) { toast('المباراة مش جاهزة دلوقتي'); return; }
    try {
      Play.pending = {
        mode: 'open', level: 1, playerColor: 'w',
        clock: { base: 180, inc: 2 },
        takebacks: (window.Engine && Engine.takebacksFor) ? Engine.takebacksFor(1) : 2,
        session: 1
      };
      go('#/game/open');
      toast('مباراة قصيرة: ٣ دقايق + ٢ ثانية للنقلة');
      setTimeout(attachBar, 400);
    } catch (e) { toast('مش عارف أبدأ المباراة'); }
  }

  /* ---------- ملخص الجلسة ---------- */
  function summaryModal(ok, s) {
    var body = '<p>' + (ok ? 'تمام! خلّصت الجلسة كاملة في ' + Math.round(num(s.used) / 60) + ' دقيقة.' : 'الوقت خلص.') + '</p>' +
      '<p>الخطوات: ' + stepsDone() + '/٣ · XP الجلسة: +' + num(s.xp) + '</p>';
    if (window.App && App.modal) {
      App.modal({
        title: ok ? 'جلسة كاملة' : 'خلص الوقت',
        html: body,
        actions: [
          { label: 'شوف تقدمي', kind: 'primary', onClick: function () { go('#/' + ROUTE); } },
          { label: 'تمام', kind: 'ghost' }
        ]
      });
    }
  }

  /* ========================================================================
     لغز الجلسة: رقعة صغيرة بأدوات الموقع نفسها (Chess + PIECE_SVG)
     ====================================================================== */
  var FILES = 'abcdefgh';
  var GLYPH = { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' };

  function pieceStyle() {
    try { return String(Store.get('pieceStyle') || 'classic'); } catch (e) { return 'classic'; }
  }

  function pieceSvg(ch) {
    var key = (ch === ch.toUpperCase() ? 'w' : 'b') + ch.toUpperCase();
    var body = window.PIECE_SVG ? window.PIECE_SVG[key] : '';
    /* الرسومات بتختار الطقم من data-ps — من غيره كل الطقم بيتعرض فوق بعضه */
    if (body) return '<svg viewBox="0 0 45 45" data-ps="' + esc(pieceStyle()) + '" aria-hidden="true">' + body + '</svg>';
    var white = ch === ch.toUpperCase();
    return '<span class="xp-g" style="color:' + (white ? '#f8fafc' : '#111827') + '">' + (GLYPH[ch.toLowerCase()] || '') + '</span>';
  }

  function boardMap(chess) {
    var out = {};
    var rows = chess.board();
    for (var r = 0; r < 8; r++) {
      for (var f = 0; f < 8; f++) {
        var p = rows[r][f];
        if (p) out[FILES[f] + (8 - r)] = (p.color === 'w' ? p.type.toUpperCase() : p.type);
      }
    }
    return out;
  }

  function pickPuzzle() {
    var data = window.PUZZLES;
    if (!data) return null;
    var pool = [];
    ['mate1', 'mate2'].forEach(function (sec) {
      var list = arr(data[sec]);
      for (var i = 0; i < list.length; i++) {
        var p = list[i];
        if (p && p[0] && arr(p[1]).length) pool.push({ fen: p[0], line: p[1], side: p[3] || 'w' });
      }
    });
    if (!pool.length) return null;
    /* نفضل لغز لسه محلولش في التدريب */
    var fresh = pool.filter(function (p) { try { return !Store.puzzleSolved('sess:' + p.fen); } catch (e) { return true; } });
    var use = (fresh.length ? fresh : pool);
    return use[Math.floor(Math.random() * use.length)];
  }

  function openPuzzleStep() {
    if (!window.Chess) { toast('محرك الشطرنج مش جاهز'); return; }
    if (!window.PUZZLES && window.Training && Training.load) {
      toast('بجهز اللغز…');
      Training.load().then(function () { setTimeout(openPuzzleStep, 120); }, function () { toast('ملف الألغاز مش موجود'); });
      return;
    }
    var p = pickPuzzle();
    if (!p) { toast('مفيش ألغاز متاحة'); return; }
    if (S.sess && S.sess.opened) S.sess.opened.puzzle = 1;

    var chess;
    try { chess = new window.Chess(p.fen); } catch (e) { toast('اللغز مش راضي يفتح'); return; }
    var line = p.line.slice(), idx = 0, sel = null, wrong = 0, solved = false;

    var ov = h('<div class="xp-ov"><div class="xp-sheet">' +
      '<h3>لغز الجلسة</h3>' +
      '<p id="xpPzMsg">' + (p.side === 'w' ? 'دور الأبيض' : 'دور الأسود') + ' — إيه أحسن نقلة؟</p>' +
      '<div class="xp-board" id="xpBoard"></div>' +
      '<div class="xp-ov-actions">' +
      '<button class="xp-btn sm" id="xpHint">تلميح</button>' +
      '<button class="xp-btn sm ghost" id="xpClose">بعدين</button>' +
      '</div></div></div>');
    document.body.appendChild(ov);
    requestAnimationFrame(function () { ov.classList.add('in'); });

    var board = ov.querySelector('#xpBoard');
    var msg = ov.querySelector('#xpPzMsg');
    var flipped = chess.turn() === 'b';

    function draw() {
      var map = boardMap(chess);
      var cells = [];
      var ranks = flipped ? [1, 2, 3, 4, 5, 6, 7, 8] : [8, 7, 6, 5, 4, 3, 2, 1];
      var files = flipped ? ['h', 'g', 'f', 'e', 'd', 'c', 'b', 'a'] : ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
      for (var i = 0; i < 8; i++) {
        for (var j = 0; j < 8; j++) {
          var sq = files[j] + ranks[i];
          var light = (j + ranks[i] % 2) % 2 === 0;
          var ch = map[sq] || '';
          var cls = 'xp-sq ' + (light ? 'l' : 'd');
          if (sel === sq) cls += ' sel';
          cells.push('<div class="' + cls + '" data-sq="' + sq + '">' + (ch ? pieceSvg(ch) : '') + '</div>');
        }
      }
      board.innerHTML = cells.join('');
      board.querySelectorAll('[data-sq]').forEach(function (c) {
        c.addEventListener('click', function () { tap(c.dataset.sq, c); });
      });
      markTargets();
    }

    function markTargets() {
      if (!sel) return;
      var moves = [];
      try { moves = chess.moves({ square: sel, verbose: true }) || []; } catch (e) { moves = []; }
      for (var i = 0; i < moves.length; i++) {
        var c = board.querySelector('[data-sq="' + moves[i].to + '"]');
        if (c) { c.classList.add('mv'); if (moves[i].captured) c.classList.add('has'); }
      }
    }

    function tap(sq, cell) {
      if (solved) return;
      var piece = null;
      try { piece = chess.get(sq); } catch (e) { piece = null; }
      if (sel && sq !== sel) {
        var moved = null;
        try { moved = chess.move({ from: sel, to: sq, promotion: 'q' }); } catch (e) { moved = null; }
        if (moved) {
          var uci = moved.from + moved.to + (moved.promotion || '');
          var want = String(line[idx] || '');
          var wantUci = want.length >= 4 ? want : '';
          if (wantUci && (wantUci === uci || wantUci.slice(0, 4) === moved.from + moved.to)) {
            idx++;
            sel = null;
            cell.classList.add('good');
            if (idx >= line.length) { done(); return; }
            /* رد الخصم */
            var reply = String(line[idx] || '');
            setTimeout(function () {
              try { chess.move({ from: reply.slice(0, 2), to: reply.slice(2, 4), promotion: reply[4] || 'q' }); } catch (e) {}
              idx++;
              if (idx >= line.length) { done(); return; }
              draw();
            }, 320);
            msg.textContent = 'صح — كمّل';
            draw();
            return;
          }
          /* غلط: نرجع النقلة */
          try { chess.undo(); } catch (e) {}
          wrong++;
          cell.classList.add('bad');
          setTimeout(function () { cell.classList.remove('bad'); }, 320);
          msg.textContent = 'مش أحسن نقلة — جرّب تاني';
          sel = null;
          draw();
          return;
        }
        sel = null;
        draw();
        return;
      }
      if (piece && piece.color === chess.turn()) {
        sel = (sel === sq ? null : sq);
        draw();
      } else {
        sel = null;
        draw();
      }
    }

    function done() {
      solved = true;
      msg.textContent = 'تمام! اللغز اتحل ✓';
      board.querySelectorAll('.xp-sq').forEach(function (c) { c.classList.remove('mv', 'sel'); });
      try { Store.solvePuzzle('sess:' + p.fen); } catch (e) {}
      var gained = wrong === 0 ? 15 : (wrong <= 2 ? 10 : 6);
      addXp('tactics', gained, 'sesspz:' + p.fen, 'لغز الجلسة');
      sessionNote('puzzle');
      setTimeout(function () {
        close();
        if (sessionLive()) {
          var next = stepsDone() < 3 ? 'اللي بعده: الدرس' : '';
          if (next) toast(next);
        }
      }, 900);
    }

    function close() {
      ov.classList.remove('in');
      setTimeout(function () { if (ov.parentNode) ov.parentNode.removeChild(ov); }, 200);
      attachBar();
    }

    ov.querySelector('#xpHint').addEventListener('click', function () {
      click();
      msg.textContent = 'تلميح: دوّر على كش مالوش هروب، أو نقلة بتكسب قطعة.';
    });
    ov.querySelector('#xpClose').addEventListener('click', function () { click(); close(); });
    ov.addEventListener('click', function (e) { if (e.target === ov) close(); });
    draw();
  }

  /* ========================================================================
     التشغيل
     ====================================================================== */
  var bootTries = 0;
  function boot() {
    bootTries++;
    var ok = false;
    try { ok = installHooks(); } catch (e) { if (window.console) console.warn('xptree hooks', e); }
    injectNav();
    syncNav();
    attachBar();
    startWatch();
    if (routeName() === ROUTE) {
      var v = view();
      if (v && !v.querySelector('.xp-page')) mount();
    } else {
      injectHomeCard();
    }
    /* لو App لسه مش موجود، نعيد المحاولة كام مرة */
    if (!ok && bootTries < 40) setTimeout(boot, 250);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  setTimeout(boot, 300);
  setTimeout(boot, 900);
  window.addEventListener('hashchange', function () { boot(); });
  window.addEventListener('load', function () { setTimeout(boot, 200); });

  /* واجهة صغيرة للاختبار والتكامل */
  window.XPTree = {
    route: ROUTE,
    add: addXp,
    level: levelInfo,
    state: function () { return S; },
    nodes: nodeStates,
    week: weekStats,
    startSession: startSession,
    session: function () { return S.sess; },
    note: sessionNote,
    openPuzzle: openPuzzleStep,
    print: function () { printCert(S.cert.name || playerName()); },
    reload: function () { load(); refreshLive(); }
  };
})();
