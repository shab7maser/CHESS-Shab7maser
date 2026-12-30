/* «نسخة احتياطية» — تصدير واستيراد كل تقدم اللاعب في ملف JSON واحد، عشان
   ينقل بين اللابتوب والموبايل من غير ما يخسر حاجة.
   الملف مستقل: بيلف App.render وقت التشغيل (زي js/sharecard.js) وبيحط بانل
   في صفحة الإعدادات (#/settings). مفيش أي ملف تاني بيتلمس غير سطر الـ link
   وسطر الـ script في index.html و PRECACHE في sw.js.

   اللي بيتصدّر:
   - كل مفاتيح window.Store (نقط، أوسمة، ستريك، مهام، بطولة، تقدم المراحل،
     ألغاز، سجل المباريات، الإعدادات، الاسم، ستايل الرقعة والقطع...) عن طريق
     Store.all().
   - المفاتيح اللي الموقع بيحفظها لوحدها في localStorage (نهايات اللعب،
     اتعلم، الفتحات، مهام اليوم، لغز اليوم، الشرح الأول، صوت القارئ، دفتر
     الصحاب) زي ما هي بالظبط.
   اللي مش بيتصدّر: جلسة مباراة الأونلاين الشغالة (shab7maser_online_v2) —
   دي حالة لحظية مش تقدم. */
