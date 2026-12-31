/* «أهداف الأسبوع» — js/weeklygoals.js
   اللاعب بيحدد أرقام الأسبوع (مباريات، كسب، ألغاز، مراحل، أيام لعب)، والموقع
   بيعدّها من اللي محفوظ على الجهاز ويوريه شريط لكل هدف.
   الأسبوع بيبدأ السبت (زي ما الناس بتعد هنا)، والأرقام بتتصفّر لوحدها أول أسبوع
   جديد من غير ما تلمس أي إعداد تاني.
   الملف مستقل: صفحة #/goals + كارت في الرئيسية، وملفوش أي تعديل في ملف قديم. */
(function () {
  'use strict';
  if (window.__wgLoaded) return;
  window.__wgLoaded = true;

  var KEY = 'wg';                    /* {week, t:{games,wins,puzzles,stages,days}, base:{puzzles,stages}, claimed} */
  var GOALS = ['games', 'wins', 'puzzles', 'stages', 'days'];
  var MIN = { games: 1, wins: 0, puzzles: 0, stages: 0, days: 1 };
  var MAX = { games: 40, wins: 30, puzzles: 200, stages: 30, days: 7 };
  var STEP = { games: 1, wins: 1, puzzles: 5, stages: 1, days: 1 };
  var DEF = { games: 5, wins: 3, puzzles: 10, stages: 2, days: 3 };
  var REWARD = 30;
  /* أيقونة هدف مرسومة (مش إيموجي: الإيموجي بيطلع مربع فاضي على بعض الأجهزة) */
  var ICON = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" style="vertical-align:-3px" aria-hidden="true">' +
    '<circle cx="12" cy="12" r="8.4"/><circle cx="12" cy="12" r="4.2"/><circle cx="12" cy="12" r="1.1" fill="currentColor"/></svg>';                   /* XP مرة واحدة لما الأسبوع يخلص */

  var WORDS = {
    ar: {
      title: 'أهداف الأسبوع',
      sub: 'حدد أرقامك انت، والموقع بيعدّها لوحده من اللي بتلعبه.',
      card: 'أهداف الأسبوع',
      cardSub: 'مباريات · كسب · ألغاز · مراحل · أيام',
      open: 'افتح الأهداف',
      week: 'الأسبوع من {a} لـ {b}',
      games: 'مباريات', wins: 'كسب', puzzles: 'ألغاز', stages: 'مراحل', days: 'أيام لعب',
      of: 'من',
      target: 'الهدف',
      setLab: 'ظبّط الرقم',
      doneTag: 'الهدف خلص ✓',
      summary: 'خلصت {d} من {n} أهداف',
      allDone: 'الأهداف كلها خلصت — خد {x} XP',
      claimed: 'اتاخدت ✓',
      claim: 'خد المكافأة',
      reset: 'رجّع الأرقام الافتراضية',
      hint: 'الأرقام بتتصفّر لوحدها أول كل أسبوع (السبت). لو الهدف خلص، الشريط بيتلوّن.',
      saved: 'الأهداف اتظبطت',
      newWeek: 'أسبوع جديد — الأرقام رجعت من الأول',
      gamesUnit: 'مباراة', winsUnit: 'فوز', puzzlesUnit: 'لغز', stagesUnit: 'مرحلة', daysUnit: 'يوم'
    },
    en: {
      title: 'Weekly goals',
      sub: 'Set your own numbers; the site counts them from what you play.',
      card: 'Weekly goals',
      cardSub: 'Games · Wins · Puzzles · Stages · Days',
      open: 'Open goals',
      week: 'Week of {a} to {b}',
      games: 'Games', wins: 'Wins', puzzles: 'Puzzles', stages: 'Stages', days: 'Days played',
      of: 'of',
      target: 'Target',
      setLab: 'Adjust',
      doneTag: 'Done ✓',
      summary: '{d} of {n} goals done',
      allDone: 'All goals done — take {x} XP',
      claimed: 'Claimed ✓',
      claim: 'Claim reward',
      reset: 'Back to defaults',
      hint: 'Numbers reset by themselves each week (Saturday). A finished goal turns the bar gold.',
      saved: 'Goals saved',
      newWeek: 'New week — the numbers started over',
      gamesUnit: 'games', winsUnit: 'wins', puzzlesUnit: 'puzzles', stagesUnit: 'stages', daysUnit: 'days'
    }
  };

  /* لغة الواجهة: en-US → en، واللهجات العربية → ar، وأي لغة تانية → en
     (قبل كده كان بيرجع ar لأي لغة مش في الجدول، فالنصوص كانت تفضل عربي في en/ja/... ) */
  var AR_LANGS = { ar: 1, eg: 1, fl: 1, sd: 1, lb: 1, sy: 1, ma: 1, sa: 1, kw: 1, jo: 1 };
  function baseLang() {
    var l = '';
    try { l = (window.I18N && I18N.getLang()) || 'ar'; } catch (e) { l = 'ar'; }
    l = String(l);
    if (AR_LANGS[l]) return 'ar';
    if (l.indexOf('en') === 0) return 'en';
    return 'en';
  }
  function t(k, p) {
    var l = baseLang();
    var pack = WORDS[l] || WORDS.ar;
    var s = (pack && pack[k]) || WORDS.ar[k] || '';
    if (p) for (var key in p) s = s.replace(new RegExp('\\{' + key + '\\}', 'g'), p[key]);
    return s;
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function click() { if (window.Sound) { try { Sound.click(); } catch (e) {} } }
  function toast(m) { if (window.App && App.toast) { try { App.toast(m); } catch (e) {} } }
  function go(h) { if (window.App && App.go) App.go(h); }
  function routeName() {
    return (location.hash || '#/home').replace(/^#\/?/, '').split('/')[0] || 'home';
  }

  /* ---------- الأسبوع ---------- */
  function weekStart(d) {
    d = d || new Date();
    var day = d.getDay();                       /* 0 الأحد … 6 السبت */
    var back = (day + 1) % 7;                   /* السبت = 0 */
    return new Date(d.getFullYear(), d.getMonth(), d.getDate() - back, 0, 0, 0, 0);
  }
  function weekEnd(d) {
    var s = weekStart(d);
    return new Date(s.getFullYear(), s.getMonth(), s.getDate() + 7, 0, 0, 0, 0);
  }
  function dayKey(d) {
    function p(n) { return (n < 10 ? '0' : '') + n; }
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
  }
  function shortDate(d) {
    function p(n) { return (n < 10 ? '0' : '') + n; }
    return p(d.getDate()) + '/' + p(d.getMonth() + 1);
  }

  /* ---------- الحفظ ---------- */
  function defaults() {
    return {
      week: dayKey(weekStart()),
      t: { games: DEF.games, wins: DEF.wins, puzzles: DEF.puzzles, stages: DEF.stages, days: DEF.days },
      base: { puzzles: puzzlesNow(), stages: stagesNow() },
      claimed: false
    };
  }
  function puzzlesNow() {
    try { return window.Store ? Store.puzzlesSolved() : 0; } catch (e) { return 0; }
  }
  function stagesNow() {
    try { return window.Store ? Store.stagesDone() : 0; } catch (e) { return 0; }
  }

  var rolled = false;
  function state() {
    var s = null;
    try { s = Store.get(KEY); } catch (e) {}
    if (!s || typeof s !== 'object' || !s.t) { s = defaults(); save(s); return s; }
    var wk = dayKey(weekStart());
    if (s.week !== wk) {
      /* أسبوع جديد: الأرقام ترجع، والعدّاد يقف على اللي اتعمل من دلوقتي */
      s = {
        week: wk,
        t: {
          games: num(s.t.games, DEF.games), wins: num(s.t.wins, DEF.wins),
          puzzles: num(s.t.puzzles, DEF.puzzles), stages: num(s.t.stages, DEF.stages),
          days: num(s.t.days, DEF.days)
        },
        base: { puzzles: puzzlesNow(), stages: stagesNow() },
        claimed: false
      };
      save(s);
      rolled = true;
    }
    if (!s.base || typeof s.base !== 'object') {
      s.base = { puzzles: puzzlesNow(), stages: stagesNow() };
      save(s);
    }
    return s;
  }
  function num(v, d) {
    v = +v;
    return isFinite(v) && v >= 0 ? Math.round(v) : d;
  }
  function save(s) {
    try { Store.set(KEY, s); } catch (e) {}
  }

  /* ---------- العدّ ---------- */
  function gamesInWeek() {
    var list = [];
    try { list = window.History ? History.all() : []; } catch (e) { list = []; }
    if (!Array.isArray(list)) return [];
    var a = weekStart().getTime(), b = weekEnd().getTime();
    return list.filter(function (r) {
      if (!r || typeof r !== 'object') return false;
      if (r.mode === 'imported') return false;
      var ts = +r.ts;
      return isFinite(ts) && ts >= a && ts < b;
    });
  }
  function progress(s) {
    var games = gamesInWeek();
    var wins = games.filter(function (r) { return r.outcome === 'win' || r.outcome === 'white'; }).length;
    var days = {};
    games.forEach(function (r) { days[dayKey(new Date(+r.ts))] = 1; });
    var pz = Math.max(0, puzzlesNow() - (s.base.puzzles || 0));
    var st = Math.max(0, stagesNow() - (s.base.stages || 0));
    if (pz > 0 || st > 0) days[dayKey(new Date())] = 1;
    return {
      games: games.length, wins: wins, puzzles: pz, stages: st,
      days: Math.min(7, Object.keys(days).length)
    };
  }

  function bar(cur, target, done) {
    var pct = target > 0 ? Math.min(100, Math.round((cur / target) * 100)) : 100;
    return '<div class="wg-bar' + (done ? ' done' : '') + '" role="progressbar" aria-valuemin="0" aria-valuemax="' +
      Math.max(1, target) + '" aria-valuenow="' + Math.min(cur, target) + '"><i style="width:' + pct + '%"></i></div>';
  }

  /* ---------- كارت الرئيسية ---------- */
  var CARD_ID = 'wgCard';
  function cardHtml(s) {
    var p = progress(s);
    var rows = ['games', 'puzzles', 'days'].map(function (k) {
      var done = p[k] >= s.t[k];
      return '<div class="wg-mini-row"><span class="wg-lab">' + esc(t(k)) + '</span>' +
        bar(p[k], s.t[k], done) +
        '<span class="wg-num">' + p[k] + '/' + s.t[k] + '</span></div>';
    }).join('');
    var doneCount = GOALS.filter(function (k) { return p[k] >= s.t[k]; }).length;
    return '<section class="wg-card" id="' + CARD_ID + '" aria-labelledby="wgCardTitle">' +
      '<div class="wg-card-head">' +
      '<h3 id="wgCardTitle">' + ICON + ' ' + esc(t('card')) + '</h3>' +
      '<span class="wg-card-sub">' + esc(t('summary', { d: doneCount, n: GOALS.length })) + '</span>' +
      '</div>' +
      '<div class="wg-mini">' + rows + '</div>' +
      '<div class="wg-foot">' +
      '<button type="button" class="btn ghost" id="wgOpen">' + esc(t('open')) + '</button>' +
      (doneCount === GOALS.length && !s.claimed ? '<span class="wg-done-tag">' + esc(t('allDone', { x: REWARD })) + '</span>' : '') +
      '</div></section>';
  }

  function homeCard() {
    var v = document.getElementById('view');
    if (!v) return;
    var page = v.querySelector('.page.home');
    if (!page) return;
    var s = state();
    var old = page.querySelector('#' + CARD_ID);
    var node = document.createElement('div');
    node.innerHTML = cardHtml(s).trim();
    var card = node.firstElementChild;
    if (old) { old.parentNode.replaceChild(card, old); }
    else {
      var strip = page.querySelector('.stat-strip');
      if (strip && strip.parentNode) strip.parentNode.insertBefore(card, strip.nextSibling);
      else page.appendChild(card);
    }
    var open = card.querySelector('#wgOpen');
    if (open) open.addEventListener('click', function () { click(); go('#/goals'); });
    if (rolled) { rolled = false; toast(t('newWeek')); }
  }

  /* ---------- الصفحة ---------- */
  function pageHtml(s) {
    var p = progress(s);
    var a = weekStart(), b = new Date(weekEnd().getTime() - 1);
    var doneCount = GOALS.filter(function (k) { return p[k] >= s.t[k]; }).length;
    var rows = GOALS.map(function (k) {
      var done = p[k] >= s.t[k];
      return '<article class="wg-goal" data-goal="' + k + '">' +
        '<div class="wg-goal-head"><b>' + esc(t(k)) + '</b>' +
        (done ? '<span class="wg-done-tag">' + esc(t('doneTag')) + '</span>' : '') +
        '<span class="wg-count">' + p[k] + ' <span>' + esc(t('of')) + ' ' + s.t[k] + '</span></span></div>' +
        bar(p[k], s.t[k], done) +
        '<div class="wg-set">' +
        '<span class="wg-set-lab">' + esc(t('target')) + '</span>' +
        '<button type="button" class="wg-step" data-d="-1" data-k="' + k + '"' + (s.t[k] <= MIN[k] ? ' disabled' : '') + ' aria-label="-">−</button>' +
        '<span class="wg-target">' + s.t[k] + '</span>' +
        '<button type="button" class="wg-step" data-d="1" data-k="' + k + '"' + (s.t[k] >= MAX[k] ? ' disabled' : '') + ' aria-label="+">+</button>' +
        '</div></article>';
    }).join('');

    return '<div class="page wg-page">' +
      '<section class="wg-hero">' +
      '<h2>' + ICON + ' ' + esc(t('title')) + '</h2>' +
      '<p>' + esc(t('sub')) + '</p>' +
      '<div class="wg-week">' + esc(t('week', { a: shortDate(a), b: shortDate(b) })) + '</div>' +
      '</section>' +
      '<div class="wg-list">' + rows + '</div>' +
      '<div class="wg-summary' + (doneCount === GOALS.length ? ' all-done' : '') + '">' +
      '<span class="wg-big">' + doneCount + '/' + GOALS.length + '</span>' +
      '<span class="wg-txt">' + esc(t('summary', { d: doneCount, n: GOALS.length })) + '</span>' +
      (doneCount === GOALS.length
        ? (s.claimed
          ? '<span class="wg-done-tag">' + esc(t('claimed')) + '</span>'
          : '<button type="button" class="btn primary" id="wgClaim">' + esc(t('allDone', { x: REWARD })) + '</button>')
        : '') +
      '<button type="button" class="btn ghost" id="wgReset" style="margin-inline-start:auto">' + esc(t('reset')) + '</button>' +
      '</div>' +
      '<p class="page-sub" style="margin-top:10px">' + esc(t('hint')) + '</p>' +
      '</div>';
  }

  function renderPage() {
    if (window.App && App.applyLang) { try { App.applyLang(); } catch (e) {} }
    if (window.App && App.renderShell) { try { App.renderShell(); } catch (e) {} }
    var v = document.getElementById('view');
    if (!v) return;
    v.innerHTML = '';
    var s = state();
    var node = document.createElement('div');
    node.innerHTML = pageHtml(s).trim();
    var page = node.firstElementChild;
    v.appendChild(page);

    page.querySelectorAll('.wg-step').forEach(function (b) {
      b.addEventListener('click', function () {
        click();
        var k = b.getAttribute('data-k');
        var d = +b.getAttribute('data-d');
        var next = Math.max(MIN[k], Math.min(MAX[k], (s.t[k] || 0) + d * STEP[k]));
        if (next === s.t[k]) return;
        s.t[k] = next;
        save(s);
        renderPage();
      });
    });
    var claim = page.querySelector('#wgClaim');
    if (claim) claim.addEventListener('click', function () {
      click();
      s.claimed = true;
      save(s);
      try { if (window.Points) Points.add(REWARD); } catch (e) {}
      toast(t('allDone', { x: REWARD }));
      renderPage();
    });
    var reset = page.querySelector('#wgReset');
    if (reset) reset.addEventListener('click', function () {
      click();
      s.t = { games: DEF.games, wins: DEF.wins, puzzles: DEF.puzzles, stages: DEF.stages, days: DEF.days };
      save(s);
      toast(t('saved'));
      renderPage();
    });
    window.scrollTo(0, 0);
  }

  /* ---------- التوصيل ---------- */
  function install() {
    if (!window.App || App.__wgInstalled) return !!window.App;
    App.__wgInstalled = true;
    var orig = App.render;
    App.render = function () {
      var name = routeName();
      if (name === 'goals') { renderPage(); return; }
      var out = orig.apply(App, arguments);
      try { if (routeName() === 'home') homeCard(); } catch (e) {}
      return out;
    };
    return true;
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', install);
  else install();
  (function retry(n) {
    if (install()) return;
    if (n > 50) return;
    setTimeout(function () { retry(n + 1); }, 200);
  })(0);

  window.WeeklyGoals = {
    key: KEY,
    state: function () { return state(); },
    progress: function () { return progress(state()); },
    reward: REWARD,
    route: '#/goals'
  };
})();
