/* «استوديو التحليل» — تلات صفحات جديدة للموقع، كلها في الملف ده لوحده:
     1) إحصاءات متقدمة: دقة القطع، أخطاء كل ١٠ نقلات، رسم تطور المستوى،
        وأفضل/أسوأ افتتاحية — كلها محسوبة من مبارياته المحفوظة + المحرك.
     2) دفتر ملاحظات: تحفظ وضع (FEN) أو مباراة أو فكرة بملاحظة، وترجع لها وتبحث فيها.
     3) مكتبة افتتاحيات بشجرة: بحث، وتفتح من الأب للفروع، نقلات كل فرع، و«جرّبه».
   الملف مستقل: بيضيف صفحاته وأزراره في الشريط من غير ما يلمس أي ملف قديم،
   والربط وقت التشغيل بلفّ App.render. النصوص كلها عربي مصري. */
(function () {
  'use strict';

  var K_NOTE = 'shab7maser_notebook_v1';
  var K_AN = 'shab7maser_insight_v1';
  var START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
  var MAX_AN_GAMES = 6;      /* آخر كام مباراة نحللها في المرة */
  var MAX_PLIES = 80;        /* أقصى عدد نقلات في المباراة الواحدة */
  var DEPTH = 8;             /* عمق المحرك في الحساب */

  var live = { board: null, timers: [], tryBoard: null, token: null };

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
  function view() { return document.getElementById('view'); }
  function go(hash) {
    if (window.App && App.go) App.go(hash);
    else location.hash = hash;
  }
  function click() {
    if (window.Sound) { try { window.Sound.click(); } catch (e) {} }
  }
  function toast(msg) {
    if (window.App && App.toast) App.toast(msg);
  }
  function routeName() {
    var r = (location.hash || '#/home').replace(/^#\/?/, '');
    return (r.split('/')[0] || 'home');
  }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function fmtDate(ts) {
    var d = new Date(ts);
    if (isNaN(d.getTime())) return '';
    return pad2(d.getDate()) + '/' + pad2(d.getMonth() + 1) + '/' + String(d.getFullYear()).slice(2);
  }
  function fmtFull(ts) {
    var d = new Date(ts);
    if (isNaN(d.getTime())) return '';
    return pad2(d.getDate()) + '/' + pad2(d.getMonth() + 1) + '/' + d.getFullYear() +
      ' - ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes());
  }
  function num(n) { return String(Math.round(n || 0)); }
  function later(fn, ms) {
    var id = setTimeout(function () {
      var i = live.timers.indexOf(id);
      if (i > -1) live.timers.splice(i, 1);
      fn();
    }, ms);
    live.timers.push(id);
    return id;
  }
  function teardown() {
    live.timers.forEach(function (id) { clearTimeout(id); });
    live.timers = [];
    [live.board, live.tryBoard].forEach(function (b) {
      if (b && b.destroy) { try { b.destroy(); } catch (e) {} }
    });
    live.board = null;
    live.tryBoard = null;
    if (live.token) live.token.stop = true;
  }
  function games() {
    var list = (window.History && History.all) ? History.all() : (Store.get('history') || []);
    return Array.isArray(list) ? list : [];
  }
  function lang() { return 'eg'; }
  function t(eg) { return eg; }

  /* ---------------- الشريط والتبويبات ---------------- */
  var NAV = [
    { id: 'insight', label: 'إحصاءات متقدمة', short: 'إحصاءات' },
    { id: 'notebook', label: 'دفتر ملاحظات', short: 'دفتر' },
    { id: 'opentree', label: 'شجرة الافتتاحيات', short: 'شجرة' }
  ];

  function injectNav() {
    var nav = document.getElementById('mainNav');
    if (!nav) return;
    NAV.forEach(function (n) {
      if (nav.querySelector('[data-ins-nav="' + n.id + '"]')) return;
      var b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('data-ins-nav', n.id);
      b.textContent = n.label;
      b.addEventListener('click', function () { click(); go('#/' + n.id); });
      nav.appendChild(b);
    });
  }

  function syncNav() {
    var cur = routeName();
    NAV.forEach(function (n) {
      var b = document.querySelector('[data-ins-nav="' + n.id + '"]');
      if (!b) return;
      var on = cur === n.id;
      b.classList.toggle('active', on);
      /* الموبايل: اسم أقصر عشان الشريط ما يبقاش طويل أوي */
      b.textContent = (window.innerWidth <= 1100) ? n.short : n.label;
      if (on) { try { b.scrollIntoView({ block: 'nearest', inline: 'center' }); } catch (e) {} }
    });
  }

  function tabsHtml(active) {
    return '<div class="ins-tabs">' + NAV.map(function (n) {
      return '<button type="button" class="ins-tab' + (n.id === active ? ' on' : '') +
        '" data-ins-tab="' + n.id + '">' + esc(n.label) + '</button>';
    }).join('') + '</div>';
  }
  function wireTabs(root) {
    root.querySelectorAll('[data-ins-tab]').forEach(function (b) {
      b.addEventListener('click', function () { click(); go('#/' + b.dataset.insTab); });
    });
    /* الموبايل: التاب الحالي ممكن يبقى بره الشاشة، فبنقرّبه للنص */
    var on = root.querySelector('.ins-tab.on');
    if (on && on.scrollIntoView) {
      try { on.scrollIntoView({ block: 'nearest', inline: 'center' }); } catch (e) {}
    }
  }

  /* =====================================================================
     ١) إحصاءات متقدمة
     ===================================================================== */

  var PIECE_AR = { p: 'البيدق', n: 'الحصان', b: 'الفيل', r: 'الرخ', q: 'الوزير', k: 'الملك' };
  var PIECE_ORDER = ['p', 'n', 'b', 'r', 'q', 'k'];

  function loadAn() {
    try {
      var o = JSON.parse(localStorage.getItem(K_AN) || '{}');
      if (o && o.v === 2 && o.games && typeof o.games === 'object') return o;
    } catch (e) {}
    return { v: 2, games: {} };
  }
  function saveAn(a) {
    try { localStorage.setItem(K_AN, JSON.stringify(a)); } catch (e) {}
  }

  /* نقلات المباراة: الوضع قبل وبعد كل نقلة + القطعة اللي اتحركت */
  function pliesOf(rec) {
    var out = [];
    var c;
    try { c = new Chess(rec.startFen || START); } catch (e) { try { c = new Chess(); } catch (e2) { return out; } }
    var mv = rec.moves || [];
    for (var i = 0; i < mv.length; i++) {
      var one = mv[i];
      if (!one || !one[0] || !one[1]) break;
      var before = c.fen();
      var turn = c.turn();
      var pc = null;
      try { pc = c.get(one[0]); } catch (e) {}
      var m = null;
      try { m = c.move({ from: one[0], to: one[1], promotion: one[2] || 'q' }); } catch (e) { m = null; }
      if (!m) break;
      out.push({
        san: m.san, color: turn, piece: (pc && pc.type) || 'p',
        fenBefore: before, fenAfter: c.fen()
      });
    }
    return out;
  }

  /* تقييم وضع واحد من ناحية الأبيض (سنتي بيدق) */
  function evalWhite(fen) {
    return Engine.bestMove(fen, { depth: DEPTH, multipv: 1 }).then(function (r) {
      var turn = (String(fen).split(' ')[1] === 'b') ? 'b' : 'w';
      var cp;
      if (r && r.mate != null) {
        var m = Math.abs(r.mate);
        cp = (r.mate > 0 ? 1 : -1) * (2000 - Math.min(19, m) * 20);
      } else {
        cp = (r && r.cp != null) ? r.cp : 0;
      }
      return turn === 'w' ? cp : -cp;
    });
  }

  function classify(loss) {
    if (loss <= 25) return 'best';
    if (loss <= 60) return 'good';
    if (loss <= 120) return 'inacc';
    if (loss <= 250) return 'mistake';
    return 'blunder';
  }

  /* تحليل مباراة واحدة: تقييم كل وضع مرة واحدة، وبعدها خسارة كل نقلة */
  function analyzeGame(rec, token) {
    var list = pliesOf(rec);
    var me = rec.playerColor === 'b' ? 'b' : 'w';
    if (list.length < 6) return Promise.resolve(null);
    list = list.slice(0, MAX_PLIES);
    var fens = [list[0].fenBefore];
    for (var i = 0; i < list.length; i++) fens.push(list[i].fenAfter);
    var evals = new Array(fens.length);
    var at = 0;

    function step() {
      if (at >= fens.length) return Promise.resolve(true);
      if (token && token.stop) return Promise.resolve(false);
      return evalWhite(fens[at]).then(function (cp) {
        evals[at] = cp;
        at++;
        if (token && token.onStep) token.onStep(at, fens.length);
        return step();
      });
    }

    return step().then(function (done) {
      if (!done) return null;
      var res = {
        id: rec.id, ts: rec.ts || 0, moves: 0, acc: 0, cpAvg: 0,
        inacc: 0, mistakes: 0, blunders: 0, best: 0, pieces: {}
      };
      var sum = 0, n = 0, cpSum = 0;
      for (var i = 0; i < list.length; i++) {
        var p = list[i];
        if (p.color !== me) continue;
        var before = me === 'w' ? evals[i] : -evals[i];
        var after = me === 'w' ? evals[i + 1] : -evals[i + 1];
        var loss = Math.max(0, Math.min(800, before - after));
        var score = 100 * Math.exp(-loss / 300);
        var cls = classify(loss);
        var pt = res.pieces[p.piece] || (res.pieces[p.piece] = { n: 0, sum: 0, bad: 0 });
        pt.n++; pt.sum += score;
        if (cls === 'blunder' || cls === 'mistake') pt.bad++;
        if (cls === 'blunder') res.blunders++;
        else if (cls === 'mistake') res.mistakes++;
        else if (cls === 'inacc') res.inacc++;
        else if (cls === 'best') res.best++;
        sum += score; n++; cpSum += loss;
      }
      res.moves = n;
      res.acc = n ? sum / n : 0;
      res.cpAvg = n ? cpSum / n : 0;
      return res;
    });
  }

  /* تجميع كل المحلّل: دقة القطع، أخطاء كل ١٠، سلسلة الرسم */
  function aggregate(an, list) {
    var ids = {}, out = {
      games: 0, moves: 0, sum: 0, inacc: 0, mistakes: 0, blunders: 0,
      pieces: {}, series: [], lastTs: 0
    };
    for (var i = 0; i < list.length; i++) if (list[i] && list[i].id) ids[list[i].id] = list[i];
    Object.keys(an.games).forEach(function (id) {
      var g = an.games[id];
      if (!g || !ids[id]) return;
      out.games++;
      out.moves += g.moves || 0;
      out.sum += (g.acc || 0) * (g.moves || 0);
      out.inacc += g.inacc || 0;
      out.mistakes += g.mistakes || 0;
      out.blunders += g.blunders || 0;
      out.lastTs = Math.max(out.lastTs, g.ts || 0);
      PIECE_ORDER.forEach(function (k) {
        var s = g.pieces && g.pieces[k];
        if (!s || !s.n) return;
        var b = out.pieces[k] || (out.pieces[k] = { n: 0, sum: 0, bad: 0 });
        b.n += s.n; b.sum += s.sum; b.bad += s.bad || 0;
      });
      out.series.push({ ts: g.ts || 0, acc: g.acc || 0, moves: g.moves || 0, id: id });
    });
    out.acc = out.moves ? out.sum / out.moves : 0;
    out.per10 = out.moves ? ((out.mistakes + out.blunders) * 10 / out.moves) : 0;
    out.series.sort(function (a, b) { return a.ts - b.ts; });
    PIECE_ORDER.forEach(function (k) {
      var b = out.pieces[k];
      if (b) b.acc = b.n ? b.sum / b.n : 0;
    });
    return out;
  }

  /* اسم الافتتاحية: من جدول OpStats لو موجود، وإلا نقلات البداية زي ما هي */
  function openingName(sans) {
    var pre = String(sans || '').split(' ').filter(Boolean);
    if (!pre.length) return '';
    var rules = (window.OpStats && OpStats.rules) ? OpStats.rules : null;
    if (rules) {
      for (var i = 0; i < rules.length; i++) {
        var r = rules[i];
        if (!r.pre || r.pre.length > pre.length) continue;
        var ok = true;
        for (var j = 0; j < r.pre.length; j++) if (r.pre[j] !== pre[j]) { ok = false; break; }
        if (ok) return r.name || pre.join(' ');
      }
    }
    return pre.slice(0, 4).join(' ');
  }

  /* أفضل وأسوأ افتتاحية من نتيجة مبارياته (مش من المحرك) */
  function openingsTable(list) {
    var map = {};
    for (var i = 0; i < list.length; i++) {
      var r = list[i];
      if (!r) continue;
      if (r.imported && !r.me) continue;
      var key = (window.History && History.openingOf) ? History.openingOf(r) : '';
      if (!key) continue;
      var res = (window.History && History.resultKey) ? History.resultKey(r.outcome) : 'draw';
      var row = map[key] || (map[key] = { key: key, name: openingName(key), games: 0, wins: 0, draws: 0, losses: 0 });
      row.games++;
      if (res === 'win') row.wins++;
      else if (res === 'lose') row.losses++;
      else row.draws++;
    }
    var rows = Object.keys(map).map(function (k) {
      var r = map[k];
      r.score = (r.wins + r.draws * 0.5) / r.games;
      return r;
    }).filter(function (r) { return r.games >= 2; });
    rows.sort(function (a, b) { return b.score - a.score || b.games - a.games; });
    return rows;
  }

  function chartSvg(series) {
    if (!series || series.length < 2) return '';
    var W = 480, H = 210, padL = 32, padR = 12, padT = 22, padB = 30;
    var n = series.length;
    var minTs = series[0].ts, maxTs = series[n - 1].ts;
    function x(i) { return padL + (i * (W - padL - padR) / (n - 1)); }
    function y(v) { return padT + (1 - Math.max(0, Math.min(100, v)) / 100) * (H - padT - padB); }
    var pts = [], dots = '';
    for (var i = 0; i < n; i++) {
      var px = x(i), py = y(series[i].acc);
      pts.push(px.toFixed(1) + ',' + py.toFixed(1));
      dots += '<circle class="ins-dot" cx="' + px.toFixed(1) + '" cy="' + py.toFixed(1) + '" r="3"></circle>';
    }
    var area = 'M' + x(0).toFixed(1) + ',' + y(0).toFixed(1) + ' L' + pts.join(' L') +
      ' L' + x(n - 1).toFixed(1) + ',' + y(0).toFixed(1) + ' Z';
    var grid = '';
    [0, 25, 50, 75, 100].forEach(function (v) {
      var gy = y(v).toFixed(1);
      grid += '<line class="ins-grid" x1="' + padL + '" y1="' + gy + '" x2="' + (W - padR) + '" y2="' + gy + '"></line>' +
        '<text class="ins-axis" x="' + (padL - 6) + '" y="' + (+gy + 3.5).toFixed(1) + '" text-anchor="end">' + v + '</text>';
    });
    var first = fmtDate(minTs), last = fmtDate(maxTs);
    return '<svg class="ins-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" ' +
      'aria-label="تطور مستواك مع الوقت">' +
      '<path class="ins-area" d="' + area + '"></path>' +
      grid +
      '<polyline class="ins-line" points="' + pts.join(' ') + '"></polyline>' +
      dots +
      '<text class="ins-axis" x="' + padL + '" y="' + (H - 8) + '" text-anchor="start">' + esc(first) + '</text>' +
      '<text class="ins-axis" x="' + (W - padR) + '" y="' + (H - 8) + '" text-anchor="end">' + esc(last) + '</text>' +
      '</svg>';
  }

  function insightHead() {
    return '<div class="ins-head">' +
      '<h1 class="ins-title">إحصاءات متقدمة</h1>' +
      '<p class="ins-sub">دقة قطعك، أخطاءك لكل ١٠ نقلات، شكل مستواك وهو بيتغير، والافتتاحية اللي بتكسب بيها واللي بتخسر بيها.</p>' +
      tabsHtml('insight') +
      '</div>';
  }

  function kpi(lab, val, note, cls) {
    return '<div class="ins-kpi' + (cls ? ' ' + cls : '') + '">' +
      '<span class="ins-kpi-lab">' + esc(lab) + '</span>' +
      '<span class="ins-kpi-val">' + esc(val) + '</span>' +
      (note ? '<span class="ins-kpi-note">' + esc(note) + '</span>' : '') +
      '</div>';
  }

  function pieceRows(out) {
    var rows = '';
    PIECE_ORDER.forEach(function (k) {
      var p = out.pieces[k];
      if (!p || !p.n) return;
      var v = Math.max(0, Math.min(100, p.acc));
      rows += '<div class="ins-prow">' +
        '<span class="ins-pname">' + esc(PIECE_AR[k]) + '</span>' +
        '<span class="ins-pbar"><i style="width:' + v.toFixed(1) + '%"></i></span>' +
        '<span class="ins-pval">' + num(v) + '%</span>' +
        '<span class="ins-pmeta">' + num(p.n) + ' نقلة' + (p.bad ? ' · ' + num(p.bad) + ' غلطة' : '') + '</span>' +
        '</div>';
    });
    return rows || PHRASE('<p class="ins-note">لسه مفيش نقلات محللة كفاية.</p>');
  }

  function gameWord(n) {
    n = Math.round(n || 0);
    if (n === 1) return 'مباراة واحدة';
    if (n === 2) return 'مباراتين';
    if (n >= 3 && n <= 10) return num(n) + ' مباريات';
    return num(n) + ' مباراة';
  }

  function openingsCard(list) {
    var rows = openingsTable(list);
    if (!rows.length) {
      return '<div class="ins-card"><div class="ins-card-head"><b>أفضل وأسوأ افتتاحية</b>' +
        '<span class="ins-card-sub">محتاج فتحتين على الأقل لكل افتتاحية عشان أقدر أحكم.</span></div>' +
        '<p class="ins-note">العب شوية مباريات من نفس الافتتاحية وهتلاقي المقارنة هنا.</p></div>';
    }
    var best = rows[0];
    var worst = rows[rows.length - 1];
    function block(row, kind, lab) {
      return '<div class="ins-op ' + kind + '">' +
        '<span class="ins-op-lab">' + esc(lab) + '</span>' +
        '<b class="ins-op-name">' + esc(row.name) + '</b>' +
        '<span class="ins-op-score">' + num(row.score * 100) + '%</span>' +
        '<span class="ins-op-meta">' + gameWord(row.games) + ' · ' + num(row.wins) + ' كسبت · ' +
        num(row.draws) + ' تعادل · ' + num(row.losses) + ' خسرت</span>' +
        '</div>';
    }
    return '<div class="ins-card">' +
      '<div class="ins-card-head"><b>أفضل وأسوأ افتتاحية</b>' +
      '<span class="ins-card-sub">من نتيجة مبارياتك المحفوظة، مش من المحرك.</span></div>' +
      '<div class="ins-ops">' +
      block(best, 'best', 'أفضل افتتاحية') +
      (rows.length > 1 && worst.score < best.score ? block(worst, 'worst', 'أسوأ افتتاحية') : '') +
      '</div>' +
      '<div class="ins-card-foot"><button type="button" class="btn ghost" id="insOpStats">كل فتحاتك ←</button></div>' +
      '</div>';
  }

  function paintInsight(wrap, list, an) {
    var body = wrap.querySelector('#insBody');
    if (!body) return;
    var eligible = list.filter(function (r) {
      return r && r.id && !(r.imported && !r.me) && (r.moves || []).length >= 6;
    });
    var out = aggregate(an, list);
    var html = '';

    if (!list.length) {
      body.innerHTML = '<div class="ins-card ins-empty">' +
        '<span class="ins-empty-ico">📊</span>' +
        '<b>لسه مفيش مباريات محفوظة</b>' +
        '<p>التحليل بيشتغل على مبارياتك اللي خلصتها. العب مباراة واحدة على الأقل وبعدها ارجع هنا.</p>' +
        '<div class="ins-acts"><button type="button" class="btn primary" id="insPlay">العب مباراة</button></div>' +
        '</div>';
      body.querySelector('#insPlay').addEventListener('click', function () { click(); go('#/play'); });
      return;
    }

    var pending = eligible.filter(function (r) { return !an.games[r.id]; }).length;

    html += '<div class="ins-card ins-run" id="insRun">';
    if (pending) {
      html += '<div class="ins-run-top"><b>دقة نقلاتك</b>' +
        '<span class="ins-card-sub">' + num(pending) + ' مباراة مستنية التحليل. المحرك بيقارن تقييم الوضع قبل وبعد كل نقلة من نقلاتك.</span></div>' +
        '<div class="ins-run-acts"><button type="button" class="btn primary" id="insCalc">احسب دقة نقلاتي</button>' +
        '<span class="ins-run-note">بيشتغل على الجهاز، والنتيجة بتتحفظ فمش بتتحسب تاني.</span></div>';
    } else if (out.games) {
      html += '<div class="ins-run-top"><b>دقة نقلاتك</b>' +
        '<span class="ins-card-sub">' + gameWord(out.games) + ' محللة' +
        (out.lastTs ? ' · آخر تحليل ' + esc(fmtFull(out.lastTs)) : '') + '</span></div>' +
        '<div class="ins-run-acts"><button type="button" class="btn ghost" id="insRecalc">أعد التحليل من الأول</button></div>';
    } else {
      html += '<div class="ins-run-top"><b>دقة نقلاتك</b>' +
        '<span class="ins-card-sub">مبارياتك قصيرة أوي على التحليل. العب مباراة كاملة وبعدها ارجع.</span></div>';
    }
    html += '<div class="ins-prog" id="insProg" hidden><div class="ins-prog-bar"><i id="insProgFill"></i></div>' +
      '<span class="ins-prog-txt" id="insProgTxt"></span></div>' +
      '<button type="button" class="btn ghost ins-stop" id="insStop" hidden>وقّف</button>' +
      '</div>';

    if (out.games) {
      html += '<div class="ins-kpis">' +
        kpi('دقة القطع', num(out.acc) + '%', 'متوسط دقة نقلاتك المحللة', out.acc >= 75 ? 'ok' : (out.acc < 55 ? 'bad' : '')) +
        kpi('أخطاء كل ١٠ نقلات', out.per10.toFixed(1), num(out.mistakes + out.blunders) + ' غلطة في ' + num(out.moves) + ' نقلة', out.per10 <= 1.5 ? 'ok' : (out.per10 >= 3 ? 'bad' : '')) +
        kpi('نقلات محللة', num(out.moves), 'من ' + gameWord(out.games)) +
        '</div>';

      html += '<div class="ins-card">' +
        '<div class="ins-card-head"><b>دقة كل قطعة</b>' +
        '<span class="ins-card-sub">نسبة دقة النقلات اللي لعبتها بكل قطعة، والأغلاط الكبيرة فيها.</span></div>' +
        '<div class="ins-pieces">' + pieceRows(out) + '</div>' +
        '</div>';

      html += '<div class="ins-card">' +
        '<div class="ins-card-head"><b>تطور مستواك مع الوقت</b>' +
        '<span class="ins-card-sub">كل نقطة مباراة، وارتفاعها يعني دقة أعلى.</span></div>' +
        (out.series.length > 1
          ? '<div class="ins-chart">' + chartSvg(out.series) + '</div>'
          : '<p class="ins-note">محتاج مباراتين محللتين على الأقل عشان يظهر الرسم.</p>') +
        '</div>';
    }

    html += openingsCard(list);

    html += '<p class="ins-foot">الدقة محسوبة بمقارنة تقييم المحرك للوضع قبل وبعد كل نقلة من نقلاتك: ' +
      'كل ما خسارتك في التقييم زادت، دقتك قلت. التحليل تقريبي ومش بديل عن مراجعة المباراة نقلة نقلة.</p>';

    body.innerHTML = html;

    var playBtn = body.querySelector('#insPlay');
    if (playBtn) playBtn.addEventListener('click', function () { click(); go('#/play'); });

    var opBtn = body.querySelector('#insOpStats');
    if (opBtn) opBtn.addEventListener('click', function () { click(); go('#/opstats'); });

    var calc = body.querySelector('#insCalc');
    if (calc) calc.addEventListener('click', function () { click(); runCompute(wrap, list, an, eligible); });

    var recalc = body.querySelector('#insRecalc');
    if (recalc) recalc.addEventListener('click', function () {
      click();
      an.games = {};
      saveAn(an);
      paintInsight(wrap, list, an);
    });
  }

  function runCompute(wrap, list, an, eligible) {
    var body = wrap.querySelector('#insBody');
    var prog = body.querySelector('#insProg');
    var fill = body.querySelector('#insProgFill');
    var txt = body.querySelector('#insProgTxt');
    var stopBtn = body.querySelector('#insStop');
    var calcBtn = body.querySelector('#insCalc');
    if (prog) prog.hidden = false;
    if (stopBtn) stopBtn.hidden = false;
    if (calcBtn) calcBtn.disabled = true;

    var targets = eligible.filter(function (r) { return !an.games[r.id]; }).slice(0, MAX_AN_GAMES);
    var token = { stop: false, onStep: function (done, total) {
      if (txt) txt.textContent = 'بيحلل مباراة ' + (idx + 1) + ' من ' + targets.length + ' — نقلة ' + done + ' من ' + total;
      if (fill) fill.style.width = Math.round(((idx + done / Math.max(1, total)) / Math.max(1, targets.length)) * 100) + '%';
    } };
    live.token = token;
    var idx = 0;

    if (stopBtn) stopBtn.onclick = function () {
      token.stop = true;
      if (txt) txt.textContent = 'اتوقف. اللي اتحلل اتحفظ.';
    };

    if (!window.Engine) {
      if (txt) txt.textContent = 'المحرك مش متاح دلوقتي. جرّب تحديث الصفحة.';
      if (stopBtn) stopBtn.hidden = true;
      if (calcBtn) calcBtn.disabled = false;
      return;
    }

    function next() {
      if (token.stop || idx >= targets.length) return Promise.resolve();
      var rec = targets[idx];
      if (txt) txt.textContent = 'بيحلل مباراة ' + (idx + 1) + ' من ' + targets.length + '…';
      return analyzeGame(rec, token).then(function (res) {
        if (res) {
          an.games[rec.id] = res;
          saveAn(an);
        }
        idx++;
        if (fill) fill.style.width = Math.round((idx / Math.max(1, targets.length)) * 100) + '%';
        return next();
      });
    }

    Engine.load().then(next).then(function () {
      live.token = null;
      paintInsight(wrap, list, an);
    }).catch(function (err) {
      live.token = null;
      if (txt) txt.textContent = 'المحرك مش عارف يحمّل دلوقتي. جرّب تاني بعد شوية.';
      if (stopBtn) stopBtn.hidden = true;
      if (calcBtn) calcBtn.disabled = false;
      if (window.console) console.warn('insight: engine', err && err.message);
    });
  }

  function renderInsight() {
    var host = view();
    if (!host) return;
    var list = games();
    var an = loadAn();
    var wrap = h('<div class="page ins-page">' + insightHead() + '<div id="insBody" class="ins-body"></div></div>');
    host.innerHTML = '';
    host.appendChild(wrap);
    wireTabs(wrap);
    paintInsight(wrap, list, an);
  }

  /* =====================================================================
     ٢) دفتر ملاحظات
     ===================================================================== */

  function loadNotes() {
    try {
      var o = JSON.parse(localStorage.getItem(K_NOTE) || '{}');
      if (o && Array.isArray(o.items)) return o;
    } catch (e) {}
    return { items: [] };
  }
  function saveNotes(db) {
    try { localStorage.setItem(K_NOTE, JSON.stringify(db)); } catch (e) { toast('مش قادر أحفظ — المساحة على الجهاز مليانة.'); }
  }
  function newId() { return 'n' + Date.now().toString(36) + Math.floor(Math.random() * 1000).toString(36); }

  var KIND_AR = { fen: 'وضع', game: 'مباراة', idea: 'فكرة' };

  function noteText(n) {
    return [n.title, n.note, n.fen, n.gameLabel].filter(Boolean).join(' ').toLowerCase();
  }

  function notebookHead() {
    return '<div class="ins-head">' +
      '<h1 class="ins-title">دفتر ملاحظات</h1>' +
      '<p class="ins-sub">احفظ أي وضع أو مباراة أو فكرة بملاحظة، وارجع لها في أي وقت، وابحث فيها بالكلام أو بالنقلات.</p>' +
      tabsHtml('notebook') +
      '</div>';
  }

  function gameOptions() {
    var list = games().slice(0, 60);
    var out = '<option value="">اختار مباراة…</option>';
    for (var i = 0; i < list.length; i++) {
      var r = list[i];
      if (!r || !r.id) continue;
      var opp = (window.History && History.opponentText) ? History.opponentText(r) : '';
      var stamp = fmtDate(r.ts);
      var res = r.outcome === 'win' ? 'كسبت' : (r.outcome === 'loss' ? 'خسرت' : 'تعادل');
      out += '<option value="' + esc(r.id) + '">' + esc(stamp + ' · ' + opp + ' · ' + res) + '</option>';
    }
    return out;
  }

  function formHtml(edit) {
    var kind = edit ? edit.kind : 'fen';
    return '<div class="ins-card ins-form" id="noteForm">' +
      '<div class="ins-card-head"><b>' + (edit ? 'تعديل الملاحظة' : 'ملاحظة جديدة') + '</b>' +
      '<span class="ins-card-sub">اختار النوع، اكتب عنوان قصير وملاحظتك، وبعدها احفظ.</span></div>' +
      '<div class="ins-seg" id="noteKind">' +
      ['fen', 'game', 'idea'].map(function (k) {
        return '<button type="button" class="ins-segb' + (k === kind ? ' on' : '') + '" data-kind="' + k + '">' + esc(KIND_AR[k]) + '</button>';
      }).join('') +
      '</div>' +
      '<label class="ins-field"><span>العنوان</span>' +
      '<input type="text" id="noteTitle" maxlength="80" placeholder="مثلاً: وضع نهاية رخ ووزير" value="' + esc(edit ? edit.title : '') + '"></label>' +
      '<label class="ins-field" id="noteFenField"><span>الوضع (FEN)</span>' +
      '<textarea id="noteFen" rows="2" dir="ltr" spellcheck="false" placeholder="rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1">' + esc(edit && edit.fen ? edit.fen : '') + '</textarea></label>' +
      '<label class="ins-field" id="noteGameField"><span>المباراة</span>' +
      '<select id="noteGame">' + gameOptions() + '</select></label>' +
      '<label class="ins-field"><span>ملاحظتك</span>' +
      '<textarea id="noteBody" rows="3" placeholder="اكتب الفكرة اللي عايز تفتكرها">' + esc(edit ? edit.note : '') + '</textarea></label>' +
      '<div class="ins-form-err" id="noteErr" hidden></div>' +
      '<div class="ins-form-acts">' +
      '<button type="button" class="btn primary" id="noteSave">حفظ</button>' +
      '<button type="button" class="btn ghost" id="noteCancel">إلغاء</button>' +
      '</div></div>';
  }

  function paintNotes(wrap, db, query, editId, openId) {
    var body = wrap.querySelector('#insBody');
    if (!body) return;
    var items = db.items.slice().sort(function (a, b) { return (b.ts || 0) - (a.ts || 0); });
    var q = String(query || '').trim().toLowerCase();
    var shown = q ? items.filter(function (n) { return noteText(n).indexOf(q) > -1; }) : items;
    var editing = null;
    var isNew = editId === '__new';
    for (var i = 0; i < items.length; i++) if (items[i].id === editId) editing = items[i];

    var html = '<div class="ins-tools">' +
      '<div class="ins-search"><input type="search" id="noteSearch" placeholder="ابحث في الملاحظات…" value="' + esc(query || '') + '"></div>' +
      '<button type="button" class="btn primary" id="noteNew">+ ملاحظة جديدة</button>' +
      '</div>';

    if (editing || isNew) html += formHtml(editing);

    var opened = null;
    for (var j = 0; j < items.length; j++) if (items[j].id === openId) opened = items[j];
    if (opened && opened.kind === 'fen') {
      html += '<div class="ins-card ins-viewer" id="noteViewer">' +
        '<div class="ins-card-head"><b>' + esc(opened.title || PHRASE('وضع محفوظ')) + '</b>' +
        '<button type="button" class="btn ghost" id="viewerClose">اقفل</button></div>' +
        '<div class="ins-boardwrap"><div id="noteBoard" class="board-host ins-board"></div></div>' +
        '<div class="ins-viewer-bar">' +
        '<span class="ins-turn" id="noteTurn"></span>' +
        '<button type="button" class="btn ghost" id="viewerUndo">رجوع</button>' +
        '<button type="button" class="btn ghost" id="viewerReset">من الأول</button>' +
        '<button type="button" class="btn ghost" id="viewerCopy">انسخ FEN</button>' +
        '</div>' +
        '<code class="ins-fencode" id="noteFenOut" dir="ltr"></code>' +
        (opened.note ? '<p class="ins-viewer-note">' + esc(opened.note) + '</p>' : '') +
        '</div>';
    }

    if (!items.length) {
      html += '<div class="ins-card ins-empty"><span class="ins-empty-ico">🗒️</span>' +
        '<b>الدفتر فاضي</b><p>احفظ أول وضع أو مباراة أو فكرة، وهتلاقيها هنا مرتبة بالأحدث.</p>' +
        '<div class="ins-acts"><button type="button" class="btn primary" id="noteFirst">احفظ أول ملاحظة</button></div></div>';
    } else if (!shown.length) {
      html += '<div class="ins-card ins-empty"><span class="ins-empty-ico">🔍</span>' +
        '<b>مفيش نتيجة للبحث</b><p>جرّب كلمة تانية، أو امسح البحث عشان تشوف كل الملاحظات.</p></div>';
    } else {
      html += '<div class="ins-list">' + shown.map(function (n) {
        var meta = fmtFull(n.ts);
        var extra = n.kind === 'fen' ? (n.fen || '') : (n.kind === 'game' ? (n.gameLabel || '') : '');
        return '<div class="ins-note' + (n.id === openId ? ' on' : '') + '">' +
          '<div class="ins-note-top">' +
          '<span class="ins-badge ' + n.kind + '">' + esc(KIND_AR[n.kind] || '') + '</span>' +
          '<b class="ins-note-title">' + esc(n.title || PHRASE('بدون عنوان')) + '</b>' +
          '<span class="ins-note-date">' + esc(meta) + '</span>' +
          '</div>' +
          (n.note ? '<p class="ins-note-body">' + esc(n.note) + '</p>' : '') +
          (extra ? '<code class="ins-note-extra" dir="ltr">' + esc(extra.length > 90 ? extra.slice(0, 90) + '…' : extra) + '</code>' : '') +
          '<div class="ins-note-acts">' +
          '<button type="button" class="btn" data-open="' + esc(n.id) + '">' +
          (n.kind === 'game' ? 'افتح التحليل' : (n.kind === 'fen' ? 'افتح الوضع' : 'اقرا')) + '</button>' +
          '<button type="button" class="btn ghost" data-edit="' + esc(n.id) + '">تعديل</button>' +
          '<button type="button" class="btn ghost" data-del="' + esc(n.id) + '">امسح</button>' +
          '</div></div>';
      }).join('') + '</div>';
    }

    html += '<p class="ins-foot">الملاحظات محفوظة على الجهاز بس، ومش بتطلع على أي سيرفر.</p>';
    body.innerHTML = html;

    /* البحث */
    var search = body.querySelector('#noteSearch');
    if (search) {
      var timer = null;
      search.addEventListener('input', function () {
        clearTimeout(timer);
        var v = search.value;
        timer = setTimeout(function () { paintNotes(wrap, db, v, editId, openId); }, 180);
      });
    }

    /* فتح الفورم */
    function openForm(note) {
      paintNotes(wrap, db, query, note ? note.id : '__new', null);
    }
    ['noteNew', 'noteFirst'].forEach(function (id) {
      var b = body.querySelector('#' + id);
      if (b) b.addEventListener('click', function () { click(); openForm(null); });
    });

    /* الفورم نفسه */
    var form = body.querySelector('#noteForm');
    if (form) {
      var kind = editing ? editing.kind : 'fen';
      if (!editing) {
        /* ملاحظة جديدة: النوع الافتراضي وضع */
        kind = 'fen';
      }
      function syncFields() {
        var fenF = form.querySelector('#noteFenField');
        var gameF = form.querySelector('#noteGameField');
        if (fenF) fenF.hidden = kind !== 'fen';
        if (gameF) gameF.hidden = kind !== 'game';
      }
      form.querySelectorAll('.ins-segb').forEach(function (b) {
        b.addEventListener('click', function () {
          click();
          kind = b.dataset.kind;
          form.querySelectorAll('.ins-segb').forEach(function (x) { x.classList.toggle('on', x === b); });
          syncFields();
        });
      });
      syncFields();

      form.querySelector('#noteCancel').addEventListener('click', function () {
        click();
        paintNotes(wrap, db, query, null, openId);
      });

      form.querySelector('#noteSave').addEventListener('click', function () {
        click();
        var err = form.querySelector('#noteErr');
        var title = form.querySelector('#noteTitle').value.trim();
        var note = form.querySelector('#noteBody').value.trim();
        var fen = form.querySelector('#noteFen').value.trim();
        var gid = form.querySelector('#noteGame').value;
        if (!title) { err.hidden = false; err.textContent = 'اكتب عنوان قصير عشان تعرف تلاقي الملاحظة.'; return; }
        var rec = { id: editing ? editing.id : newId(), ts: editing ? editing.ts : Date.now(), kind: kind, title: title, note: note };
        if (kind === 'fen') {
          if (!fen) { err.hidden = false; err.textContent = 'الصق وضع (FEN) أو حوّل النوع لفكرة.'; return; }
          var c = null;
          try { c = new Chess(fen); } catch (e) { c = null; }
          if (!c) { err.hidden = false; err.textContent = 'الوضع ده مش FEN صحيح. جرّب تلصقه تاني من غير مسافات زيادة.'; return; }
          rec.fen = c.fen();
        }
        if (kind === 'game') {
          if (!gid) { err.hidden = false; err.textContent = 'اختار مباراة من القايمة.'; return; }
          var g = (window.History && History.get) ? History.get(gid) : null;
          if (!g) { err.hidden = false; err.textContent = 'المباراة دي مش موجودة في السجل.'; return; }
          rec.gameId = gid;
          rec.gameLabel = fmtDate(g.ts) + ' · ' + ((window.History && History.opponentText) ? History.opponentText(g) : '');
        }
        var list = db.items.slice();
        var at = -1;
        for (var i = 0; i < list.length; i++) if (list[i].id === rec.id) at = i;
        if (at > -1) list[at] = rec; else list.unshift(rec);
        db.items = list;
        saveNotes(db);
        toast('اتحفظت في الدفتر');
        paintNotes(wrap, db, query, null, rec.kind === 'fen' ? rec.id : openId);
      });
    }

    /* أزرار الملاحظات */
    body.querySelectorAll('[data-open]').forEach(function (b) {
      b.addEventListener('click', function () {
        click();
        var id = b.dataset.open, note = null;
        for (var i = 0; i < db.items.length; i++) if (db.items[i].id === id) note = db.items[i];
        if (!note) return;
        if (note.kind === 'game') {
          var g = (window.History && History.get) ? History.get(note.gameId) : null;
          if (!g) { toast('المباراة دي مش موجودة في السجل.'); return; }
          go('#/analysis/' + note.gameId);
          return;
        }
        if (note.kind === 'idea' && window.App && App.modal) {
          App.modal({
            title: note.title || PHRASE('ملاحظة'),
            html: '<p style="line-height:1.9;margin:0;white-space:pre-wrap">' + esc(note.note || '') + '</p>',
            actions: [{ label: 'اقفل', kind: 'ghost' }]
          });
          return;
        }
        paintNotes(wrap, db, query, null, note.kind === 'fen' ? id : openId);
        later(function () {
          var v = wrap.querySelector('#noteViewer');
          if (v && v.scrollIntoView) { try { v.scrollIntoView({ block: 'center' }); } catch (e) {} }
        }, 80);
      });
    });
    body.querySelectorAll('[data-edit]').forEach(function (b) {
      b.addEventListener('click', function () {
        click();
        var id = b.dataset.edit, note = null;
        for (var i = 0; i < db.items.length; i++) if (db.items[i].id === id) note = db.items[i];
        if (note) paintNotes(wrap, db, query, id, null);
      });
    });
    body.querySelectorAll('[data-del]').forEach(function (b) {
      b.addEventListener('click', function () {
        click();
        var id = b.dataset.del;
        if (!window.App || !App.modal) return;
        App.modal({
          title: 'مسح الملاحظة',
          html: '<p>الملاحظة هتتمسح من الدفتر نهائي.</p>',
          actions: [
            { label: 'إلغاء', kind: 'ghost' },
            { label: 'امسح', kind: 'danger', onClick: function () {
              db.items = db.items.filter(function (n) { return n.id !== id; });
              saveNotes(db);
              paintNotes(wrap, db, query, null, null);
            } }
          ]
        });
      });
    });

    /* عارض الوضع */
    if (opened && opened.kind === 'fen') mountNoteViewer(wrap, db, opened, query, openId);
  }

  function mountNoteViewer(wrap, db, note, query, openId) {
    var hostEl = wrap.querySelector('#noteBoard');
    if (!hostEl) return;
    var chess;
    try { chess = new Chess(note.fen); } catch (e) { return; }
    var history = [];
    var board = new window.Board(hostEl, {
      orientation: 'w',
      interactive: true,
      getMoves: function (sq) {
        var ms = chess.moves({ square: sq, verbose: true }) || [];
        return ms.map(function (m) { return m.to; });
      },
      canSelect: function (sq, color) {
        return color === chess.turn();
      },
      onMove: function (from, to) {
        var m = null;
        try { m = chess.move({ from: from, to: to, promotion: 'q' }); } catch (e) { m = null; }
        if (!m) { if (board.flashIllegal) board.flashIllegal(); return; }
        history.push(m);
        board.setPosition(chess);
        board.highlightLast(m.from, m.to);
        paintViewer();
      }
    });
    live.board = board;
    board.setPosition(chess);

    function paintViewer() {
      var turnEl = wrap.querySelector('#noteTurn');
      if (turnEl) turnEl.textContent = chess.turn() === 'w' ? 'دور الأبيض' : 'دور الأسود';
      var fenEl = wrap.querySelector('#noteFenOut');
      if (fenEl) fenEl.textContent = chess.fen();
      var undo = wrap.querySelector('#viewerUndo');
      if (undo) undo.disabled = !history.length;
    }
    paintViewer();

    var close = wrap.querySelector('#viewerClose');
    if (close) close.addEventListener('click', function () {
      click();
      paintNotes(wrap, db, query, null, null);
    });
    var undoB = wrap.querySelector('#viewerUndo');
    if (undoB) undoB.addEventListener('click', function () {
      if (!history.length) return;
      click();
      chess.undo();
      history.pop();
      board.setPosition(chess);
      paintViewer();
    });
    var resetB = wrap.querySelector('#viewerReset');
    if (resetB) resetB.addEventListener('click', function () {
      click();
      try { chess = new Chess(note.fen); } catch (e) { return; }
      history = [];
      board.setPosition(chess);
      paintViewer();
    });
    var copyB = wrap.querySelector('#viewerCopy');
    if (copyB) copyB.addEventListener('click', function () {
      click();
      var fen = chess.fen();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(fen).then(function () { toast('الـ FEN اتنسخ'); }, function () { toast(fen); });
      } else {
        toast(fen);
      }
    });
  }

  function renderNotebook() {
    var host = view();
    if (!host) return;
    var db = loadNotes();
    var wrap = h('<div class="page ins-page">' + notebookHead() + '<div id="insBody" class="ins-body"></div></div>');
    host.innerHTML = '';
    host.appendChild(wrap);
    wireTabs(wrap);
    paintNotes(wrap, db, '', null, null);
  }

  /* =====================================================================
     ٣) مكتبة افتتاحيات بشجرة
     ===================================================================== */

  function N(san, name, note, kids) {
    return { san: san, name: name || '', note: note || '', kids: kids || [] };
  }

  /* الشجرة: كل عقدة نقلة واحدة، والفروع أولادها. الأسماء والملاحظات بالمصري. */
  var TREE = [
    {
      id: 'italian', name: 'الإيطالية', eco: 'C50', alt: 'Italian Game ايطالي',
      tag: 'أشهر فتحة للمبتدئين',
      note: 'تطوير سريع لكل القطع والضغط على أضعف نقطة عند الأسود: البيدق f7.',
      root: N('e4', '', 'ناخد وسط الرقعة ونفتح الطريق للوزير والفيل', [
        N('e5', '', 'الأسود يرد بنفس الطريقة عشان مايسيبش الوسط لوحده', [
          N('Nf3', '', 'الحصان يخرج ويهدد البيدق e5', [
            N('Nc6', '', 'يحمي البيدق ويطوّر حصانه في نقلة واحدة', [
              N('Bc4', '', 'الفيل يستهدف f7 — أضعف نقطة لأن الملك لوحده بيحميها', [
                N('Bc5', 'الإيطالية الهادية', 'الأسود يخرج فيله بنفس الفكرة ويستهدف f2', [
                  N('c3', 'جوكو بيانو', 'نحضّر d4 عشان نبني وسط قوي', [
                    N('Nf6', '', 'الأسود يهاجم البيدق e4', [
                      N('d4', '', 'نفتح الوسط وإحنا متقدمين في التطوير', [
                        N('exd4', '', 'الأسود ياخد البيدق'),
                        N('Bb6', '', 'الأسود يبعد الفيل عن الضرب')
                      ])
                    ])
                  ]),
                  N('d3', 'الهدوء', 'وسط مقفول وكاستل بدري من غير مخاطرة', [
                    N('Nf6', '', ''),
                    N('d6', '', '')
                  ]),
                  N('b4', 'الجامبت الإيطالي', 'بيدق مقابل تطوير سريع وهجوم على الملك', [
                    N('Bxb4', '', 'الأسود ياخد البيدق'),
                    N('c3', '', 'نطارد الفيل ونكسب وقت')
                  ])
                ]),
                N('Nf6', 'الدفاع ذو الفيلين', 'الأسود يطوّر ويضغط على e4 من غير ما يخرج فيله', [
                  N('d3', 'الهدوء', 'نلعب وضع هادي ونكمل التطوير والكاستل', [
                    N('Bc5', '', '')
                  ]),
                  N('Ng5', 'الهجوم', 'نضغط على f7 على طول ونستغل إن الأسود اتأخر', [
                    N('d5', '', 'الأسود يفتح الوسط ويهاجم e4', [
                      N('exd5', '', 'ناخد البيدق ونسيب الضغط')
                    ])
                  ])
                ])
              ])
            ])
          ])
        ])
      ])
    },
    {
      id: 'spanish', name: 'الإسبانية', eco: 'C60', alt: 'Spanish Ruy Lopez',
      tag: 'أقدم فتحة مسجّلة',
      note: 'ضغط بطيء على الحصان اللي بيحمي e5، ومباراة طويلة على المدى البعيد.',
      root: N('e4', '', 'البداية المعتادة', [
        N('e5', '', 'الأسود يرد بالتساوي', [
          N('Nf3', '', 'تهديد مباشر للبيدق e5', [
            N('Nc6', '', 'الحصان يحمي البيدق', [
              N('Bb5', '', 'الفيل يربط الحصان، فالبيدق e5 بيبقى محمي بحصان تحت ضغط', [
                N('a6', 'مورفي', 'الأسود يسأل الفيل: تبدل ولا ترجع؟', [
                  N('Ba4', '', 'نحافظ على الفيل على نفس القطر', [
                    N('Nf6', '', 'الأسود يهاجم e4', [
                      N('O-O', '', 'نأمّن الملك قبل أي حاجة', [
                        N('Be7', 'الإسبانية المغلقة', 'وضع هادي وضغط طويل، أشهر خط في الإسبانية'),
                        N('Nxe4', 'الخط المفتوح', 'الأسود ياخد البيدق ويفتح اللعب على طول', [
                          N('d4', '', 'نضرب الحصان ونفتح الوسط')
                        ])
                      ])
                    ])
                  ]),
                  N('b5', 'أرخانجيلسك', 'الأسود يطارد الفيل ويكسب مساحة على الجناح', [
                    N('Bb3', '', 'نرجع الفيل على القطر'),
                    N('Bxc6', '', 'نبادل الحصان وندخل وضع بيدق مزدوج للأسود')
                  ])
                ]),
                N('Nf6', 'برلين', 'الأسود يهاجم e4 بدل ما يجاوب على التربيط', [
                  N('O-O', '', 'نأمّن الملك', [
                    N('Nxe4', 'جدار برلين', 'التبادل الشهير اللي بيقفل اللعب بدري', [
                      N('d4', '', 'نفتح الوسط ونستغل إن الحصان بعيد', [
                        N('Nd6', '', '')
                      ])
                    ])
                  ])
                ]),
                N('f5', 'شليمان', 'رد حاد ومخاطرة على الملك من أول كام نقلة', [
                  N('d3', '', 'نلعب هادي ونستغل ضعف e5')
                ])
              ])
            ])
          ])
        ])
      ])
    },
    {
      id: 'sicilian', name: 'الصقلية', eco: 'B20', alt: 'Sicilian Defence',
      tag: 'أقوى رد على e4',
      note: 'الأسود مش بيوازن الوسط، بيضرب d4 ويلعب على عدم التماثل: هو على جناح الوزير وإنت على جناح الملك.',
      root: N('e4', '', 'الأبيض ياخد الوسط', [
        N('c5', '', 'الأسود يضرب d4 بدل e5، فيخلق لعب غير متساوي من أول نقلة', [
          N('Nf3', '', 'تطوير وتهديد لمربع d4', [
            N('d6', '', 'الأسود يفتح الطريق لفيله ويحضّر الحصان', [
              N('d4', '', 'نفتح الوسط وإحنا متقدمين', [
                N('cxd4', '', 'الأسود يبادل بيدق الجناح ببيدق الوسط', [
                  N('Nxd4', '', 'نستعيد البيدق بحصان في قلب الرقعة', [
                    N('Nf6', '', 'الأسود يطوّر ويهاجم e4', [
                      N('Nc3', '', 'نحمي e4 ونضغط على d5', [
                        N('a6', 'ناجدورف', 'أشهر فرع في الصقلية: الأسود بياخد مساحة على جناح الوزير', [
                          N('Be3', '', 'نطوّر الفيل ونسند الحصان'),
                          N('Bg5', '', 'نضغط على الحصان ونستغل التربيط')
                        ]),
                        N('g6', 'التنين', 'الأسود يجهّز فيل قوي على g7 وهجوم مضاد', [
                          N('Be3', '', 'نطوّر ونحافظ على التوازن')
                        ]),
                        N('e6', 'شيفينغن', 'وضع صلب وبطيء، والأسد بيلعب على d5 بعدين'),
                        N('Nc6', 'الكلاسيكية', 'تطوير طبيعي وضغط على d4')
                      ])
                    ])
                  ])
                ])
              ])
            ]),
            N('Nc6', 'الصقلية القديمة', 'الأسود يطوّر ويضغط على d4'),
            N('e6', 'تيمانوف', 'الأسود يجهّز d5 ويقفل فيله قليلًا'),
            N('g6', 'التنين المسرع', 'فيل g7 بدري من غير d6')
          ]),
          N('c3', 'الألابين', 'بدل ما نفتح بالنقلات، بنبني وسط ببيدقين'),
          N('Nc3', 'الصقلية المغلقة', 'تطوير هادي ووضع مقفول شوية')
        ])
      ])
    },
    {
      id: 'french', name: 'الفرنسية', eco: 'C00', alt: 'French Defence',
      tag: 'دفاع صلب ومغلق',
      note: 'الأسود يبني حصن صلب ثم يضرب مركزك بـ d5. فيله c8 بيفضل محبوس فخطته بتدور حواليه.',
      root: N('e4', '', '', [
        N('e6', '', 'الأسود يفتح الطريق لفيله f8 ويجهّز d5، بس يقفل فيل c8', [
          N('d4', '', 'نبني وسط قوي', [
            N('d5', '', 'الأسود يضرب قاعدة الوسط على طول', [
              N('e5', 'الدفع', 'نوسّع مساحتنا ونبعد الحصان عن f6', [
                N('c5', '', 'الأسود يضرب سلسلة البيدق من الجناح: أشهر خطة في الفرنسية', [
                  N('c3', '', 'نسند d4 ونحافظ على السلسلة'),
                  N('Nf3', '', 'تطوير هادي')
                ])
              ]),
              N('Nc3', 'وينافير', 'نضغط على d5 بالحصان', [
                N('Bb4', '', 'الأسود يربط الحصان ويضغط على الوسط', [
                  N('e5', '', 'نكسب مساحة'),
                  N('Ne2', '', 'ننقل الحصان ونفك التربيط')
                ])
              ]),
              N('Nbd2', 'تاراش', 'حصان على d2 بدل c3 عشان مايتربطش', [
                N('Nf6', '', ''),
                N('c5', '', '')
              ]),
              N('exd5', 'التبادل', 'نبادل على طول ونلعب وضع بسيط', [
                N('exd5', '', 'الأسود ياخد بالتساوي'),
                N('Nf3', '', 'تطوير عادي')
              ])
            ])
          ])
        ])
      ])
    },
    {
      id: 'caro', name: 'الكارو-كان', eco: 'B10', alt: 'Caro-Kann',
      tag: 'صلبة وبتحمي الفيل',
      note: 'زي الفرنسية بس الأسود بيسند d5 ببيدق c6، فبيحافظ على فيله حر — بس بياخد وقت أطول.',
      root: N('e4', '', '', [
        N('c6', '', 'الأسود يجهّز d5 من غير ما يقفل فيل c8', [
          N('d4', '', 'نبني وسط كبير', [
            N('d5', '', 'الأسود يضرب e4 ويوازن', [
              N('Nc3', 'الكلاسيكية', 'نحمي e4 ونضغط على d5', [
                N('dxe4', '', 'الأسود يبادل عشان يفتح الطريق لفيله', [
                  N('Nxe4', '', 'نستعيد البيدق بحصان في الوسط', [
                    N('Bf5', '', 'الفيل بيطلع حر على f5 — ميزة الكارو على الفرنسية', [
                      N('Ng3', '', 'نطارد الفيل ونكسب وقت'),
                      N('Nc3', '', '')
                    ]),
                    N('Nd7', 'كورتوفسكي', 'خطة تانية: الأسود يحضّر Ngf6 وe5')
                  ])
                ])
              ]),
              N('e5', 'المتقدمة', 'بنكسب مساحة على طول ونبعد الحصان عن f6', [
                N('Bf5', '', 'الأسود يخرج فيله قبل ما يقفل'),
                N('c5', '', 'الأسود يضرب قاعدة الوسط')
              ]),
              N('exd5', 'التبادل', 'وضع بسيط ومتوازن', [
                N('cxd5', '', ''),
                N('Nf3', '', '')
              ]),
              N('f3', 'فانتازي', 'خطة عدوانية بس بتضعّف جناح الملك')
            ])
          ])
        ])
      ])
    },
    {
      id: 'qg', name: 'جامبت الوزير', eco: 'D06', alt: "Queen's Gambit",
      tag: 'فتحة المستوى المتوسط',
      note: 'عرض بيدق جانبي لكسب الوسط، ومش تضحية حقيقية: البيدق بيرجع.',
      root: N('d4', '', 'سيطرة على الوسط من ناحية الوزير', [
        N('d5', '', 'الأسود يقفل الوسط ويحجز مكانه', [
          N('c4', '', 'عرض بيدق: لو أخده نستعيده ونسيطر على الوسط', [
            N('e6', 'المرفوضة', 'الأسود يسند d5 ويفتح الطريق لفيله', [
              N('Nc3', '', 'نضغط على d5', [
                N('Nf6', '', 'الأسود يطوّر ويحافظ على التوازن', [
                  N('Bg5', 'الدفاع الأرثوذكسي', 'نربط الحصان اللي بيحمي d5', [
                    N('Be7', '', 'الأسود يفك التربيط'),
                    N('Nbd7', '', '')
                  ]),
                  N('Nf3', 'الخط الهادي', 'تطوير عادي وكاستل بدري')
                ])
              ])
            ]),
            N('dxc4', 'المقبولة', 'الأسود ياخد البيدق، ونستعيده بعدين بسهولة', [
              N('Nf3', '', 'نمنع e5 ونحضّر e3 وBxc4', [
                N('Nf6', '', ''),
                N('e6', '', '')
              ]),
              N('e3', '', 'نحضّر الفيل لاستعادة البيدق على c4')
            ]),
            N('c6', 'السلافية', 'الأسود يسند d5 ببيدق c6 من غير ما يقفل فيله', [
              N('Nf3', '', ''),
              N('Nc3', '', '')
            ])
          ])
        ])
      ])
    },
    {
      id: 'london', name: 'اللندنية', eco: 'D02', alt: 'London System',
      tag: 'سهلة ومريحة',
      note: 'شكل واحد تلعبه في كل مباراة تقريبًا، من غير حفظ نظريات.',
      root: N('d4', '', '', [
        N('d5', '', 'رد الأسود المعتاد', [
          N('Bf4', '', 'الفيل يخرج قبل ما يقفل عليه البيدق ويضغط على c7', [
            N('Nf6', '', 'الأسود يطوّر', [
              N('e3', '', 'نسند d4 ونفتح الطريق لفيلنا التاني', [
                N('e6', '', 'الأسود يفتح الطريق لفيله', [
                  N('Nf3', '', 'تطوير عادي وكاستل بدري'),
                  N('c3', '', 'نبني وسط قوي')
                ]),
                N('c5', '', 'الأسود يضرب الوسط على طول')
              ])
            ]),
            N('e6', '', 'الأسود يجهّز فيله ويستهدف فيلنا')
          ])
        ]),
        N('Nf6', '', 'الأسود يمنع e4', [
          N('Bf4', '', 'نفس الشكل اللندني', [
            N('e6', '', ''),
            N('b6', 'الدفاع الهندي', 'الأسود يحضّر فيل على b7 ويضغط على e4')
          ])
        ])
      ])
    }
  ];

  /* ---------------- أدوات الشجرة ---------------- */
  function pathOf(opening, keys) {
    var nodes = [], node = opening.root;
    for (var i = 0; i < keys.length; i++) {
      nodes.push(node);
      var k = keys[i];
      node = node.kids[k];
      if (!node) return nodes;
    }
    nodes.push(node);
    return nodes;
  }
  function lineOf(opening, keys) {
    return pathOf(opening, keys).map(function (n) { return n.san; });
  }
  function fenOf(opening, keys) {
    var line = lineOf(opening, keys);
    var c;
    try { c = new Chess(); } catch (e) { return START; }
    for (var i = 0; i < line.length; i++) { try { c.move(line[i]); } catch (e) { break; } }
    return c.fen();
  }
  function moveLabel(plyIndex) {
    var n = Math.floor(plyIndex / 2) + 1;
    return (plyIndex % 2 === 0) ? (n + '. ') : (n + '... ');
  }
  function allNodes() {
    var out = [];
    TREE.forEach(function (op) {
      (function walk(node, keys) {
        out.push({ op: op, keys: keys.slice(), node: node });
        node.kids.forEach(function (k, i) { walk(k, keys.concat([i])); });
      })(op.root, []);
    });
    return out;
  }
  function searchNodes(q) {
    q = String(q || '').trim().toLowerCase();
    if (!q) return [];
    var res = [];
    allNodes().forEach(function (row) {
      var line = lineOf(row.op, row.keys).join(' ');
      var hay = [row.op.name, row.op.alt, row.op.tag, row.node.name, row.node.note, row.node.san, line]
        .filter(Boolean).join(' ').toLowerCase();
      if (hay.indexOf(q) > -1) res.push({ row: row, line: line });
    });
    return res.slice(0, 40);
  }

  var treeState = { sel: '', expanded: {}, query: '', try: null };

  function treeHead() {
    return '<div class="ins-head">' +
      '<h1 class="ins-title">شجرة الافتتاحيات</h1>' +
      '<p class="ins-sub">ابحث عن فتحة، افتح الشجرة من الأب للفروع، شوف نقلات كل فرع، وجرّبه على الرقعة بنفسك.</p>' +
      tabsHtml('opentree') +
      '</div>';
  }

  function openingCard(op) {
    var line = lineOf(op, []).slice(0, 8).join(' ');
    return '<button type="button" class="ins-opcard" data-open-op="' + esc(op.id) + '">' +
      '<span class="ins-opcard-top"><b>' + esc(op.name) + '</b>' +
      '<span class="ins-eco">' + esc(op.eco || '') + '</span></span>' +
      '<span class="ins-opcard-tag">' + esc(op.tag || '') + '</span>' +
      '<span class="ins-opcard-line" dir="ltr">' + esc(line) + '…</span>' +
      '<span class="ins-opcard-cta">افتح الشجرة ←</span>' +
      '</button>';
  }

  function nodeAt(op, keys) {
    var node = op.root;
    for (var i = 0; i < keys.length; i++) {
      node = node && node.kids[keys[i]];
      if (!node) return null;
    }
    return node;
  }

  /* الفتحة بتتفتح على النقلات الأساسية كلها، والفروع تفضل مقفولة لحد ما تدوس */
  function defaultExpanded(op) {
    var ex = { r: true };
    var node = op.root, keys = [];
    for (var i = 0; i < 7 && node && node.kids.length; i++) {
      ex[keys.length ? keys.join('-') : 'r'] = true;
      node = node.kids[0];
      keys = keys.concat([0]);
    }
    return ex;
  }

  function treeHtml(op) {
    var html = '';
    function walk(node, keys, depth) {
      var key = keys.length ? keys.join('-') : 'r';
      var isOpen = !!treeState.expanded[key];
      var kids = node.kids.length;
      var ply = keys.length;
      html += '<div class="ins-tnode" style="--d:' + depth + '">' +
        '<div class="ins-trow">' +
        (kids
          ? '<button type="button" class="ins-tchev' + (isOpen ? ' open' : '') + '" data-tog="' + esc(key) + '" ' +
            'data-keys="' + esc(keys.join(',')) + '" aria-label="' + (isOpen ? 'اقفل الفرع' : 'افتح الفرع') + '">' +
            (isOpen ? '▾' : '▸') + '</button>'
          : '<span class="ins-tdot">·</span>') +
        '<span class="ins-tmove" dir="ltr">' + esc(moveLabel(ply) + node.san) + '</span>' +
        (node.name ? '<span class="ins-tname">' + esc(node.name) + '</span>' : '') +
        '<button type="button" class="ins-ttry" data-try="' + esc(keys.join(',')) + '">جرّبه</button>' +
        '</div>' +
        (node.note ? '<p class="ins-tnote">' + esc(node.note) + '</p>' : '') +
        '</div>';
      if (kids && isOpen) {
        node.kids.forEach(function (k, i) { walk(k, keys.concat([i]), depth + 1); });
      }
    }
    walk(op.root, [], 0);
    return html;
  }

  /* لو نفس الهاش، ارسم هنا؛ لو اتغير، سيب App.render يرسم (عشان ما نبنيش الرقعة مرتين) */
  function navTree(hash, wrap, list) {
    if ((location.hash || '') === hash) paintTree(wrap, list);
    else go(hash);
  }

  function paintTree(wrap, list) {
    var body = wrap.querySelector('#insBody');
    if (!body) return;
    if (live.tryBoard) { try { live.tryBoard.destroy(); } catch (e) {} live.tryBoard = null; }

    var q = treeState.query;
    var sel = null;
    TREE.forEach(function (op) { if (op.id === treeState.sel) sel = op; });

    var html = '<div class="ins-tools">' +
      '<div class="ins-search"><input type="search" id="treeSearch" placeholder="ابحث: صقلية، تنين، e4 c5…" value="' + esc(q) + '"></div>' +
      (sel ? '<button type="button" class="btn ghost" id="treeBack">كل الافتتاحيات</button>' : '') +
      '</div>';

    if (q) {
      var found = searchNodes(q);
      if (!found.length) {
        html += '<div class="ins-card ins-empty"><span class="ins-empty-ico">🔍</span>' +
          '<b>مفيش فرع بالاسم ده</b><p>جرّب اسم فتحة (صقلية، إيطالية) أو نقلات (e4 c5).</p></div>';
      } else {
        html += '<div class="ins-list">' + found.map(function (r) {
          var row = r.row;
          return '<div class="ins-note">' +
            '<div class="ins-note-top"><span class="ins-badge fen">' + esc(row.op.name) + '</span>' +
            '<b class="ins-note-title">' + esc(row.node.name || row.node.san) + '</b></div>' +
            '<code class="ins-note-extra" dir="ltr">' + esc(r.line) + '</code>' +
            '<div class="ins-note-acts">' +
            '<button type="button" class="btn" data-goto-op="' + esc(row.op.id) + '" data-goto-keys="' + esc(row.keys.join(',')) + '">افتح في الشجرة</button>' +
            '<button type="button" class="btn ghost" data-try="' + esc(row.keys.join(',')) + '" data-try-op="' + esc(row.op.id) + '">جرّبه</button>' +
            '</div></div>';
        }).join('') + '</div>';
      }
    } else if (!sel) {
      html += '<div class="ins-opcards">' + TREE.map(openingCard).join('') + '</div>' +
        '<p class="ins-foot">الشجرة مشروحة بالمصري وبأسماء الفروع الشهيرة. اللي بينفعك أكتر إنك تجرّب الفرع على الرقعة بعد ما تفهم فكرته.</p>';
    } else {
      html += '<div class="ins-card ins-treecard">' +
        '<div class="ins-card-head"><div><b>' + esc(sel.name) + '</b>' +
        '<span class="ins-card-sub">' + esc(sel.eco || '') + ' · ' + esc(sel.tag || '') + '</span></div>' +
        '<button type="button" class="btn ghost" id="treeCollapse">اقفل الكل</button></div>' +
        '<p class="ins-treeidea">' + esc(sel.note) + '</p>' +
        '<div class="ins-tree">' + treeHtml(sel) + '</div>' +
        '</div>';

      if (treeState.try && treeState.try.op === sel.id) {
        var tryKeys = treeState.try.keys;
        var tryNode = nodeAt(sel, tryKeys);
        var tryLine = lineOf(sel, tryKeys).join(' ');
        html += '<div class="ins-card ins-try" id="tryCard">' +
          '<div class="ins-card-head"><div><b>جرّب الفرع</b>' +
          '<span class="ins-card-sub" dir="ltr">' + esc(tryLine || PHRASE('من البداية')) + '</span></div>' +
          '<button type="button" class="btn ghost" id="tryClose">اقفل</button></div>' +
          '<div class="ins-boardwrap"><div id="tryBoard" class="board-host ins-board"></div></div>' +
          '<div class="ins-try-bar"><span class="ins-try-say" id="trySay">دورك — العب زي الفرع</span>' +
          '<button type="button" class="btn ghost" id="tryHint">تلميح</button>' +
          '<button type="button" class="btn ghost" id="tryReset">من الأول</button></div>' +
          '</div>';
      }
    }

    body.innerHTML = html;

    var search = body.querySelector('#treeSearch');
    if (search) {
      var timer = null;
      search.addEventListener('input', function () {
        clearTimeout(timer);
        var v = search.value;
        timer = setTimeout(function () { treeState.query = v; paintTree(wrap, list); }, 180);
      });
    }

    var back = body.querySelector('#treeBack');
    if (back) back.addEventListener('click', function () {
      click();
      treeState.sel = '';
      treeState.try = null;
      navTree('#/opentree', wrap, list);
    });

    body.querySelectorAll('[data-open-op]').forEach(function (b) {
      b.addEventListener('click', function () {
        click();
        treeState.sel = b.dataset.openOp;
        treeState.query = '';
        var opObj = null;
        TREE.forEach(function (o) { if (o.id === treeState.sel) opObj = o; });
        treeState.expanded = opObj ? defaultExpanded(opObj) : { r: true };
        treeState.try = null;
        navTree('#/opentree/' + treeState.sel, wrap, list);
      });
    });

    var collapse = body.querySelector('#treeCollapse');
    if (collapse) collapse.addEventListener('click', function () {
      click();
      treeState.expanded = { r: true };
      treeState.try = null;
      paintTree(wrap, list);
    });

    body.querySelectorAll('[data-tog]').forEach(function (b) {
      b.addEventListener('click', function () {
        click();
        var key = b.dataset.tog;
        treeState.expanded[key] = !treeState.expanded[key];
        paintTree(wrap, list);
      });
    });

    body.querySelectorAll('[data-goto-op]').forEach(function (b) {
      b.addEventListener('click', function () {
        click();
        var opId = b.dataset.gotoOp;
        var keys = (b.dataset.gotoKeys || '').split(',').filter(function (x) { return x !== ''; }).map(Number);
        treeState.sel = opId;
        treeState.query = '';
        treeState.expanded = { r: true };
        for (var i = 0; i < keys.length; i++) {
          var sub = keys.slice(0, i).join('-');
          treeState.expanded[i === 0 ? 'r' : sub] = true;
        }
        treeState.try = null;
        navTree('#/opentree/' + opId, wrap, list);
      });
    });

    body.querySelectorAll('[data-try]').forEach(function (b) {
      b.addEventListener('click', function () {
        click();
        var opId = b.dataset.tryOp || (treeState.sel || '');
        if (!opId) return;
        var keys = (b.dataset.try || '').split(',').filter(function (x) { return x !== ''; }).map(Number);
        treeState.sel = opId;
        treeState.query = '';
        var op = null;
        TREE.forEach(function (o) { if (o.id === opId) op = o; });
        if (!op) return;
        treeState.expanded = defaultExpanded(op);
        for (var i = 0; i <= keys.length; i++) {
          treeState.expanded[i === 0 ? 'r' : keys.slice(0, i).join('-')] = true;
        }
        treeState.try = { op: opId, keys: keys };
        navTree('#/opentree/' + opId, wrap, list);
      });
    });

    if (treeState.try && sel && treeState.try.op === sel.id) {
      mountTry(wrap, list, sel, treeState.try.keys);
      later(function () {
        var card = wrap.querySelector('#tryCard');
        if (card && card.scrollIntoView) { try { card.scrollIntoView({ block: 'center' }); } catch (e) {} }
      }, 90);
      var close = body.querySelector('#tryClose');
      if (close) close.addEventListener('click', function () {
        click();
        treeState.try = null;
        paintTree(wrap, list);
      });
    }
  }

  function mountTry(wrap, list, op, keys) {
    var hostEl = wrap.querySelector('#tryBoard');
    if (!hostEl) return;
    var sayEl = wrap.querySelector('#trySay');
    var node = nodeAt(op, keys);
    if (!node) return;
    var chess;
    try { chess = new Chess(fenOf(op, keys)); } catch (e) { return; }
    var meColor = chess.turn();
    var expected = node.kids[0] || null;
    var tries = 0;
    var finished = !expected;

    function say(msg, kind) {
      if (!sayEl) return;
      sayEl.textContent = msg;
      sayEl.className = 'ins-try-say' + (kind ? ' ' + kind : '');
    }

    var board = new window.Board(hostEl, {
      orientation: meColor === 'b' ? 'b' : 'w',
      interactive: true,
      getMoves: function (sq) {
        var ms = chess.moves({ square: sq, verbose: true }) || [];
        return ms.map(function (m) { return m.to; });
      },
      canSelect: function (sq, color) { return color === chess.turn() && chess.turn() === meColor; },
      onMove: function (from, to) {
        var m = null;
        try { m = chess.move({ from: from, to: to, promotion: 'q' }); } catch (e) { m = null; }
        if (!m) { if (board.flashIllegal) board.flashIllegal(); return; }
        if (expected && m.san === expected.san) {
          node = expected;
          tries = 0;
          board.setPosition(chess);
          board.highlightLast(m.from, m.to);
          if (node.kids.length) {
            expected = node.kids[0];
            if (chess.turn() !== meColor) {
              say('صح — الأسود بيلعب…');
              later(function () { answer(); }, 420);
            } else {
              say('صح — كمل');
            }
          } else {
            expected = null;
            finished = true;
            say('تمام! خلصت الفرع ده كله.', 'ok');
          }
          return;
        }
        chess.undo();
        if (board.flashIllegal) board.flashIllegal();
        tries++;
        say('مش نقلة الفرع — جرّب تاني' + (tries >= 2 ? ' (دوس تلميح لو عايز)' : ''));
      }
    });
    live.tryBoard = board;
    board.setPosition(chess);

    function answer() {
      if (!expected) return;
      var mv = null;
      try { mv = chess.move(expected.san); } catch (e) { mv = null; }
      if (!mv) { expected = null; say('خلصت الفرع.', 'ok'); return; }
      node = expected;
      board.setPosition(chess);
      board.highlightLast(mv.from, mv.to);
      expected = node.kids[0] || null;
      if (!expected) { finished = true; say('تمام! خلصت الفرع ده كله.', 'ok'); }
      else say('دورك — العب زي الفرع');
    }

    var hint = wrap.querySelector('#tryHint');
    if (hint) hint.addEventListener('click', function () {
      click();
      if (!expected) { say('مفيش نقلة بعد كده في الفرع.'); return; }
      var probe = new Chess(chess.fen());
      var mv = null;
      try { mv = probe.move(expected.san); } catch (e) { mv = null; }
      if (mv && board.markSquare) board.markSquare(mv.from, 'sq-best');
      say('شوف المربع المضيء — القطعة دي هي اللي عليها الدور');
    });

    var reset = wrap.querySelector('#tryReset');
    if (reset) reset.addEventListener('click', function () {
      click();
      try { chess = new Chess(fenOf(op, keys)); } catch (e) { return; }
      node = nodeAt(op, keys);
      expected = node && node.kids[0] ? node.kids[0] : null;
      tries = 0;
      finished = !expected;
      board.setPosition(chess);
      say(finished ? 'الفرع ده بيخلص هنا.' : 'دورك — العب زي الفرع');
    });
  }

  function renderOpenTree(parts) {
    var host = view();
    if (!host) return;
    if (parts && parts[1]) {
      treeState.sel = parts[1];
      if (!treeState.expanded || !Object.keys(treeState.expanded).length) {
        var op0 = null;
        TREE.forEach(function (o) { if (o.id === treeState.sel) op0 = o; });
        if (op0) treeState.expanded = defaultExpanded(op0);
      }
    }
    var wrap = h('<div class="page ins-page">' + treeHead() + '<div id="insBody" class="ins-body"></div></div>');
    host.innerHTML = '';
    host.appendChild(wrap);
    wireTabs(wrap);
    paintTree(wrap, TREE);
  }

  /* ---------------- الربط بالموقع ---------------- */
  var Studio = {
    owns: function (name) { return name === 'insight' || name === 'notebook' || name === 'opentree'; },
    render: function (name, parts) {
      if (name === 'insight') renderInsight();
      else if (name === 'notebook') renderNotebook();
      else renderOpenTree(parts);
    },
    list: TREE
  };
  window.InsightStudio = Studio;

  function mount(name) {
    teardown();
    Studio.render(name, (location.hash || '').replace(/^#\/?/, '').split('/'));
  }

  function boot() {
    if (!window.App || !App.render) return false;
    if (App._insightPatched) return true;
    App._insightPatched = true;
    var orig = App.render;
    App.render = function () {
      var name = routeName();
      var mine = Studio.owns(name);
      if (!mine) teardown();
      orig.apply(App, arguments);
      if (mine) {
        try { mount(name); } catch (e) { if (window.console) console.error('insight', e); }
      }
      try { injectNav(); syncNav(); } catch (e) {}
    };
    injectNav();
    syncNav();
    return true;
  }

  function bootOnce() {
    if (boot() && Studio.owns(routeName())) {
      try { mount(routeName()); } catch (e) { if (window.console) console.error('insight', e); }
    }
  }

  /* لو الملف اتحمّل قبل App (أو App لسه بيتبني): نحاول تاني كام مرة */
  var tries = 0;
  (function waitApp() {
    if (boot()) return;
    if (++tries > 40) return;
    setTimeout(waitApp, 120);
  })();

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bootOnce);
  else bootOnce();

  window.addEventListener('hashchange', function () {
    try { injectNav(); syncNav(); } catch (e) {}
  });
  window.addEventListener('resize', function () {
    try { syncNav(); } catch (e) {}
  });
})();
