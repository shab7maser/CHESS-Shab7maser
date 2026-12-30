/* «مدرب شخصي» + «قارن نفسك قبل شهر» — js/coachplus.js
   ملفين جداد بس (ده + css/coachplus.css). مابيلمسش أي ملف قديم:
   بيتركّب وقت التشغيل بلفّ App.render، ولو window.App لسه مش موجود
   بيعيد المحاولة بـ setTimeout. كل الأرقام بتتحسب من السجل الحقيقي
   (window.History + تقارير التحليل + النقاط) مش من أي حاجة ثابتة. */
(function () {
  'use strict';

  var KEY = 'shab7_coachplus_v1';     /* مفتاح خاص بينا — مش بنلمس مفاتيح الموقع */
  var COACH_ID = 'cpCoach';
  var CMP_ID = 'cpCompare';
  var CMP_STATS_ID = 'cpCompareStats';
  var DAY = 86400000;
  var WIN_DAYS = 30;                  /* طول النافذة في المقارنة */
  var RECENT_N = 3;                   /* «آخر ٣ مباريات» */
  var PREV_N = 7;                     /* اللي قبلهم للمقارنة */

  /* ---------------- أدوات صغيرة ---------------- */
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
  function click() { if (window.Sound && Sound.click) { try { Sound.click(); } catch (e) {} } }
  function toast(msg) { if (window.App && App.toast) { try { App.toast(msg); } catch (e) {} } }
  function routeName() {
    return (location.hash || '').replace(/^#\/?/, '').split('/')[0] || 'home';
  }
  function view() { return document.getElementById('view'); }
  function p2(n) { return (n < 10 ? '0' : '') + n; }
  function ymd(d) { return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()); }
  function todayKey() { return ymd(new Date()); }
  function yesterdayKey() { var d = new Date(); d.setDate(d.getDate() - 1); return ymd(d); }
  function arNum(n) { return String(n); }

  /* ---------------- قراءة الأداء الحقيقي ---------------- */
  /* نفس فلتر plan.js/homeplan.js: مباريات ليها نقلات، والمستورد اللي
     مالوش اسم لاعب بيتخطى */
  function games() {
    var all = (window.History && History.all) ? History.all() : [];
    var out = [];
    for (var i = 0; i < all.length; i++) {
      var r = all[i];
      if (!r || typeof r !== 'object') continue;
      if (!r.moves || !r.moves.length) continue;
      if (r.imported && !r.me) continue;
      out.push(r);
    }
    return out;
  }

  function mySide(rec) { return rec && rec.playerColor === 'b' ? 'b' : 'w'; }

  /* أرقام مباراة واحدة: النتيجة، الدقة، والأخطاء لكل ١٠ نقلات.
     الدقة والأخطاء بييجوا من تقرير التحليل اللي متخزن مع المباراة. */
  function facts(rec) {
    var f = { ts: +rec.ts || 0, res: null, acc: null, err10: null, mine: 0, analysed: false };
    f.res = (window.History && History.resultKey) ? History.resultKey(rec.outcome) : null;
    var a = rec.analysis;
    if (!a || !a.acc) return f;
    var me = mySide(rec);
    var n = +a.n || 0;
    var mine = me === 'w' ? Math.ceil(n / 2) : Math.floor(n / 2);
    if (!mine) return f;
    f.mine = mine;
    if (a.acc[me] != null && isFinite(a.acc[me])) {
      f.acc = Math.round(a.acc[me]);
      f.analysed = true;
    }
    var c = a.cnt && a.cnt[me];
    if (c) {
      var errs = (+c.mistake || 0) + (+c.blunder || 0);
      f.err10 = Math.round(errs * 100 / mine) / 10;   /* خطأ لكل ١٠ نقلات */
    }
    return f;
  }

  function avgOf(list, key) {
    var s = 0, n = 0;
    for (var i = 0; i < list.length; i++) {
      var v = list[i][key];
      if (v == null || !isFinite(v)) continue;
      s += v; n++;
    }
    return n ? s / n : null;
  }
  function winRateOf(list) {
    var g = 0, w = 0;
    for (var i = 0; i < list.length; i++) {
      if (!list[i].res) continue;
      g++;
      if (list[i].res === 'win') w++;
    }
    return g ? Math.round(w * 100 / g) : null;
  }
  function round1(x) { return Math.round(x * 10) / 10; }
  /* جمع عربي بسيط: 1 / 2 / 3-10 / 11+ */
  function gamesWord(n) {
    n = Math.round(n || 0);
    if (n === 1) return 'مباراة واحدة';
    if (n === 2) return 'مباراتين';
    if (n >= 3 && n <= 10) return n + ' مباريات';
    return n + ' مباراة';
  }
  function pct(x) { return x == null ? '—' : Math.round(x) + '%'; }
  function per10(x) { return x == null ? '—' : (Math.round(x * 10) / 10) + ''; }

  /* النافذة الزمنية: من / إلى */
  function windowAgg(list, from, to) {
    var pick = [];
    for (var i = 0; i < list.length; i++) {
      var f = list[i];
      if (!f.ts || f.ts < from || f.ts >= to) continue;
      pick.push(f);
    }
    var g = 0, w = 0, analysed = 0;
    for (var j = 0; j < pick.length; j++) {
      if (pick[j].res) { g++; if (pick[j].res === 'win') w++; }
      if (pick[j].analysed) analysed++;
    }
    return {
      games: g,
      analysed: analysed,
      winRate: g ? Math.round(w * 100 / g) : null,
      acc: avgOf(pick, 'acc'),
      err10: avgOf(pick, 'err10')
    };
  }

  function pointsNow() {
    return (window.Points && Points.get) ? Math.round(Points.get()) : null;
  }
  function pointsAt(ts) {
    var log = (window.Points && Points.history) ? Points.history() : null;
    if (!Array.isArray(log) || !log.length) return null;
    var best = null;
    for (var i = 0; i < log.length; i++) {
      var e = log[i];
      if (!e || typeof e.ts !== 'number') continue;
      if (e.ts <= ts) best = e;
      else break;
    }
    return best ? Math.round(best.v) : null;
  }

  function comparison(now) {
    var t = now || Date.now();
    var cut = t - WIN_DAYS * DAY;
    var list = games().map(facts);
    return {
      cur: windowAgg(list, cut, t + 1),
      old: windowAgg(list, cut - WIN_DAYS * DAY, cut),
      ptsNow: pointsNow(),
      ptsOld: pointsAt(cut),
      cut: cut
    };
  }

  /* ---------------- اختيار مهمة اليوم ---------------- */
  function recentFacts(n, skip) {
    var list = games().map(facts);
    return list.slice(skip || 0, (skip || 0) + n);
  }

  function pickTask() {
    var list = games();

    /* ١) مفيش سجل خالص */
    if (!list.length) {
      return {
        id: 'first', icon: '♟', kind: 'game', target: 1,
        title: 'العب أول مباراة النهارده',
        why: 'السجل لسه فاضي، فمفيش أرقام أقيس عليها. مباراة واحدة كفاية عشان أبدأ أبني لك مهمة على أداءك الحقيقي.',
        route: '#/play', cta: 'العب مباراة'
      };
    }

    /* ٢) آخر مباراة لسه من غير تحليل: من غيرها مفيش دقة ولا أخطاء */
    var last = list[0];
    if (!last.analysis) {
      return {
        id: 'analyse', icon: '🔍', kind: 'analysis', target: 1,
        title: 'حلّل آخر مباراة',
        why: 'آخر مباراة في السجل لسه من غير تحليل، ومن غير التحليل مفيش دقة ولا أخطاء لكل ١٠ نقلات. التحليل هو اللي بيخلّي المهمة الجاية على مقاسك.',
        route: '#/analysis/' + esc(last.id || ''),
        cta: 'افتح التحليل'
      };
    }

    var recent = recentFacts(RECENT_N, 0);
    var prev = recentFacts(PREV_N, RECENT_N);
    var rErr = avgOf(recent, 'err10');
    var pErr = avgOf(prev, 'err10');
    var rAcc = avgOf(recent, 'acc');
    var pAcc = avgOf(prev, 'acc');
    var rWin = winRateOf(recent);
    var pWin = winRateOf(prev);
    var now = pointsNow();
    var week = pointsAt(Date.now() - 7 * DAY);

    /* ٣) الأخطاء زادت أو هي عالية أصلاً: تمرين تكتيكي */
    var jumped = (rErr != null && pErr != null && rErr - pErr >= 0.5 && rErr >= pErr * 1.25);
    var high = (rErr != null && rErr >= 3);
    if (jumped || high) {
      var why3 = 'أخطاؤك في آخر ' + RECENT_N + ' مباريات ' + per10(rErr) + ' خطأ لكل ١٠ نقلات';
      if (pErr != null) why3 += '، وقبلهم كان ' + per10(pErr);
      else why3 += '، والرقم ده عالي';
      why3 += '. الأخطاء دي مش نقص معرفة — دي لحظات بتتسرّع فيها، والتمارين التكتيكية هي أسرع حاجة تظبطها.';
      return {
        id: 'tactics', icon: '🎯', kind: 'puzzles', target: 5,
        title: 'العب ٥ ألغاز تكتيكية',
        why: why3,
        route: '#/train/mate2/0', cta: 'ابدأ الألغاز'
      };
    }

    /* ٤) الدقة نزلت بشكل واضح: راجع أخطاء آخر مباراة */
    if (rAcc != null && pAcc != null && pAcc - rAcc >= 5) {
      return {
        id: 'review', icon: '📉', kind: 'manual', target: 1,
        title: 'راجع أخطاء آخر مباراة',
        why: 'دقتك في آخر ' + RECENT_N + ' مباريات ' + pct(rAcc) + '، وقبلهم كانت ' + pct(pAcc) +
          '. الفرق ' + Math.round(pAcc - rAcc) + ' نقط، وأغلب الوقت السبب نقلتين أو تلاتة مش أكتر — راجعهم واحدة واحدة.',
        route: '#/analysis/' + esc(last.id || ''), cta: 'افتح المراجعة'
      };
    }

    /* ٥) النتيجة نزلت والدقة ثابتة: مش مشكلة حساب، دي تحويل مكسب لخسارة */
    if (rWin != null && pWin != null && pWin - rWin >= 20 && (rAcc == null || pAcc == null || pAcc - rAcc < 5)) {
      return {
        id: 'convert', icon: '♞', kind: 'game', target: 1,
        title: 'العب مباراة واحدة بطول ١٠ دقايق',
        why: 'نسبة فوزك في آخر ' + RECENT_N + ' مباريات ' + pct(rWin) + ' بعد ما كانت ' + pct(pWin) +
          '، ودقتك زي ما هي — يعني المشكلة في إدارة الوقت مش في الحساب. مباراة أطول شوية بتديك وقت تفكر.',
        route: '#/play', cta: 'العب مباراة'
      };
    }

    /* ٦) النقاط نزلت في الأسبوع: انزل مستوى وثبّت الأساسيات */
    if (now != null && week != null && week - now >= 25) {
      return {
        id: 'points', icon: '▤', kind: 'puzzles', target: 5,
        title: 'العب ٥ ألغاز مات في نقلة',
        why: 'نقاطك نزلت ' + Math.round(week - now) + ' نقطة في آخر أسبوع (' + week + ' ← ' + now +
          '). أسهل طريق للرجوع إنك ترجع للأساسيات: ألغاز قصيرة بتتأكد فيها من كل كش قبل ما تلعبه.',
        route: '#/train/mate1/0', cta: 'ابدأ الألغاز'
      };
    }

    /* ٧) الحالة كويسة: مهمة الحفاظ على الإيقاع */
    var good = (rAcc != null && rAcc >= 80);
    return {
      id: 'keep', icon: '☀', kind: 'daily', target: 1,
      title: good ? 'العب لغز النهارده' : 'العب ٥ ألغاز مات في نقلتين',
      why: (good
        ? 'دقتك ' + pct(rAcc) + ' في آخر ' + RECENT_N + ' مباريات — الأداء ثابت، فالمهمة النهارده إيقاع بس: لغز واحد يخلّيك في المود.'
        : 'مفيش حاجة باينة نزّلت أداءك في آخر ' + RECENT_N + ' مباريات، فالأفضل تشتغل على التكتيك بهدوء بدل ما تغيّر حاجة شغالة.'),
      route: good ? '#/daily' : '#/train/mate2/0',
      cta: good ? 'افتح لغز النهارده' : 'ابدأ الألغاز'
    };
  }

  /* الأرقام اللي اتبنت عليها المهمة — بتتعرض في «الأرقام اللي بنيت عليها» */
  function evidenceRows() {
    var recent = recentFacts(RECENT_N, 0);
    var prev = recentFacts(PREV_N, RECENT_N);
    var rows = [];
    var rAcc = avgOf(recent, 'acc'), pAcc = avgOf(prev, 'acc');
    var rErr = avgOf(recent, 'err10'), pErr = avgOf(prev, 'err10');
    var rWin = winRateOf(recent), pWin = winRateOf(prev);
    if (rAcc != null || pAcc != null) rows.push(['الدقة', pct(rAcc), pct(pAcc)]);
    if (rErr != null || pErr != null) rows.push(['أخطاء لكل ١٠ نقلات', per10(rErr), per10(pErr)]);
    if (rWin != null || pWin != null) rows.push(['نسبة الفوز', pct(rWin), pct(pWin)]);
    return rows;
  }

  /* ---------------- الحالة المحفوظة ---------------- */
  function blank() {
    return { v: 1, day: '', task: null, startedAt: 0, doneAt: 0, baseline: 0, streak: 0, lastDone: '', log: [] };
  }
  function load() {
    var st = blank();
    var raw = null;
    try { raw = window.localStorage.getItem(KEY); } catch (e) { return st; }
    if (!raw) return st;
    var d = null;
    try { d = JSON.parse(raw); } catch (e) { return st; }
    if (!d || typeof d !== 'object') return st;
    if (d.task && typeof d.task === 'object') st.task = d.task;
    st.day = typeof d.day === 'string' ? d.day : '';
    st.startedAt = +d.startedAt || 0;
    st.doneAt = +d.doneAt || 0;
    st.baseline = +d.baseline || 0;
    st.streak = +d.streak || 0;
    st.lastDone = typeof d.lastDone === 'string' ? d.lastDone : '';
    st.log = Array.isArray(d.log) ? d.log.slice(-60) : [];
    return st;
  }
  function save(st) {
    try { window.localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {}
  }

  /* مهمة واحدة في اليوم: لو اليوم اتغير بنقفل اللي فات ونحسب واحدة جديدة */
  function stateForToday() {
    var st = load();
    var day = todayKey();
    if (st.day === day && st.task && st.task.id) return st;
    if (st.day && st.task && st.task.id) {
      st.log.push({ day: st.day, id: st.task.id, done: !!st.doneAt });
      if (st.log.length > 60) st.log = st.log.slice(-60);
    }
    /* الستريك بيفضل شغال لو آخر يوم خلّصت فيه هو إمبارح أو النهارده */
    if (st.lastDone && st.lastDone !== yesterdayKey() && st.lastDone !== day) st.streak = 0;
    st.day = day;
    st.task = pickTask();
    st.startedAt = 0;
    st.doneAt = 0;
    st.baseline = 0;
    save(st);
    return st;
  }

  /* ---------------- تسجيل إنها اتعملت ---------------- */
  function baselineFor(task) {
    if (!task) return 0;
    if (task.kind === 'puzzles') return (window.Store && Store.puzzlesSolved) ? Store.puzzlesSolved() : 0;
    if (task.kind === 'game') return games().length;
    return 0;
  }

  /* المهمة بتتقفل لوحدها لما الأرقام تقول إنها اتعملت */
  function autoDone(st) {
    var t = st.task;
    if (!t || st.doneAt) return false;
    if (t.kind === 'puzzles') {
      if (!window.Store || !Store.puzzlesSolved) return false;
      return (Store.puzzlesSolved() - (st.baseline || 0)) >= (t.target || 1);
    }
    if (t.kind === 'game') return (games().length - (st.baseline || 0)) >= 1;
    if (t.kind === 'analysis') {
      var l = games()[0];
      return !!(l && l.analysis);
    }
    if (t.kind === 'daily') {
      if (!window.Daily || !Daily.state) return false;
      var ds = Daily.state();
      return !!(ds && ds.day === Daily.dayKey() && ds.solved);
    }
    return false;
  }

  function markDone(st, auto) {
    if (st.doneAt) return false;
    st.doneAt = Date.now();
    var day = todayKey();
    st.streak = (st.lastDone === yesterdayKey() || st.lastDone === day) ? (st.streak || 0) + 1 : 1;
    st.lastDone = day;
    save(st);
    if (!auto) toast('تمام — المهمة اتقفلت النهارده ✓');
    return true;
  }

  /* ---------------- كارت المدرب ---------------- */
  function streakText(st) {
    var n = st.streak || 0;
    if (!n) return '';
    if (n === 1) return '🔥 يوم واحد';
    if (n === 2) return '🔥 يومين ورا بعض';
    if (n <= 10) return '🔥 ' + n + ' أيام ورا بعض';
    return '🔥 ' + n + ' يوم ورا بعض';
  }

  function coachHtml(st) {
    var t = st.task;
    var done = !!st.doneAt;
    var started = !!st.startedAt && !done;
    var ev = evidenceRows();
    var evHtml = '';
    if (ev.length) {
      evHtml = '<details class="cp-ev"><summary>الأرقام اللي بنيت عليها</summary><div class="cp-ev-body">' +
        '<div class="cp-ev-head"><span>آخر ' + RECENT_N + '</span><span>قبلهم</span></div>' +
        ev.map(function (r) {
          return '<div class="cp-ev-row"><span class="cp-ev-lab">' + esc(r[0]) + '</span>' +
            '<span class="cp-ev-now">' + esc(r[1]) + '</span>' +
            '<span class="cp-ev-old">' + esc(r[2]) + '</span></div>';
        }).join('') +
        '</div></details>';
    }
    var body = done
      ? '<div class="cp-done-box"><span class="cp-done-mark" aria-hidden="true">✓</span>' +
        '<div><h3 class="cp-title">المهمة اتعملت النهارده</h3>' +
        '<p class="cp-why">مهمة بكرة بتتحسب لوحدها من مبارياتك الجديدة.</p></div></div>'
      : '<h3 class="cp-title">' + esc(t.title) + '</h3>' +
        '<p class="cp-why"><span class="cp-why-lab">ليه؟</span> ' + esc(t.why) + '</p>' + evHtml;

    var foot = done
      ? '<div class="cp-foot">' + (streakText(st) ? '<span class="cp-streak">' + esc(streakText(st)) + '</span>' : '') +
        '<button type="button" class="cp-btn ghost" data-cp="tomorrow">شوف مهمة بكرة</button></div>'
      : '<div class="cp-foot">' +
        '<button type="button" class="cp-btn go" data-cp="go" data-route="' + esc(t.route) + '">' +
        (started ? 'كمّل المهمة' : 'ابدأ') + ' <span class="cp-arw" aria-hidden="true">←</span></button>' +
        '<button type="button" class="cp-btn ghost" data-cp="done">' + (started ? 'خلّصتها ✓' : 'علّم إنها اتعملت') + '</button>' +
        (streakText(st) ? '<span class="cp-streak">' + esc(streakText(st)) + '</span>' : '') +
        '</div>';

    return '<article class="cp-card' + (done ? ' is-done' : '') + '" id="' + COACH_ID + '"' +
      ' data-state="' + (done ? 'done' : (started ? 'started' : 'task')) + '"' +
      ' aria-labelledby="cpCoachTitle">' +
      '<header class="cp-head">' +
      '<h2 class="cp-kicker" id="cpCoachTitle"><span class="cp-glyph" aria-hidden="true">' + esc(t.icon || '🎯') + '</span>مدرب شخصي</h2>' +
      '<span class="cp-tag">مهمة النهارده</span>' +
      '</header>' +
      '<div class="cp-body">' + body + '</div>' +
      foot +
      '</article>';
  }

  /* بعض المسارات (الألغاز) محتاجة data/puzzles.js قبل ما تفتح */
  function goRoute(route) {
    if (!route) return;
    if (!window.App || !App.go) { location.hash = route; return; }
    var needsPuzzles = (route.indexOf('#/train') === 0 || route === '#/vision' || route === '#/rush');
    if (needsPuzzles && window.Training && Training.loaded && !Training.loaded()) {
      Training.load().then(function () { App.go(route); }).catch(function () { App.go(route); });
      return;
    }
    App.go(route);
  }

  function bindCoach(card, st) {
    card.addEventListener('click', function (e) {
      var b = e.target && e.target.closest ? e.target.closest('button[data-cp]') : null;
      if (!b) return;
      click();
      var act = b.getAttribute('data-cp');
      if (act === 'go') {
        if (!st.startedAt) {
          st.startedAt = Date.now();
          st.baseline = baselineFor(st.task);
          save(st);
        }
        goRoute(b.getAttribute('data-route') || (st.task && st.task.route) || '#/play');
      } else if (act === 'done') {
        markDone(st, false);
        repaint();
      } else if (act === 'tomorrow') {
        toast('مهمة بكرة بتتفتح لوحدها أول ما تفتح الموقع');
      }
    });
  }

  /* مكان الكارت: بعد الهيرو مباشرة، وفوق كارت «خطة الأسبوع» لو موجود */
  function place(page, card) {
    var hp = page.querySelector('.hp-card');
    if (hp && hp.parentNode === page) { page.insertBefore(card, hp); return; }
    var anchor = page.querySelector('.hero') || page.querySelector('.modes');
    if (anchor && anchor.parentNode === page) page.insertBefore(card, anchor.nextSibling);
    else page.insertBefore(card, page.firstChild);
  }

  function mountCoach() {
    if (routeName() !== 'home') return;
    var v = view();
    if (!v) return;
    var page = v.querySelector('.page.home') || v.querySelector('.page');
    if (!page) return;
    var old = page.querySelector('#' + COACH_ID);
    if (old && old.parentNode) old.parentNode.removeChild(old);

    var st = stateForToday();
    if (autoDone(st)) markDone(st, true);
    var card = h(coachHtml(st));
    place(page, card);
    bindCoach(card, st);
    /* كارت «خطة الأسبوع» بيتحط بعد الرئيسية بشوية: بنتأكد إن كارتنا فوقه */
    setTimeout(function () {
      if (card.isConnected && card.parentNode === page) place(page, card);
    }, 140);
  }

  /* ---------------- قسم المقارنة ---------------- */
  function arrow(diff, lowerBetter) {
    if (diff == null || !isFinite(diff) || Math.round(diff * 10) === 0) {
      return { sym: '=', cls: 'flat', txt: 'زي ما هو' };
    }
    var up = diff > 0;
    var good = lowerBetter ? !up : up;
    return { sym: up ? '▲' : '▼', cls: good ? 'good' : 'bad', txt: '' };
  }

  function fmtVal(v, kind) {
    if (v == null || !isFinite(v)) return '—';
    if (kind === 'acc' || kind === 'win') return Math.round(v) + '%';
    if (kind === 'err') return (Math.round(v * 10) / 10) + '';
    return String(Math.round(v));
  }

  function diffText(diff, kind) {
    if (diff == null || !isFinite(diff)) return '—';
    var r = (kind === 'err') ? (Math.round(diff * 10) / 10) : Math.round(diff);
    if (r === 0) return '0';
    return (r > 0 ? '+' : '−') + Math.abs(r);
  }

  function cmpRow(label, kind, nowV, oldV, lowerBetter, note) {
    var diff = (nowV != null && oldV != null) ? (nowV - oldV) : null;
    var a = arrow(diff, lowerBetter);
    return '<div class="cp-cmp-row">' +
      '<span class="cp-cmp-lab">' + esc(label) +
      (note ? '<span class="cp-cmp-note">' + esc(note) + '</span>' : '') + '</span>' +
      '<span class="cp-cmp-vals">' +
      '<span class="cp-cmp-now">' + esc(fmtVal(nowV, kind)) + '</span>' +
      '<span class="cp-cmp-arw ' + a.cls + '" aria-hidden="true">' + a.sym + '</span>' +
      '<span class="cp-cmp-old">' + esc(fmtVal(oldV, kind)) + '</span>' +
      '</span>' +
      '<span class="cp-cmp-diff ' + a.cls + '">' + esc(diffText(diff, kind)) + '</span>' +
      '</div>';
  }

  function compareHtml(cmp, id) {
    var cur = cmp.cur, old = cmp.old;
    var anyData = (cur.games + old.games) > 0;
    var rows = cmpRow('الدقة', 'acc', cur.acc, old.acc, false,
        (cur.analysed + old.analysed) ? gamesWord(cur.analysed + old.analysed) + ' متحللة' : 'محتاج تحليل')
      + cmpRow('نسبة الفوز', 'win', cur.winRate, old.winRate, false,
        (cur.games + old.games) ? gamesWord(cur.games + old.games) : '')
      + cmpRow('أخطاء لكل ١٠ نقلات', 'err', cur.err10, old.err10, true, '')
      + cmpRow('النقاط', 'pts', cmp.ptsNow, cmp.ptsOld, false, '');

    return '<section class="cp-cmp" id="' + id + '" aria-labelledby="' + id + 'Title">' +
      '<header class="cp-cmp-head">' +
      '<h2 class="cp-cmp-title" id="' + id + 'Title">قارن نفسك قبل شهر</h2>' +
      '<span class="cp-cmp-sub">آخر ' + WIN_DAYS + ' يوم مقابل الـ' + WIN_DAYS + ' يوم اللي قبلهم</span>' +
      '</header>' +
      '<p class="cp-cmp-legend">الرقم الأول دلوقتي، والتاني قبل شهر، والسهم للفرق.</p>' +
      '<div class="cp-cmp-grid">' + rows + '</div>' +
      (anyData ? '' : '<p class="cp-cmp-empty">محتاج مباريات في الشهرين عشان المقارنة تبان. العب كام مباراة وحلّلهم وأنا أعملك المقارنة.</p>') +
      '<p class="cp-cmp-foot">الأرقام من سجلك: الدقة والأخطاء من تقارير التحليل، والنسبة من نتايج المباريات، والنقاط من سجل التغيير.</p>' +
      '</section>';
  }

  function mountCompare() {
    var name = routeName();
    if (name !== 'home' && name !== 'stats') return;
    var v = view();
    if (!v) return;
    var page = v.querySelector('.page');
    if (!page) return;
    var id = name === 'stats' ? CMP_STATS_ID : CMP_ID;
    var old = page.querySelector('#' + id);
    if (old && old.parentNode) old.parentNode.removeChild(old);
    var cmp = null;
    try { cmp = comparison(); } catch (e) { return; }
    var sec = h(compareHtml(cmp, id));
    if (name === 'stats') {
      var strip = page.querySelector('.stat-strip');
      if (strip && strip.parentNode === page) page.insertBefore(sec, strip.nextSibling);
      else page.appendChild(sec);
    } else {
      page.appendChild(sec);
    }
  }

  /* ---------------- التركيب ---------------- */
  function repaint() {
    try { mountCoach(); } catch (e) {}
    try { mountCompare(); } catch (e) {}
  }

  function install() {
    if (!window.App || !App.render) return false;
    if (App.render.__cpWrapped) return true;
    var orig = App.render;
    App.render = function () {
      var out = orig.apply(App, arguments);
      try { repaint(); } catch (e) { /* الكارت مايوقعش الصفحة لو حصلت مشكلة */ }
      return out;
    };
    App.render.__cpWrapped = 1;
    return true;
  }

  /* window.App ممكن يكون لسه ما اتحمّلش: بنعيد المحاولة بـ setTimeout */
  var tries = 0;
  function boot() {
    if (install()) {
      try { repaint(); } catch (e) {}
      return;
    }
    if (tries++ > 40) return;          /* ~8 ثواني وبنسيبها — مفيش لوب مالوش آخر */
    setTimeout(boot, 200);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
  window.addEventListener('hashchange', function () {
    if (!install()) return;
    try { repaint(); } catch (e) {}
  });
  /* لو التبويب رجع للواجهة بعد نص يوم، المهمة تتحدّث لو اليوم اتغير */
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState !== 'visible') return;
    try { repaint(); } catch (e) {}
  });

  window.CoachPlus = {
    task: function () { return stateForToday().task; },
    comparison: comparison,
    key: KEY
  };
})();
