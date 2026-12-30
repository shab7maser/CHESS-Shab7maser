/* «سلسلة الأيام» — عدّاد أيام ورا بعض لعبت فيهم، ومكافأة XP على المحطات،
   وبيتصفّر لو غبت يوم. بيقرا نشاطه من اللي الموقع بيسجله أصلًا
   (playDays بتاع js/progress.js + السجل + وقت اللعب بتاع js/questsxp.js)،
   وبيرسم كارت جوه صفحة المكافآت (#/stats) جنب باقي الأقسام.
   ملف جديد بالكامل، ومابيكتبش في أي مفتاح مش بتاعه غير XP عن طريق XPTree. */
(function () {
  'use strict';

  var KEY = 'shab7maser_streakdays_v1';
  /* محطات السلسلة: بعد كام يوم، وكام XP */
  var MILESTONES = [
    { n: 3, xp: 20 },
    { n: 7, xp: 40 },
    { n: 14, xp: 70 },
    { n: 30, xp: 120 },
    { n: 60, xp: 200 },
    { n: 100, xp: 300 }
  ];

  function p2(n) { return (n < 10 ? '0' : '') + n; }
  function ymd(d) { return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()); }
  function dayKey() { return ymd(new Date()); }
  function back(n) {
    var now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate() - n);
  }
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
  function storeGet(k, d) { try { var v = window.Store ? Store.get(k) : null; return v == null ? d : v; } catch (e) { return d; } }
  function obj(v) { return (v && typeof v === 'object' && !Array.isArray(v)) ? v : {}; }
  function routeName() { return (location.hash || '').replace(/^#\/?/, '').split('/')[0] || 'home'; }
  function xpAdd(amount, key, label) {
    if (!window.XPTree || !XPTree.add || !amount) return 0;
    try { return XPTree.add('speed', amount, key, label); } catch (e) { return 0; }
  }

  /* ---------- الحالة ---------- */
  function load() {
    var d = null;
    try { d = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { d = null; }
    if (!d || typeof d !== 'object') d = {};
    return { best: Math.max(0, Math.round(Number(d.best) || 0)), awarded: obj(d.awarded) };
  }
  function save(st) {
    try { localStorage.setItem(KEY, JSON.stringify({ best: st.best, awarded: st.awarded })); } catch (e) {}
  }

  /* الأيام اللي فيها لعب: من playDays، ومن وقت اللعب، ومن السجل */
  function playedDays() {
    var out = {};
    var pd = obj(storeGet('playDays', {}));
    Object.keys(pd).forEach(function (k) {
      var e = pd[k];
      if (!e || typeof e !== 'object') return;
      if (e.g || e.p || e.daily) out[k] = true;
    });
    if (window.QuestXp && QuestXp.playDays) {
      try {
        var mine = QuestXp.playDays() || {};
        Object.keys(mine).forEach(function (k) { if (mine[k]) out[k] = true; });
      } catch (e) {}
    }
    var hist = storeGet('history', []);
    if (Array.isArray(hist)) {
      hist.forEach(function (r) {
        if (!r || !r.ts) return;
        out[ymd(new Date(r.ts))] = true;
      });
    }
    return out;
  }

  function current() {
    var set = playedDays();
    var start = null;
    if (set[dayKey()]) start = 0;
    else if (set[ymd(back(1))]) start = 1;
    if (start === null) return 0;
    var n = 0, i = start;
    while (set[ymd(back(i))]) { n++; i++; if (n > 3650) break; }
    return n;
  }

  function bestNow() {
    var st = load();
    var cur = current();
    if (cur > st.best) { st.best = cur; save(st); }
    return st.best;
  }

  function nextMilestone(cur) {
    for (var i = 0; i < MILESTONES.length; i++) if (MILESTONES[i].n > cur) return MILESTONES[i];
    return null;
  }

  /* ---------- المكافأة ---------- */
  function award() {
    var cur = current();
    if (!cur) return;
    var st = load(), changed = false;
    MILESTONES.forEach(function (m) {
      if (cur < m.n) return;
      var k = String(m.n);
      if (st.awarded[k]) return;
      var got = xpAdd(m.xp, 'sk:' + k, P('سلسلة الأيام'));
      if (got) { st.awarded[k] = Date.now(); changed = true; }
    });
    if (cur > st.best) { st.best = cur; changed = true; }
    if (changed) { save(st); render(); }
  }

  /* ---------- الكارت ---------- */
  function flameSvg() {
    return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.1c3.7 3.7 6.3 6.3 6.3 10.2A6.3 6.3 0 0 1 12 21.9a6.3 6.3 0 0 1-6.3-9.6c.7 1.7 1.9 2.6 3.4 2.9-.8-3.1-.4-6.1 2.9-13.1z"/></svg>';
  }
  var WD = ['حد', 'اتن', 'ثلا', 'أرب', 'خمي', 'جمع', 'سبت'];
  function wdName(i) { return P(WD[i] || ''); }

  function weekRow() {
    var set = playedDays(), out = '';
    for (var i = 6; i >= 0; i--) {
      var d = back(i), k = ymd(d), on = !!set[k];
      out += '<div class="sk-day' + (on ? ' on' : '') + (i === 0 ? ' today' : '') + '" title="' + esc(k) + '">' +
        '<span class="sk-wd">' + wdName(d.getDay()) + '</span>' +
        '<span class="sk-mark">' + (on ? '●' : '') + '</span></div>';
    }
    return out;
  }

  function cardHtml() {
    var cur = current();
    var best = bestNow();
    var st = load();
    var next = nextMilestone(cur);
    var playedToday = !!playedDays()[dayKey()];
    var pct = next ? Math.min(100, Math.round(cur * 100 / next.n)) : 100;
    var stateLine = playedToday
      ? P('النهاردة محسوبة ✓ السلسلة ماشية')
      : (cur ? P('لسه محتاج تلعب النهاردة عشان السلسلة تكمّل') : P('ابدأ سلسلتك: العب ماتش أو حل لغز النهاردة'));
    var miles = MILESTONES.map(function (m) {
      var got = !!st.awarded[String(m.n)];
      var reach = cur >= m.n;
      return '<span class="sk-mile' + (got ? ' got' : (reach ? ' reach' : '')) + '">' +
        '<b>' + m.n + '</b> ' + esc(dayWord(m.n)) + '<i>+' + m.xp + ' XP</i></span>';
    }).join('');
    return '<section class="set-group pr-sec sk-sec" id="prPlayStreak">' +
      '<div class="pr-head"><h3>' + esc(P('سلسلة الأيام')) + '</h3>' +
      '<p>' + esc(P('كل يوم تلعب فيه بيكبّر السلسلة، ولو غبت يوم بترجع من الأول. كل محطة بتديك XP زيادة.')) + '</p></div>' +
      '<div class="sk-top">' +
      '  <div class="sk-flame"><span class="sk-ico">' + flameSvg() + '</span>' +
      '    <b>' + cur + '</b><span class="sk-lab">' + esc(P('يوم ورا بعض')) + '</span></div>' +
      '  <div class="sk-side">' +
      '    <span class="sk-state' + (playedToday ? ' ok' : '') + '">' + esc(stateLine) + '</span>' +
      '    <span class="sk-best">' + esc(P('أطول سلسلة:')) + ' <b>' + best + '</b> ' + esc(dayWord(best)) + '</span>' +
      '  </div>' +
      '</div>' +
      '<div class="sk-week-lab">' + esc(P('آخر ٧ أيام')) + '</div>' +
      '<div class="sk-week">' + weekRow() + '</div>' +
      (next
        ? '<div class="sk-next">' +
          '<div class="sk-next-top"><span>' + esc(P('المحطة الجاية:')) + ' ' + next.n + ' ' + esc(dayWord(next.n)) + '</span><b>+' + next.xp + ' XP</b></div>' +
          '<div class="sk-bar"><i style="width:' + pct + '%"></i></div>' +
          '<div class="sk-next-note">' + esc(P('ناقصك')) + ' ' + (next.n - cur) + ' ' + esc(dayWord(next.n - cur)) + '</div></div>'
        : '<div class="sk-next done"><div class="sk-next-top"><span>' + esc(P('وصلت آخر محطة في السلسلة 👑')) + '</span></div></div>') +
      '<div class="sk-miles">' + miles + '</div>' +
      '</section>';
  }

  function render(force) {
    var root = document.getElementById('prRoot');
    if (!root) return;
    var cur = current(), best = bestNow(), st = load();
    var sig = cur + '|' + best + '|' + Object.keys(st.awarded).length + '|' + dayKey();
    var old = root.querySelector('#prPlayStreak');
    if (old && !force && old.getAttribute('data-sig') === sig) return;
    if (old && old.parentNode) old.parentNode.removeChild(old);
    var node = h(cardHtml());
    node.setAttribute('data-sig', sig);
    var anchor = root.querySelector('#prStreak');
    if (anchor && anchor.parentNode === root) {
      if (anchor.nextSibling) root.insertBefore(node, anchor.nextSibling);
      else root.appendChild(node);
    } else {
      root.appendChild(node);
    }
  }

  /* ---------- التوصيل ---------- */
  /* صفحة المكافآت بتبني أقسامها في Progress.onStats: بنستنى لحد ما ترسم
     وبعدها بنحط كارتنا جنب قسم التمرين اليومي */
  var hooked = false;
  function hook() {
    if (hooked || !window.Progress || typeof Progress.onStats !== 'function') return;
    var orig = Progress.onStats;
    Progress.onStats = function () {
      var out = orig.apply(this, arguments);
      try { setTimeout(function () { render(); }, 0); } catch (e) {}
      return out;
    };
    hooked = true;
  }

  function boot() {
    hook();
    if (routeName() === 'stats') {
      setTimeout(function () { try { render(); } catch (e) {} }, 60);
      setTimeout(function () { try { render(); } catch (e) {} }, 500);
    }
    try { award(); } catch (e) {}
  }

  window.addEventListener('hashchange', function () { setTimeout(boot, 0); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  setTimeout(boot, 400);
  setInterval(function () { try { award(); if (routeName() === 'stats') render(); } catch (e) {} }, 30000);

  window.StreakDays = {
    current: current,
    best: bestNow,
    milestones: MILESTONES,
    days: playedDays
  };
})();
