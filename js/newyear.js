/* ==========================================================================
   حزمة رأس السنة ٢٠٢٧ — الشغل كله هنا.
   مفيش أي ملف قديم اتعدل: بنلفّ App.render / App.renderHome وقت التشغيل،
   وبعد ما الصفحة ترسم بنحط العدّاد والكارت والأهداف والأوسمة.
   كل التواريخ بتتحسب من ساعة الجهاز (new Date) مش نص ثابت.
   ========================================================================== */
(function () {
  'use strict';

  var KEY = 'ny2027';
  var NY_YEAR = 2027;
  var START = new Date(NY_YEAR, 0, 1, 0, 0, 0, 0);            // أول ثانية في ٢٠٢٧ بتوقيت الجهاز
  var RECAP_FROM = new Date(NY_YEAR - 1, 0, 1, 0, 0, 0, 0);   // أول يوم في السنة اللي بنلخصها
  var RECAP_YEAR = RECAP_FROM.getFullYear();
  var NEXT_YEAR = new Date(NY_YEAR + 1, 0, 1, 0, 0, 0, 0);

  var DEFAULTS = {
    fireworks: true,   // ألعاب نارية على الرقعة عند الفوز
    theme: true,       // ثيم رأس السنة (ذهبي)
    goal: null,        // { metric, target, label }
    badges: {}         // id -> وقت الفتح
  };

  var METRICS = [
    { id: 'games', label: 'مباريات', unit: 'مباراة' },
    { id: 'wins', label: 'فوز', unit: 'فوز' },
    { id: 'points', label: 'نقاط', unit: 'نقطة' },
    { id: 'stages', label: 'مراحل', unit: 'مرحلة' },
    { id: 'puzzles', label: 'تدريبات', unit: 'تدريب' }
  ];

  var PIECE_AR = { p: 'البيدق', n: 'الحصان', b: 'الفيل', r: 'الرخ', q: 'الوزير', k: 'الملك' };
  var PIECE_GLYPH = { p: '♟', n: '♞', b: '♝', r: '♜', q: '♛', k: '♚' };

  /* ---------- أدوات صغيرة ---------- */
  function nowMs() { return Date.now(); }

  function pad2(n) { n = Math.floor(n); return (n < 10 ? '0' : '') + n; }

  function fmt(n) { return String(Math.round(Number(n) || 0)); }

  function arDigits(n) { return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; }); }

  function el(html) {
    var d = document.createElement('div');
    d.innerHTML = String(html).trim();
    return d.firstElementChild;
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return c === '&' ? '&amp;' : c === '<' ? '&lt;' : c === '>' ? '&gt;' : '&quot;';
    });
  }

  function toast(msg) {
    try { if (window.App && App.toast) { App.toast(msg); return; } } catch (e) {}
    var box = document.getElementById('toasts');
    if (!box) return;
    var t = el('<div class="toast">' + esc(msg) + '</div>');
    box.appendChild(t);
    setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 2600);
  }

  function clickSound() {
    try { if (window.Sound && Sound.click) Sound.click(); } catch (e) {}
  }

  function storeGet(k, d) {
    try {
      var v = window.Store ? Store.get(k) : undefined;
      return (v === undefined || v === null) ? d : v;
    } catch (e) { return d; }
  }

  /* ---------- حالة الحزمة ---------- */
  function state() {
    var raw = storeGet(KEY, null);
    var s = {};
    var k;
    for (k in DEFAULTS) if (Object.prototype.hasOwnProperty.call(DEFAULTS, k)) s[k] = DEFAULTS[k];
    if (raw && typeof raw === 'object') {
      for (k in raw) if (Object.prototype.hasOwnProperty.call(raw, k)) s[k] = raw[k];
    }
    if (!s.badges || typeof s.badges !== 'object') s.badges = {};
    if (s.goal && typeof s.goal !== 'object') s.goal = null;
    return s;
  }

  function saveState(s) {
    try { if (window.Store) Store.set(KEY, s); } catch (e) {}
  }

  function patchState(p) {
    var s = state();
    for (var k in p) if (Object.prototype.hasOwnProperty.call(p, k)) s[k] = p[k];
    saveState(s);
    return s;
  }

  /* ---------- التاريخ ---------- */
  function isAfterStart() { return nowMs() >= START.getTime(); }

  function countdownParts() {
    var left = START.getTime() - nowMs();
    if (left < 0) left = 0;
    var totalMin = Math.floor(left / 60000);
    return {
      days: Math.floor(totalMin / 1440),
      hours: Math.floor((totalMin % 1440) / 60),
      mins: totalMin % 60,
      left: left
    };
  }

  /* مباريات سنة معينة من السجل المحلي */
  function gamesInYear(from, to) {
    var list = [];
    try { list = (window.History && History.all) ? History.all() : []; } catch (e) { list = []; }
    var out = [];
    for (var i = 0; i < list.length; i++) {
      var r = list[i];
      if (!r || typeof r.ts !== 'number') continue;
      if (r.ts >= from && r.ts < to) out.push(r);
    }
    return out;
  }

  function resultOf(rec) {
    var o = rec && rec.outcome;
    if (o === 'win' || o === 'white') return 'win';
    if (o === 'loss' || o === 'black') return 'lose';
    return 'draw';
  }

  function pliesOf(rec) {
    return (rec && rec.moves && rec.moves.length) ? rec.moves.length : 0;
  }

  function movePair(m) {
    if (!m) return null;
    if (Object.prototype.toString.call(m) === '[object Array]') {
      return { from: m[0], to: m[1], promotion: m[2] || 'q' };
    }
    return { from: m.from, to: m.to, promotion: m.promotion || 'q' };
  }

  /* الافتتاحية: أول أربع نقلات بترميز SAN — بنستخدم دالة السجل نفسها لو موجودة */
  function openingOf(rec) {
    try {
      if (window.History && History.openingOf) return String(History.openingOf(rec) || '');
    } catch (e) {}
    return '';
  }

  function stampOf(ts) {
    try {
      if (window.History && History.stamp) return History.stamp(ts);
    } catch (e) {}
    var d = new Date(ts);
    return pad2(d.getDate()) + '/' + pad2(d.getMonth() + 1) + '/' + d.getFullYear();
  }

  /* ---------- حساب الحصيلة ---------- */
  function recap() {
    var list = gamesInYear(RECAP_FROM.getTime(), START.getTime());
    var out = {
      year: RECAP_YEAR, games: 0, wins: 0, draws: 0, losses: 0,
      winRate: 0, opening: '', openingCount: 0, best: null, bestText: '',
      piece: '', pieceGlyph: '', pieceCount: 0, longest: 0, list: list
    };
    if (!list.length) return out;

    var openings = {};
    var pieces = {};
    var best = null;
    var i, j;

    for (i = 0; i < list.length; i++) {
      var rec = list[i];
      var res = resultOf(rec);
      out.games++;
      if (res === 'win') out.wins++;
      else if (res === 'lose') out.losses++;
      else out.draws++;

      var op = openingOf(rec);
      if (op) openings[op] = (openings[op] || 0) + 1;

      var plies = pliesOf(rec);
      if (plies > out.longest) out.longest = plies;

      if (res === 'win') {
        var lvl = Number(rec.level) || 0;
        var score = lvl;
        if (!best || score > best.score || (score === best.score && plies < best.plies)) {
          best = { rec: rec, score: score, plies: plies, level: lvl };
        }
      }

      /* أكتر قطعة: بنعيد لعب المباراة وبنعد القطع اللي حرّكها اللاعب */
      if (window.Chess) {
        try {
          var c = rec.startFen ? new Chess(rec.startFen) : new Chess();
          var color = rec.playerColor === 'b' ? 'b' : 'w';
          var mv = rec.moves || [];
          for (j = 0; j < mv.length; j++) {
            var m = movePair(mv[j]);
            if (!m) continue;
            if (c.turn() === color) {
              var p = c.get(m.from);
              if (p && p.type) pieces[p.type] = (pieces[p.type] || 0) + 1;
            }
            try { c.move({ from: m.from, to: m.to, promotion: m.promotion }); } catch (e) { break; }
          }
        } catch (e) { /* مباراة مش قابلة لإعادة اللعب: بنتخطاها في عدّ القطع بس */ }
      }
    }

    out.winRate = out.games ? Math.round(out.wins * 100 / out.games) : 0;

    var bestOpen = '', bestN = 0;
    for (var k in openings) if (openings[k] > bestN) { bestOpen = k; bestN = openings[k]; }
    out.opening = bestOpen;
    out.openingCount = bestN;

    var bestPiece = '', bestPN = 0;
    for (var pk in pieces) if (pieces[pk] > bestPN) { bestPiece = pk; bestPN = pieces[pk]; }
    out.piece = PIECE_AR[bestPiece] || '';
    out.pieceGlyph = PIECE_GLYPH[bestPiece] || '';
    out.pieceCount = bestPN;

    out.best = best;
    if (best) {
      var who = best.rec.mode === 'stage'
        ? ('مرحلة ' + (best.rec.stageId || PHRASE('؟')) + (best.level ? ' · مستوى ' + best.level : ''))
        : ('بوت مستوى ' + (best.level || PHRASE('؟')));
      out.bestText = who + (best.plies ? ' · ' + fmt(Math.ceil(best.plies / 2)) + ' نقلة' : '');
    }
    return out;
  }

  /* تقدّم الهدف */
  function goalProgress(goal) {
    if (!goal) return { cur: 0, target: 1, pct: 0 };
    var target = Math.max(1, Math.round(Number(goal.target) || 1));
    var cur = 0;
    if (goal.metric === 'games') cur = gamesInYear(START.getTime(), NEXT_YEAR.getTime()).length;
    else if (goal.metric === 'wins') {
      var g = gamesInYear(START.getTime(), NEXT_YEAR.getTime());
      for (var i = 0; i < g.length; i++) if (resultOf(g[i]) === 'win') cur++;
    } else if (goal.metric === 'points') {
      cur = window.Points ? Points.get() : 0;
    } else if (goal.metric === 'stages') {
      cur = window.Store ? Store.stagesDone() : 0;
    } else if (goal.metric === 'puzzles') {
      cur = window.Store ? Store.puzzlesSolved() : 0;
    }
    return { cur: cur, target: target, pct: Math.max(0, Math.min(100, Math.round(cur * 100 / target))) };
  }

  function metricUnit(id) {
    for (var i = 0; i < METRICS.length; i++) if (METRICS[i].id === id) return METRICS[i].unit;
    return '';
  }

  function defaultGoalLabel(goal) {
    if (!goal) return '';
    var t = Math.round(Number(goal.target) || 0);
    if (goal.metric === 'games') return 'العب ' + fmt(t) + ' مباراة في ٢٠٢٧';
    if (goal.metric === 'wins') return 'اكسب ' + fmt(t) + ' مباراة في ٢٠٢٧';
    if (goal.metric === 'points') return 'اوصل لـ ' + fmt(t) + ' نقطة';
    if (goal.metric === 'stages') return 'خلص ' + fmt(t) + ' مرحلة';
    if (goal.metric === 'puzzles') return 'حل ' + fmt(t) + ' تدريب';
    return 'هدف ٢٠٢٧';
  }

  /* ==================================================================== *
   *  ١) العدّاد التنازلي                                                   *
   * ==================================================================== */
  function countdownHtml() {
    return '<section class="ny-sec ny-count" id="nyCount" aria-live="polite">' +
      '<div class="ny-count-head">' +
      '  <p class="ny-kicker">حزمة رأس السنة</p>' +
      '  <h2 class="ny-title" id="nyCountTitle">فاضل على ' + arDigits(NY_YEAR) + '</h2>' +
      '</div>' +
      '<div class="ny-clock" id="nyClock">' +
      '  <div class="ny-unit"><b id="nyDays">--</b><span>يوم</span></div>' +
      '  <div class="ny-unit"><b id="nyHours">--</b><span>ساعة</span></div>' +
      '  <div class="ny-unit"><b id="nyMins">--</b><span>دقيقة</span></div>' +
      '</div>' +
      '<div class="ny-count-done ny-hidden" id="nyDone">' +
      '  <b>كل سنة وانت طيب ✦</b>' +
      '  <span>سنة جديدة بدأت — شطرنج معاك طول ٢٠٢٧.</span>' +
      '</div>' +
      '<p class="ny-sub" id="nyCountSub">العدّاد شغال على ساعة جهازك.</p>' +
      '<div class="ny-count-actions"><button type="button" class="btn ghost" id="nyJump">شوف حصيلة سنتك ↓</button></div>' +
      '</section>';
  }

  function tickCountdown() {
    var box = document.getElementById('nyCount');
    if (!box) return false;
    var clock = document.getElementById('nyClock');
    var done = document.getElementById('nyDone');
    var title = document.getElementById('nyCountTitle');
    var sub = document.getElementById('nyCountSub');
    if (!clock || !done) return false;

    if (isAfterStart()) {
      clock.classList.add('ny-hidden');
      done.classList.remove('ny-hidden');
      if (title) title.textContent = 'السنة الجديدة بدأت';
      if (sub) sub.textContent = 'العدّاد قفل خلاص — بنتمنالك سنة حلوة على الرقعة.';
      return false;
    }

    clock.classList.remove('ny-hidden');
    done.classList.add('ny-hidden');
    var p = countdownParts();
    var d = document.getElementById('nyDays');
    var h = document.getElementById('nyHours');
    var m = document.getElementById('nyMins');
    if (d) d.textContent = pad2(p.days);
    if (h) h.textContent = pad2(p.hours);
    if (m) m.textContent = pad2(p.mins);
    if (sub) {
      sub.textContent = p.left > 0
        ? 'باقي ' + fmt(p.days) + ' يوم و' + fmt(p.hours) + ' ساعة على أول ٢٠٢٧.'
        : 'ثواني وتبدأ السنة.';
    }
    return true;
  }

  /* ==================================================================== *
   *  ٢) كارت حصيلة السنة                                                  *
   * ==================================================================== */
  function cellHtml(k, v, extra) {
    return '<div class="ny-cell"><span class="ny-k">' + esc(k) + '</span>' +
      '<span class="ny-v' + (extra || '') + '">' + esc(v) + '</span></div>';
  }

  function recapHtml() {
    var r = recap();
    var cells = '';
    if (!r.games) {
      cells = '<div class="ny-empty" style="grid-column:1/-1">لسه مفيش مباريات في ' + RECAP_YEAR +
        ' على الجهاز ده. العب أول مباراة والسنة كلها هتتحسب هنا لوحدها.</div>';
    } else {
      cells =
        cellHtml('عدد المباريات', fmt(r.games), ' gold') +
        cellHtml('نسبة فوزك', r.winRate + '%') +
        cellHtml('أكتر افتتاحية', r.opening ? r.opening : 'لسه مش واضحة', r.opening ? ' ltr' : '') +
        cellHtml('أفضل فوز', r.bestText || PHRASE('لسه مفيش فوز')) +
        cellHtml('أكتر قطعة بتلعب بيها', r.piece ? (r.pieceGlyph + ' ' + r.piece) : 'لسه مش واضحة') +
        cellHtml('أطول مباراة', r.longest ? (fmt(Math.ceil(r.longest / 2)) + ' نقلة') : '—');
    }

    return '<section class="ny-sec ny-recap" id="nyRecap">' +
      '<div class="ny-card" id="nyCard">' +
      '  <div class="ny-card-top">' +
      '    <div>' +
      '      <p class="ny-kicker">حصيلة سنتك في الشطرنج</p>' +
      '      <p class="ny-card-year">' + arDigits(RECAP_YEAR) + '</p>' +
      '    </div>' +
      '    <span class="ny-card-crown" aria-hidden="true">♛</span>' +
      '  </div>' +
      '  <div class="ny-grid">' + cells + '</div>' +
      '  <div class="ny-card-foot">' +
      '    <span>محسوبة من المباريات المحفوظة على جهازك</span>' +
      '    <span>شطرنج · Shab7maser</span>' +
      '  </div>' +
      '</div>' +
      '<div class="ny-card-actions">' +
      '  <button type="button" class="btn primary" id="nyShare">شارك</button>' +
      '  <button type="button" class="btn ghost" id="nySave">نزّل الصورة</button>' +
      '</div>' +
      '</section>';
  }

  /* ==================================================================== *
   *  ٥) أهداف ٢٠٢٧                                                       *
   * ==================================================================== */
  function goalsHtml() {
    var s = state();
    var goal = s.goal;
    var body;

    if (!goal) {
      body =
        '<div class="ny-goal-form" id="nyGoalForm">' +
        '  <div class="ny-chips" id="nyMetricChips">' +
        METRICS.map(function (m, i) {
          return '<button type="button" class="ny-chip' + (i === 0 ? ' on' : '') + '" data-metric="' + m.id + '">' +
            esc(m.label) + '</button>';
        }).join('') +
        '  </div>' +
        '  <div class="ny-fields">' +
        '    <div class="ny-field"><label for="nyGoalName">اسم الهدف (اختياري)</label>' +
        '      <input id="nyGoalName" type="text" maxlength="48" placeholder="مثال: أوصل مستوى أعلى"></div>' +
        '    <div class="ny-field"><label for="nyGoalTarget">الرقم</label>' +
        '      <input id="nyGoalTarget" type="number" min="1" max="9999" step="1" inputmode="numeric" value="100"></div>' +
        '  </div>' +
        '  <div class="ny-goal-foot">' +
        '    <span class="ny-sub" id="nyGoalPreview">' + esc(defaultGoalLabel({ metric: 'games', target: 100 })) + '</span>' +
        '    <button type="button" class="btn primary" id="nyGoalSave">احفظ الهدف</button>' +
        '  </div>' +
        '</div>';
    } else {
      var p = goalProgress(goal);
      body =
        '<div class="ny-goal-live" id="nyGoalLive">' +
        '  <div class="ny-goal-top">' +
        '    <span class="ny-goal-name">' + esc(goal.label || defaultGoalLabel(goal)) + '</span>' +
        '    <span class="ny-goal-num">' + fmt(p.cur) + ' من ' + fmt(p.target) + ' ' + esc(metricUnit(goal.metric)) + '</span>' +
        '  </div>' +
        '  <div class="ny-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + p.pct + '">' +
        '    <i style="width:' + p.pct + '%"></i></div>' +
        '  <div class="ny-goal-foot">' +
        '    <span class="ny-goal-pct">' + p.pct + '% خلصت</span>' +
        '    <span class="ny-card-actions">' +
        '      <button type="button" class="btn ghost" id="nyGoalEdit">غيّر الهدف</button>' +
        '      <button type="button" class="btn ghost" id="nyGoalClear">امسح</button>' +
        '    </span>' +
        '  </div>' +
        '</div>';
    }

    return '<section class="ny-sec ny-goals" id="nyGoals">' +
      '<div>' +
      '  <p class="ny-kicker">أهداف ٢٠٢٧</p>' +
      '  <h2 class="ny-title">حطّ هدفك وامشي عليه طول السنة</h2>' +
      '</div>' +
      body +
      '</section>';
  }

  function wireGoals(sec) {
    if (!sec) return;
    var chips = sec.querySelector('#nyMetricChips');
    var metric = 'games';
    var nameInput = sec.querySelector('#nyGoalName');
    var targetInput = sec.querySelector('#nyGoalTarget');
    var preview = sec.querySelector('#nyGoalPreview');

    function refreshPreview() {
      if (!preview) return;
      var t = targetInput ? Math.max(1, Math.round(Number(targetInput.value) || 0)) : 0;
      preview.textContent = defaultGoalLabel({ metric: metric, target: t });
    }

    if (chips) {
      chips.addEventListener('click', function (ev) {
        var b = ev.target.closest('[data-metric]');
        if (!b) return;
        clickSound();
        metric = b.getAttribute('data-metric');
        chips.querySelectorAll('.ny-chip').forEach(function (c) { c.classList.toggle('on', c === b); });
        refreshPreview();
      });
    }
    if (targetInput) targetInput.addEventListener('input', refreshPreview);

    var saveBtn = sec.querySelector('#nyGoalSave');
    if (saveBtn) saveBtn.addEventListener('click', function () {
      clickSound();
      var t = Math.max(1, Math.min(9999, Math.round(Number(targetInput && targetInput.value) || 0)));
      if (!t) { toast('اكتب رقم الهدف الأول'); return; }
      var label = nameInput && nameInput.value ? String(nameInput.value).trim() : '';
      patchState({ goal: { metric: metric, target: t, label: label } });
      toast('اتحفظ هدف ٢٠٢٧ ✓');
      mountHome(true);
    });

    var editBtn = sec.querySelector('#nyGoalEdit');
    if (editBtn) editBtn.addEventListener('click', function () {
      clickSound();
      patchState({ goal: null });
      mountHome(true);
    });

    var clearBtn = sec.querySelector('#nyGoalClear');
    if (clearBtn) clearBtn.addEventListener('click', function () {
      clickSound();
      patchState({ goal: null });
      toast('اتمسح الهدف');
      mountHome(true);
    });
  }

  /* ==================================================================== *
   *  ٤) أوسمة المناسبة                                                    *
   * ==================================================================== */
  function badgeRows() {
    var y2026 = gamesInYear(RECAP_FROM.getTime(), START.getTime());
    var y2027 = gamesInYear(START.getTime(), NEXT_YEAR.getTime());

    var last = null, first = null, i;
    for (i = 0; i < y2026.length; i++) if (!last || y2026[i].ts > last.ts) last = y2026[i];
    for (i = 0; i < y2027.length; i++) if (!first || y2027[i].ts < first.ts) first = y2027[i];

    return [
      {
        id: 'last2026',
        glyph: '✦',
        name: 'آخر مباراة في ٢٠٢٦',
        lockedMeta: 'بتتفتح أول ما تخلص ٢٠٢٦ وعندك مباراة محفوظة فيها',
        open: !!(isAfterStart() && last),
        meta: last ? ('آخر مباراة كانت ' + stampOf(last.ts)) : ''
      },
      {
        id: 'first2027',
        glyph: '★',
        name: 'أول مباراة في ٢٠٢٧',
        lockedMeta: 'بتتفتح لوحدها أول ما تلعب أول مباراة في ٢٠٢٧',
        open: !!first,
        meta: first ? ('أول مباراة كانت ' + stampOf(first.ts)) : ''
      }
    ];
  }

  function badgesHtml() {
    var rows = badgeRows();
    var s = state();
    return '<section class="ny-sec ny-badges" id="nyBadges">' +
      '<div>' +
      '  <p class="ny-kicker">أوسمة المناسبة</p>' +
      '  <h2 class="ny-title">وسامين بيقفلوا ويفتحوا مع الوقت</h2>' +
      '</div>' +
      '<div class="ny-badge-row">' +
      rows.map(function (r) {
        var open = !!(r.open && s.badges[r.id]);
        return '<div class="ny-badge ' + (open ? 'is-open' : 'is-locked') + '">' +
          '<span class="ny-badge-ico" aria-hidden="true">' + r.glyph + '</span>' +
          '<span class="ny-badge-txt">' +
          '  <span class="ny-badge-name">' + esc(r.name) + '</span>' +
          '  <span class="ny-badge-meta">' + esc(open ? r.meta : r.lockedMeta) + '</span>' +
          '</span></div>';
      }).join('') +
      '</div>' +
      '</section>';
  }

  /* بيفتح الأوسمة اللي وقتها جه — وبيعمل توست مرة واحدة لكل وسام */
  function checkBadges(announce) {
    var s = state();
    var rows = badgeRows();
    var changed = false;
    var opened = [];
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i];
      if (!r.open) continue;
      if (s.badges[r.id]) continue;
      s.badges[r.id] = nowMs();
      changed = true;
      opened.push(r.name);
    }
    if (changed) {
      saveState(s);
      if (announce) {
        for (var j = 0; j < opened.length; j++) toast('★ وسام جديد: ' + opened[j]);
      }
      var sec = document.getElementById('nyBadges');
      if (sec && sec.parentNode) {
        var fresh = el(badgesHtml());
        sec.parentNode.replaceChild(fresh, sec);
      }
    }
    return changed;
  }

  /* ==================================================================== *
   *  تركيب الحاجات في الرئيسية                                            *
   * ==================================================================== */
  function wireRecap(sec) {
    if (!sec) return;
    var share = sec.querySelector('#nyShare');
    var save = sec.querySelector('#nySave');
    if (share) share.addEventListener('click', function () { clickSound(); shareCard(false); });
    if (save) save.addEventListener('click', function () { clickSound(); shareCard(true); });
  }

  function mountHome() {
    var page = document.querySelector('#view .page.home');
    if (!page) return;

    /* ١) العدّاد — بعد الهيرو على طول */
    if (!page.querySelector('#nyCount')) {
      var hero = page.querySelector('.hero');
      var node = el(countdownHtml());
      if (hero && hero.nextSibling) page.insertBefore(node, hero.nextSibling);
      else if (hero) page.appendChild(node);
      else page.insertBefore(node, page.firstChild);
    }
    tickCountdown();

    var jump = page.querySelector('#nyJump');
    if (jump && !jump._nyWired) {
      jump._nyWired = 1;
      jump.addEventListener('click', function () {
        clickSound();
        var card = document.getElementById('nyRecap');
        if (card) card.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }

    /* ٢) الكارت، ٥) الأهداف، ٤) الأوسمة — بعد شريط الأرقام */
    var anchor = page.querySelector('.stat-strip');
    var old = ['#nyRecap', '#nyGoals', '#nyBadges'];
    old.forEach(function (sel) {
      var n = page.querySelector(sel);
      if (n && n.parentNode) n.parentNode.removeChild(n);
    });

    var recapNode = el(recapHtml());
    if (anchor && anchor.nextSibling) page.insertBefore(recapNode, anchor.nextSibling);
    else if (anchor) page.appendChild(recapNode);
    else page.appendChild(recapNode);
    wireRecap(recapNode);

    var goalsNode = el(goalsHtml());
    recapNode.parentNode.insertBefore(goalsNode, recapNode.nextSibling);
    wireGoals(goalsNode);

    var badgesNode = el(badgesHtml());
    goalsNode.parentNode.insertBefore(badgesNode, goalsNode.nextSibling);
  }

  /* ---------- الإعدادات: مجموعة خاصة بالحزمة جوه صفحة الإعدادات ---------- */
  function mountSettings() {
    var page = document.querySelector('#view .page.settings') || document.querySelector('.page.settings');
    if (!page) return;
    if (page.querySelector('#nySetGroup')) return;

    var s = state();
    var group = document.createElement('div');
    group.className = 'set-group';
    group.id = 'nySetGroup';
    group.innerHTML =
      '<div class="set-row"><div class="set-lab">حزمة رأس السنة ٢٠٢٧' +
      '  <span class="set-hint">الحاجات اللي بتخص المناسبة: الألعاب النارية والثيم الذهبي.</span></div>' +
      '  <span class="ny-set-flag">٢٠٢٧</span></div>' +
      '<div class="set-row"><div class="set-lab">ألعاب نارية على الرقعة عند الفوز' +
      '  <span class="set-hint">احتفال خفيف فوق الرقعة أول ما تكسب. اقفله لو مش بتحبه.</span></div>' +
      '  <label class="switch"><input type="checkbox" id="nySetFw"' + (s.fireworks ? ' checked' : '') + '><span></span></label></div>' +
      '<div class="set-row"><div class="set-lab">ثيم رأس السنة' +
      '  <span class="set-hint">ألوان ذهبية احتفالية للموقع كله.</span></div>' +
      '  <label class="switch"><input type="checkbox" id="nySetTheme"' + (s.theme ? ' checked' : '') + '><span></span></label></div>';

    var danger = page.querySelector('.set-group.danger');
    if (danger && danger.parentNode) danger.parentNode.insertBefore(group, danger);
    else page.appendChild(group);

    var fw = group.querySelector('#nySetFw');
    if (fw) fw.addEventListener('change', function () {
      patchState({ fireworks: !!fw.checked });
      toast(fw.checked ? 'الألعاب النارية اتفتحت' : 'الألعاب النارية اتقفلت');
    });
    var th = group.querySelector('#nySetTheme');
    if (th) th.addEventListener('change', function () {
      patchState({ theme: !!th.checked });
      applyTheme();
      toast(th.checked ? 'ثيم رأس السنة اتفتح' : 'ثيم رأس السنة اتقفل');
    });
  }

  /* ==================================================================== *
   *  ٣) الألعاب النارية فوق الرقعة                                        *
   * ==================================================================== */
  var lastFw = 0;

  function reducedMotion() {
    try { return !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { return false; }
  }

  function launchFireworks() {
    if (!state().fireworks) return;
    if (reducedMotion()) return;
    if (nowMs() - lastFw < 900) return;
    var host = document.querySelector('.board-host') || document.querySelector('.board-wrap');
    if (!host) return;
    var rect = host.getBoundingClientRect();
    if (rect.width < 60 || rect.height < 60) return;
    lastFw = nowMs();

    var cv = document.createElement('canvas');
    cv.className = 'ny-fw';
    cv.setAttribute('aria-hidden', 'true');
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.round(rect.width * dpr);
    cv.height = Math.round(rect.height * dpr);
    host.appendChild(cv);
    var ctx = cv.getContext('2d');
    if (!ctx) { host.removeChild(cv); return; }
    ctx.scale(dpr, dpr);

    var COLORS = ['#ffd166', '#ffe9a8', '#ffb703', '#ffffff', '#ff8f6b'];
    var parts = [];
    var bursts = [
      { x: rect.width * 0.28, y: rect.height * 0.34, at: 0 },
      { x: rect.width * 0.72, y: rect.height * 0.26, at: 180 },
      { x: rect.width * 0.5, y: rect.height * 0.46, at: 380 }
    ];
    var started = nowMs();
    var t0 = started;

    function spawn(b) {
      var n = 34;
      for (var i = 0; i < n; i++) {
        var a = (Math.PI * 2 * i) / n + Math.random() * 0.3;
        var sp = 1.6 + Math.random() * 2.2;
        parts.push({
          x: b.x, y: b.y,
          vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
          life: 1, color: COLORS[Math.floor(Math.random() * COLORS.length)],
          r: 2.2 + Math.random() * 1.9
        });
      }
    }

    function frame() {
      var t = nowMs() - t0;
      ctx.clearRect(0, 0, rect.width, rect.height);
      for (var bi = 0; bi < bursts.length; bi++) {
        if (t >= bursts[bi].at && !bursts[bi].done) { bursts[bi].done = true; spawn(bursts[bi]); }
      }
      var alive = false;
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i];
        if (p.life <= 0) continue;
        alive = true;
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.045;
        p.vx *= 0.985;
        p.life -= 0.011;
        if (p.life <= 0) continue;
        ctx.globalAlpha = Math.max(0, Math.min(1, p.life * 1.25));
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 8;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.shadowBlur = 0;
      if (alive && t < 2400) requestAnimationFrame(frame);
      else if (cv.parentNode) cv.parentNode.removeChild(cv);
    }
    requestAnimationFrame(frame);
  }

  /* شاشة النتيجة بتتضاف بـ class فيه result-win — بنراقبها ونولّع */
  function watchResult() {
    if (!window.MutationObserver || !document.body) return;
    new MutationObserver(function (muts) {
      for (var i = 0; i < muts.length; i++) {
        var added = muts[i].addedNodes;
        for (var j = 0; j < added.length; j++) {
          var n = added[j];
          if (!n || n.nodeType !== 1) continue;
          var hit = null;
          if (n.classList && n.classList.contains('result-win')) hit = n;
          else if (n.querySelector && n.querySelector('.result-win')) hit = n.querySelector('.result-win');
          if (hit) {
            setTimeout(function () { try { launchFireworks(); } catch (e) {} }, 60);
            return;
          }
        }
      }
    }).observe(document.body, { childList: true, subtree: true });
  }

  /* ==================================================================== *
   *  كارت الصورة اللي بيتشارك                                             *
   * ==================================================================== */
  var CARD_FONT = '"Noto Naskh Arabic","Noto Sans Arabic",system-ui,-apple-system,"Segoe UI",Tahoma,Arial,sans-serif';

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function buildCardCanvas() {
    var r = recap();
    var W = 1080, H = 1350;
    var cv = document.createElement('canvas');
    cv.width = W;
    cv.height = H;
    var x = cv.getContext('2d');
    if (!x) return null;

    /* الخلفية */
    var g = x.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, '#0c1220');
    g.addColorStop(0.55, '#111a2b');
    g.addColorStop(1, '#1a1424');
    x.fillStyle = g;
    x.fillRect(0, 0, W, H);

    var rg = x.createRadialGradient(W * 0.5, -120, 60, W * 0.5, -120, 820);
    rg.addColorStop(0, 'rgba(255,209,102,.30)');
    rg.addColorStop(1, 'rgba(255,209,102,0)');
    x.fillStyle = rg;
    x.fillRect(0, 0, W, H);

    /* الإطار */
    roundRect(x, 28, 28, W - 56, H - 56, 36);
    x.strokeStyle = 'rgba(255,209,102,.45)';
    x.lineWidth = 4;
    x.stroke();

    x.direction = 'rtl';
    x.textBaseline = 'alphabetic';

    function text(str, size, weight, color, px, py, align, dir) {
      x.font = weight + ' ' + size + 'px ' + CARD_FONT;
      x.fillStyle = color;
      x.textAlign = align || 'right';
      x.direction = dir || 'rtl';
      x.fillText(String(str), px, py);
    }

    /* الهيدر */
    text('حصيلة سنتك في الشطرنج', 40, '700', '#ffd166', W - 84, 150);
    text(arDigits(RECAP_YEAR), 128, '900', '#ffe9a8', W - 84, 300);
    text('سنة على الرقعة', 34, '600', 'rgba(232,238,245,.62)', W - 84, 356);

    /* شريط ذهبي */
    var bg2 = x.createLinearGradient(84, 0, W - 84, 0);
    bg2.addColorStop(0, 'rgba(255,209,102,.85)');
    bg2.addColorStop(1, 'rgba(255,209,102,0)');
    x.fillStyle = bg2;
    x.fillRect(84, 396, W - 168, 3);

    /* الصفوف */
    var rows = r.games ? [
      ['عدد المباريات', fmt(r.games)],
      ['نسبة فوزك', r.winRate + '%'],
      ['أكتر افتتاحية', r.opening || PHRASE('لسه مش واضحة')],
      ['أفضل فوز', r.bestText || PHRASE('لسه مفيش فوز')],
      ['أكتر قطعة بتلعب بيها', r.piece ? (r.piece + ' ' + r.pieceGlyph) : 'لسه مش واضحة'],
      ['أطول مباراة', r.longest ? (fmt(Math.ceil(r.longest / 2)) + ' نقلة') : '—']
    ] : [['عدد المباريات', '0'], ['نسبة فوزك', '0%'], ['أكتر افتتاحية', '—'],
      ['أفضل فوز', '—'], ['أكتر قطعة بتلعب بيها', '—'], ['أطول مباراة', '—']];

    var y = 470;
    for (var i = 0; i < rows.length; i++) {
      text(rows[i][0], 34, '600', 'rgba(232,238,245,.6)', W - 84, y);
      text(rows[i][1], 40, '800', '#ffffff', W * 0.56, y);
      if (i < rows.length - 1) {
        x.fillStyle = 'rgba(255,255,255,.08)';
        x.fillRect(84, y + 30, W - 168, 2);
      }
      y += 122;
    }

    /* الفوتر */
    text('محسوبة من مبارياتك المحفوظة على الجهاز', 28, '600', 'rgba(232,238,245,.5)', W - 84, H - 130);
    text('شطرنج · Shab7maser', 30, '700', '#ffd166', 84, H - 130, 'left', 'ltr');
    text(stampOf(nowMs()), 26, '600', 'rgba(232,238,245,.42)', 84, H - 88, 'left', 'ltr');

    return cv;
  }

  function downloadCard(blob) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    /* اسم إنجليزي — نفس سبب كارت اللاعب */
    a.download = 'shab7maser-recap-' + RECAP_YEAR + '.png';
    document.body.appendChild(a);
    a.click();
    setTimeout(function () {
      if (a.parentNode) a.parentNode.removeChild(a);
      URL.revokeObjectURL(url);
    }, 1200);
    toast('نزلت الصورة على جهازك');
  }

  function shareCard(forceDownload) {
    var cv = buildCardCanvas();
    if (!cv || !cv.toBlob) { toast('مش قادر أجهّز الصورة'); return; }
    cv.toBlob(function (blob) {
      if (!blob) { toast('مش قادر أجهّز الصورة'); return; }
      if (forceDownload) { downloadCard(blob); return; }
      var file = null;
      try { file = new File([blob], 'حصيلة-' + RECAP_YEAR + '-شطرنج.png', { type: 'image/png' }); } catch (e) { file = null; }
      var canShare = !!(file && navigator.share && navigator.canShare && navigator.canShare({ files: [file] }));
      if (!canShare) { downloadCard(blob); return; }
      navigator.share({ files: [file], title: 'حصيلة سنتي في الشطرنج', text: 'حصيلة ' + RECAP_YEAR + ' على شطرنج' })
        .catch(function () { /* المستخدم قفل نافذة المشاركة: مفيش حاجة نعملها */ });
    }, 'image/png');
  }

  /* ==================================================================== *
   *  الثيم والصفحات                                                      *
   * ==================================================================== */
  function applyTheme() {
    var on = !!state().theme;
    var html = document.documentElement;
    if (!html) return;
    html.classList.toggle('ny-theme', on);
  }

  function routeName() {
    return (location.hash || '').replace(/^#\/?/, '').split('/')[0] || 'home';
  }

  /* صفحة الأوسمة بترسم لوحدها — بنضيف قسم أوسمة المناسبة فوق المحتوى */
  function mountBadgesPage() {
    var page = document.querySelector('#view .page.badges');
    if (!page || page.querySelector('#nyBadges')) return;
    var sec = el(badgesHtml());
    var head = page.querySelector('.bg-head');
    if (head && head.nextSibling) page.insertBefore(sec, head.nextSibling);
    else page.insertBefore(sec, page.firstChild);
  }

  function onRendered() {
    applyTheme();
    var name = routeName();
    if (name === 'home') mountHome();
    else if (name === 'settings') {
      mountSettings();
      [0, 80, 260, 700, 1500].forEach(function (ms) { setTimeout(function () { try { mountSettings(); } catch (e) {} }, ms); });
    }
    else if (name === 'badges') mountBadgesPage();
    checkBadges(true);
  }

  /* ---------- التوصيل: بنلف App.render و App.renderHome ---------- */
  function hook(tries) {
    tries = tries || 0;
    var A = window.App;
    if (A && typeof A.render === 'function' && !A.render.__nyWrapped) {
      var origRender = A.render;
      A.render = function () {
        var out = origRender.apply(A, arguments);
        try { onRendered(); } catch (e) { if (window.console) console.error('[newyear]', e); }
        return out;
      };
      A.render.__nyWrapped = 1;
    }
    if (A && typeof A.renderHome === 'function' && !A.renderHome.__nyWrapped) {
      var origHome = A.renderHome;
      A.renderHome = function () {
        var out = origHome.apply(A, arguments);
        try { if (routeName() === 'home') mountHome(); } catch (e) { if (window.console) console.error('[newyear]', e); }
        return out;
      };
      A.renderHome.__nyWrapped = 1;
    }
    if (!(window.App && App.render && App.render.__nyWrapped) && tries < 40) {
      setTimeout(function () { hook(tries + 1); }, 150);
    }
  }

  var timer = null;

  function boot() {
    applyTheme();
    hook(0);
    try { watchResult(); } catch (e) {}
    checkBadges(true);
    if (routeName() === 'home') { try { mountHome(); } catch (e) {} }
    if (routeName() === 'settings') { try { mountSettings(); } catch (e) {} }
    if (routeName() === 'badges') { try { mountBadgesPage(); } catch (e) {} }

    if (!timer) {
      var n = 0;
      timer = setInterval(function () {
        n++;
        if (!tickCountdown()) { /* العدّاد مش موجود أو خلص */ }
        if (n % 30 === 0) checkBadges(true);
      }, 1000);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  setTimeout(boot, 300);
  window.addEventListener('hashchange', function () {
    hook(0);
    try {
      if (routeName() === 'settings') [0, 80, 260, 700].forEach(function (ms) { setTimeout(mountSettings, ms); });
      if (routeName() === 'badges') [0, 80, 260, 700].forEach(function (ms) { setTimeout(mountBadgesPage, ms); });
    } catch (e) {}
  });

  /* للتجربة والاختبار بس */
  window.NY2027 = {
    state: state,
    recap: recap,
    badges: badgeRows,
    countdown: countdownParts,
    start: START,
    share: shareCard,
    canvas: buildCardCanvas,
    fireworks: launchFireworks,
    mountHome: mountHome
  };
})();
