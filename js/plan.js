/* «خطة الأسبوع» — قسم جوّه صفحة التقرير (#/analysis/<id>).
   بيقرا آخر ١٠ مباريات من السجل، ويطلّع خطة من ٣ مهام على الأكثر،
   وكل مهمة ليها زرار بيفتح التدريب المناسب جوه الموقع.
   الملف مستقل: مابيلمسش أي ملف تاني غير سطر الـlink وسطر الـscript في
   index.html، وسطرين في PRECACHE جوه sw.js.
   الخطة نفسها بتتخزن في localStorage تحت مفتاح لوحده: shab7maser_plan_v1 */
(function () {
  'use strict';

  var PLAN_KEY = 'shab7maser_plan_v1';
  var PLAN_VERSION = 1;
  var MAX_GAMES = 10;      // آخر ١٠ مباريات
  var MIN_GAMES = 3;       // أقل من كده: رسالة تشجيع
  var NEED = 3;            // «أكتر من مباراتين» = ٣ مباريات وأكتر
  var END_NEED = 2;        // النهايات: خسارتين وأكتر، وبأكتر من الكسب

  var VAL = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
  var BIG = 3;             // حصان/فيل وأكبر = قطعة تستاهل حماية
  var FREE = 3;            // أقل قيمة تتعتبر «أكل مضمون» (حصان/فيل وأكتر)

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

  /* جمع عربي بسيط للأرقام: 1 / 2 / 3-10 / 11+ */
  function games(n) {
    n = Math.round(n || 0);
    if (n === 1) return 'مباراة واحدة';
    if (n === 2) return 'مباراتين';
    if (n >= 3 && n <= 10) return n + ' مباريات';
    return n + ' مباراة';
  }

  function ends(n) {
    n = Math.round(n || 0);
    if (n === 1) return 'نهاية واحدة';
    if (n === 2) return 'نهايتين';
    if (n >= 3 && n <= 10) return n + ' نهايات';
    return n + ' نهاية';
  }

  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function dayStamp(ts) {
    var d = new Date(ts);
    if (isNaN(d.getTime())) return '';
    return pad2(d.getDate()) + '/' + pad2(d.getMonth() + 1);
  }
  function fullStamp(ts) {
    var d = new Date(ts);
    if (isNaN(d.getTime())) return '';
    return pad2(d.getDate()) + '/' + pad2(d.getMonth() + 1) + ' ' +
      pad2(d.getHours()) + ':' + pad2(d.getMinutes());
  }

  function resultKey(r) {
    if (!r) return 'draw';
    var o = r.outcome;
    if (o === 'win' || o === 'white') return 'win';
    if (o === 'loss' || o === 'black') return 'lose';
    return 'draw';
  }

  function meOf(r) { return r && r.playerColor === 'b' ? 'b' : 'w'; }

  /* ---------- قراءة المباراة من النقلات ----------
     كل حكم هنا من الرقعة نفسها: بنعيد لعب النقلات بـchess.js، ونشوف
     إمتى سيبت قطعة كبيرة مكشوفة، وإمتى فاتك أكل مضمون. مفيش تخمين.
     عشان الصفحة ماتتعلّقش: بنستخدم c.isAttacked (رخيصة) بدل توليد
     النقلات، ومابنولّدش النقلات إلا لما نلاقي فرصة فعلاً. */
  var OTHER = { w: 'b', b: 'w' };

  /* أكبر قطعة ليّا مكشوفة من غير حماية (مهاجَمة ومش محمية) */
  function looseFor(c, color) {
    var best = 0, at = '';
    var b = c.board(), opp = OTHER[color];
    for (var f = 0; f < 8; f++) {
      for (var r = 0; r < 8; r++) {
        var p = b[f][r];
        if (!p || p.color !== color || p.type === 'k') continue;
        var v = VAL[p.type] || 0;
        if (v < FREE || v <= best) continue;
        if (!c.isAttacked(p.square, opp)) continue;
        if (c.isAttacked(p.square, color)) continue;   // محمية: مقايضة مش خسارة
        best = v; at = p.square;
      }
    }
    return { worth: best, square: at };
  }

  /* أكبر قطعة للخصم مهاجَمة مني ومش محمية = أكل مضمون على الرقعة */
  function freeForMe(c, color) {
    var best = 0;
    var b = c.board(), opp = OTHER[color];
    for (var f = 0; f < 8; f++) {
      for (var r = 0; r < 8; r++) {
        var p = b[f][r];
        if (!p || p.color !== opp || p.type === 'k') continue;
        var v = VAL[p.type] || 0;
        if (v < FREE || v <= best) continue;
        if (!c.isAttacked(p.square, color)) continue;
        if (c.isAttacked(p.square, opp)) continue;     // محمية
        best = v;
      }
    }
    return best;
  }

  /* تأكيد إن الأكل ده نقلة قانونية فعلاً (مش قطعة مربوطة) */
  function canTake(c, color, minWorth) {
    var legal = c.moves({ verbose: true });
    for (var i = 0; i < legal.length; i++) {
      var m = legal[i];
      if (m.captured && (VAL[m.captured] || 0) >= minWorth) return true;
    }
    return false;
  }

  function readGame(rec) {
    var out = {
      plies: 0, hangBig: false, hangs: 0, miss: false, misses: 0,
      lostBig: 0, material: 0, endgame: false, result: resultKey(rec)
    };
    var mv = (rec && rec.moves) || [];
    if (!mv.length || !window.Chess) return out;
    var c;
    try {
      c = new window.Chess();
      if (rec.startFen) c.load(rec.startFen);
    } catch (e) { return out; }
    var me = meOf(rec), opp = OTHER[me];

    for (var i = 0; i < mv.length; i++) {
      var mine = (c.turn() === me);
      var freeWorth = 0;
      if (mine) {
        /* قبل ما ألعب: كان فيه أكل مضمون على الرقعة؟ */
        try {
          freeWorth = freeForMe(c, me);
          if (freeWorth >= FREE && !canTake(c, me, freeWorth)) freeWorth = 0;
        } catch (e) { freeWorth = 0; }
      }
      var played = null;
      try {
        played = c.move({ from: mv[i][0], to: mv[i][1], promotion: mv[i][2] || 'q' });
      } catch (e) { break; }
      if (!played) break;
      out.plies++;

      if (mine) {
        if (freeWorth) {
          var got = played.captured ? (VAL[played.captured] || 0) : 0;
          if (got < freeWorth) { out.misses++; out.miss = true; }
        }
        /* بعد نقلتي: قطعة كبيرة ليّا مكشوفة من غير حماية؟ */
        try {
          var loose = looseFor(c, me);
          if (loose.worth >= BIG) out.hangBig = true;
          if (loose.worth >= FREE) out.hangs++;
        } catch (e) {}
      } else if (played.captured) {
        /* الخصم أخد حاجة مني: كانت ببلاش؟ */
        var worth = VAL[played.captured] || 0;
        if (worth >= BIG) {
          var back = false;
          try {
            var bd = c.board(), f, r2, q;
            for (f = 0; f < 8 && !back; f++) {
              for (r2 = 0; r2 < 8 && !back; r2++) {
                q = bd[f][r2];
                if (q && q.color === me && q.square === played.to) back = true;  // استعدت المربع
              }
            }
            if (!back) back = c.isAttacked(played.to, me);
          } catch (e) {}
          if (!back) out.lostBig++;
        }
      }
    }

    /* المادة اللي فاضلة على الرقعة في آخر المباراة */
    try {
      var board = c.board();
      for (var f2 = 0; f2 < 8; f2++) {
        for (var r3 = 0; r3 < 8; r3++) {
          var sq = board[f2][r3];
          if (sq && sq.type !== 'k') out.material += (VAL[sq.type] || 0);
        }
      }
    } catch (e) { out.material = 99; }
    out.endgame = (out.plies >= 40 && out.material <= 18) || out.material <= 10;
    if (out.lostBig > 0) out.hangBig = true;
    return out;
  }

  /* ---------- المهام ---------- */
  var TASKS = [
    {
      id: 'pieces',
      ico: '♞',
      title: 'حماية القطع',
      sub: 'بتسيب قطعك الكبيرة مكشوفة. قبل أي نقلة بصّ على قطعك: فيه حاجة من غير حماية؟',
      route: '#/vision',
      routeName: 'عينك على الرقعة',
      evi: function (n, total) { return 'حصلت في ' + games(n) + ' من آخر ' + total; }
    },
    {
      id: 'chances',
      ico: '⚡',
      title: 'الفرص الضايعة',
      sub: 'فيه أكل مضمون بيعدّي من جنبك. اتعلم تشوف القطعة اللي مش محمية وتاخدها.',
      route: '#/rush',
      routeName: 'تحدي الألغاز',
      evi: function (n, total) { return 'حصلت في ' + games(n) + ' من آخر ' + total; }
    },
    {
      id: 'endgames',
      ico: '♚',
      title: 'تدريب النهايات',
      sub: 'خسارتك بتحصل في آخر الماتش لما القطع تقل. اتمرن على النهايات عشان تعرف تحوّل.',
      route: '#/endgames',
      routeName: 'قسم النهايات',
      evi: function (n, total) { return 'خسرت ' + ends(n) + ' من آخر ' + total; }
    }
  ];

  var FALLBACK = {
    id: 'general',
    ico: '♟',
    title: 'تمرين عام',
    sub: 'مفيش نمط واحد واضح في مبارياتك. جرّب تمرين عام ينوّع لعبك.',
    route: '#/train',
    routeName: 'قسم التدريب',
    evi: function () { return 'مفيش نمط متكرر'; }
  };

  /* ---------- بناء الخطة ---------- */
  function lastGames() {
    var all = (window.History && History.all) ? History.all() : [];
    var out = [];
    for (var i = 0; i < all.length && out.length < MAX_GAMES; i++) {
      var r = all[i];
      if (!r || !r.moves || !r.moves.length) continue;
      if (r.imported && !r.me) continue;      // ملف مستورد من غير اسم اللاعب
      out.push(r);
    }
    return out;
  }

  function signature(list) {
    var s = [];
    for (var i = 0; i < list.length; i++) s.push(list[i].id || ('t' + (list[i].ts || 0)));
    return s.join('|');
  }

  /* مفتاح لكل مباراة: لو النقلات والنتيجة ماتغيروش، مفيش داعي نعيد التحليل */
  function flagKey(rec) {
    return (rec.id || ('t' + (rec.ts || 0))) + ':' + ((rec.moves && rec.moves.length) || 0) + ':' + (rec.outcome || '');
  }

  function build(prev) {
    var list = lastGames();
    var total = list.length;
    var cache = (prev && prev.flags) || {};
    var flags = {};
    var sum = { games: total, wins: 0, losses: 0, draws: 0, acc: null, from: 0, to: 0 };
    var accSum = 0, accNum = 0;
    var hangGames = 0, missGames = 0;
    var endLoss = 0, endWin = 0;

    for (var i = 0; i < list.length; i++) {
      var rec = list[i];
      var res = resultKey(rec);
      if (res === 'win') sum.wins++;
      else if (res === 'lose') sum.losses++;
      else sum.draws++;
      if (!sum.to || (rec.ts && rec.ts > sum.to)) sum.to = rec.ts || sum.to;
      if (!sum.from || (rec.ts && rec.ts < sum.from)) sum.from = rec.ts || sum.from;

      /* متوسط الدقة: من التحليل المحفوظ مع المباراة، لو موجود */
      var a = rec.analysis && rec.analysis.acc ? rec.analysis.acc[meOf(rec)] : null;
      if (typeof a === 'number' && isFinite(a)) { accSum += a; accNum++; }

      var key = flagKey(rec);
      var g = cache[key] || readGame(rec);
      flags[key] = g;
      if (g.hangBig) hangGames++;
      if (g.miss) missGames++;
      if (g.endgame) {
        if (g.result === 'lose') endLoss++;
        else if (g.result === 'win') endWin++;
      }
    }
    sum.acc = accNum ? Math.round(accSum / accNum) : null;

    var plan = {
      v: PLAN_VERSION,
      at: Date.now(),
      n: total,
      sig: signature(list),
      flags: flags,
      sum: sum,
      tasks: [],
      msg: null
    };

    if (total < MIN_GAMES) {
      plan.msg = 'few';
      return plan;
    }

    if (hangGames >= NEED) plan.tasks.push(taskOf('pieces', hangGames, total));
    if (missGames >= NEED) plan.tasks.push(taskOf('chances', missGames, total));
    if (endLoss >= END_NEED && endLoss > endWin) plan.tasks.push(taskOf('endgames', endLoss, total));
    plan.tasks.sort(function (x, y) { return y.count - x.count; });
    if (plan.tasks.length > 3) plan.tasks.length = 3;

    if (!plan.tasks.length) {
      plan.msg = 'even';
      plan.tasks.push(taskOf('general', total, total));
    }
    return plan;
  }

  function taskOf(id, count, total) {
    var def = null;
    for (var i = 0; i < TASKS.length; i++) if (TASKS[i].id === id) def = TASKS[i];
    if (!def) def = FALLBACK;
    return {
      id: def.id,
      ico: def.ico,
      title: def.title,
      sub: def.sub,
      route: def.route,
      routeName: def.routeName,
      count: count,
      total: total,
      evi: def.evi(count, total)
    };
  }

  /* ---------- التخزين ---------- */
  function read() {
    try {
      var raw = localStorage.getItem(PLAN_KEY);
      if (!raw) return null;
      var p = JSON.parse(raw);
      if (!p || p.v !== PLAN_VERSION || !Array.isArray(p.tasks)) return null;
      return p;
    } catch (e) { return null; }
  }

  function write(p) {
    try { localStorage.setItem(PLAN_KEY, JSON.stringify(p)); } catch (e) {}
    return p;
  }

  function current() {
    var saved = read();
    if (saved) return saved;
    return write(build(null));
  }

  /* ---------- الرسم ---------- */
  function kpi(label, value, note, cls) {
    return '<div class="wp-kpi' + (cls ? ' ' + cls : '') + '">' +
      '<span class="wp-kpi-lab">' + esc(label) + '</span>' +
      '<b class="wp-kpi-val">' + esc(value) + '</b>' +
      (note ? '<span class="wp-kpi-note">' + esc(note) + '</span>' : '') +
      '</div>';
  }

  function taskCard(t) {
    return '<article class="wp-task wp-task-' + esc(t.id) + '">' +
      '<div class="wp-task-top">' +
      '  <span class="wp-ico" aria-hidden="true">' + esc(t.ico) + '</span>' +
      '  <h4 class="wp-task-title">' + esc(t.title) + '</h4>' +
      '</div>' +
      '<p class="wp-task-sub">' + esc(t.sub) + '</p>' +
      '<div class="wp-task-foot">' +
      '  <span class="wp-evi">' + esc(t.evi) + '</span>' +
      '  <button type="button" class="wp-go" data-route="' + esc(t.route) + '"' +
      '    aria-label="' + esc(t.title + ' — ' + t.routeName) + '">ابدأ' +
      '    <span class="wp-go-arw" aria-hidden="true">←</span></button>' +
      '</div>' +
      '</article>';
  }

  function sectionHtml(plan) {
    var s = plan.sum || {};
    var accTxt = (s.acc == null) ? '—' : (s.acc + '%');
    var accNote = (s.acc == null) ? 'بعد تحليل مباراة' : '';
    var range = '';
    if (s.from && s.to) {
      range = 'آخر ' + games(s.games || 0);
      if (dayStamp(s.from) && dayStamp(s.from) !== dayStamp(s.to)) range += ' · من ' + dayStamp(s.from);
      else if (dayStamp(s.to)) range += ' · ' + dayStamp(s.to);
    }

    var body;
    if (plan.msg === 'few') {
      var n = plan.n || 0;
      var left = MIN_GAMES - n;
      body = '<div class="wp-few">' +
        '<span class="wp-few-ico" aria-hidden="true">♟</span>' +
        '<div class="wp-few-txt">' +
        '  <b>لسه بدري على الخطة</b>' +
        '  <p>عندك ' + esc(games(n)) + ' في السجل. العب ' + esc(left === 1 ? 'مباراة واحدة كمان' : games(left)) +
        '  وأنا أظبطلك خطة على مقاس لعبك.</p>' +
        '</div>' +
        '<button type="button" class="wp-go" data-route="#/play">العب <span class="wp-go-arw" aria-hidden="true">←</span></button>' +
        '</div>';
    } else {
      body = '<div class="wp-tasks">' + plan.tasks.map(taskCard).join('') + '</div>' +
        (plan.msg === 'even'
          ? '<p class="wp-note">مفيش نمط واحد متكرر في آخر ' + esc(plan.n) + ' مباريات — لعبك متوازن. كمّل لعب والخطة هتتظبط لوحدها.</p>'
          : '');
    }

    var stale = '';
    try {
      var nowSig = signature(lastGames());
      if (plan.sig && nowSig !== plan.sig) {
        stale = '<p class="wp-stale">فيه مباريات جديدة بعد ما اتعملت الخطة — دوس «حدّث الخطة».</p>';
      }
    } catch (e) {}

    return '<section class="wp-sec" id="wpSec" aria-labelledby="wpTitle">' +
      '<div class="wp-head">' +
      '  <div class="wp-head-txt">' +
      '    <h3 class="wp-title" id="wpTitle">خطة الأسبوع</h3>' +
      '    <p class="wp-sub">' + (range ? esc(range) + ' — ' : '') + 'خطة قصيرة من مبارياتك، كل مهمة بتفتحلك التدريب المناسب.</p>' +
      '  </div>' +
      '  <button type="button" class="wp-refresh" id="wpRefresh" title="' + esc('آخر تحديث ' + fullStamp(plan.at)) + '">' +
      '    <span class="wp-refresh-ico" aria-hidden="true">↻</span>حدّث الخطة</button>' +
      '</div>' +
      (plan.msg === 'few' ? '' :
        '<div class="wp-kpis">' +
        kpi('مباريات', String(s.games || 0), (s.draws ? s.draws + ' تعادل' : '')) +
        kpi('كسب', String(s.wins || 0), '', 'wp-kpi-win') +
        kpi('خسارة', String(s.losses || 0), '', 'wp-kpi-loss') +
        kpi('متوسط الدقة', accTxt, accNote) +
        '</div>') +
      body +
      stale +
      '<p class="wp-foot">الخطة بتتحسب من السجل اللي على الجهاز ده بس، وبتتخزن لوحدها لحد ما تدوس «حدّث الخطة».</p>' +
      '</section>';
  }

  /* بعض مسارات التدريب محتاجة بيانات الألغاز (data/puzzles.js) وبتتحمّل
     لوحدها من صفحة التدريب بس — فالزرار بيحمّلها الأول قبل ما يفتح المسار */
  function goRoute(route) {
    if (!window.App || !App.go) { location.hash = route; return; }
    var needsPuzzles = (route === '#/vision' || route === '#/rush');
    if (needsPuzzles && window.Training && Training.loaded && !Training.loaded()) {
      Training.load().then(function () { App.go(route); })
        .catch(function () { App.go(route); });
      return;
    }
    App.go(route);
  }

  function bind(sec, plan) {
    sec.querySelectorAll('[data-route]').forEach(function (b) {
      b.addEventListener('click', function () {
        if (window.Sound) Sound.click();
        goRoute(b.getAttribute('data-route'));
      });
    });
    var refresh = sec.querySelector('#wpRefresh');
    if (refresh) refresh.addEventListener('click', function () {
      if (window.Sound) Sound.click();
      var next = write(build(read()));
      paint(next, sec);
      if (window.App && App.toast) App.toast('الخطة اتحدّثت');
    });
  }

  function paint(plan, sec) {
    var fresh = h(sectionHtml(plan));
    sec.parentNode.replaceChild(fresh, sec);
    bind(fresh, plan);
    return fresh;
  }

  /* ---------- التركيب على صفحة التقرير ---------- */
  function routeName() {
    return (location.hash || '').replace(/^#\/?/, '').split('/')[0] || 'home';
  }

  function skeleton() {
    return '<section class="wp-sec" id="wpSec" aria-labelledby="wpTitle" aria-busy="true">' +
      '<div class="wp-head"><div class="wp-head-txt">' +
      '<h3 class="wp-title" id="wpTitle">خطة الأسبوع</h3>' +
      '<p class="wp-sub">بنجهّز خطتك من آخر مبارياتك…</p>' +
      '</div></div>' +
      '<div class="wp-wait"><i></i><i></i><i></i></div>' +
      '</section>';
  }

  function mount() {
    if (routeName() !== 'analysis') return;
    var view = document.getElementById('view');
    if (!view) return;
    var page = view.querySelector('.page');
    if (!page) return;
    var old = page.querySelector('#wpSec');
    if (old) old.parentNode.removeChild(old);
    var saved = read();
    var sec = h(saved ? sectionHtml(saved) : skeleton());
    page.appendChild(sec);          // تحت الملخص والمحتوى، وفوق الفوتر
    bind(sec, saved);
    if (saved) return;
    /* أول مرة: بنرسم القسم فورًا وبعدين نحسب الخطة — الصفحة ماتتعلّقش */
    setTimeout(function () {
      if (!sec.isConnected) return;
      var plan = write(build(null));
      paint(plan, sec);
    }, 40);
  }

  var Plan = {
    build: build,
    read: read,
    write: write,
    current: current,
    mount: mount,
    readGame: readGame,
    key: PLAN_KEY
  };
  window.Plan = Plan;

  function install() {
    if (!window.App || window.App.__planInstalled) return;
    window.App.__planInstalled = true;
    var orig = window.App.render;
    window.App.render = function () {
      var out = orig.apply(window.App, arguments);
      try { Plan.mount(); } catch (e) { /* القسم مايوقعش الصفحة لو حصلت مشكلة */ }
      return out;
    };
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      install();
      if (routeName() === 'analysis') { try { Plan.mount(); } catch (e) {} }
    });
  } else {
    install();
    if (routeName() === 'analysis') { try { Plan.mount(); } catch (e) {} }
  }
})();
