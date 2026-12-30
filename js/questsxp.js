/* «مهام اليوم + XP» — ملف جديد بيبني على js/quests.js اللي موجود:
   ١) كل مهمة بتلمّها بتدي XP على طول (مش نقط بس)، ومكافأة اليوم كله كمان.
   ٢) بيقيس حاجتين جداد للمهام: دقايق اللعب النهاردة، وماتش من غير غلطة كبيرة.
   ٣) بيحط شريط «لغز اليوم» فوق صفحة المهام، واللغز بيتحسب في المهام.
   مابيلمسش أي ملف تاني: quests.js بينادي QuestXp.claim / QuestXp.bonus،
   وبيقرا QuestXp.minutesToday / QuestXp.cleanGamesToday. النصوص مصري جوه الملف. */
(function () {
  'use strict';

  var TIME_KEY = 'shab7maser_playtime_v1';
  /* نصوص المهمتين الجداد (المفاتيح العربي زي ما هي في js/quests.js) */
  var MY_TEXT = {
    'العب 10 دقايق': 1,
    'أي ماتش أو تدريب — الوقت بيتحسب وأنا بلعب': 1,
    'اعمل ماتش من غير غلطة كبيرة': 1,
    'ماتش يتحلل ومفيش فيه بلاندر': 1
  };
  var TICK_MS = 5000;               // كل ٥ ثواني بنحسب وقت لعب
  var IDLE_MS = 180000;             // ٣ دقايق من غير لمس = مش بيلعب
  var PLAY_ROUTES = { game: 1, train: 1, training: 1, daily: 1, endgames: 1 };

  /* ---------- أدوات صغيرة ---------- */
  function p2(n) { return (n < 10 ? '0' : '') + n; }
  function ymd(d) { return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()); }
  function dayKey() { return ymd(new Date()); }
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
  /* كل نص ظاهر بيعدي من هنا: العربي زي ما هو، والإنجليزي من خريطة P في i18n.js.
     PHRASE بتطابق النص بالحرف من غير متغيرات، فالأرقام بتتحط بره الجملة. */
  function P(s) {
    try { return window.PHRASE ? window.PHRASE(s) : s; } catch (e) { return s; }
  }
  /* «يوم» في العربي زي ما هي دايمًا، وفي الإنجليزي بتبقى day لما العدد 1 */
  function dayWord(n) {
    var w = P('يوم');
    if (n === 1 && w !== 'يوم') {
      var one = P('يوم واحد');
      if (one && one !== 'يوم واحد') return one;
    }
    return w;
  }
  function view() { return document.getElementById('view'); }
  function routeName() { return (location.hash || '').replace(/^#\/?/, '').split('/')[0] || 'home'; }
  function click() { if (window.Sound && Sound.click) { try { Sound.click(); } catch (e) {} } }
  function go(hash) { if (window.App && App.go) App.go(hash); else location.hash = hash; }
  function toast(m) { if (window.App && App.toast) { try { App.toast(m); } catch (e) {} } }
  function storeGet(k, d) { try { var v = window.Store ? Store.get(k) : null; return v == null ? d : v; } catch (e) { return d; } }
  function xpAdd(branch, amount, key, label) {
    if (!window.XPTree || !XPTree.add || !amount) return 0;
    try { return XPTree.add(branch, amount, key, label); } catch (e) { return 0; }
  }

  /* ---------- وقت اللعب ---------- */
  function timeState() {
    var st = null;
    try { st = JSON.parse(localStorage.getItem(TIME_KEY) || 'null'); } catch (e) { st = null; }
    if (!st || typeof st !== 'object') st = {};
    if (!st.days || typeof st.days !== 'object') st.days = {};
    if (st.day !== dayKey()) { st.day = dayKey(); st.sec = 0; }
    if (typeof st.sec !== 'number' || !isFinite(st.sec)) st.sec = 0;
    return st;
  }
  function timeSave(st) {
    /* بنسيب آخر ٦٠ يوم بس عشان المفتاح ميكبرش */
    var keys = Object.keys(st.days).sort();
    while (keys.length > 60) delete st.days[keys.shift()];
    try { localStorage.setItem(TIME_KEY, JSON.stringify(st)); } catch (e) {}
  }
  function minutesToday() {
    var st = timeState();
    return Math.floor(st.sec / 60);
  }
  function playDays() {
    var st = timeState();
    var out = {};
    Object.keys(st.days).forEach(function (k) {
      if (Number(st.days[k]) >= 60) out[k] = true;    // يوم فيه دقيقة لعب على الأقل
    });
    return out;
  }

  var lastInput = Date.now();
  function markInput() { lastInput = Date.now(); }

  function tick() {
    try {
      if (document.visibilityState === 'hidden') return;
      if (!PLAY_ROUTES[routeName()]) return;
      if (Date.now() - lastInput > IDLE_MS) return;
      var st = timeState();
      st.sec += Math.round(TICK_MS / 1000);
      st.days[st.day] = Math.round((Number(st.days[st.day]) || 0) + TICK_MS / 1000);
      timeSave(st);
      refreshStrip();
    } catch (e) {}
  }

  /* ---------- ماتش من غير غلطة كبيرة ---------- */
  /* بنقرا تحليل المباراة اللي js/analysis.js بيحفظه مع كل ماتش:
     مفيش بلاندر من نقلات اللاعب، والماتش فيه نقلات كفاية تتحسب. */
  function cleanGamesToday() {
    var list = storeGet('history', []);
    if (!Array.isArray(list)) return 0;
    var today = dayKey(), n = 0;
    list.forEach(function (rec) {
      if (!rec || !rec.analysis || !rec.ts) return;
      if (ymd(new Date(rec.ts)) !== today) return;
      var a = rec.analysis;
      if (!a.cnt || !a.m || !a.m.length) return;
      var me = rec.playerColor === 'b' ? 'b' : 'w';
      var mine = a.cnt[me];
      if (!mine) return;
      /* نقلاتي أنا: بداية الوضع من startFen، والألوان بتتبدل نقلة بنقلة */
      var startFen = String(rec.startFen || '');
      var startBlack = (startFen.split(' ')[1] === 'b');
      var myPlies = 0;
      for (var i = 0; i < a.m.length; i++) {
        var color = (i % 2 === 0) ? (startBlack ? 'b' : 'w') : (startBlack ? 'w' : 'b');
        if (color === me) myPlies++;
      }
      if (myPlies < 8) return;
      if ((mine.blunder || 0) === 0) n++;
    });
    return n;
  }

  /* ---------- XP ---------- */
  function branchOf(m) {
    if (m === 'puzzles' || m === 'daily' || m === 'points') return 'tactics';
    if (m === 'stages' || m === 'endgames') return 'endgames';
    return 'speed';
  }
  function xpForQuest(q) {
    var r = Number(q && q.r);
    if (!isFinite(r) || r <= 0) r = 15;
    return Math.round(r);
  }
  function claim(q, day) {
    if (!q || !q.id) return 0;
    var xp = xpForQuest(q);
    var got = xpAdd(branchOf(q.m), xp, 'qx:' + (day || dayKey()) + ':' + q.id, P('مهمة اليوم'));
    if (got) refreshStrip();
    return got;
  }
  function bonus(amount, day) {
    var xp = Math.round(Number(amount) || 30);
    var got = xpAdd('speed', xp, 'qxb:' + (day || dayKey()), P('مهام اليوم كاملة'));
    if (got) refreshStrip();
    return got;
  }

  /* ---------- الشريط اللي فوق صفحة المهام ---------- */
  function questsMap() {
    var out = {};
    try {
      var sm = window.Quests && Quests.summary ? Quests.summary() : null;
      if (sm && sm.quests) sm.quests.forEach(function (q) { out[q.id] = q; });
    } catch (e) {}
    return out;
  }

  function decorate() {
    var page = document.querySelector('#view .page.quests');
    if (!page) return;
    var map = questsMap();
    /* الكروت بتيجي بنفس ترتيب Quests.summary().quests، والكارت اللي لسه
       مخلصش ماعندوش زرار استلام، فبنطابق بالترتيب مش بالزرار */
    var list = [];
    try {
      var sm = window.Quests && Quests.summary ? Quests.summary() : null;
      list = (sm && sm.quests) || [];
    } catch (e) { list = []; }
    /* نص المهمتين اللي زوّدتهم أنا في js/quests.js: بيترجموا هنا عشان
       js/quests.js يفضل زي ما هو */
    page.querySelectorAll('.q-card').forEach(function (card) {
      var b = card.querySelector('.q-txt b'), sub = card.querySelector('.q-txt span');
      if (b && MY_TEXT[b.textContent.trim()]) b.textContent = P(b.textContent.trim());
      if (sub && MY_TEXT[sub.textContent.trim()]) sub.textContent = P(sub.textContent.trim());
    });
    page.querySelectorAll('.q-card').forEach(function (card, i) {
      var chip = card.querySelector('.q-reward');
      if (!chip || chip.getAttribute('data-qx')) return;
      var q = list[i];
      var xp = q ? xpForQuest(q) : 0;
      if (!xp) return;
      chip.setAttribute('data-qx', '1');
      chip.innerHTML = esc('+' + q.r + ' ' + P('نقطة')) + '<i class="qx-xp">+' + xp + ' XP</i>';
    });
    /* سطر صغير تحت العنوان: كام XP متاح النهاردة */
    var head = page.querySelector('.q-head');
    if (head && !head.querySelector('.qx-head-xp')) {
      var total = 0;
      Object.keys(map).forEach(function (k) { total += xpForQuest(map[k]); });
      if (total) {
        head.appendChild(h('<div class="qx-head-xp">' +
          esc(P('النهاردة فيه')) + ' <b>' + total + '</b> XP ' +
          esc(P('من المهام، وزيادة لو خلّصت التلاتة')) + '</div>'));
      }
    }
  }

  /* الشريط بيتحدّث في مكانه: مش بنعيد بناءه كل ٥ ثواني عشان ماياخدش التركيز */
  function refreshStrip() {
    var page = document.querySelector('#view .page.quests');
    if (!page) return;
    var strip = page.querySelector('.qx-daily');
    if (!strip) { insertStrip(page); return; }
    var ds = dailyState();
    strip.classList.toggle('is-ok', !!(ds && ds.solved));
    var sub = strip.querySelector('.qx-daily-txt span');
    if (sub) sub.textContent = (ds && ds.solved) ? P('حلّيته النهاردة ✓') : P('لغز جديد كل يوم، وبيتحسب في مهام اليوم');
    var btn = strip.querySelector('.qx-daily-btn');
    if (btn) btn.textContent = (ds && ds.solved) ? P('شوف اللغز') : P('افتح اللغز');
    var side = strip.querySelector('.qx-daily-side');
    var streak = strip.querySelector('.qx-daily-streak');
    if (ds && ds.streak && !streak && side) {
      side.insertBefore(h('<span class="qx-daily-streak">' + esc(P('سلسلة اللغز:')) + ' ' + ds.streak + ' ' + esc(dayWord(ds.streak)) + '</span>'), btn);
    } else if (streak && ds && ds.streak) {
      streak.textContent = P('سلسلة اللغز:') + ' ' + ds.streak + ' ' + dayWord(ds.streak);
    } else if (streak && (!ds || !ds.streak) && streak.parentNode) {
      streak.parentNode.removeChild(streak);
    }
    var mins = page.querySelector('.qx-mins b');
    if (mins) mins.textContent = String(minutesToday());
  }

  function dailyState() {
    try {
      var d = window.Daily;
      if (!d || !d.state) return null;
      var st = d.state();
      return {
        solved: !!(st && st.day === d.dayKey() && st.solved),
        streak: (st && st.streak) || 0
      };
    } catch (e) { return null; }
  }

  function insertStrip(page) {
    if (!page || page.querySelector('.qx-daily')) return;
    var ds = dailyState();
    var mins = minutesToday();
    var strip = h('<section class="qx-daily' + (ds && ds.solved ? ' is-ok' : '') + '">' +
      '<div class="qx-daily-txt">' +
      '  <b>' + esc(P('لغز اليوم')) + '</b>' +
      '  <span>' + esc(ds && ds.solved ? P('حلّيته النهاردة ✓') : P('لغز جديد كل يوم، وبيتحسب في مهام اليوم')) + '</span>' +
      '</div>' +
      '<div class="qx-daily-side">' +
      (ds && ds.streak ? '<span class="qx-daily-streak">' + esc(P('سلسلة اللغز:')) + ' ' + ds.streak + ' ' + esc(dayWord(ds.streak)) + '</span>' : '') +
      '  <button type="button" class="btn primary qx-daily-btn">' + esc(ds && ds.solved ? P('شوف اللغز') : P('افتح اللغز')) + '</button>' +
      '</div></section>');
    strip.querySelector('.qx-daily-btn').addEventListener('click', function () { click(); go('#/daily'); });
    var head = page.querySelector('.q-head');
    if (head && head.nextSibling) page.insertBefore(strip, head.nextSibling);
    else if (head) page.appendChild(strip);
    else page.insertBefore(strip, page.firstChild);

    /* سطر صغير للدقايق: بيوضّح مهمة «العب ١٠ دقايق» بتتحسب إزاي */
    var minsHtml = '<p class="qx-mins">' + esc(P('دقايق اللعب النهاردة:')) + ' <b>' + mins + '</b>' +
      ' — ' + esc(P('بتتحسب وأنا فاتح صفحة لعب أو تدريب.')) + '</p>';
    var list = page.querySelector('.q-list');
    if (list && !page.querySelector('.qx-mins')) {
      page.insertBefore(h(minsHtml), list);
    } else if (!list && !page.querySelector('.qx-mins')) {
      page.appendChild(h(minsHtml));
    }
  }

  /* ---------- التوصيل ---------- */
  function wireQuests() {
    if (!window.Quests || Quests.__qxWrapped) return;
    var orig = Quests.render;
    Quests.render = function () {
      var out = orig.apply(this, arguments);
      try { decorate(); refreshStrip(); } catch (e) {}
      return out;
    };
    Quests.__qxWrapped = 1;
  }

  var watched = false;
  function watchView() {
    var v = view();
    if (!v || watched) return;
    watched = true;
    if (!window.MutationObserver) return;
    var pend = false;
    new MutationObserver(function () {
      if (pend) return;
      pend = true;
      setTimeout(function () {
        pend = false;
        try { decorate(); refreshStrip(); } catch (e) {}
      }, 0);
    }).observe(v, { childList: true, subtree: false });
  }

  function boot() {
    wireQuests();
    watchView();
    try { decorate(); refreshStrip(); } catch (e) {}
  }

  window.addEventListener('pointerdown', markInput, true);
  window.addEventListener('keydown', markInput, true);
  window.addEventListener('touchstart', markInput, true);
  window.addEventListener('wheel', markInput, { capture: true, passive: true });
  window.addEventListener('hashchange', function () { setTimeout(boot, 0); });

  window.QuestXp = {
    claim: claim,
    bonus: bonus,
    minutesToday: minutesToday,
    cleanGamesToday: cleanGamesToday,
    playDays: playDays,
    xpForQuest: xpForQuest
  };

  setInterval(tick, TICK_MS);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  setTimeout(boot, 300);
  setTimeout(boot, 1000);
})();
