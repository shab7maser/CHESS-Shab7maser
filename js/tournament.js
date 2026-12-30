/* «بطولة الأسبوع» — ٨ أماكن خروج المغلوب ضد بوتات الموقع (ربع، نص، نهائي).
   ملف مستقل: بيحط زر في الشريط، وبيستخدم Play/Game/Points/Store زي باقي الأوضاع
   من غير ما يلمس أي ملف تاني. */
(function () {
  'use strict';

  var KEY = 'koTournament';
  var HIST = 'koHistory';
  var REWARD = 50;                 // نقط لو كسب النهائي
  var ROUNDS = ['ربع النهائي', 'نصف النهائي', 'النهائي'];
  var YOU = { you: true, name: 'انت', lv: 0 };

  /* ---------- أدوات صغيرة ---------- */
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
  function toast(m) { if (window.App && App.toast) App.toast(m); }
  function click() { if (window.Sound) window.Sound.click(); }
  function storeGet(k, d) { try { var v = window.Store.get(k); return v == null ? d : v; } catch (e) { return d; } }
  function storeSet(k, v) { try { window.Store.set(k, v); } catch (e) {} }

  function botName(lv) {
    var n = '';
    try { n = (window.I18N && I18N.t) ? I18N.t('bot.' + lv + '.name') : ''; } catch (e) { n = ''; }
    if (!n || n.indexOf('bot.') === 0) n = 'بوت ' + lv;
    return n;
  }

  /* ---------- الأسبوع ---------- */
  function weekKey(d) {
    d = d || new Date();
    var t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
    var day = t.getUTCDay() || 7;
    t.setUTCDate(t.getUTCDate() + 4 - day);
    var y0 = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
    var wk = Math.ceil(((t - y0) / 86400000 + 1) / 7);
    return t.getUTCFullYear() + '-W' + (wk < 10 ? '0' + wk : wk);
  }
  function weekNum() { return parseInt(String(weekKey()).split('W')[1], 10) || 1; }

  /* ---------- بناء الجدول ---------- */
  function makeBracket() {
    var wk = weekNum();
    var extra = [3, 4, 5, 6][wk % 4];            // بوت زيادة بيتغير كل أسبوع
    var lv = [1, 2, 3, 4, 5, 6, extra].sort(function (a, b) { return a - b; });
    var slots = [YOU];
    for (var i = 0; i < lv.length; i++) slots.push({ name: botName(lv[i]), lv: lv[i] });
    var m = [
      { r: 0, a: 0, b: 1, w: null, done: false, res: null },
      { r: 0, a: 2, b: 3, w: null, done: false, res: null },
      { r: 0, a: 4, b: 5, w: null, done: false, res: null },
      { r: 0, a: 6, b: 7, w: null, done: false, res: null },
      { r: 1, a: null, b: null, w: null, done: false, res: null, from: [0, 1] },
      { r: 1, a: null, b: null, w: null, done: false, res: null, from: [2, 3] },
      { r: 2, a: null, b: null, w: null, done: false, res: null, from: [4, 5] }
    ];
    return {
      week: weekKey(), slots: slots, matches: m,
      status: 'idle', pending: null, champion: null, ts: Date.now()
    };
  }

  function load() {
    var s = storeGet(KEY, null);
    if (!s || !s.slots || !s.matches || s.matches.length !== 7) {
      s = makeBracket();
      storeSet(KEY, s);
    }
    return s;
  }
  function save(s) { storeSet(KEY, s); }

  /* جدول جديد: أسبوع جديد خلص، أو طلب «بطولة جديدة» */
  function fresh(force) {
    var s = load();
    var wk = weekKey();
    if (force || (s.week !== wk && s.status !== 'active')) {
      s = makeBracket();
      save(s);
    }
    return s;
  }
  function history() {
    var l = storeGet(HIST, []);
    return Array.isArray(l) ? l : [];
  }
  function pushHistory(row) {
    var l = history();
    l.unshift(row);
    storeSet(HIST, l.slice(0, 12));
  }

  /* ---------- محاكاة ماتشات البوتات ---------- */
  function lvOf(s, slot) {
    var e = s.slots[slot];
    return e && e.lv ? e.lv : 1;
  }
  function winnerSlot(s, mi) {
    var m = s.matches[mi];
    if (!m || !m.done) return null;
    return m.w === 'a' ? m.a : m.b;
  }
  /* البوت الأقوى بيكسب أكتر، بس فيه مفاجآت */
  function simBot(s, mi) {
    var m = s.matches[mi];
    if (!m || m.done || m.a == null || m.b == null) return;
    if (s.slots[m.a].you || s.slots[m.b].you) return;
    var d = lvOf(s, m.b) - lvOf(s, m.a);
    var pA = 1 / (1 + Math.pow(10, -d / 3));
    m.w = (Math.random() < pA) ? 'a' : 'b';
    m.done = true;
    m.res = m.w === 'a' ? '1-0' : '0-1';
  }
  /* املأ الدور الجاي من الفايزين */
  function fill(s, mi) {
    var m = s.matches[mi];
    if (!m || !m.from) return;
    var w1 = winnerSlot(s, m.from[0]), w2 = winnerSlot(s, m.from[1]);
    if (w1 != null) m.a = w1;
    if (w2 != null) m.b = w2;
  }
  /* كمّل أي ماتش بين بوتين (أو بين بوت ولاعب خارج) */
  function autoRun(s) {
    var guard = 0;
    var moved = true;
    while (moved && guard++ < 12) {
      moved = false;
      for (var i = 0; i < s.matches.length; i++) {
        var m = s.matches[i];
        if (!m.done) fill(s, i);
        if (!m.done && m.a != null && m.b != null) {
          var aYou = !!s.slots[m.a].you, bYou = !!s.slots[m.b].you;
          if (!aYou && !bYou) { simBot(s, i); moved = true; }
          else if (s.status !== 'active') {
            /* اللاعب خارج البطولة: ماتشه مش هيتلعب، البوت بياخده */
            m.w = aYou ? 'b' : 'a';
            m.done = true; m.res = aYou ? '0-1' : '1-0'; moved = true;
          }
        }
      }
    }
    var last = s.matches[6];
    s.champion = last && last.done ? s.slots[winnerSlot(s, 6)].name : null;
  }

  function playerMatchIdx(s) {
    var order = [0, 4, 6];
    for (var i = 0; i < order.length; i++) {
      var m = s.matches[order[i]];
      if (!m.done) {
        fill(s, order[i]);
        if (m.a == null || m.b == null) return null;
        if (s.slots[m.a].you || s.slots[m.b].you) return order[i];
        return null;
      }
    }
    return null;
  }
  function oppSlot(s, mi) {
    var m = s.matches[mi];
    if (!m) return null;
    return s.slots[m.a].you ? m.b : m.a;
  }
  function oppLevel(s, mi) {
    var o = oppSlot(s, mi);
    return o == null ? 1 : lvOf(s, o);
  }

  /* ---------- تشغيل ماتش ---------- */
  function launch(mi) {
    var s = load();
    var lv = oppLevel(s, mi);
    var min = storeGet('openClock', 10);
    var inc = +(storeGet('inc', 0) || 0);
    var cfg = {
      mode: 'open', level: lv, playerColor: 'w',
      clock: min ? { base: min * 60, inc: inc } : null,
      takebacks: (window.Engine && Engine.takebacksFor) ? Engine.takebacksFor(lv) : 0,
      ko: { week: s.week, match: mi }
    };
    s.pending = mi;
    save(s);
    if (window.Play) Play.pending = cfg;
    click();
    go('#/game/open');
  }
  function start() {
    var s = makeBracket();
    s.status = 'active';
    autoRun(s);
    save(s);
    var mi = playerMatchIdx(s);
    if (mi == null) { render(); return; }
    launch(mi);
  }
  function cancel() {
    var s = load();
    s.status = 'idle'; s.pending = null;
    save(s);
    click();
    render();
  }

  /* ---------- نتيجة الماتش ---------- */
  function decide(s, mi, win) {
    var m = s.matches[mi];
    m.w = win ? (s.slots[m.a].you ? 'a' : 'b') : (s.slots[m.a].you ? 'b' : 'a');
    m.done = true;
    m.res = win ? 'فوز' : 'خسارة';
    s.pending = null;
    if (!win) { s.status = 'out'; autoRun(s); return; }
    if (mi === 6) {
      s.status = 'champion';
      s.champion = s.slots[0].name;
      s.finishedTs = Date.now();
      autoRun(s);
      return;
    }
    var next = { 0: 4, 4: 6 }[mi];
    if (next != null) fill(s, next);
    autoRun(s);
  }

  function onGameResult(res, cfg) {
    var s = load();
    if (!s || s.matches.length !== 7) return;
    if (s.status !== 'active' && s.status !== 'out') return;
    var mi = (cfg && cfg.ko && typeof cfg.ko.match === 'number') ? cfg.ko.match : s.pending;
    if (mi == null) return;
    var m = s.matches[mi];
    if (!m || m.done) return;
    if (cfg && cfg.ko && cfg.ko.week && cfg.ko.week !== s.week) return;
    if (!(cfg && cfg.ko)) {
      /* ماتش اتفتح من غير بيانات البطولة (مثلًا بعد ريفريش): نقبله لو نفس المستوى */
      if (!cfg || cfg.mode !== 'open' || cfg.level !== oppLevel(s, mi)) return;
    }
    var outcome = res && res.outcome;
    if (outcome === 'win' || outcome === 'loss') {
      var wasChampion = (mi === 6 && outcome === 'win');
      decide(s, mi, outcome === 'win');
      if (wasChampion) reward(s);
      save(s);
      return finishUi(s, outcome, mi);
    }
    /* تعادل: الدور ما اتحسمش، لازم يعيد الماتش */
    save(s);
    return drawUi(mi);
  }

  function reward(s) {
    if (s.rewarded) return;
    s.rewarded = true;
    try {
      if (window.Points && Points.add) Points.add(REWARD);
    } catch (e) {}
    pushHistory({ week: s.week, result: 'champion', ts: Date.now(), points: REWARD });
  }

  function overlayActions() {
    var list = document.querySelectorAll('body > .overlay');
    if (!list.length) return null;
    var ov = list[list.length - 1];
    return { ov: ov, acts: ov.querySelector('.modal-actions'), body: ov.querySelector('.modal-body') };
  }

  function addBtn(acts, label, kind, fn) {
    if (!acts) return;
    var b = h('<button class="btn ' + (kind || '') + '">' + esc(label) + '</button>');
    b.addEventListener('click', function () {
      if (window.App && App.closeModal) App.closeModal(acts.parentNode.parentNode);
      fn();
    });
    acts.appendChild(b);
  }

  function finishUi(s, outcome, mi) {
    var parts = overlayActions();
    if (!parts) return;
    var line;
    if (s.status === 'champion') {
      line = '<p class="ko-res-win">🏆 كسبت بطولة الأسبوع! ومكسبك ' + REWARD + ' نقطة.</p>';
    } else if (s.status === 'out') {
      line = '<p class="ko-res-out">خرجت من البطولة — ' + esc(s.champion || PHRASE('حد تاني')) + ' كسبها.</p>';
    } else {
      var nxt = playerMatchIdx(s);
      var oppName = '';
      if (nxt != null) {
        var os = oppSlot(s, nxt);
        oppName = (os != null && s.slots[os]) ? s.slots[os].name : '';
      }
      line = '<p class="ko-res-next">عدّيت ' + esc(ROUNDS[s.matches[mi].r]) + '.' +
        (oppName ? ' الجاي: ' + esc(ROUNDS[s.matches[mi].r + 1] || PHRASE('النهائي')) + ' ضد ' + esc(oppName) + '.' : '') + '</p>';
    }
    if (parts.body) parts.body.insertAdjacentHTML('beforeend', line);
    addBtn(parts.acts, s.status === 'champion' ? 'شوف الكأس' : 'شوف البطولة', 'primary', function () { go('#/tournament'); });
  }

  function drawUi(mi) {
    var parts = overlayActions();
    if (!parts) return;
    if (parts.body) parts.body.insertAdjacentHTML('beforeend',
      '<p class="ko-res-next">تعادل — الدور محتاج فايز، فالماتش هيتعاد.</p>');
    addBtn(parts.acts, 'أعِد الماتش', 'primary', function () { launch(mi); });
  }

  /* ---------- الواجهة ---------- */
  function slotHtml(s, slot, cls) {
    var e = s.slots[slot];
    if (!e) return '<div class="ko-slot is-empty"><span class="ko-name">—</span></div>';
    return '<div class="ko-slot' + (e.you ? ' is-you' : '') + (cls ? ' ' + cls : '') + '">' +
      '<span class="ko-name">' + esc(e.you ? 'انت' : e.name) + '</span>' +
      (e.you ? '' : '<span class="ko-lv">م' + e.lv + '</span>') +
      '</div>';
  }

  function pairHtml(s, mi) {
    var m = s.matches[mi];
    var live = false;
    if (s.status === 'active') { try { live = (playerMatchIdx(s) === mi); } catch (e) { live = false; } }
    var hasYou = (m.a != null && s.slots[m.a].you) || (m.b != null && s.slots[m.b].you);
    var cls = 'ko-pair' + (m.done ? ' is-done' : '') + (live ? ' is-live' : '') + (hasYou && !m.done ? ' is-you' : '');
    var aw = m.done && m.w === 'a' ? 'is-win' : (m.done ? 'is-lose' : '');
    var bw = m.done && m.w === 'b' ? 'is-win' : (m.done ? 'is-lose' : '');
    return '<div class="' + cls + '">' + slotHtml(s, m.a, aw) + slotHtml(s, m.b, bw) + '</div>';
  }

  function bracketHtml(s) {
    var cols = [
      { t: 0, list: [0, 1, 2, 3] },
      { t: 1, list: [4, 5] },
      { t: 2, list: [6] }
    ];
    var html = cols.map(function (c) {
      return '<div class="ko-round"><h3 class="ko-round-t">' + esc(ROUNDS[c.t]) + '</h3>' +
        '<div class="ko-pairs">' + c.list.map(function (mi) { return pairHtml(s, mi); }).join('') + '</div></div>';
    }).join('');
    var champ = s.champion
      ? '<div class="ko-champ"><span class="ko-trophy">🏆</span><span class="ko-champ-n">' + esc(s.champion) + '</span></div>'
      : '<div class="ko-champ is-empty"><span class="ko-trophy">🏆</span><span class="ko-champ-n">لسه</span></div>';
    return '<section class="ko-bracket"><div class="ko-rounds">' + html + champ + '</div></section>';
  }

  function statusHtml(s) {
    if (s.status === 'champion') {
      return '<section class="ko-card ko-won">' +
        '<div class="ko-big">🏆</div>' +
        '<div class="ko-card-t">كسبت بطولة الأسبوع</div>' +
        '<p class="ko-card-s">خدت الكأس ومكسبك ' + REWARD + ' نقطة. الجدول بيتغير الأسبوع الجاي.</p>' +
        '<div class="ko-acts"><button class="btn primary" id="koNew">بطولة جديدة</button></div>' +
        '</section>';
    }
    if (s.status === 'out') {
      return '<section class="ko-card ko-lost">' +
        '<div class="ko-big">♟</div>' +
        '<div class="ko-card-t">خرجت من البطولة</div>' +
        '<p class="ko-card-s">' + esc(s.champion || PHRASE('حد تاني')) + ' كسب بطولة الأسبوع دي. جرّب تاني بجدول جديد.</p>' +
        '<div class="ko-acts"><button class="btn primary" id="koNew">بطولة جديدة</button></div>' +
        '</section>';
    }
    if (s.status === 'active') {
      var mi = playerMatchIdx(s);
      if (mi == null) {
        return '<section class="ko-card"><div class="ko-card-t">البطولة واقفة</div>' +
          '<div class="ko-acts"><button class="btn primary" id="koNew">بطولة جديدة</button></div></section>';
      }
      var opp = s.slots[oppSlot(s, mi)];
      var rn = ROUNDS[s.matches[mi].r];
      return '<section class="ko-card ko-live">' +
        '<span class="ko-badge">' + esc(rn) + '</span>' +
        '<div class="ko-card-t">دورك ضد ' + esc(opp.name) + '</div>' +
        '<p class="ko-card-s">مستوى ' + opp.lv + ' · ماتش واحد وحاسم — لو خسرت تخرج.</p>' +
        '<div class="ko-acts">' +
        '<button class="btn primary" id="koPlay">العب ماتش ' + esc(rn) + '</button>' +
        '<button class="btn ghost" id="koQuit">إلغاء البطولة</button>' +
        '</div></section>';
    }
    return '<section class="ko-card">' +
      '<div class="ko-card-t">جاهز للبطولة؟</div>' +
      '<p class="ko-card-s">٨ أماكن: انت و٧ بوتات. ربع النهائي، نصف النهائي، النهائي — ماتش واحد في كل دور. لو كسبت النهائي تاخد +' + REWARD + ' نقطة والكأس.</p>' +
      '<div class="ko-acts"><button class="btn primary" id="koStart">ابدأ البطولة</button></div>' +
      '</section>';
  }

  function render() {
    var s = fresh(false);
    var el = view();
    if (!el) return;
    var past = history().filter(function (r) { return r && r.result === 'champion'; }).length;
    var wrap = h('<div class="page ko-page">' +
      '<section class="ko-head">' +
      '<h1>بطولة الأسبوع</h1>' +
      '<p class="ko-sub">خروج المغلوب ضد بوتات الموقع. كل أسبوع جدول جديد، وماتش واحد في كل دور.</p>' +
      '<div class="ko-meta"><span class="ko-pill">' + esc(s.week) + '</span>' +
      (past ? '<span class="ko-pill ko-pill-gold">🏆 ' + past + '</span>' : '') + '</div>' +
      '</section>' +
      statusHtml(s) + bracketHtml(s) +
      '<p class="ko-foot">البطولة محفوظة على الجهاز — لو قفلت الموقع ترجع تكمّل من نفس الدور.</p>' +
      '</div>');
    el.innerHTML = '';
    el.appendChild(wrap);

    var startB = wrap.querySelector('#koStart');
    if (startB) startB.addEventListener('click', function () { start(); });
    var newB = wrap.querySelector('#koNew');
    if (newB) newB.addEventListener('click', function () { start(); });
    var playB = wrap.querySelector('#koPlay');
    if (playB) playB.addEventListener('click', function () {
      var mi = playerMatchIdx(load());
      if (mi == null) { toast('⚠'); return; }
      launch(mi);
    });
    var quitB = wrap.querySelector('#koQuit');
    if (quitB) quitB.addEventListener('click', function () {
      if (window.App && App.modal) {
        App.modal({
          title: 'إلغاء البطولة',
          html: '<p>تلغي البطولة الحالية؟ اللي وصلت له فيها مش هيتحسب.</p>',
          actions: [
            { label: 'لا', kind: 'ghost' },
            { label: 'الغاء', kind: 'danger', onClick: function () { cancel(); } }
          ]
        });
      } else cancel();
    });
    syncNav();
  }

  /* ---------- زر في الشريط ---------- */
  function injectNav() {
    var nav = document.getElementById('mainNav');
    if (!nav || nav.querySelector('[data-ko-nav]')) return;
    var b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('data-ko-nav', '1');
    b.textContent = 'بطولة';
    b.addEventListener('click', function () { click(); go('#/tournament'); });
    nav.appendChild(b);
  }
  function syncNav() {
    var b = document.querySelector('[data-ko-nav]');
    if (!b) return;
    var name = (location.hash || '').replace(/^#\/?/, '').split('/')[0];
    b.classList.toggle('active', name === 'tournament');
  }

  /* ---------- التوصيل ---------- */
  var Tournament = {
    owns: function (name) { return name === 'tournament'; },
    render: render,
    state: load,
    weekKey: weekKey,
    start: start
  };
  window.Tournament = Tournament;

  function routeName() { return (location.hash || '#/home').replace(/^#\/?/, '').split('/')[0]; }

  function boot() {
    injectNav();
    syncNav();
    if (window.App && App.render && !App._koPatched) {
      App._koPatched = true;
      var origRender = App.render;
      App.render = function () {
        origRender.apply(App, arguments);
        var name = (location.hash || '#/home').replace(/^#\/?/, '').split('/')[0];
        if (name === 'tournament') {
          try { render(); } catch (e) { if (window.console) console.error('tournament', e); }
        }
        try { injectNav(); syncNav(); } catch (e) {}
      };
    }
    if (window.Play && Play.showResult && !Play._koPatched) {
      Play._koPatched = true;
      var origResult = Play.showResult;
      Play.showResult = function (res, cfg, wrap) {
        origResult.apply(Play, arguments);
        try { onGameResult(res, cfg || {}); } catch (e) { if (window.console) console.error('ko', e); }
      };
    }
  }

  function bootOnce() {
    boot();
    /* أول تحميل على #/tournament: App.render اتنفذ قبل التوصيل، فنرسم هنا */
    if (routeName() === 'tournament') {
      try { render(); } catch (e) { if (window.console) console.error('tournament', e); }
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bootOnce);
  else bootOnce();
  window.addEventListener('hashchange', function () { injectNav(); syncNav(); });
})();
