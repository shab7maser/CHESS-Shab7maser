/* «مهام اليوم» — تلات مهام بتتغير كل يوم وبتتحسب من تقدمه الحقيقي على الجهاز
   (انتصارات، تدريبات، مراحل، نقاط، لعب مع صاحب، تحدي اليوم). الملف مستقل،
   مش بيلمس ملفات اللعب، وبيحط زر في الشريط وكارت في الرئيسية بنفسه. */
(function () {
  'use strict';

  var KEY = 'shab7maser_quests_v1';

  /* كل مهمة: معيار من إحصاءاته، الهدف، والمكافأة بالنقط */
  var POOL = [
    { id: 'win1',   m: 'wins',    n: 1,  r: 15, txt: 'اكسب مباراة واحدة',            sub: 'أي وضع: مراحل أو بوت أو صاحب' },
    { id: 'win2',   m: 'wins',    n: 2,  r: 25, txt: 'اكسب مباراتين',                  sub: 'النهاردة' },
    { id: 'puz5',   m: 'puzzles', n: 5,  r: 15, txt: 'حل 5 تدريبات',                   sub: 'من قسم التدريب' },
    { id: 'puz10',  m: 'puzzles', n: 10, r: 25, txt: 'حل 10 تدريبات',                  sub: 'خد وقتك، الصح أهم من السرعة' },
    { id: 'game3',  m: 'games',   n: 3,  r: 15, txt: 'العب 3 مباريات',                 sub: 'أي وضع' },
    { id: 'friend1',m: 'friend',  n: 1,  r: 20, txt: 'العب مباراة مع صاحب',            sub: 'لينك أو على نفس الجهاز' },
    { id: 'stage1', m: 'stages',  n: 1,  r: 15, txt: 'خلّص مرحلة جديدة',               sub: 'المراحل بتفتح اللي بعدها' },
    { id: 'pts30',  m: 'points',  n: 30, r: 20, txt: 'اجمع 30 نقطة',                   sub: 'الانتصارات بتزود النقط' },
    { id: 'daily1', m: 'daily',   n: 1,  r: 20, txt: 'حل تحدي اليوم',                  sub: 'لغز اليوم في الرئيسية' },
    { id: 'eg1',    m: 'endgames',n: 1,  r: 20, txt: 'خلّص وضع من نهايات اللعب',      sub: 'كش مات لحد الآخر' },
    { id: 'min10',  m: 'minutes', n: 10, r: 20, txt: 'العب 10 دقايق',                 sub: 'أي ماتش أو تدريب — الوقت بيتحسب وأنا بلعب' },
    { id: 'clean1', m: 'clean',   n: 1,  r: 25, txt: 'اعمل ماتش من غير غلطة كبيرة',   sub: 'ماتش يتحلل ومفيش فيه بلاندر' }
  ];
  var BONUS = 30;   // مكافأة لو خلّص التلاتة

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
  function view() { return document.getElementById('view'); }
  function go(hash) { if (window.App) window.App.go(hash); }
  function toast(m) { if (window.App) window.App.toast(m); }
  function click() { if (window.Sound) window.Sound.click(); }
  function storeGet(k, d) { try { return window.Store.get(k); } catch (e) { return d; } }
  function storeSet(k, v) { try { window.Store.set(k, v); } catch (e) {} }

  function dayKey() {
    var d = new Date();
    return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
  }

  /* ---------- قياس التقدم ---------- */
  function history() {
    var hh = storeGet('history', []);
    return Array.isArray(hh) ? hh : [];
  }
  function metrics() {
    var st = storeGet('stats', {}) || {};
    var wins = st.wins || 0, losses = st.losses || 0, draws = st.draws || 0;
    var friend = 0, egDone = 0;
    history().forEach(function (r) {
      if (!r) return;
      if (r.mode === 'online' || r.mode === 'local') friend++;
      if (r.mode === 'endgame') egDone++;
    });
    var eg = 0;
    try {
      var raw = localStorage.getItem('shab7maser_endgames_v1');
      var ep = raw ? JSON.parse(raw) : null;
      if (ep && ep.done) eg = Object.keys(ep.done).filter(function (k) { return ep.done[k]; }).length;
    } catch (err) {}
    var daily = 0;
    try {
      var ds = window.Daily && window.Daily.state ? window.Daily.state() : null;
      if (ds && ds.day === dayKey() && ds.solved) daily = 1;
    } catch (err) {}
    return {
      wins: wins,
      puzzles: (window.Store && Store.puzzlesSolved) ? Store.puzzlesSolved() : 0,
      games: wins + losses + draws,
      friend: friend,
      stages: (window.Store && Store.stagesDone) ? Store.stagesDone() : 0,
      points: (window.Points ? Points.get() : 1000),
      daily: daily,
      endgames: eg,
      /* الحاجتين دول من js/questsxp.js: دقايق اللعب النهاردة، وماتشات نضيفة */
      minutes: (window.QuestXp && QuestXp.minutesToday) ? QuestXp.minutesToday() : 0,
      clean: (window.QuestXp && QuestXp.cleanGamesToday) ? QuestXp.cleanGamesToday() : 0
    };
  }

  /* ---------- حالة اليوم ---------- */
  function state() {
    var s = storeGet(KEY, null);
    var today = dayKey();
    if (!s || s.day !== today || !s.base) {
      s = { day: today, base: metrics(), claimed: [], bonus: false };
      storeSet(KEY, s);
    }
    return s;
  }
  function save(s) { storeSet(KEY, s); }

  function seedRand(seed) {
    var x = 0;
    for (var i = 0; i < seed.length; i++) x = (x * 31 + seed.charCodeAt(i)) % 100000;
    return function () {
      x = (x * 1103515245 + 12345) % 2147483648;
      return x / 2147483648;
    };
  }
  function todaysQuests() {
    var s = state();
    if (Array.isArray(s.quests) && s.quests.length === 3) {
      return s.quests.map(function (id) {
        for (var i = 0; i < POOL.length; i++) if (POOL[i].id === id) return POOL[i];
        return null;
      }).filter(Boolean);
    }
    var rnd = seedRand(s.day);
    var idx = POOL.map(function (_, i) { return i; });
    for (var i = idx.length - 1; i > 0; i--) {
      var j = Math.floor(rnd() * (i + 1));
      var tmp = idx[i]; idx[i] = idx[j]; idx[j] = tmp;
    }
    /* تلات مهام بمقاييس مختلفة، وواحدة منهم تدريب دايمًا */
    var picked = [], seen = {};
    var puz = null;
    idx.forEach(function (k) {
      if (picked.length >= 3) return;
      var q = POOL[k];
      if (seen[q.m]) return;
      if (q.m === 'puzzles') { if (!puz) { puz = k; picked.push(k); seen[q.m] = 1; } return; }
      picked.push(k); seen[q.m] = 1;
    });
    if (!puz) {
      for (var k2 = 0; k2 < POOL.length; k2++) {
        if (POOL[k2].m === 'puzzles') { picked[2] = k2; break; }
      }
    }
    s.quests = picked.map(function (k) { return POOL[k].id; });
    save(s);
    return picked.map(function (k) { return POOL[k]; });
  }

  function progressOf(q, s) {
    var cur = metrics();
    var base = s.base[q.m];
    if (typeof base !== 'number') base = 0;
    var val = (cur[q.m] || 0) - base;
    if (q.m === 'daily') val = cur.daily ? 1 : 0;
    /* الدقايق والماتشات النضيفة بيتقاسوا على اليوم كله، مش من لحظة فتح الصفحة */
    if (q.m === 'minutes' || q.m === 'clean') val = cur[q.m] || 0;
    if (val < 0) val = 0;
    return Math.min(val, q.n);
  }

  function summary() {
    var s = state();
    var qs = todaysQuests();
    var done = 0;
    qs.forEach(function (q) {
      if (progressOf(q, s) >= q.n) done++;
    });
    return { quests: qs, done: done, total: qs.length, claimed: s.claimed || [], bonus: !!s.bonus };
  }

  /* ---------- الواجهة ---------- */
  function row(q, s) {
    var p = progressOf(q, s);
    var ok = p >= q.n;
    var claimed = (s.claimed || []).indexOf(q.id) >= 0;
    var pct = Math.round((p / q.n) * 100);
    return '<div class="q-card' + (ok ? ' is-ok' : '') + (claimed ? ' is-claimed' : '') + '">' +
      '<div class="q-top">' +
      '<div class="q-txt"><b>' + esc(q.txt) + '</b><span>' + esc(q.sub) + '</span></div>' +
      '<div class="q-reward">+' + q.r + ' نقطة</div>' +
      '</div>' +
      '<div class="q-bar"><i style="width:' + pct + '%"></i></div>' +
      '<div class="q-bot">' +
      '<span class="q-count">' + p + ' / ' + q.n + '</span>' +
      (claimed ? '<span class="q-done">✓ اتلمت</span>'
        : ok ? '<button class="btn primary q-claim" data-claim="' + q.id + '">استلم +' + q.r + '</button>'
        : '<span class="q-wait">كمّل</span>') +
      '</div></div>';
  }

  function render() {
    var s = state();
    var sm = summary();
    var wrap = h('<div class="page quests">' +
      '<section class="q-head">' +
      '<h1>مهام اليوم</h1>' +
      '<p class="q-sub">تلات مهام بتتغير كل يوم، وبتتحسب من اللي بتعمله فعلًا على الجهاز ده.</p>' +
      '<div class="q-score"><span class="q-score-num">' + sm.done + ' / ' + sm.total + '</span><span class="q-score-lab">خلصت النهاردة</span></div>' +
      '</section>' +
      '<section class="q-list">' + sm.quests.map(function (q) { return row(q, s); }).join('') + '</section>' +
      '<section class="q-bonus' + (sm.bonus ? ' is-ok' : '') + '">' +
      '<div><b>مكافأة اليوم كله</b><span>خلّص التلات مهام وخد +' + BONUS + ' نقطة زيادة</span></div>' +
      (sm.bonus ? '<span class="q-done">✓ اتلمت</span>'
        : (sm.done === sm.total ? '<button class="btn primary" id="qBonus">استلم +' + BONUS + '</button>'
          : '<span class="q-wait">' + (sm.total - sm.done) + ' فاضلين</span>')) +
      '</section>' +
      '<p class="q-foot">المهام بتتصفّر أول ما اليوم يخلص. النقط بتتجمع في «نقطي».</p>' +
      '</div>');

    view().appendChild(wrap);

    wrap.querySelectorAll('[data-claim]').forEach(function (b) {
      b.addEventListener('click', function () {
        claim(b.getAttribute('data-claim'));
      });
    });
    var bonus = wrap.querySelector('#qBonus');
    if (bonus) bonus.addEventListener('click', function () { claimBonus(); });
  }

  function claim(id) {
    var s = state();
    var q = null;
    todaysQuests().forEach(function (x) { if (x.id === id) q = x; });
    if (!q) return;
    if ((s.claimed || []).indexOf(id) >= 0) return;
    if (progressOf(q, s) < q.n) return;
    s = state();
    s.claimed = (s.claimed || []).concat([id]);
    save(s);
    if (window.Points) Points.add(q.r);
    if (window.QuestXp) QuestXp.claim(q, dayKey());   /* XP كمان، من js/questsxp.js */
    click();
    toast((window.PHRASE ? PHRASE('خدت +') : 'خدت +') + q.r + (window.PHRASE ? PHRASE(' نقطة') : ' نقطة'));
    rerender();
  }
  function claimBonus() {
    var s = state();
    var sm = summary();
    if (sm.bonus || sm.done < sm.total) return;
    s = state();
    s.bonus = true;
    save(s);
    if (window.Points) Points.add(BONUS);
    if (window.QuestXp) QuestXp.bonus(BONUS, dayKey());
    click();
    toast('مهام اليوم كاملة! +' + BONUS + ' نقطة');
    rerender();
  }
  function rerender() {
    if (window.App) App.render();
  }

  /* ---------- زر في الشريط + كارت في الرئيسية ---------- */
  function injectNav() {
    var nav = document.getElementById('mainNav');
    if (!nav || nav.querySelector('[data-q-nav]')) return;
    var b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('data-q-nav', '1');
    b.textContent = 'مهام';
    b.addEventListener('click', function () { click(); go('#/quests'); });
    nav.appendChild(b);
  }
  function syncNav() {
    var b = document.querySelector('[data-q-nav]');
    if (!b) return;
    var name = (location.hash || '').replace(/^#\/?/, '').split('/')[0];
    b.classList.toggle('active', name === 'quests');
  }

  /* كارت صغير في الرئيسية تحت كروت الأوضاع */
  function injectHomeCard() {
    var page = document.querySelector('#view .page.home');
    if (!page || page.querySelector('[data-q-home]')) return;
    var sm = summary();
    var left = sm.total - sm.done;
    var card = h('<button class="mode-card q-home-card" data-go="#/quests">' +
      '<span class="mode-glyph">✦</span>' +
      '<span class="mode-title">مهام اليوم</span>' +
      '<span class="mode-desc">' + (left > 0 ? sm.done + ' خلصوا و' + left + ' فاضلين' : 'خلصت التلاتة — استلم مكافأتك') + '</span>' +
      '</button>');
    card.setAttribute('data-q-home', '1');
    card.addEventListener('click', function () { click(); go('#/quests'); });
    var modes = page.querySelectorAll('.modes');
    var last = modes.length ? modes[modes.length - 1] : null;
    if (last) last.appendChild(card);
    else {
      var sec = h('<section class="modes"></section>');
      sec.appendChild(card);
      page.appendChild(sec);
    }
  }

  var Quests = {
    owns: function (name) { return name === 'quests'; },
    render: render,
    summary: summary,
    state: state
  };
  window.Quests = Quests;

  /* التوصيل */
  injectNav();
  syncNav();
  window.addEventListener('hashchange', function () { injectNav(); syncNav(); });
  document.addEventListener('DOMContentLoaded', function () { injectNav(); syncNav(); });

  function hookHome() {
    if (!window.App) return;
    if (window.App.renderHome && !window.App.renderHome.__qWrapped) {
      var origHome = window.App.renderHome;
      window.App.renderHome = function () {
        origHome.apply(window.App, arguments);
        try { injectHomeCard(); } catch (e) {}
      };
      window.App.renderHome.__qWrapped = 1;
    }
    if (window.App.render && !window.App.render.__qWrapped) {
      var origRender = window.App.render;
      window.App.render = function () {
        origRender.apply(window.App, arguments);
        try {
          injectNav(); syncNav();
          var name = (location.hash || '').replace(/^#\/?/, '').split('/')[0];
          if (!name || name === 'home') injectHomeCard();
        } catch (e) {}
      };
      window.App.render.__qWrapped = 1;
    }
  }
  hookHome();
  document.addEventListener('DOMContentLoaded', hookHome);
  setTimeout(hookHome, 300);

  /* الكارت بيتحط تاني كل مرة الصفحة الرئيسية تترسم (مش بس أول مرة) */
  function watchView() {
    var v = document.getElementById('view');
    if (!v || v.__qWatched) return;
    v.__qWatched = 1;
    if (!window.MutationObserver) return;
    var pend = false;
    new MutationObserver(function () {
      if (pend) return;
      pend = true;
      setTimeout(function () {
        pend = false;
        try { injectNav(); syncNav(); injectHomeCard(); } catch (e) {}
      }, 0);
    }).observe(v, { childList: true, subtree: false });
  }
  watchView();
  document.addEventListener('DOMContentLoaded', watchView);
  setTimeout(watchView, 400);
})();