(function () {
  'use strict';

  var APP_VERSION = 'shab7maser-chess-v62';
  var KIND = 'backup';
  var STORE_KEY = 'shab7maser_chess_v1';

  /* المفاتيح اللي الموقع بيحفظها في localStorage لوحده (كلها تقدم أو إعدادات
     بتاعة اللاعب). جلسة الأونلاين وأعلام الـ PWA مش هنا عن قصد. */
  var LOCAL_KEYS = {
    shab7maser_endgames_v1: 1,   // نهايات اللعب: {done:{id:1}}
    shab7maser_learn_v1: 1,      // دروس اتعلم: {done:{n:1}}
    shab7maser_openings_v1: 1,   // الفتحات: {done:{id:1}}
    shab7maser_quests_v1: 1,     // مهام اليوم: {day, base, claimed, bonus}
    shab7maser_puzzle_v1: 1,     // لغز اليوم: {solved:{}, streak, last}
    shab7maser_tutorial_v1: 1,   // الشرح الأول: {asked, done}
    shab7maser_onboard_v1: 1,    // إعداد أول مرة: '1'
    shab7maser_feedback_v1: 1,   // صوت قراءة الملاحظات: {on, voice, voiceURI}
    shab7maser_friends_v1: 1,    // دفتر الصحاب: {uid, friends:{}}
    shab7maser_spots_v1: 1,      // «مواقفي»: [{fen, title, ts, ...}]
    shab7maser_plan_v1: 1        // «خطة الأسبوع»: {v, week, tasks:[...]}
  };

  /* الإعدادات: في الدمج بتتاخد من الملف زي ما هي */
  var SETTINGS = ['lang', 'playerName', 'theme', 'sound', 'volume', 'music', 'musicTrack',
    'musicVolume', 'muted', 'haptics', 'themeMode', 'themeRandom', 'botLevel', 'coords',
    'stageClock', 'openClock', 'friendClock', 'friendInc', 'inc', 'logo', 'pieceStyle',
    'boardStyle', 'motion', 'seenIntro', 'analysisDepth', 'analysisLevel', 'sfxMix', 'voiceVolume', 'pageBg',
    'labOrient', 'labMode'];

  /* ---------------- أدوات صغيرة ---------------- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function h(html) {
    var d = document.createElement('div');
    d.innerHTML = html.trim();
    return d.firstElementChild;
  }
  function clone(o) {
    try { return JSON.parse(JSON.stringify(o)); } catch (e) { return null; }
  }
  function has(o, k) { return !!o && Object.prototype.hasOwnProperty.call(o, k); }
  function isObj(v) { return !!v && typeof v === 'object' && !Array.isArray(v); }
  function isArr(v) { return Object.prototype.toString.call(v) === '[object Array]'; }
  function numOf(v, d) { var n = Number(v); return (isFinite(n) && v !== null && v !== '') ? n : d; }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function click() { if (window.Sound) { try { window.Sound.click(); } catch (e) {} } }
  function toast(m) { if (window.App && App.toast) { try { App.toast(m); } catch (e) {} } }
  function storeGet(k) { try { return window.Store ? Store.get(k) : undefined; } catch (e) { return undefined; } }
  function storeSet(k, v) { try { window.Store.set(k, v); return true; } catch (e) { return false; } }
  function storePatch(o) { try { window.Store.patch(o); return true; } catch (e) { return false; } }

  function ymd(d) {
    d = d || new Date();
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }
  function dateText(ts) {
    var d = (ts instanceof Date) ? ts : new Date(ts);
    if (!d || isNaN(d.getTime())) return '';
    return pad2(d.getDate()) + '/' + pad2(d.getMonth() + 1) + '/' + d.getFullYear();
  }

  /* ---------------- النقط والأوسمة الحالية ---------------- */
  function curPoints() {
    try { return window.Points ? Points.get() : numOf(storeGet('points'), 1000); }
    catch (e) { return numOf(storeGet('points'), 1000); }
  }
  function curGames() {
    try { return (window.History ? History.all().length : (isArr(storeGet('history')) ? storeGet('history').length : 0)); }
    catch (e) { return 0; }
  }
  function curBadges() {
    var b = storeGet('badges');
    return isObj(b) ? Object.keys(b).length : 0;
  }

  /* ---------------- قراءة المفاتيح المحلية ---------------- */
  function readLocal() {
    var out = {};
    Object.keys(LOCAL_KEYS).forEach(function (k) {
      try {
        var raw = localStorage.getItem(k);
        if (raw !== null) out[k] = raw;      // السلسلة زي ما هي — '1' تفضل '1'
      } catch (e) {}
    });
    return out;
  }
  function parseLocal(raw) {
    if (typeof raw !== 'string') return null;
    if (raw === '1' || raw === '0') return raw;
    try { return JSON.parse(raw); } catch (e) { return null; }
  }

  /* ---------------- التصدير ---------------- */
  function buildPayload() {
    var store = clone(window.Store ? Store.all() : {}) || {};
    var now = new Date();
    return {
      app: 'shab7maser-chess',
      kind: KIND,
      v: 2,
      appVersion: APP_VERSION,
      exportedAt: now.toISOString(),
      date: ymd(now),
      player: String(storeGet('playerName') || ''),
      counts: {
        points: curPoints(),
        games: curGames(),
        badges: curBadges(),
        stages: (function () { try { return Store.stagesDone(); } catch (e) { return 0; } })(),
        puzzles: (function () { try { return Store.puzzlesSolved(); } catch (e) { return 0; } })()
      },
      store: store,
      local: readLocal()
    };
  }

  function download(payload, name) {
    var blob = new Blob([JSON.stringify(payload)], { type: 'application/json' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = name;
    a.rel = 'noopener';
    document.body.appendChild(a);
    a.click();
    setTimeout(function () {
      URL.revokeObjectURL(url);
      if (a.parentNode) a.parentNode.removeChild(a);
    }, 1500);
  }

  function stamp() {
    var d = new Date();
    return ymd(d) + '-' + pad2(d.getHours()) + pad2(d.getMinutes());
  }

  function exportNow() {
    var payload = buildPayload();
    payload.store.lastBackup = Date.now();
    storeSet('lastBackup', payload.store.lastBackup);
    download(payload, 'shab7maser-backup-' + stamp() + '.json');
    toast('نزّلت النسخة');
    paintStats();
  }

  /* نسخة أمان قبل أي استيراد: حالة الجهاز دلوقتي زي ما هي */
  function safetyCopy() {
    var payload = buildPayload();
    download(payload, 'shab7maser-backup-' + stamp() + '-before-import.json');
    return stamp();
  }

  /* ---------------- فحص الملف ---------------- */
  /* بيرجع {ok:true, pack} أو {ok:false, msg} */
  function parseBackup(text) {
    var parsed;
    try { parsed = JSON.parse(String(text || '')); }
    catch (e) { return { ok: false, msg: 'الملف مش نسخة صحيحة — ده مش ملف JSON. اتأكد إنك اخترت ملف shab7maser-backup-…json.' }; }
    if (!isObj(parsed)) return { ok: false, msg: 'الملف مش نسخة احتياطية من الموقع.' };

    var store = null, local = {};
    if (parsed.kind === KIND && isObj(parsed.store)) {
      store = parsed.store;
      local = isObj(parsed.local) ? parsed.local : {};
    } else if (parsed.kind === KIND && isObj(parsed.data)) {
      // نسخة قديمة من صفحة «#/backup» القديمة: {kind:'backup', data:{...}}
      store = parsed.data;
    } else {
      return { ok: false, msg: 'الملف ده مش نسخة احتياطية من الموقع. النسخة الصح اسمها بيبدأ بـ shab7maser-backup.' };
    }

    // لازم يكون فيه تقدم مفهوم — مش مجرد ملف JSON فيه كلمة backup
    var known = ['points', 'pointsLog', 'history', 'progress', 'puzzles', 'badges', 'stats',
      'currentStage', 'playDays', 'unlocks', 'daily', 'streakBest', 'playerName'];
    var hits = 0;
    known.forEach(function (k) { if (has(store, k)) hits++; });
    var localHits = 0;
    Object.keys(local).forEach(function (k) { if (LOCAL_KEYS[k] && local[k] != null) localHits++; });
    if (!hits && !localHits) {
      return { ok: false, msg: 'الملف مفتوح بس مفيهوش أي تقدم — ممكن يكون تالف أو مش بتاع الموقع.' };
    }

    return {
      ok: true,
      pack: {
        store: store,
        local: local,
        exportedAt: parsed.exportedAt || parsed.at || null,
        appVersion: parsed.appVersion || (parsed.v ? 'v' + parsed.v : '')
      }
    };
  }

  function summaryOf(pack) {
    var s = pack.store || {};
    var hist = isArr(s.history) ? s.history.filter(function (r) { return r && typeof r === 'object'; }) : [];
    var badges = isObj(s.badges) ? Object.keys(s.badges).length : 0;
    var stages = isObj(s.progress) ? Object.keys(s.progress).length : 0;
    var puzzles = isObj(s.puzzles) ? Object.keys(s.puzzles).length : 0;
    var pts = has(s, 'points') ? numOf(s.points, null) : null;
    var when = pack.exportedAt ? dateText(pack.exportedAt) : '';
    var settings = 0;
    SETTINGS.forEach(function (k) { if (has(s, k)) settings++; });
    var spots = 0;
    try {
      var sp = parseLocal(pack.local && pack.local['shab7maser_spots_v1']);
      if (isArr(sp)) spots = sp.length;
    } catch (e) { spots = 0; }
    return {
      games: hist.length, badges: badges, stages: stages, puzzles: puzzles, points: pts,
      when: when, name: String(s.playerName || '').trim(), settings: settings, spots: spots
    };
  }

  /* ---------------- الدمج ---------------- */
  function unionMap(cur, file, keepEarliest) {
    var out = {};
    [cur, file].forEach(function (src) {
      if (!isObj(src)) return;
      Object.keys(src).forEach(function (k) {
        if (!has(out, k)) { out[k] = src[k]; return; }
        var a = numOf(out[k], null), b = numOf(src[k], null);
        if (a == null || b == null) return;
        out[k] = keepEarliest ? Math.min(a, b) : Math.max(a, b);
      });
    });
    return out;
  }
  function unionSet(cur, file) {
    var out = {};
    [cur, file].forEach(function (src) {
      if (!isObj(src)) return;
      Object.keys(src).forEach(function (k) { if (src[k]) out[k] = src[k]; });
    });
    return out;
  }
  /* دمج خرايط أرقام (نجوم المراحل، أيام اللعب): الأعلى بيكسب، والكلام ده
     بيمشي جوه الكائن كمان (أيام اللعب جواها {g,p,daily}) */
  function maxMap(cur, file) {
    function mergeVal(a, b) {
      var na = numOf(a, null), nb = numOf(b, null);
      if (na != null && nb != null) return Math.max(na, nb);
      if (isObj(a) && isObj(b)) {
        var m = {};
        Object.keys(a).concat(Object.keys(b)).forEach(function (f) {
          if (!has(m, f)) m[f] = has(a, f) ? a[f] : b[f];
          else if (has(a, f) && has(b, f)) m[f] = mergeVal(a[f], b[f]);
        });
        return m;
      }
      return b;
    }
    var out = {};
    [cur, file].forEach(function (src) {
      if (!isObj(src)) return;
      Object.keys(src).forEach(function (k) {
        if (!has(out, k)) { out[k] = src[k]; return; }
        out[k] = mergeVal(out[k], src[k]);
      });
    });
    return out;
  }
  function unionList(cur, file, idOf) {
    var seen = {}, out = [];
    [cur, file].forEach(function (src) {
      if (!isArr(src)) return;
      src.forEach(function (r) {
        if (!r || typeof r !== 'object') return;
        var id = idOf(r);
        if (seen[id]) return;
        seen[id] = 1;
        out.push(r);
      });
    });
    return out;
  }
  function histId(r) {
    if (r && r.id) return String(r.id);
    return 'ts' + numOf(r && r.ts, 0) + '|' + String((r && r.outcome) || '') + '|' + String((r && r.mode) || '') + '|' + String((r && r.moves ? r.moves.length : 0));
  }
  function laterOf(a, b) {
    // اللي اتعمل بعد ياخد الحالة (البطولة، اليوم، ...)
    var ta = numOf(a && (a.ts || a.week || a.lastDone), 0);
    var tb = numOf(b && (b.ts || b.week || b.lastDone), 0);
    return tb > ta ? b : a;
  }

  function mergeStore(cur, file) {
    var out = clone(cur) || {};

    // 1) الإعدادات من الملف
    SETTINGS.forEach(function (k) { if (has(file, k)) out[k] = clone(file[k]); });

    // 2) النقط: الأعلى
    if (has(file, 'points')) out.points = Math.max(curPoints(), numOf(file.points, 0));

    // 3) حركة النقط: اتحاد حسب الوقت
    if (has(file, 'pointsLog')) {
      var log = unionList(isArr(out.pointsLog) ? out.pointsLog : [], isArr(file.pointsLog) ? file.pointsLog : [],
        function (r) { return 'p' + numOf(r && r.ts, 0) + '|' + numOf(r && r.v, 0); });
      log.sort(function (a, b) { return numOf(a && a.ts, 0) - numOf(b && b.ts, 0); });
      out.pointsLog = log.slice(-300);
    }

    // 4) الأوسمة: اتحاد (وبنحفظ أول تاريخ فتح)
    if (has(file, 'badges')) out.badges = unionMap(isObj(out.badges) ? out.badges : {}, isObj(file.badges) ? file.badges : {}, true);

    // 5) نجوم المراحل: الأعلى لكل مرحلة
    if (has(file, 'progress')) out.progress = maxMap(isObj(out.progress) ? out.progress : {}, isObj(file.progress) ? file.progress : {});

    // 6) الألغاز المحلولة: اتحاد
    if (has(file, 'puzzles')) out.puzzles = unionSet(isObj(out.puzzles) ? out.puzzles : {}, isObj(file.puzzles) ? file.puzzles : {});

    // 7) السجل: اتحاد حسب id المباراة، الأحدث الأول
    if (has(file, 'history')) {
      var hist = unionList(isArr(out.history) ? out.history : [], isArr(file.history) ? file.history : [], histId);
      hist.sort(function (a, b) { return numOf(b && b.ts, 0) - numOf(a && a.ts, 0); });
      if (hist.length > 200) hist.length = 200;
      out.history = hist;
    }

    // 8) الإحصاءات: الأعلى لكل رقم
    if (has(file, 'stats')) {
      var cs = isObj(out.stats) ? out.stats : {}, fs = isObj(file.stats) ? file.stats : {};
      var st = {};
      Object.keys(cs).concat(Object.keys(fs)).forEach(function (k) {
        var a = numOf(cs[k], null), b = numOf(fs[k], null);
        if (a == null && b == null) { if (!has(st, k)) st[k] = has(fs, k) ? fs[k] : cs[k]; return; }
        st[k] = Math.max(a == null ? 0 : a, b == null ? 0 : b);
      });
      out.stats = st;
    }

    // 9) الستريك وتحدي اليوم
    if (has(file, 'daily')) {
      var cd = isObj(out.daily) ? out.daily : null, fd = isObj(file.daily) ? file.daily : null;
      var pick = laterOf(cd, fd);
      if (pick) {
        pick = clone(pick);
        pick.streak = Math.max(numOf(cd && cd.streak, 0), numOf(fd && fd.streak, 0));
        out.daily = pick;
      }
    }
    if (has(file, 'streakBest')) out.streakBest = Math.max(numOf(out.streakBest, 0), numOf(file.streakBest, 0));

    // 10) أيام اللعب: الأعلى لكل يوم
    if (has(file, 'playDays')) out.playDays = maxMap(isObj(out.playDays) ? out.playDays : {}, isObj(file.playDays) ? file.playDays : {});

    // 11) المشتريات والنجوم
    if (has(file, 'unlocks')) out.unlocks = unionSet(isObj(out.unlocks) ? out.unlocks : {}, isObj(file.unlocks) ? file.unlocks : {});
    if (has(file, 'starsSpent')) out.starsSpent = Math.max(numOf(out.starsSpent, 0), numOf(file.starsSpent, 0));
    if (has(file, 'earnedPoints')) out.earnedPoints = Math.max(numOf(out.earnedPoints, 0), numOf(file.earnedPoints, 0));

    // 12) تقييم كل نوع وقت: اتحاد المباريات المشوفة، وكل نوع ياخد اللي لعب أكتر
    if (has(file, 'timeRatings')) {
      var ct = isObj(out.timeRatings) ? out.timeRatings : { cats: {}, seen: {} };
      var ft = isObj(file.timeRatings) ? file.timeRatings : { cats: {}, seen: {} };
      var tr = { cats: clone(ct.cats || {}), seen: {} };
      Object.keys(ct.seen || {}).forEach(function (k) { tr.seen[k] = 1; });
      Object.keys(ft.seen || {}).forEach(function (k) { tr.seen[k] = 1; });
      Object.keys(ft.cats || {}).forEach(function (k) {
        var a = tr.cats[k], b = ft.cats[k];
        if (!a) { tr.cats[k] = clone(b); return; }
        if (numOf(b && b.n, 0) > numOf(a && a.n, 0)) tr.cats[k] = clone(b);
      });
      out.timeRatings = tr;
    }

    // 13) البطولات
    if (has(file, 'tournament')) out.tournament = laterOf(out.tournament, file.tournament);
    if (has(file, 'tournaments')) {
      var tlist = unionList(isArr(out.tournaments) ? out.tournaments : [], isArr(file.tournaments) ? file.tournaments : [],
        function (r) { return 't' + numOf(r && (r.ts || r.week), 0) + '|' + String((r && r.place) || ''); });
      tlist.sort(function (a, b) { return numOf(b && b.ts, 0) - numOf(a && a.ts, 0); });
      out.tournaments = tlist;
    }
    if (has(file, 'koTournament')) out.koTournament = laterOf(out.koTournament, file.koTournament);
    if (has(file, 'koHistory')) {
      var ko = unionList(isArr(out.koHistory) ? out.koHistory : [], isArr(file.koHistory) ? file.koHistory : [],
        function (r) { return 'k' + numOf(r && r.ts, 0) + '|' + String((r && r.place) || ''); });
      ko.sort(function (a, b) { return numOf(b && b.ts, 0) - numOf(a && a.ts, 0); });
      out.koHistory = ko;
    }

    // 14) مباراة شغالة على الجهاز: بنسيبها زي ما هي
    if (!out.savedGame && has(file, 'savedGame')) out.savedGame = clone(file.savedGame);
    if (has(file, 'lastBackup')) out.lastBackup = Math.max(numOf(out.lastBackup, 0), numOf(file.lastBackup, 0));

    // 15) أي مفتاح جديد مش في القايمة: لو مش موجود عندنا ناخده من الملف
    Object.keys(file).forEach(function (k) {
      if (!has(out, k)) out[k] = clone(file[k]);
    });

    return out;
  }

  function mergeLocal(fileLocal) {
    var out = {};
    Object.keys(LOCAL_KEYS).forEach(function (k) {
      var cur = parseLocal(localStorage.getItem(k));
      var inc = parseLocal(fileLocal && fileLocal[k]);
      if (cur == null && inc == null) return;
      if (cur == null) { out[k] = JSON.stringify(inc); return; }
      if (inc == null) { return; }   // سيب اللي عندنا زي ما هو

      if (k === 'shab7maser_endgames_v1' || k === 'shab7maser_learn_v1' || k === 'shab7maser_openings_v1') {
        out[k] = JSON.stringify({ done: unionSet(isObj(cur) && isObj(cur.done) ? cur.done : {},
          isObj(inc) && isObj(inc.done) ? inc.done : {}), v: 1 });
      } else if (k === 'shab7maser_puzzle_v1') {
        out[k] = JSON.stringify({
          solved: unionSet(isObj(cur) && isObj(cur.solved) ? cur.solved : {}, isObj(inc) && isObj(inc.solved) ? inc.solved : {}),
          streak: Math.max(numOf(cur && cur.streak, 0), numOf(inc && inc.streak, 0)),
          last: String((inc && inc.last) || '') > String((cur && cur.last) || '') ? String(inc.last || '') : String((cur && cur.last) || '')
        });
      } else if (k === 'shab7maser_quests_v1') {
        var cd = String((cur && cur.day) || ''), fd = String((inc && inc.day) || '');
        if (fd > cd) { out[k] = JSON.stringify(inc); }
        else if (fd === cd && isObj(cur) && isObj(inc)) {
          var claimed = (isArr(cur.claimed) ? cur.claimed : []).slice();
          (isArr(inc.claimed) ? inc.claimed : []).forEach(function (c) { if (claimed.indexOf(c) < 0) claimed.push(c); });
          out[k] = JSON.stringify({ day: cd, base: cur.base || inc.base, claimed: claimed, bonus: !!(cur.bonus || inc.bonus) });
        }
      } else if (k === 'shab7maser_tutorial_v1') {
        out[k] = JSON.stringify({ asked: !!((cur && cur.asked) || (inc && inc.asked)), done: !!((cur && cur.done) || (inc && inc.done)) });
      } else if (k === 'shab7maser_onboard_v1') {
        if (String(inc) === '1' || String(cur) === '1') out[k] = '1';
      } else if (k === 'shab7maser_feedback_v1') {
        out[k] = JSON.stringify(inc);
      } else if (k === 'shab7maser_friends_v1') {
        var uid = (isObj(cur) && cur.uid) || (isObj(inc) && inc.uid) || '';
        var friends = {};
        [cur, inc].forEach(function (src) {
          if (!isObj(src) || !isObj(src.friends)) return;
          Object.keys(src.friends).forEach(function (f) { if (!has(friends, f) || !friends[f]) friends[f] = src.friends[f]; });
        });
        out[k] = JSON.stringify({ uid: uid, friends: friends });
      } else if (k === 'shab7maser_spots_v1') {
        // «مواقفي»: اتحاد حسب الـFEN والعنوان، الأحدث الأول
        var seenS = {}, spots = [];
        (isArr(cur) ? cur : []).concat(isArr(inc) ? inc : []).forEach(function (r) {
          if (!r || typeof r !== 'object' || !r.fen) return;
          var id = String(r.fen) + '|' + String(r.title || '');
          if (seenS[id]) return;
          seenS[id] = 1;
          spots.push(r);
        });
        spots.sort(function (a, b) { return numOf(b && b.ts, 0) - numOf(a && a.ts, 0); });
        if (spots.length > 60) spots.length = 60;
        out[k] = JSON.stringify(spots);
      } else if (k === 'shab7maser_plan_v1') {
        // «خطة الأسبوع»: الخطة الأحدث هي اللي تفضل
        var pa = (isObj(cur) && isArr(cur.tasks)) ? cur : null;
        var pb = (isObj(inc) && isArr(inc.tasks)) ? inc : null;
        var pickPlan = null;
        if (pa && pb) pickPlan = numOf(pb.at, 0) >= numOf(pa.at, 0) ? pb : pa;
        else pickPlan = pb || pa;
        if (pickPlan) out[k] = JSON.stringify(pickPlan);
      }
    });
    return out;
  }

  /* ---------------- التطبيق ---------------- */
  function applyReplace(pack) {
    // كل حاجة تبدأ من الأصل، وبعدين اللي في الملف بالظبط
    try { Store.reset(); } catch (e) {}
    var src = clone(pack.store) || {};
    storePatch(src);
    Object.keys(LOCAL_KEYS).forEach(function (k) {
      try { localStorage.removeItem(k); } catch (e) {}
    });
    Object.keys(pack.local || {}).forEach(function (k) {
      if (!LOCAL_KEYS[k]) return;
      var raw = pack.local[k];
      try {
        if (typeof raw === 'string') localStorage.setItem(k, raw);
        else localStorage.setItem(k, JSON.stringify(raw));
      } catch (e) {}
    });
  }

  function applyMerge(pack) {
    var cur = clone(window.Store ? Store.all() : {}) || {};
    var merged = mergeStore(cur, pack.store || {});
    storePatch(merged);
    var local = mergeLocal(pack.local || {});
    Object.keys(local).forEach(function (k) {
      try { localStorage.setItem(k, local[k]); } catch (e) {}
    });
  }

  /* ---------------- بعد التطبيق: إعادة رسم + توست + تحميل ---------------- */
  var FLAG = 'shab7_backup_applied';

  function finishApply(mode) {
    var msg = mode === 'merge' ? 'اتدمجت النسخة — التقدم اتحدّث' : 'اترجعت النسخة — التقدم اتحدّث';
    try { sessionStorage.setItem(FLAG, msg); } catch (e) {}
    try { App.render(); } catch (e) {}
    toast(msg);
    setTimeout(function () {
      // تحميل كامل: كذا ملف بيقرا تقدمه مرة واحدة عند الفتح (نهايات/اتعلم/فتحات/لغز)
      try { location.reload(); } catch (e) {}
    }, 900);
  }

  function checkFlag() {
    var msg = null;
    try { msg = sessionStorage.getItem(FLAG); } catch (e) { msg = null; }
    if (!msg) return;
    try { sessionStorage.removeItem(FLAG); } catch (e) {}
    setTimeout(function () { toast(msg); }, 500);
  }

  /* ---------------- البانل ---------------- */
  function statsHtml() {
    var last = numOf(storeGet('lastBackup'), 0);
    return '' +
      '<div class="bk2-stat"><b>' + esc(curPoints()) + '</b><span>نقطة</span></div>' +
      '<div class="bk2-stat"><b>' + esc(curGames()) + '</b><span>مباراة</span></div>' +
      '<div class="bk2-stat"><b>' + esc(curBadges()) + '</b><span>وسام</span></div>' +
      '<div class="bk2-stat"><b>' + (last ? esc(dateText(last)) : '—') + '</b><span>آخر نسخة</span></div>';
  }

  function panelHtml() {
    return '' +
      '<section class="set-group bk2" id="bk2Panel" dir="rtl">' +
      '  <div class="bk2-head">' +
      '    <h3 class="bk2-title">نسخة احتياطية</h3>' +
      '    <p class="bk2-sub">تقدمك كله محفوظ في المتصفح على الجهاز ده بس. الملف ده بينقلك من اللابتوب للموبايل، وبيرجّعك لو بيانات المتصفح اتمسحت.</p>' +
      '  </div>' +
      '  <div class="bk2-stats" id="bk2Stats">' + statsHtml() + '</div>' +
      '  <div class="bk2-actions">' +
      '    <button class="btn primary bk2-btn" id="bk2Down" type="button">نزّل نسخة احتياطية</button>' +
      '    <button class="btn bk2-btn" id="bk2Up" type="button">استورد نسخة</button>' +
      '    <button class="btn ghost bk2-btn" id="bk2PasteBtn" type="button">الصق نسخة</button>' +
      '    <input type="file" id="bk2File" accept=".json,application/json" hidden>' +
      '  </div>' +
      '  <div class="bk2-msg" id="bk2Msg" role="status" aria-live="polite"></div>' +
      '  <div class="bk2-note">الملف فيه كل حاجة: الإعدادات واسمك وستايل الرقعة والقطع، السجل بتحليل مبارياته، النقط والأوسمة والستريك والمهام، تقدم المراحل والألغاز، نهايات اللعب والدروس والفتحات والخطط، ومواقفك المحفوظة. جلسة مباراة الأونلاين الشغالة مش جواه لأنها حالة لحظية.</div>' +
      '</section>';
  }

  function paintStats() {
    var el = document.getElementById('bk2Stats');
    if (el) el.innerHTML = statsHtml();
  }

  function msg(text, kind) {
    var el = document.getElementById('bk2Msg');
    if (!el) return;
    el.textContent = text || '';
    el.className = 'bk2-msg' + (kind ? ' ' + kind : '');
  }

  function summarizeHtml(pack) {
    var s = summaryOf(pack);
    var row = function (lab, val) {
      return '<div class="bk2-row"><span>' + esc(lab) + '</span><b>' + esc(val) + '</b></div>';
    };
    return '<div class="bk2-sum">' +
      row('النقاط', s.points == null ? '—' : s.points) +
      row('المباريات', s.games) +
      row('الأوسمة', s.badges) +
      row('المراحل', s.stages) +
      row('ألغاز محلولة', s.puzzles) +
      row('إعدادات محفوظة', s.settings) +
      row('مواقف محفوظة', s.spots) +
      row('تاريخ النسخة', s.when || '—') +
      '</div>' +
      '<div class="bk2-cur">على الجهاز دلوقتي: <b>' + esc(curPoints()) + '</b> نقطة · <b>' + esc(curGames()) + '</b> مباراة · <b>' + esc(curBadges()) + '</b> وسام</div>' +
      '<div class="bk2-warn">قبل ما نطبّق، هننزّل نسخة من حالتك الحالية أوتوماتيك — عشان تقدر ترجع لأي حاجة بعد كده.</div>';
  }

  /* الاستيراد بيمشي على مرحلتين: نظرة سريعة على الملف، وبعدها اختيار
     (ادمج / استبدل)، والاستبدال ليه تأكيد تاني لوحده. */
  function showImport(pack) {
    App.modal({
      title: 'استيراد نسخة احتياطية',
      html: summarizeHtml(pack) +
        '<div class="bk2-pick">«ادمج» بيسيب اللي عندك ويزوّد عليه، و«استبدل» بيمسح اللي على الجهاز ويحط اللي في الملف.</div>',
      actions: [
        { label: 'إلغاء', kind: 'ghost' },
        {
          label: 'ادمج', kind: 'primary', keepOpen: true, onClick: function (ov) {
            App.closeModal(ov);
            runApply(pack, 'merge');
          }
        },
        {
          label: 'استبدل', kind: 'danger', keepOpen: true, onClick: function (ov) {
            App.closeModal(ov);
            confirmReplace(pack);
          }
        }
      ]
    });
  }

  /* تأكيد الاستبدال: بيوري اللي هيتشال واللي هيتحط قبل أي مسح */
  function confirmReplace(pack) {
    var s = summaryOf(pack);
    var row = function (lab, val) {
      return '<div class="bk2-row"><span>' + esc(lab) + '</span><b>' + esc(val) + '</b></div>';
    };
    App.modal({
      title: 'استبدال كامل — متأكد؟',
      html: '<p class="bk2-q">ده بيمسح كل حاجة على الجهاز ده ويحط اللي في الملف مكانها.</p>' +
        '<div class="bk2-sum">' +
        row('هيتشال', curPoints() + ' نقطة · ' + curGames() + ' مباراة · ' + curBadges() + ' وسام') +
        row('هيتحط', (s.points == null ? '—' : s.points) + ' نقطة · ' + s.games + ' مباراة · ' + s.badges + ' وسام') +
        '</div>' +
        '<div class="bk2-warn">قبل المسح هننزّل نسخة من حالتك الحالية أوتوماتيك، فتقدر ترجع في أي وقت.</div>',
      actions: [
        { label: 'رجوع', kind: 'ghost' },
        {
          label: 'امسح واستبدل', kind: 'danger', keepOpen: true, onClick: function (ov) {
            App.closeModal(ov);
            runApply(pack, 'replace');
          }
        }
      ]
    });
  }

  function onFile(file) {
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      var res = parseBackup(reader.result);
      if (!res.ok) { msg(res.msg, 'bad'); toast('الملف مرفوض'); return; }
      msg('');
      showImport(res.pack);
    };
    reader.onerror = function () { msg('مقدرتش أقرأ الملف — جرّب تاني.', 'bad'); };
    reader.readAsText(file);
  }

  /* لصق النسخة كنص: أسرع طريق من جهاز لجهاز من غير ملف */
  function pasteImport() {
    var ov = App.modal({
      title: 'لصق نسخة احتياطية',
      html: '<p class="bk2-q">افتح ملف النسخة على الجهاز التاني، انسخ كل النص اللي جواه، والصقه هنا.</p>' +
        '<textarea class="bk2-paste" id="bk2Paste" rows="7" spellcheck="false" placeholder="{&quot;app&quot;:&quot;shab7maser-chess&quot;, ...}"></textarea>',
      actions: [
        { label: 'إلغاء', kind: 'ghost' },
        {
          label: 'افحص النص', kind: 'primary', keepOpen: true, onClick: function (o) {
            var ta = o.querySelector('#bk2Paste');
            var text = ta ? String(ta.value || '').trim() : '';
            if (!text) { msg('الصق نص النسخة الأول.', 'bad'); return; }
            var res = parseBackup(text);
            if (!res.ok) { msg(res.msg, 'bad'); return; }
            msg('');
            App.closeModal(o);
            showImport(res.pack);
          }
        }
      ]
    });
    setTimeout(function () {
      var ta = ov.querySelector('#bk2Paste');
      if (ta) ta.focus();
    }, 80);
  }

  function runApply(pack, mode) {
    click();
    // 1) نسخة أمان من الحالة الحالية
    var when = '';
    try { when = safetyCopy(); } catch (e) { when = ''; }
    // 2) التطبيق
    try {
      if (mode === 'merge') applyMerge(pack); else applyReplace(pack);
    } catch (e) {
      msg('حصلت مشكلة وأنا بطبّق النسخة — التقدم القديم زي ما هو في نسخة الأمان اللي نزلت.', 'bad');
      toast('الاستيراد فشل');
      return;
    }
    msg('النسخة اتطبّقت' + (when ? ' — نسخة الأمان نزلت باسم shab7maser-backup-' + when + '-before-import.json' : ''));
    finishApply(mode);
  }

  function mount() {
    var hash = location.hash || '';
    if (hash.indexOf('#/settings') !== 0) return;
    if (document.getElementById('bk2Panel')) return;
    var page = document.querySelector('#view .settings') || document.querySelector('#view .page');
    if (!page) return;
    var panel = h(panelHtml());
    var danger = page.querySelector('.set-group.danger');
    if (danger && danger.parentNode === page) page.insertBefore(panel, danger);
    else page.appendChild(panel);

    var fileInput = panel.querySelector('#bk2File');
    panel.querySelector('#bk2Down').addEventListener('click', function () { click(); exportNow(); });
    panel.querySelector('#bk2Up').addEventListener('click', function () {
      click();
      msg('');
      fileInput.value = '';
      fileInput.click();
    });
    panel.querySelector('#bk2PasteBtn').addEventListener('click', function () {
      click();
      msg('');
      pasteImport();
    });
    fileInput.addEventListener('change', function () {
      var f = this.files && this.files[0];
      this.value = '';
      onFile(f);
    });
  }

  /* ---------------- اللفّة على App.render ---------------- */
  function hook() {
    if (!window.App || typeof App.render !== 'function' || App.render.__bk2Wrapped) return;
    var orig = App.render;
    App.render = function () {
      var out = orig.apply(App, arguments);
      try { mount(); } catch (e) { if (window.console) console.error('backup', e); }
      return out;
    };
    App.render.__bk2Wrapped = 1;
  }

  var Backup = {
    version: APP_VERSION,
    keys: function () { return { store: STORE_KEY, local: Object.keys(LOCAL_KEYS) }; },
    build: function () { return buildPayload(); },
    parse: function (text) { return parseBackup(text); },
    summary: function (pack) { return summaryOf(pack); },
    exportNow: exportNow
  };
  window.Backup = Backup;

  function boot() {
    hook();
    checkFlag();
    try { if ((location.hash || '').indexOf('#/settings') === 0) mount(); } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  window.addEventListener('hashchange', function () { try { hook(); mount(); } catch (e) {} });
  setTimeout(function () { try { hook(); mount(); } catch (e) {} }, 400);
})();
