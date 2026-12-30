/* تقرير المباراة + خمّن النقلة — كل الجديد في الملفين دول بس (js/matchlab.js و css/matchlab.css).
   مفيش أي ملف قديم اتلمس: الملف بيلف App.render و Play.showResult وقت التشغيل،
   وبيقرا المباريات من History / Store اللي موجودين أصلاً، وبياخد أرقام التحليل
   من Analysis.data لو موجودة، ولو مش موجودة بيحسب تقدير سريع بنفسه.
   النصوص كلها عربي مصري. لو أي حاجة مش موجودة، الملف بيسكت من غير أي خطأ في الكونسول. */
(function () {
  'use strict';

  if (window.MatchLab && window.MatchLab.v) return;

  var V = 1;
  var START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

  var GLYPH = {
    w: { k: '♔', q: '♕', r: '♖', b: '♗', n: '♘', p: '♙' },
    b: { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' }
  };
  var VAL = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };
  var PNAME = { p: 'بيدق', n: 'حصان', b: 'فيل', r: 'رخ', q: 'وزير', k: 'ملك' };

  /* ---------- النصوص (عربي مصري) ---------- */
  var T = {
    report: 'تقرير المباراة',
    accYou: 'دقتك',
    accOpp: 'دقة الخصم',
    evalTitle: 'تقييم المباراة',
    evalHint: 'فوق = إنت كسبان · تحت = الخصم كسبان',
    evalBalanced: 'متوازن',
    mistakes: 'أهم ٣ لحظات غلطت فيها',
    noMistakes: 'مفيش غلطات كبيرة في الماتش ده. لعب نضيف.',
    played: 'اللي لعبتها',
    bestWas: 'الأحسن كان',
    moveNo: 'النقلة',
    lostChance: 'خسرت {n}% فرصة فوز',
    analyzing: 'بحلّل المباراة…',
    approxNote: 'تقدير سريع من غير محرك — الأرقام تقريبية',
    close: 'تمام',
    drill: 'درّبني على أخطائي',
    guess: 'خمّن النقلة',
    guessShort: 'من مبارياتك المحفوظة: نقف في وضع وتخمّن النقلة اللي اتلعبت.',
    pickGame: 'اختار مباراة',
    noGames: 'مفيش مباريات محفوظة كفاية. العب ماتش وبعدين ارجع.',
    noMoves: 'الماتش ده مفيهوش نقلات كفاية.',
    qTitle: 'إيه النقلة اللي اتلعبت هنا؟',
    orType: 'أو اكتب النقلة (مثال: Nf3 أو e2e4)',
    check: 'اتأكد',
    nextQ: 'اللي بعدها',
    seeScore: 'شوف النتيجة',
    right: 'صح',
    wrong: 'غلط',
    theMove: 'النقلة كانت',
    scoreLabel: 'نتيجتك',
    ofWord: 'من',
    bestScore: 'أحسن نتيجة عندك',
    again: 'العب تاني',
    back: 'رجوع',
    drillsTitle: 'تمارين على أخطائك',
    drillSub: 'الوضع اللي غلطت فيه. لاقي أحسن نقلة.',
    drillPick: 'دوس على القطعة بتاعتك',
    drillTarget: 'دوس على المربع اللي عايز تنقلها ليه',
    drillOk: 'صح! دي كانت الأحسن.',
    drillNo: 'مش الأحسن. جرّب تاني.',
    drillShow: 'ورّيني الحل',
    drillDone: 'خلصت التمارين',
    drillCount: 'تمرين {i} من {n}',
    drillSolvedN: 'حليت {n} من {t} صح',
    nothingToDrill: 'مفيش أخطاء واضحة تتمرن عليها في الماتش ده.',
    shortGame: 'الماتش قصير أوي، محتاج نقلات أكتر عشان يتحلّل.',
    noEngine: 'التحليل مش شغال دلوقتي.',
    won: 'كسبت',
    lost: 'خسرتك',
    lostGame: 'خسرت',
    drew: 'تعادل',
    bot: 'البوت',
    local: 'لاعب تاني',
    friend: 'صاحبك',
    stage: 'مرحلة',
    movesWord: 'نقلة',
    type: { miss: 'تصويب', fork: 'شوكة', hang: 'إهمال قطعة', material: 'خسارة مادة' },
    typeWhy: {
      miss: 'كان فيه نقلة أحسن بكتير وفوّتتها',
      fork: 'النقلة دي فتحت شوكة عليك',
      hang: 'سيبت قطعة معلّقة من غير حماية',
      material: 'خسرت مادة في التبادل'
    }
  };

  /* ---------- أدوات صغيرة ---------- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function el(html) {
    var d = document.createElement('div');
    d.innerHTML = String(html).trim();
    return d.firstElementChild;
  }
  function toast(msg) {
    try {
      if (window.App && App.toast) { App.toast(msg); return; }
    } catch (e) {}
    try { console.log(msg); } catch (e2) {}
  }
  function fmt(txt, p) {
    return String(txt).replace(/\{(\w+)\}/g, function (m, k) {
      return (p && p[k] != null) ? p[k] : m;
    });
  }
  function has(o, k) { return o && Object.prototype.hasOwnProperty.call(o, k); }

  function chessOf(fen) {
    if (!window.Chess) return null;
    try { return new Chess(fen || START); } catch (e) { return null; }
  }

  /* الماتش كأوضاع: fens[i] هو الوضع قبل النقلة i */
  function replay(rec) {
    var c = chessOf((rec && rec.startFen) || START);
    if (!c) return null;
    var fens = [c.fen()], plies = [];
    var mv = (rec && rec.moves) || [];
    for (var i = 0; i < mv.length; i++) {
      var m = mv[i];
      if (!m || !m[0] || !m[1]) continue;
      var before = c.fen(), done = null;
      try { done = c.move({ from: m[0], to: m[1], promotion: m[2] || 'q' }); } catch (e) { done = null; }
      if (!done) continue;
      plies.push({
        from: done.from, to: done.to, promotion: done.promotion || null,
        san: done.san, color: done.color, fenBefore: before
      });
      fens.push(c.fen());
    }
    return { fens: fens, plies: plies };
  }

  function sanAt(fen, from, to, promo) {
    if (!from || !to) return '';
    var c = chessOf(fen);
    if (!c) return '';
    var m = null;
    try { m = c.move({ from: from, to: to, promotion: promo || 'q' }); } catch (e) { m = null; }
    return m ? m.san : (from + to);
  }

  function turnOf(fen) { return String(fen || '').split(' ')[1] === 'b' ? 'b' : 'w'; }

  /* ---------- أرقام التحليل ---------- */
  var MATE_BASE = 9000;
  function winPctCp(cp) {
    var v = Math.max(-2000, Math.min(2000, cp || 0));
    return 100 / (1 + Math.exp(-0.00368208 * v));
  }
  function unpack(v) {
    if (v == null) return null;
    if (Math.abs(v) >= 8000) return { mate: (v > 0 ? 1 : -1) * (MATE_BASE - Math.abs(v)) };
    return { cp: v };
  }
  function whiteShareOfPacked(v) {
    var e = unpack(v);
    if (!e) return 50;
    if (e.mate != null) return e.mate > 0 ? 100 : 0;
    return winPctCp(e.cp);
  }
  function accuracyOf(drop) {
    if (drop <= 0) return 100;
    var a = 103.1668 * Math.exp(-0.04354 * drop) - 3.1669;
    return Math.max(0, Math.min(100, a));
  }
  function kindOfDrop(d) {
    if (d < 2) return 'e';
    if (d < 5) return 'g';
    if (d < 10) return 'i';
    if (d < 20) return 'm';
    return 'b';
  }

  /* تقييم ساكن سريع (من غير محرك) — بس للخطة البديلة */
  var CBONUS = {
    d4: 16, e4: 20, d5: 16, e5: 20, c4: 8, f4: 8, c5: 8, f5: 8,
    c3: 8, f3: 8, c6: 8, f6: 8, b1: 4, g1: 4, b8: 4, g8: 4
  };
  function staticEval(fen) {
    var c = chessOf(fen);
    if (!c) return 0;
    var s = 0, rows = c.board();
    for (var r = 0; r < 8; r++) {
      for (var k = 0; k < 8; k++) {
        var cell = rows[r][k];
        if (!cell) continue;
        var v = VAL[cell.type] || 0;
        v += CBONUS[cell.square] || 0;
        s += cell.color === 'w' ? v : -v;
      }
    }
    return Math.round(s);
  }
  function bestQuick(fen) {
    var c = chessOf(fen);
    if (!c) return null;
    var moves = [];
    try { moves = c.moves({ verbose: true }) || []; } catch (e) { moves = []; }
    if (!moves.length) return null;
    var best = null, bestV = -1e9;
    for (var i = 0; i < moves.length; i++) {
      var m = moves[i], d = chessOf(fen);
      if (!d) continue;
      var done = null;
      try { done = d.move({ from: m.from, to: m.to, promotion: m.promotion || 'q' }); } catch (e) { done = null; }
      if (!done) continue;
      var v = -staticEval(d.fen());
      if (done.captured) v += 12;
      if (d.isCheckmate && d.isCheckmate()) v = 100000;
      if (v > bestV) { bestV = v; best = done; }
    }
    if (!best) return null;
    return { from: best.from, to: best.to, promotion: best.promotion || null, san: best.san, cp: Math.round(bestV) };
  }

  /* تقدير محلي كامل لو المحرك مش متاح: نفس شكل بيانات التحليل */
  function localAnalyze(rec) {
    var b = replay(rec);
    if (!b || !b.plies.length) return null;
    var plies = b.plies, fens = b.fens;
    var white = fens.map(staticEval);
    var rows = [], sum = { w: 0, b: 0 }, num = { w: 0, b: 0 };
    for (var i = 0; i < plies.length; i++) {
      var p = plies[i], mover = p.color;
      var before = mover === 'w' ? white[i] : -white[i];
      var after = mover === 'w' ? white[i + 1] : -white[i + 1];
      var wb = winPctCp(before), wa = winPctCp(after);
      var drop = Math.max(0, wb - wa);
      var quick = bestQuick(p.fenBefore);
      var isBest = quick && quick.from === p.from && quick.to === p.to;
      var kind = isBest ? 'e' : kindOfDrop(drop);
      var acc = isBest ? 100 : accuracyOf(drop);
      rows.push({
        k: kind, d: Math.round(drop), a: Math.round(acc),
        wb: Math.round(wb), wa: Math.round(wa),
        bu: quick ? (quick.from + quick.to + (quick.promotion || '')) : '',
        r: '', rp: null, f: '', fp: null
      });
      sum[mover] += acc; num[mover]++;
    }
    var ev = white.map(function (v) { return Math.max(-4000, Math.min(4000, v)); });
    return {
      v: 3, ts: Date.now(), depth: 0, pref: 'quick', n: plies.length,
      acc: { w: num.w ? Math.round(sum.w / num.w) : null, b: num.b ? Math.round(sum.b / num.b) : null },
      cnt: null, m: rows, bad: 0, ev: ev, sum: null, approx: true
    };
  }

  function savedData(rec) {
    try {
      if (window.Analysis && Analysis.data) return Analysis.data(rec);
    } catch (e) {}
    return null;
  }

  /* نجيب التحليل: المحفوظ، أو نشغّل المحرك، أو تقدير سريع */
  function runAnalysis(rec, onProgress) {
    var d = savedData(rec);
    if (d) return Promise.resolve({ data: d, approx: !!d.approx });
    var job = null;
    try {
      if (window.Analysis && Analysis.start) job = Analysis.start(rec, {});
    } catch (e) { job = null; }
    if (!job || !job.promise) {
      return Promise.resolve({ data: localAnalyze(rec), approx: true });
    }
    return new Promise(function (resolve) {
      var total = (job.fens && job.fens.length) || 1;
      var timer = setInterval(function () {
        try { if (onProgress) onProgress(job.pos || 0, total); } catch (e) {}
      }, 180);
      var settle = function (data) {
        clearInterval(timer);
        if (data) resolve({ data: data, approx: false });
        else resolve({ data: localAnalyze(rec), approx: true });
      };
      job.promise.then(settle).catch(function () { settle(null); });
    });
  }

  /* ---------- الأخطاء: أهم ٣ لحظات ---------- */
  function myColor(rec) { return (rec && rec.playerColor === 'b') ? 'b' : 'w'; }

  /* هل الخصم عنده شوكة بعد النقلة دي؟ (قطعة واحدة بتهدد قطعتين قيمتهم ≥ 3) */
  function forkAfter(fenBefore, ply) {
    var c = chessOf(fenBefore);
    if (!c) return false;
    try { c.move({ from: ply.from, to: ply.to, promotion: ply.promotion || 'q' }); } catch (e) { return false; }
    var opp = c.turn(), mine = opp === 'w' ? 'b' : 'w';
    var moves = [];
    try { moves = c.moves({ verbose: true }) || []; } catch (e) { return false; }
    var rows = c.board(), targets = [];
    for (var r = 0; r < 8; r++) for (var k = 0; k < 8; k++) {
      var cell = rows[r][k];
      if (cell && cell.color === mine && cell.type !== 'k' && (VAL[cell.type] || 0) >= 300) targets.push(cell.square);
    }
    if (targets.length < 2) return false;
    for (var i = 0; i < moves.length && i < 44; i++) {
      var m = moves[i], d = chessOf(c.fen());
      if (!d) continue;
      try { d.move({ from: m.from, to: m.to, promotion: m.promotion || 'q' }); } catch (e) { continue; }
      var hits = 0;
      for (var j = 0; j < targets.length; j++) {
        var atk = [];
        try { atk = d.attackers(targets[j], opp) || []; } catch (e) { atk = []; }
        if (atk.indexOf(m.to) > -1) hits++;
        if (hits >= 2) return true;
      }
    }
    return false;
  }

  function typeOf(ply, row) {
    if (!row) return 'miss';
    if (row.f === 'hang') return 'hang';
    if (row.f === 'lose') return 'material';
    if (row.f === 'misscapture') return 'miss';
    if (forkAfter(ply.fenBefore, ply)) return 'fork';
    return 'miss';
  }

  function mistakesOf(rec, data, b) {
    var me = myColor(rec);
    var rows = (data && data.m) || [];
    var plies = (b && b.plies) || [];
    var out = [];
    for (var i = 0; i < plies.length && i < rows.length; i++) {
      var row = rows[i], p = plies[i];
      if (!row || !row.k) continue;
      if (p.color !== me) continue;
      if (!row.d || row.d < 5) continue;
      out.push({ i: i, ply: p, row: row, drop: row.d });
    }
    out.sort(function (x, y) { return y.drop - x.drop; });
    var top = out.slice(0, 3);
    top.sort(function (x, y) { return x.i - y.i; });
    return top.map(function (x) {
      var best = null;
      if (x.row.bu && x.row.bu.length >= 4) {
        best = { from: x.row.bu.slice(0, 2), to: x.row.bu.slice(2, 4), promotion: x.row.bu.length > 4 ? x.row.bu.slice(4, 5) : null };
      }
      return {
        ply: x.ply, index: x.i, drop: x.drop, row: x.row,
        fenBefore: x.ply.fenBefore,
        color: x.ply.color,
        played: { from: x.ply.from, to: x.ply.to, promotion: x.ply.promotion, san: x.ply.san },
        best: best,
        bestSan: best ? sanAt(x.ply.fenBefore, best.from, best.to, best.promotion) : '',
        type: typeOf(x.ply, x.row),
        moveNo: Math.floor(x.i / 2) + 1
      };
    });
  }

  /* منحنى التقييم: نسبة فوز اللاعب في كل وضع (0..100) */
  function shareSeries(data, b, me) {
    var plies = (b && b.plies) || [];
    var n = plies.length;
    var out = [];
    var ev = data && data.ev;
    var i;
    if (ev && ev.length >= n + 1) {
      for (i = 0; i <= n; i++) {
        var ws = whiteShareOfPacked(ev[i]);
        out.push(me === 'w' ? ws : 100 - ws);
      }
      return out;
    }
    var rows = (data && data.m) || [];
    out.push(50);
    for (i = 0; i < n; i++) {
      var row = rows[i];
      var mover = plies[i] ? plies[i].color : 'w';
      var v = row && row.wa != null ? row.wa : 50;
      /* wa من ناحية صاحب النقلة */
      var white = mover === 'w' ? v : 100 - v;
      out.push(me === 'w' ? white : 100 - white);
    }
    return out;
  }

  function accuracyPair(data, b, me) {
    var acc = (data && data.acc) || {};
    var mine = acc[me], opp = acc[me === 'w' ? 'b' : 'w'];
    if (mine != null && opp != null) return { me: mine, opp: opp };
    /* احتياط: نحسبها من الصفوف */
    var rows = (data && data.m) || [];
    var s = { w: 0, b: 0 }, c = { w: 0, b: 0 };
    for (var i = 0; i < rows.length; i++) {
      var row = rows[i], p = b.plies[i];
      if (!row || !p || row.a == null) continue;
      s[p.color] += row.a; c[p.color]++;
    }
    return {
      me: c[me] ? Math.round(s[me] / c[me]) : null,
      opp: c[me === 'w' ? 'b' : 'w'] ? Math.round(s[me === 'w' ? 'b' : 'w'] / c[me === 'w' ? 'b' : 'w']) : null
    };
  }

  /* ---------- نصوص الماتش ---------- */
  function oppText(rec) {
    try { if (window.History && History.opponentText) return History.opponentText(rec); } catch (e) {}
    if (!rec) return '';
    if (rec.mode === 'local') return T.local;
    if (rec.mode === 'online') return rec.opponentName || T.friend;
    if (rec.mode === 'stage') return T.stage + ' ' + (rec.stageId || '');
    if (rec.mode === 'imported') return (rec.whiteName || '') + ' – ' + (rec.blackName || '');
    return T.bot;
  }
  function resText(rec) {
    var o = rec && rec.outcome;
    if (o === 'win' || o === 'white') return T.won;
    if (o === 'loss' || o === 'black') return T.lostGame;
    return T.drew;
  }
  function stampOf(ts) {
    try { if (window.History && History.stamp) return History.stamp(ts); } catch (e) {}
    var d = new Date(ts || Date.now());
    if (isNaN(d.getTime())) return '';
    return d.toLocaleDateString('ar-EG') + ' ' + d.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });
  }
  function subtitleOf(rec) {
    var parts = [];
    var o = oppText(rec);
    if (o) parts.push(o);
    parts.push(resText(rec));
    var s = stampOf(rec && rec.ts);
    if (s) parts.push(s);
    return parts.join(' · ');
  }

  /* ---------- الرقعة ---------- */
  function posOf(square, flip) {
    if (!square || square.length < 2) return null;
    var f = 'abcdefgh'.indexOf(square[0]);
    var r = 8 - parseInt(square[1], 10);
    if (f < 0 || isNaN(r)) return null;
    return flip ? { col: 7 - f, row: 7 - r } : { col: f, row: r };
  }

  function boardEl(fen, opts) {
    opts = opts || {};
    var wrap = document.createElement('div');
    wrap.className = 'ml-board' + (opts.small ? ' sm' : '') + (opts.big ? ' big' : '');
    var c = chessOf(fen);
    if (!c) return wrap;
    var flip = !!opts.flip;
    var grid = document.createElement('div');
    grid.className = 'ml-grid';
    var rows = c.board();
    var order = [];
    for (var r = 0; r < 8; r++) for (var k = 0; k < 8; k++) order.push({ r: r, k: k });
    if (flip) order.reverse();
    for (var i = 0; i < order.length; i++) {
      var o = order[i];
      var cell = rows[o.r][o.k];
      var sq = cell && cell.square ? cell.square : ('abcdefgh'[o.k] + (8 - o.r));
      var d = document.createElement('div');
      d.className = 'ml-sq ' + (((o.r + o.k) % 2 === 1) ? 'dk' : 'lt');
      d.dataset.sq = sq;
      if (cell) {
        var sp = document.createElement('span');
        sp.className = 'ml-pc ' + cell.color;
        sp.textContent = GLYPH[cell.color][cell.type];
        d.appendChild(sp);
      }
      if (opts.from === sq) d.classList.add('ml-from');
      if (opts.to === sq) d.classList.add('ml-to');
      if (opts.bestFrom === sq) d.classList.add('ml-bfrom');
      if (opts.bestTo === sq) d.classList.add('ml-bto');
      grid.appendChild(d);
    }
    wrap.appendChild(grid);

    var arrows = document.createElement('div');
    arrows.className = 'ml-arrows';
    var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 8 8');
    svg.setAttribute('aria-hidden', 'true');
    if (opts.from && opts.to) drawArrow(svg, posOf(opts.from, flip), posOf(opts.to, flip), 'ml-ar-played');
    if (opts.bestFrom && opts.bestTo) drawArrow(svg, posOf(opts.bestFrom, flip), posOf(opts.bestTo, flip), 'ml-ar-best');
    arrows.appendChild(svg);
    wrap.appendChild(arrows);
    return wrap;
  }

  function drawArrow(svg, a, b, cls) {
    if (!a || !b) return;
    var ns = 'http://www.w3.org/2000/svg';
    var x1 = a.col + 0.5, y1 = a.row + 0.5, x2 = b.col + 0.5, y2 = b.row + 0.5;
    var dx = x2 - x1, dy = y2 - y1;
    var len = Math.sqrt(dx * dx + dy * dy) || 1;
    var ux = dx / len, uy = dy / len;
    var head = 0.42, w = 0.2;
    var bx = x2 - ux * head, by = y2 - uy * head;
    var line = document.createElementNS(ns, 'line');
    line.setAttribute('x1', x1); line.setAttribute('y1', y1);
    line.setAttribute('x2', bx); line.setAttribute('y2', by);
    line.setAttribute('class', 'ml-arl ' + cls);
    var tri = document.createElementNS(ns, 'polygon');
    tri.setAttribute('points',
      x2 + ',' + y2 + ' ' +
      (bx - uy * w) + ',' + (by + ux * w) + ' ' +
      (bx + uy * w) + ',' + (by - ux * w));
    tri.setAttribute('class', 'ml-arp ' + cls);
    svg.appendChild(line);
    svg.appendChild(tri);
  }

  /* ---------- منحنى التقييم ---------- */
  function graphEl(series, marks) {
    var box = document.createElement('div');
    box.className = 'ml-graph';
    var W = 320, H = 96, P = 8;
    var n = Math.max(2, series.length);
    function x(i) { return P + (W - 2 * P) * (i / (n - 1)); }
    function y(v) { return H - P - (H - 2 * P) * (Math.max(0, Math.min(100, v)) / 100); }
    var pts = [], i;
    for (i = 0; i < series.length; i++) pts.push(x(i).toFixed(2) + ',' + y(series[i]).toFixed(2));
    var ns = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    svg.setAttribute('preserveAspectRatio', 'none');
    svg.setAttribute('class', 'ml-gsvg');
    svg.setAttribute('aria-hidden', 'true');

    var area = document.createElementNS(ns, 'polygon');
    area.setAttribute('points', P + ',' + y(50) + ' ' + pts.join(' ') + ' ' + x(series.length - 1).toFixed(2) + ',' + y(50));
    area.setAttribute('class', 'ml-garea');
    svg.appendChild(area);

    var mid = document.createElementNS(ns, 'line');
    mid.setAttribute('x1', P); mid.setAttribute('y1', y(50));
    mid.setAttribute('x2', W - P); mid.setAttribute('y2', y(50));
    mid.setAttribute('class', 'ml-gmid');
    svg.appendChild(mid);

    var line = document.createElementNS(ns, 'polyline');
    line.setAttribute('points', pts.join(' '));
    line.setAttribute('class', 'ml-gline');
    svg.appendChild(line);

    (marks || []).forEach(function (m) {
      if (m < 0 || m >= series.length) return;
      var dot = document.createElementNS(ns, 'circle');
      dot.setAttribute('cx', x(m).toFixed(2));
      dot.setAttribute('cy', y(series[m]).toFixed(2));
      dot.setAttribute('r', '2.4');
      dot.setAttribute('class', 'ml-gdot');
      svg.appendChild(dot);
    });
    box.appendChild(svg);

    var axis = document.createElement('div');
    axis.className = 'ml-gaxis';
    axis.innerHTML = '<span>1</span><span>' + Math.max(1, Math.round(n / 2)) + '</span><span>' + Math.max(1, Math.round(n - 1)) + '</span>';
    box.appendChild(axis);
    return box;
  }

  /* ---------- الشيت (بانل كامل فوق الموقع) ---------- */
  function sheet(opts) {
    var ov = el('<div class="ml-overlay">' +
      '<div class="ml-sheet" role="dialog" aria-modal="true" aria-label="' + esc(opts.title) + '">' +
      '<header class="ml-head">' +
      '<div class="ml-headtxt"><h3 class="ml-title">' + esc(opts.title) + '</h3>' +
      (opts.sub ? '<p class="ml-sub">' + esc(opts.sub) + '</p>' : '') +
      '</div>' +
      '<button type="button" class="ml-x" aria-label="' + esc(T.close) + '">✕</button>' +
      '</header>' +
      '<div class="ml-body"></div>' +
      '<footer class="ml-foot"></footer>' +
      '</div></div>');
    document.body.appendChild(ov);
    var closed = false;
    function close() {
      if (closed) return;
      closed = true;
      ov.classList.remove('in');
      setTimeout(function () { if (ov.parentNode) ov.parentNode.removeChild(ov); }, 200);
      document.removeEventListener('keydown', onKey);
    }
    function onKey(e) { if (e.key === 'Escape') close(); }
    ov.querySelector('.ml-x').addEventListener('click', close);
    ov.addEventListener('click', function (e) { if (e.target === ov) close(); });
    document.addEventListener('keydown', onKey);
    requestAnimationFrame(function () { ov.classList.add('in'); });
    return { ov: ov, body: ov.querySelector('.ml-body'), foot: ov.querySelector('.ml-foot'), close: close };
  }

  /* ---------- تقرير المباراة ---------- */
  var openSheets = [];

  function openReport(rec, opts) {
    if (!rec || !rec.moves || !rec.moves.length) { toast(T.noMoves); return null; }
    /* نفس الماتش مفتوح بالفعل؟ منفتحش تاني */
    for (var q = 0; q < openSheets.length; q++) {
      var o = openSheets[q];
      if (o && o.recId === rec.id && o.sheet && o.sheet.ov.isConnected) return o.sheet;
    }
    var b = replay(rec);
    if (!b || !b.plies.length) { toast(T.noMoves); return null; }
    if (b.plies.length < 4) { toast(T.shortGame); return null; }

    var s = sheet({ title: T.report, sub: subtitleOf(rec) });
    openSheets.push({ recId: rec.id, sheet: s });
    var loading = el('<div class="ml-loading">' +
      '<div class="ml-bar"><i></i></div>' +
      '<p>' + esc(T.analyzing) + ' <b class="ml-pct">0%</b></p></div>');
    s.body.appendChild(loading);
    var pct = loading.querySelector('.ml-pct');
    var bar = loading.querySelector('.ml-bar i');
    var shown = false;
    var rendered = false;

    function paint(res) {
      var approx = !!res.approx;
      var data = res.data || null;
      try {
        if (!rendered) {
          if (loading.parentNode) loading.parentNode.removeChild(loading);
          rendered = true;
        }
        renderReport(s, rec, b, data, approx);
        shown = true;
      } catch (e) {
        if (loading.parentNode) loading.parentNode.removeChild(loading);
        s.body.innerHTML = '<p class="ml-empty">' + esc(T.noEngine) + '</p>';
      }
    }

    runAnalysis(rec, function (k, total) {
      var p = Math.max(1, Math.min(99, Math.round(k * 100 / total)));
      if (pct) pct.textContent = p + '%';
      if (bar) bar.style.width = p + '%';
    }).then(function (res) {
      if (!s.ov.isConnected) return;
      paint(res);
    }).catch(function () {
      if (!s.ov.isConnected) return;
      paint({ data: localAnalyze(rec), approx: true });
    });

    /* لو المحرك اتأخر: نورّي تقدير سريع بدل ما الشاشة تقف */
    setTimeout(function () {
      if (shown || !s.ov.isConnected) return;
      paint({ data: localAnalyze(rec), approx: true });
      var note = el('<p class="ml-note">' + esc(T.approxNote) + '</p>');
      s.body.appendChild(note);
    }, 14000);

    return s;
  }

  function renderReport(s, rec, b, data, approx) {
    var me = myColor(rec);
    var plies = b.plies;
    var rows = (data && data.m) || [];
    var acc = accuracyPair(data, b, me);
    var series = shareSeries(data, b, me);
    var mistakes = mistakesOf(rec, data, b);

    s.body.innerHTML = '';

    /* الدقة */
    var accBox = el('<section class="ml-acc">' +
      '<div class="ml-acc-card me">' +
      '<span class="ml-acc-num">' + (acc.me == null ? '—' : acc.me + '%') + '</span>' +
      '<span class="ml-acc-lab">' + esc(T.accYou) + '</span>' +
      '<span class="ml-acc-bar"><i style="width:' + Math.max(0, Math.min(100, acc.me || 0)) + '%"></i></span>' +
      '</div>' +
      '<div class="ml-acc-card opp">' +
      '<span class="ml-acc-num">' + (acc.opp == null ? '—' : acc.opp + '%') + '</span>' +
      '<span class="ml-acc-lab">' + esc(T.accOpp) + '</span>' +
      '<span class="ml-acc-bar"><i style="width:' + Math.max(0, Math.min(100, acc.opp || 0)) + '%"></i></span>' +
      '</div>' +
      '</section>');
    s.body.appendChild(accBox);
    if (approx) s.body.appendChild(el('<p class="ml-note">' + esc(T.approxNote) + '</p>'));

    /* الرسم البياني */
    var graphSec = el('<section class="ml-sec">' +
      '<h4 class="ml-h4">' + esc(T.evalTitle) + '</h4></section>');
    graphSec.appendChild(graphEl(series, mistakes.map(function (m) { return m.index + 1; })));
    graphSec.appendChild(el('<p class="ml-hint">' + esc(T.evalHint) + '</p>'));
    s.body.appendChild(graphSec);

    /* أهم ٣ أخطاء */
    var misSec = el('<section class="ml-sec">' +
      '<h4 class="ml-h4">' + esc(T.mistakes) + '</h4>' +
      '<div class="ml-mislist"></div></section>');
    var list = misSec.querySelector('.ml-mislist');
    if (!mistakes.length) {
      list.appendChild(el('<p class="ml-empty">' + esc(T.noMistakes) + '</p>'));
    } else {
      mistakes.forEach(function (m) {
        var card = el('<article class="ml-mis">' +
          '<div class="ml-mini"></div>' +
          '<div class="ml-mistxt">' +
          '<span class="ml-chip t-' + m.type + '">' + esc(T.type[m.type] || T.type.miss) + '</span>' +
          '<div class="ml-kv"><span>' + esc(T.played) + '</span><b class="bad">' + esc(m.played.san) + '</b></div>' +
          '<div class="ml-kv"><span>' + esc(T.bestWas) + '</span><b class="good">' + esc(m.bestSan || '—') + '</b></div>' +
          '<p class="ml-why">' + esc(T.typeWhy[m.type] || '') + '</p>' +
          '<p class="ml-when">' + esc(T.moveNo) + ' ' + m.moveNo + ' · ' + esc(fmt(T.lostChance, { n: m.drop })) + '</p>' +
          '</div></article>');
        var host = card.querySelector('.ml-mini');
        host.appendChild(boardEl(m.fenBefore, {
          small: true, flip: m.color === 'b',
          from: m.played.from, to: m.played.to,
          bestFrom: m.best ? m.best.from : null, bestTo: m.best ? m.best.to : null
        }));
        list.appendChild(card);
      });
    }
    s.body.appendChild(misSec);

    /* الأزرار */
    s.foot.innerHTML = '';
    var drillBtn = el('<button type="button" class="btn primary ml-drill">' + esc(T.drill) + '</button>');
    drillBtn.disabled = !mistakes.length;
    drillBtn.addEventListener('click', function () { openDrill(rec, mistakes); });
    var guessBtn = el('<button type="button" class="btn ml-toguess">' + esc(T.guess) + '</button>');
    guessBtn.addEventListener('click', function () { openGuess(); });
    var closeBtn = el('<button type="button" class="btn ghost ml-close2">' + esc(T.close) + '</button>');
    closeBtn.addEventListener('click', function () { s.close(); });
    s.foot.appendChild(drillBtn);
    s.foot.appendChild(guessBtn);
    s.foot.appendChild(closeBtn);
  }

  /* ---------- تمارين على الأخطاء ---------- */
  function openDrill(rec, mistakes) {
    if (!mistakes || !mistakes.length) { toast(T.nothingToDrill); return; }
    var idx = 0, solved = 0, answered = false;
    var s = sheet({ title: T.drillsTitle, sub: T.drillSub });
    s.foot.innerHTML = '';

    function draw() {
      answered = false;
      s.body.innerHTML = '';
      if (idx >= mistakes.length) {
        s.body.appendChild(el('<div class="ml-done">' +
          '<p class="ml-done-big">' + esc(T.drillDone) + '</p>' +
          '<p>' + esc(fmt(T.drillSolvedN, { n: solved, t: mistakes.length })) + '</p></div>'));
        s.foot.innerHTML = '';
        var again = el('<button type="button" class="btn primary">' + esc(T.again) + '</button>');
        again.addEventListener('click', function () { idx = 0; solved = 0; draw(); });
        var back = el('<button type="button" class="btn ghost">' + esc(T.back) + '</button>');
        back.addEventListener('click', function () { s.close(); });
        s.foot.appendChild(again);
        s.foot.appendChild(back);
        return;
      }
      var m = mistakes[idx];
      var flip = m.color === 'b';
      var chess = chessOf(m.fenBefore);
      if (!chess) { idx++; draw(); return; }

      var head = el('<div class="ml-drillhead">' +
        '<span class="ml-step">' + esc(fmt(T.drillCount, { i: idx + 1, n: mistakes.length })) + '</span>' +
        '<span class="ml-chip t-' + m.type + '">' + esc(T.type[m.type] || T.type.miss) + '</span>' +
        '</div>');
      s.body.appendChild(head);
      s.body.appendChild(el('<p class="ml-prompt">' + esc(T.drillPick) + '</p>'));

      var boardHost = el('<div class="ml-drillboard"></div>');
      s.body.appendChild(boardHost);
      var feedback = el('<p class="ml-feedback" aria-live="polite"></p>');
      s.body.appendChild(feedback);
      var picked = null;

      function render(sel) {
        boardHost.innerHTML = '';
        var opts = { big: true, flip: flip };
        if (sel) { opts.from = sel.from; opts.to = sel.to; }
        if (answered) { opts.bestFrom = m.best ? m.best.from : null; opts.bestTo = m.best ? m.best.to : null; }
        var bd = boardEl(chess.fen(), opts);
        /* المربعات اللي ينفع تنقلها */
        if (sel && !answered) {
          var targets = legalTargets(chess, sel.from);
          targets.forEach(function (sq) {
            var cell = bd.querySelector('[data-sq="' + sq + '"]');
            if (cell) cell.classList.add('ml-tgt');
          });
        }
        boardHost.appendChild(bd);
        bd.querySelectorAll('.ml-sq').forEach(function (cell) {
          cell.addEventListener('click', function () { onSquare(cell.dataset.sq); });
        });
      }

      function onSquare(sq) {
        if (answered) return;
        var piece = null;
        try { piece = chess.get(sq); } catch (e) { piece = null; }
        if (picked) {
          if (sq === picked.from) { picked = null; render(null); return; }
          if (piece && piece.color === chess.turn()) { picked = { from: sq }; render(picked); return; }
          var ok = tryMove(picked.from, sq);
          if (!ok) { picked = null; render(null); }
          return;
        }
        if (piece && piece.color === chess.turn()) {
          picked = { from: sq };
          render(picked);
          s.body.querySelector('.ml-prompt').textContent = T.drillTarget;
        }
      }

      function tryMove(from, to) {
        var promo = null;
        var legal = [];
        try { legal = chess.moves({ square: from, verbose: true }) || []; } catch (e) { legal = []; }
        var hit = null;
        for (var i = 0; i < legal.length; i++) {
          if (legal[i].to === to) { hit = legal[i]; break; }
        }
        if (!hit) return false;
        promo = hit.promotion || null;
        var isBest = m.best && m.best.from === from && m.best.to === to;
        if (isBest) {
          answered = true;
          solved++;
          try { chess.move({ from: from, to: to, promotion: promo || 'q' }); } catch (e) {}
          feedback.className = 'ml-feedback ok';
          feedback.textContent = T.drillOk;
          var pr = s.body.querySelector('.ml-prompt');
          if (pr) pr.textContent = '';
          render(null);
          showNext();
        } else {
          feedback.className = 'ml-feedback no';
          feedback.textContent = T.drillNo;
          picked = null;
          render(null);
        }
        return true;
      }

      function showNext() {
        s.foot.innerHTML = '';
        var nxt = el('<button type="button" class="btn primary">' + esc(idx + 1 >= mistakes.length ? T.seeScore : T.nextQ) + '</button>');
        nxt.addEventListener('click', function () { idx++; draw(); });
        s.foot.appendChild(nxt);
      }

      s.foot.innerHTML = '';
      var showBtn = el('<button type="button" class="btn ghost">' + esc(T.drillShow) + '</button>');
      showBtn.addEventListener('click', function () {
        if (answered) return;
        answered = true;
        feedback.className = 'ml-feedback no';
        feedback.textContent = fmt(T.theMove, {}) + ' ' + (m.bestSan || '');
        render(null);
        showNext();
      });
      var skip = el('<button type="button" class="btn ghost">' + esc(T.nextQ) + '</button>');
      skip.addEventListener('click', function () { idx++; draw(); });
      s.foot.appendChild(showBtn);
      s.foot.appendChild(skip);

      render(null);
    }

    draw();
  }

  function legalTargets(chess, from) {
    var out = [];
    try {
      var moves = chess.moves({ square: from, verbose: true }) || [];
      for (var i = 0; i < moves.length; i++) if (out.indexOf(moves[i].to) < 0) out.push(moves[i].to);
    } catch (e) {}
    return out;
  }

  /* ---------- خمّن النقلة ---------- */
  function openGuess() {
    var games = [];
    try {
      var all = (window.History && History.all) ? History.all() : [];
      games = all.filter(function (r) { return r && r.moves && r.moves.length >= 8; });
    } catch (e) { games = []; }
    if (!games.length) { toast(T.noGames); return; }
    var s = sheet({ title: T.guess, sub: T.guessShort });
    s.foot.innerHTML = '';
    renderPick(s, games);
  }

  function renderPick(s, games) {
    s.body.innerHTML = '<p class="ml-lead">' + esc(T.pickGame) + '</p><div class="ml-games"></div>';
    s.foot.innerHTML = '';
    var host = s.body.querySelector('.ml-games');
    games.slice(0, 24).forEach(function (rec) {
      var o = rec.outcome;
      var cls = (o === 'win' || o === 'white') ? 'win' : (o === 'loss' || o === 'black') ? 'lose' : 'draw';
      var btn = el('<button type="button" class="ml-game">' +
        '<span class="ml-gres ' + cls + '">' + esc(resText(rec)) + '</span>' +
        '<span class="ml-gtxt"><b>' + esc(oppText(rec)) + '</b>' +
        '<small>' + esc(stampOf(rec.ts)) + ' · ' + Math.ceil(rec.moves.length / 2) + ' ' + esc(T.movesWord) + '</small></span>' +
        '</button>');
      btn.addEventListener('click', function () { startQuiz(s, rec); });
      host.appendChild(btn);
    });
  }

  function startQuiz(s, rec) {
    var b = replay(rec);
    if (!b || b.plies.length < 8) { toast(T.noMoves); return; }
    var plies = b.plies;
    var count = Math.min(8, Math.max(3, Math.floor(plies.length / 4)));
    var picks = [];
    var step = plies.length / count;
    for (var i = 0; i < count; i++) {
      var at = Math.min(plies.length - 1, Math.max(1, Math.round(step * i + step / 2)));
      if (picks.indexOf(at) < 0) picks.push(at);
    }
    var qIndex = 0, score = 0, answered = false;

    function ask() {
      answered = false;
      if (qIndex >= picks.length) return finish();
      var pi = picks[qIndex];
      var ply = plies[pi];
      var chess = chessOf(ply.fenBefore);
      if (!chess) { qIndex++; return ask(); }
      var legal = [];
      try { legal = chess.moves({ verbose: true }) || []; } catch (e) { legal = []; }
      if (legal.length < 3) { qIndex++; return ask(); }

      var correct = null;
      for (var i = 0; i < legal.length; i++) {
        if (legal[i].from === ply.from && legal[i].to === ply.to && (legal[i].promotion || '') === (ply.promotion || '')) { correct = legal[i]; break; }
      }
      if (!correct) { qIndex++; return ask(); }

      var others = legal.filter(function (m) { return m.san !== correct.san; });
      var same = others.filter(function (m) { return m.piece === correct.piece; });
      var pool = same.length >= 2 ? same : others;
      var options = [correct];
      while (options.length < 3 && pool.length) {
        var pick = pool.splice(Math.floor(Math.random() * pool.length), 1)[0];
        if (!pick) continue;
        if (options.some(function (o) { return o.san === pick.san; })) continue;
        options.push(pick);
      }
      while (options.length < 3 && others.length) {
        var extra = others.splice(Math.floor(Math.random() * others.length), 1)[0];
        if (extra && !options.some(function (o) { return o.san === extra.san; })) options.push(extra);
      }
      options.sort(function () { return Math.random() - 0.5; });

      var flip = ply.color === 'b';
      s.body.innerHTML = '';
      s.body.appendChild(el('<div class="ml-qhead">' +
        '<span class="ml-step">' + 'سؤال ' + (qIndex + 1) + ' من ' + picks.length + '</span>' +
        '<span class="ml-qwho">' + esc(ply.color === myColor(rec) ? 'نقلتك' : 'نقلة الخصم') + '</span>' +
        '</div>'));
      var boardHost = el('<div class="ml-qboard"></div>');
      boardHost.appendChild(boardEl(ply.fenBefore, { big: true, flip: flip }));
      s.body.appendChild(boardHost);
      s.body.appendChild(el('<p class="ml-prompt">' + esc(T.qTitle) + '</p>'));

      var optWrap = el('<div class="ml-opts"></div>');
      var fb = el('<p class="ml-feedback" aria-live="polite"></p>');
      var typeWrap = el('<div class="ml-typewrap">' +
        '<input class="ml-input" type="text" autocomplete="off" spellcheck="false" placeholder="' + esc(T.orType) + '" aria-label="' + esc(T.orType) + '">' +
        '<button type="button" class="btn ml-check">' + esc(T.check) + '</button>' +
        '</div>');
      var input = typeWrap.querySelector('.ml-input');
      var checkBtn = typeWrap.querySelector('.ml-check');

      options.forEach(function (m) {
        var ob = el('<button type="button" class="ml-opt"><b>' + esc(m.san) + '</b></button>');
        ob.addEventListener('click', function () { answer(m, ob); });
        optWrap.appendChild(ob);
      });
      s.body.appendChild(optWrap);
      s.body.appendChild(typeWrap);
      s.body.appendChild(fb);

      function answer(picked, btn) {
        if (answered) return;
        answered = true;
        var right = picked.san === correct.san;
        if (right) score++;
        optWrap.querySelectorAll('.ml-opt').forEach(function (x) {
          x.disabled = true;
          if (x.textContent.trim() === correct.san) x.classList.add('right');
        });
        if (btn && !right) btn.classList.add('wrong');
        fb.className = 'ml-feedback ' + (right ? 'ok' : 'no');
        fb.textContent = (right ? T.right + ' — ' : T.wrong + ' — ') + T.theMove + ' ' + correct.san;
        input.disabled = true;
        checkBtn.disabled = true;
        s.foot.innerHTML = '';
        var nxt = el('<button type="button" class="btn primary">' + esc(qIndex + 1 >= picks.length ? T.seeScore : T.nextQ) + '</button>');
        nxt.addEventListener('click', function () { qIndex++; ask(); });
        s.foot.appendChild(nxt);
      }

      checkBtn.addEventListener('click', function () {
        var raw = String(input.value || '').trim();
        if (!raw) return;
        var norm = normalizeMove(raw);
        var found = null;
        for (var k = 0; k < legal.length; k++) {
          if (normalizeMove(legal[k].san) === norm) { found = legal[k]; break; }
        }
        if (!found) {
          var coord = raw.toLowerCase().replace(/[^a-h1-8]/g, '');
          if (coord.length >= 4) {
            var from = coord.slice(0, 2), to = coord.slice(2, 4), pr = coord.length > 4 ? coord[4] : '';
            for (var j = 0; j < legal.length; j++) {
              if (legal[j].from === from && legal[j].to === to && (!pr || (legal[j].promotion || '') === pr)) { found = legal[j]; break; }
            }
          }
        }
        if (!found) {
          fb.className = 'ml-feedback no';
          fb.textContent = 'النقلة دي مش موجودة. جرّب تاني.';
          return;
        }
        answer(found, null);
      });
      input.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') { e.preventDefault(); checkBtn.click(); }
      });

      s.foot.innerHTML = '';
      var skip = el('<button type="button" class="btn ghost">' + esc(T.nextQ) + '</button>');
      skip.addEventListener('click', function () {
        if (!answered) {
          answered = true;
          optWrap.querySelectorAll('.ml-opt').forEach(function (x) {
            x.disabled = true;
            if (x.textContent.trim() === correct.san) x.classList.add('right');
          });
        }
        qIndex++; ask();
      });
      s.foot.appendChild(skip);
    }

    function finish() {
      var pct = picks.length ? Math.round(score * 100 / picks.length) : 0;
      var best = 0;
      try {
        var st = Store.get('matchlabGuess');
        best = (st && st.best) || 0;
        if (pct > best) { Store.set('matchlabGuess', { best: pct }); best = pct; }
      } catch (e) {}
      s.body.innerHTML = '';
      s.body.appendChild(el('<div class="ml-done">' +
        '<p class="ml-done-big">' + esc(T.scoreLabel) + ': ' + score + ' ' + esc(T.ofWord) + ' ' + picks.length + '</p>' +
        '<p class="ml-done-pct">' + pct + '%</p>' +
        '<p class="ml-note">' + esc(T.bestScore) + ': ' + best + '%</p></div>'));
      s.foot.innerHTML = '';
      var again = el('<button type="button" class="btn primary">' + esc(T.again) + '</button>');
      again.addEventListener('click', function () {
        var games = [];
        try { games = (window.History ? History.all() : []).filter(function (r) { return r && r.moves && r.moves.length >= 8; }); } catch (e) {}
        if (games.length) renderPick(s, games); else s.close();
      });
      var back = el('<button type="button" class="btn ghost">' + esc(T.back) + '</button>');
      back.addEventListener('click', function () { s.close(); });
      s.foot.appendChild(again);
      s.foot.appendChild(back);
    }

    ask();
  }

  function normalizeMove(s) {
    return String(s || '')
      .replace(/[+#!?]/g, '')
      .replace(/0/g, 'O')
      .replace(/\s+/g, '')
      .toLowerCase();
  }

  /* ---------- الدخول من صفحة السجل ---------- */
  function injectHistory() {
    var view = document.getElementById('view');
    if (!view) return;
    var page = view.querySelector('.page');
    if (!page || page.querySelector('.ml-histcard')) return;

    var card = el('<div class="ml-histcard">' +
      '<div class="ml-histtxt"><b>' + esc(T.guess) + '</b><span>' + esc(T.guessShort) + '</span></div>' +
      '<button type="button" class="btn primary ml-guessbtn">' + esc(T.guess) + '</button>' +
      '</div>');
    card.querySelector('.ml-guessbtn').addEventListener('click', function () { openGuess(); });
    var head = page.querySelector('.page-head');
    if (head && head.nextSibling) page.insertBefore(card, head.nextSibling);
    else page.insertBefore(card, page.firstChild);

    page.querySelectorAll('.hist-item').forEach(function (item) {
      if (item.querySelector('.ml-repbtn')) return;
      var row = item.querySelector('.hrow');
      if (!row) return;
      var id = row.getAttribute('data-id');
      if (!id) return;
      var btn = el('<button type="button" class="btn ghost ml-repbtn" title="' + esc(T.report) + '" aria-label="' + esc(T.report) + '">📊</button>');
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        var rec = null;
        try { rec = window.History ? History.get(id) : null; } catch (err) {}
        if (rec) openReport(rec);
      });
      item.appendChild(btn);
    });
  }

  /* ---------- من نهاية الماتش ---------- */
  function recFromGame(res, cfg) {
    var g = window.Play && Play.game;
    if (!g || !g.chess) return null;
    var hist = [];
    try { hist = g.chess.history({ verbose: true }) || []; } catch (e) { hist = []; }
    if (!hist.length) return null;
    return {
      id: 'ml-live-' + Date.now(),
      ts: Date.now(),
      mode: g.mode || (cfg && cfg.mode) || 'open',
      level: g.level,
      stageId: g.stageId,
      playerColor: g.playerColor || (cfg && cfg.playerColor) || 'w',
      startFen: g.startFen || (cfg && cfg.startFen) || START,
      outcome: res && res.outcome,
      reason: res && res.reason,
      playerName: (window.Store && (Store.get('playerName') || '').trim()) || '',
      opponentName: (window.Play && Play.online && Play.online.oppName) || '',
      moves: hist.map(function (m) { return [m.from, m.to, m.promotion || '']; })
    };
  }

  function addResultButton(ov, rec) {
    var actions = ov.querySelector('.modal-actions');
    if (!actions || actions.querySelector('.ml-repopen')) return;
    var btn = el('<button type="button" class="btn ml-repopen">📊 ' + esc(T.report) + '</button>');
    btn.addEventListener('click', function () {
      try { if (window.App && App.closeModal) App.closeModal(ov); } catch (e) {}
      openReport(rec);
    });
    actions.insertBefore(btn, actions.firstChild);
  }

  function onGameEnd(res, cfg) {
    var rec = null;
    try {
      if (res && res.recordId && window.History) rec = History.get(res.recordId);
    } catch (e) { rec = null; }
    if (!rec) rec = recFromGame(res, cfg);
    if (!rec) return;
    setTimeout(function () {
      try {
        var ov = document.querySelector('.overlay');
        if (ov) addResultButton(ov, rec);
      } catch (e) {}
      try { openReport(rec, { auto: true }); } catch (e) {}
    }, 620);
  }

  /* ---------- الربط وقت التشغيل ---------- */
  function hookApp() {
    if (!window.App || typeof App.render !== 'function' || App.__mlRender) return false;
    App.__mlRender = true;
    var orig = App.render;
    App.render = function () {
      var out = orig.apply(this, arguments);
      try { afterRender(); } catch (e) {}
      return out;
    };
    return true;
  }

  function hookPlay() {
    if (!window.Play || typeof Play.showResult !== 'function' || Play.__mlShow) return false;
    Play.__mlShow = true;
    var orig = Play.showResult;
    Play.showResult = function (res, cfg, wrap) {
      var out = orig.apply(this, arguments);
      try { onGameEnd(res, cfg); } catch (e) {}
      return out;
    };
    return true;
  }

  function afterRender() {
    var route = (location.hash || '#/home').replace(/^#\/?/, '').split('/')[0];
    if (route === 'history') injectHistory();
  }

  var tries = 0;
  function boot() {
    tries++;
    var a = hookApp(), p = hookPlay();
    if ((!a || !p) && tries < 120) setTimeout(boot, 250);
    else {
      try { afterRender(); } catch (e) {}
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 0); });
  } else {
    setTimeout(boot, 0);
  }

  window.MatchLab = {
    v: V,
    report: openReport,
    guess: openGuess,
    drill: openDrill,
    analyze: function (rec) { return runAnalysis(rec, null); },
    local: localAnalyze,
    mistakes: function (rec) {
      var b = replay(rec);
      var d = savedData(rec);
      return b && d ? mistakesOf(rec, d, b) : [];
    }
  };
})();
