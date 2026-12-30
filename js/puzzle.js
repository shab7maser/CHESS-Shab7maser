/* «لغز اليوم» — لغز تكتيكي يومي في الصفحة الرئيسية.
   لغز واحد لكل يوم، ثابت لكل الناس (بيتحدد من التاريخ)، من قايمة جوا الملف.
   الكارت بيتزرع في الرئيسية بلَفّ App.renderHome وقت التشغيل، ومحدش من ملفات
   الموقع التانية بيتلمس. الرقعة والقطع من رسومات الموقع نفسها (PIECE_SVG). */
(function () {
  'use strict';

  var KEY = 'shab7maser_puzzle_v1';   /* مفتاح خاص بينا — مش بنلمس مفاتيح الموقع */
  var FILES = 'abcdefgh';

  var PUZZLES = [
    { fen: "4R3/8/8/2Rb4/8/8/k1K5/8 w - - 0 1", goal: "mate1", line: ["Ra5#"], hint: "كش مات بالرخ — الحل كش واحد بس: بص على مربعات هروب الشاه قبل أي حاجة.", diff: "سهل" },
    { fen: "2k5/Q7/8/2B2R2/5p2/8/K7/8 w - - 0 1", goal: "mate1", line: ["Rf8#"], hint: "كش مات بالرخ — دوّر على كش مالوش هروب — كل مربعات الشاه لازم تكون مغطّاة.", diff: "سهل" },
    { fen: "6k1/8/2b1N2K/4Q3/P7/4p3/8/8 w - - 0 1", goal: "mate1", line: ["Qg7#"], hint: "كش مات بالوزير — الحل كش واحد بس: بص على مربعات هروب الشاه قبل أي حاجة.", diff: "سهل" },
    { fen: "1k6/3Q4/8/2N5/7p/4nK2/8/7B w - - 0 1", goal: "mate1", line: ["Qb7#"], hint: "كش مات بالوزير — الحل كش واحد بس: بص على مربعات هروب الشاه قبل أي حاجة.", diff: "سهل" },
    { fen: "2k1n1Q1/8/2K5/1N6/8/8/4n3/8 w - - 0 1", goal: "mate1", line: ["Qxe8#"], hint: "كش مات بالوزير مع أكل الحصان — دوّر على كش مالوش هروب — كل مربعات الشاه لازم تكون مغطّاة.", diff: "سهل" },
    { fen: "5k2/1R6/7K/8/3p2qQ/8/8/8 w - - 0 1", goal: "mate1", line: ["Qd8#"], hint: "كش مات بالوزير — كش مات بنقلة: فكّر إزاي تسد آخر مربع هروب للشاه.", diff: "سهل" },
    { fen: "8/5P1K/8/6pk/8/Q7/7P/8 w - - 0 1", goal: "mate1", line: ["Qh3#"], hint: "كش مات بالوزير — الحل كش واحد بس: بص على مربعات هروب الشاه قبل أي حاجة.", diff: "سهل" },
    { fen: "K7/3N4/kp6/7Q/8/8/8/8 w - - 0 1", goal: "mate1", line: ["Nb8#"], hint: "كش مات بالحصان — دوّر على كش مالوش هروب — كل مربعات الشاه لازم تكون مغطّاة.", diff: "سهل" },
    { fen: "7k/3B1K2/8/1N5r/7R/6p1/8/8 w - - 0 1", goal: "mate1", line: ["Rxh5#"], hint: "كش مات بالرخ مع أكل الرخ — كش مات بنقلة: فكّر إزاي تسد آخر مربع هروب للشاه.", diff: "سهل" },
    { fen: "8/8/2R2K2/5p2/8/4Q3/8/3k4 w - - 0 1", goal: "mate1", line: ["Rc1#"], hint: "كش مات بالرخ — قبل ما تلعب، عُدّ مربعات هروب الشاه — فيه واحدة بس مسدودة ناقصة.", diff: "سهل" },
    { fen: "k7/2K5/8/4RN2/8/p7/1p6/2B5 w - - 0 1", goal: "mate1", line: ["Ra5#"], hint: "كش مات بالرخ — دوّر على كش مالوش هروب — كل مربعات الشاه لازم تكون مغطّاة.", diff: "سهل" },
    { fen: "k7/2Q1q3/8/7K/6R1/8/8/8 w - - 0 1", goal: "mate1", line: ["Ra4#"], hint: "كش مات بالرخ — الحل كش واحد بس: بص على مربعات هروب الشاه قبل أي حاجة.", diff: "سهل" },
    { fen: "2Q4n/8/8/8/kN1R4/8/1K6/8 w - - 0 1", goal: "mate1", line: ["Qa6#"], hint: "كش مات بالوزير — دوّر على كش مالوش هروب — كل مربعات الشاه لازم تكون مغطّاة.", diff: "سهل" },
    { fen: "8/8/8/8/8/k7/2p2QPK/1R6 w - - 0 1", goal: "mate1", line: ["Qa7#"], hint: "كش مات بالوزير — دوّر على كش مالوش هروب — كل مربعات الشاه لازم تكون مغطّاة.", diff: "سهل" },
    { fen: "n7/3B4/2Q4q/8/7k/8/6K1/1N6 w - - 0 1", goal: "mate1", line: ["Qxh6#"], hint: "كش مات بالوزير مع أكل الوزير — دوّر على كش مالوش هروب — كل مربعات الشاه لازم تكون مغطّاة.", diff: "سهل" },
    { fen: "3k4/2R5/8/4b3/5p2/K7/8/1Q6 w - - 0 1", goal: "mate1", line: ["Qb8#"], hint: "كش مات بالوزير — دوّر على كش مالوش هروب — كل مربعات الشاه لازم تكون مغطّاة.", diff: "سهل" },
    { fen: "3k4/2n5/8/7B/2Q5/3n3B/8/K7 w - - 0 1", goal: "mate1", line: ["Qh4#"], hint: "كش مات بالوزير — قبل ما تلعب، عُدّ مربعات هروب الشاه — فيه واحدة بس مسدودة ناقصة.", diff: "سهل" },
    { fen: "8/8/8/8/6R1/8/P6k/Q1K4n w - - 0 1", goal: "mate1", line: ["Qh8#"], hint: "كش مات بالوزير — قبل ما تلعب، عُدّ مربعات هروب الشاه — فيه واحدة بس مسدودة ناقصة.", diff: "سهل" },
    { fen: "8/8/5p2/2b5/1R6/1KN5/8/k7 w - - 0 1", goal: "mate2", line: ["Ra4+","Ba3","Rxa3#"], hint: "ابدأ بكش يجبر الشاه على مربع معيّن — أول نقلة مش كش: اقفل مربع هروب واحد، وبعدها المات جاهز في كل رد.", diff: "متوسط" },
    { fen: "k6B/2P2r2/8/1K6/8/8/N7/8 w - - 0 1", goal: "mate2", line: ["c8=Q+","Ka7","Bd4#"], hint: "ابدأ بكش يجبر الشاه على مربع معيّن — دوّر على نقلة ساكتة بتزوّد ضغطك، وسيب المات للنقلة اللي بعدها.", diff: "متوسط" },
    { fen: "8/4b1R1/6K1/8/p7/8/3R1B2/k7 w - - 0 1", goal: "mate2", line: ["Rxe7","a3","Re1#"], hint: "ابدأ بنقلة هادية تقفل مربع هروب — أول نقلة مش كش: اقفل مربع هروب واحد، وبعدها المات جاهز في كل رد.", diff: "متوسط" },
    { fen: "k7/3R4/2P2q2/3N4/8/K7/7r/8 w - - 0 1", goal: "mate2", line: ["Nb6+","Kb8","Rb7#"], hint: "ابدأ بكش يجبر الشاه على مربع معيّن — حل من نقلتين: هدوء الأول، وبعدها كش مات مهما لعب الخصم.", diff: "متوسط" },
    { fen: "2N5/8/8/8/1R6/1B5k/8/6K1 w - - 0 1", goal: "mate2", line: ["Kf2","Kh2","Rh4#"], hint: "ابدأ بنقلة هادية تقفل مربع هروب — أول نقلة مش كش: اقفل مربع هروب واحد، وبعدها المات جاهز في كل رد.", diff: "صعب" },
    { fen: "7k/8/6p1/4KBQ1/8/8/8/8 w - - 0 1", goal: "mate2", line: ["Qh6+","Kg8","Be6#"], hint: "ابدأ بكش يجبر الشاه على مربع معيّن — دوّر على نقلة ساكتة بتزوّد ضغطك، وسيب المات للنقلة اللي بعدها.", diff: "متوسط" },
    { fen: "4k3/8/1B6/2P2K2/3R4/8/8/8 w - - 0 1", goal: "mate2", line: ["Kf6","Kf8","Rd8#"], hint: "ابدأ بنقلة هادية تقفل مربع هروب — حل من نقلتين: هدوء الأول، وبعدها كش مات مهما لعب الخصم.", diff: "صعب" },
    { fen: "2k5/8/8/1K6/1B6/8/8/3Q4 w - - 0 1", goal: "mate2", line: ["Kb6","Kb8","Qd8#"], hint: "ابدأ بنقلة هادية تقفل مربع هروب — مش كل مات بيتوّلد بكش — حرّك قطعة تقفل الهروب، وخلّي الرد يبان.", diff: "صعب" },
    { fen: "8/8/1Q4R1/8/B6K/8/8/5k2 w - - 0 1", goal: "mate2", line: ["Qb2","Ke1","Rg1#"], hint: "ابدأ بنقلة هادية تقفل مربع هروب — مش كل مات بيتوّلد بكش — حرّك قطعة تقفل الهروب، وخلّي الرد يبان.", diff: "صعب" },
    { fen: "8/1R4n1/8/8/8/3K4/k7/1N6 w - - 0 1", goal: "mate2", line: ["Kc2","Ne8","Ra7#"], hint: "ابدأ بنقلة هادية تقفل مربع هروب — أول نقلة مش كش: اقفل مربع هروب واحد، وبعدها المات جاهز في كل رد.", diff: "صعب" },
    { fen: "8/7K/8/2Q5/7k/7P/P7/8 w - - 0 1", goal: "mate2", line: ["Qe3","Kh5","Qh6#"], hint: "ابدأ بنقلة هادية تقفل مربع هروب — دوّر على نقلة ساكتة بتزوّد ضغطك، وسيب المات للنقلة اللي بعدها.", diff: "صعب" },
    { fen: "5R2/8/8/7K/8/P6R/2k5/8 w - - 0 1", goal: "mate2", line: ["Rf2+","Kd1","Rh1#"], hint: "ابدأ بكش يجبر الشاه على مربع معيّن — أول نقلة مش كش: اقفل مربع هروب واحد، وبعدها المات جاهز في كل رد.", diff: "متوسط" },
    { fen: "k7/8/N7/1b2K3/8/8/8/8 w - - 0 1", goal: "win", line: ["Nc7+","Kb8","Nxb5"], hint: "اكسب قطعة بالحصان — شوكة أو تعليق: قطعة واحدة تقدر تهدّد اتنين.", diff: "متوسط" },
    { fen: "8/5N2/7K/8/8/3q1k2/8/8 w - - 0 1", goal: "win", line: ["Ne5+","Ke4","Nxd3"], hint: "اكسب قطعة بالحصان — الخصم قطعته مش مستورة — هدّد اتنين بحركة واحدة.", diff: "متوسط" },
    { fen: "5r2/4k3/8/4K3/7N/8/8/8 w - - 0 1", goal: "win", line: ["Ng6+","Ke8","Nxf8"], hint: "اكسب قطعة بالحصان — مش كل كش مفيد — دوّر على نقلة بتخلّي قطعتين للخصم تحت الضغط في نفس الوقت.", diff: "متوسط" },
    { fen: "3k3b/8/3N4/8/7p/8/8/2K5 w - - 0 1", goal: "win", line: ["Nf7+","Ke8","Nxh8"], hint: "اكسب قطعة بالحصان — شوكة أو تعليق: قطعة واحدة تقدر تهدّد اتنين.", diff: "متوسط" }
  ];

  var GOAL = {
    mate1: 'مات في نقلة',
    mate2: 'مات في نقلتين',
    win: 'اكسب قطعة'
  };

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
  function click() { if (window.Sound && Sound.click) { try { Sound.click(); } catch (e) {} } }
  function toast(msg) { if (window.App && App.toast) { try { App.toast(msg); } catch (e) {} } }

  /* ---------------- التاريخ والاختيار ---------------- */
  function ymd(d) {
    function p2(n) { return (n < 10 ? '0' : '') + n; }
    return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate());
  }
  function dayOfYear(d) {
    var start = Date.UTC(d.getFullYear(), 0, 1);
    var today = Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
    return Math.floor((today - start) / 86400000) + 1;
  }
  /* نفس اليوم = نفس اللغز لكل الناس، واليوم اللي بعده لغز تاني */
  function puzzleFor(d) {
    if (!PUZZLES.length) return null;
    var idx = (dayOfYear(d) + d.getFullYear()) % PUZZLES.length;
    return PUZZLES[idx];
  }
  function todayPuzzle() { return puzzleFor(new Date()); }

  /* ---------------- المحفوظ: المحلول + المتسلسل ---------------- */
  function blank() { return { solved: {}, streak: 0, last: '' }; }
  function load() {
    var raw = null;
    try { raw = window.localStorage.getItem(KEY); } catch (e) { return blank(); }
    if (!raw) return blank();
    var d;
    try { d = JSON.parse(raw); } catch (e) { return blank(); }
    if (!d || typeof d !== 'object') return blank();
    if (!d.solved || typeof d.solved !== 'object') d.solved = {};
    d.streak = +d.streak || 0;
    d.last = typeof d.last === 'string' ? d.last : '';
    return d;
  }
  function save(d) {
    try { window.localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {}
  }
  function yesterdayKey() {
    var d = new Date();
    d.setDate(d.getDate() - 1);
    return ymd(d);
  }
  function solvedToday() {
    var st = load();
    return !!st.solved[ymd(new Date())];
  }
  /* المتسلسل الحالي: بيفضل شغال لو آخر يوم محلول هو النهاردة أو إمبارح */
  function liveStreak() {
    var st = load();
    var t = ymd(new Date());
    if (st.last === t || st.last === yesterdayKey()) return st.streak || 0;
    return 0;
  }
  function markSolved() {
    var st = load();
    var t = ymd(new Date());
    if (st.solved[t]) return st.streak || 0;
    st.streak = (st.last === yesterdayKey() ? (+st.streak || 0) : 0) + 1;
    st.last = t;
    st.solved[t] = 1;
    /* نمسح الأيام القديمة عشان المفتاح يفضل صغير */
    var cut = new Date();
    cut.setDate(cut.getDate() - 60);
    var cutKey = ymd(cut);
    Object.keys(st.solved).forEach(function (k) { if (k < cutKey) delete st.solved[k]; });
    save(st);
    return st.streak;
  }
  function streakText(n) { return 'متسلسل: ' + n + ' يوم'; }

  /* ---------------- الرقعة ---------------- */
  function squareMap(fen) {
    var rows = String(fen || '').split(' ')[0].split('/');
    var map = {};
    if (rows.length !== 8) return map;
    for (var r = 0; r < 8; r++) {
      var f = 0;
      for (var i = 0; i < rows[r].length; i++) {
        var ch = rows[r][i];
        if (ch >= '1' && ch <= '8') { f += +ch; continue; }
        map[FILES[f] + (8 - r)] = ch;
        f++;
      }
    }
    return map;
  }
  var GLYPH = { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' };
  function pieceSvg(ch) {
    var key = (ch === ch.toUpperCase() ? 'w' : 'b') + ch.toUpperCase();
    var body = window.PIECE_SVG ? window.PIECE_SVG[key] : '';
    if (body) return '<svg viewBox="0 0 45 45" aria-hidden="true">' + body + '</svg>';
    /* لو الرسومات مش موجودة لأي سبب: حرف الشطرنج بدلها */
    var dark = ch === ch.toUpperCase();
    return '<span class="pz-glyph' + (dark ? ' is-w' : ' is-b') + '">' + (GLYPH[ch.toLowerCase()] || '') + '</span>';
  }

  /* مربعات الرقعة بالترتيب: a8..h8, a7..h7, ... a1..h1 */
  function squaresHtml(fen) {
    var map = squareMap(fen);
    var out = [];
    for (var r = 8; r >= 1; r--) {
      for (var f = 0; f < 8; f++) {
        var sq = FILES[f] + r;
        var light = (f + r) % 2 === 1;
        out.push({ sq: sq, light: light, ch: map[sq] || '' });
      }
    }
    return out;
  }

  function miniBoard(fen) {
    var cells = squaresHtml(fen);
    var box = h('<div class="pz-mini" dir="ltr" aria-hidden="true"></div>');
    for (var i = 0; i < cells.length; i++) {
      var c = cells[i];
      box.appendChild(h('<div class="pz-msq ' + (c.light ? 'is-light' : 'is-dark') + '">' +
        (c.ch ? pieceSvg(c.ch) : '') + '</div>'));
    }
    return box;
  }

  /* ---------------- الكارت ---------------- */
  function cardEl() {
    var p = todayPuzzle();
    if (!p) return null;
    var solved = solvedToday();
    var streak = liveStreak();
    var card = h('<section class="pz-card' + (solved ? ' is-solved' : '') + '" data-pz-home="1"></section>');

    var head = h('<div class="pz-head">' +
      '<span class="pz-badge">لغز اليوم</span>' +
      '<span class="pz-streak">' + esc(streakText(streak)) + '</span>' +
      '</div>');
    card.appendChild(head);

    var body = h('<div class="pz-body"></div>');
    var diag = h('<div class="pz-diagram"></div>');
    diag.appendChild(miniBoard(p.fen));
    body.appendChild(diag);

    var info = h('<div class="pz-info">' +
      '<div class="pz-name">' + esc(GOAL[p.goal] || PHRASE('لغز')) + '</div>' +
      '<div class="pz-meta">' +
      '<span class="pz-chip">' + esc(p.diff) + '</span>' +
      '<span class="pz-turn">الدور: الأبيض</span>' +
      '</div>' +
      '</div>');

    body.appendChild(info);

    var action = h('<div class="pz-action"></div>');
    if (solved) {
      action.appendChild(h('<div class="pz-done"><span>محلول النهاردة ✅</span>' +
        '<span class="pz-sol" dir="ltr">' + esc(p.line.join(' ')) + '</span></div>'));
    } else {
      var btn = h('<button type="button" class="btn primary pz-open">حل اللغز</button>');
      btn.addEventListener('click', function () { click(); openPuzzle(p); });
      action.appendChild(btn);
    }
    body.appendChild(action);
    card.appendChild(body);
    return card;
  }

  function injectCard() {
    if (!PUZZLES.length || !window.Chess) return;
    var page = document.querySelector('#view .page.home');
    if (!page || page.querySelector('[data-pz-home]')) return;
    var card = cardEl();
    if (!card) return;
    var firstModes = page.querySelector('.modes');
    if (firstModes && firstModes.parentNode === page) page.insertBefore(card, firstModes);
    else page.appendChild(card);
  }
  function refreshCard() {
    var old = document.querySelector('[data-pz-home]');
    if (!old || !old.parentNode) { injectCard(); return; }
    var fresh = cardEl();
    if (fresh) old.parentNode.replaceChild(fresh, old);
  }

  /* ---------------- نافذة الحل ---------------- */
  function norm(san) { return String(san || '').replace(/[+#]/g, ''); }

  function openPuzzle(p) {
    if (!window.Chess) { toast('مش عارف أفتح اللغز دلوقتي.'); return; }
    var game;
    try { game = new window.Chess(p.fen); } catch (e) { toast('اللغز مش راضي يفتح.'); return; }

    var overlay = h('<div class="overlay pz-overlay"><div class="modal pz-modal">' +
      '<div class="pz-mhead">' +
      '  <h3 class="modal-title">لغز اليوم</h3>' +
      '  <button type="button" class="pz-x" aria-label="قفل">✕</button>' +
      '</div>' +
      '<div class="pz-mmeta">' +
      '  <span class="pz-chip">' + esc(p.diff) + '</span>' +
      '  <span class="pz-mgoal">' + esc(GOAL[p.goal] || PHRASE('لغز')) + '</span>' +
      '  <span class="pz-turn">الدور: الأبيض</span>' +
      '</div>' +
      '<div class="pz-board" id="pzBoard"></div>' +
      '<div class="pz-msg" id="pzMsg" role="status" aria-live="polite"></div>' +
      '<div class="pz-mfoot">' +
      '  <span class="pz-streak">' + esc(streakText(liveStreak())) + '</span>' +
      '  <button type="button" class="btn ghost pz-hint-btn">تلميح</button>' +
      '</div>' +
      '</div></div>');
    document.body.appendChild(overlay);
    if (window.requestAnimationFrame) requestAnimationFrame(function () { overlay.classList.add('in'); });
    else overlay.classList.add('in');

    var boardHost = overlay.querySelector('#pzBoard');
    var msgBox = overlay.querySelector('#pzMsg');
    var streakEl = overlay.querySelector('.pz-streak');
    var hintBtn = overlay.querySelector('.pz-hint-btn');
    var ply = 0;
    var sel = null;
    var targets = [];
    var locked = false;
    var done = false;
    var hintShown = false;

    function msg(text, kind) {
      msgBox.textContent = text || '';
      msgBox.className = 'pz-msg' + (kind ? ' is-' + kind : '');
    }

    function draw() {
      var cells = squaresHtml(game.fen());
      var html = '';
      for (var i = 0; i < cells.length; i++) {
        var c = cells[i];
        var cls = 'pz-sq ' + (c.light ? 'is-light' : 'is-dark');
        if (sel === c.sq) cls += ' is-sel';
        if (targets.indexOf(c.sq) >= 0) cls += ' is-target';
        if (targets.indexOf(c.sq) >= 0 && c.ch) cls += ' is-capture';
        html += '<div class="' + cls + '" data-sq="' + c.sq + '">' +
          (c.ch ? pieceSvg(c.ch) : '') +
          (targets.indexOf(c.sq) >= 0 ? '<i class="pz-dot"></i>' : '') +
          '</div>';
      }
      boardHost.innerHTML = html;
    }

    function clearSel() { sel = null; targets = []; }

    function onSquare(sq) {
      if (locked || done) return;
      if (sel && targets.indexOf(sq) >= 0) { play(sel, sq); return; }
      var piece = null;
      try { piece = game.get(sq); } catch (e) { piece = null; }
      if (piece && piece.color === 'w') {
        sel = sq;
        try { targets = game.moves({ square: sq, verbose: true }).map(function (m) { return m.to; }); }
        catch (e) { targets = []; }
        click();
        msg('', '');
        draw();
        return;
      }
      if (sel) { clearSel(); draw(); }
    }

    function play(from, to) {
      var mv = null;
      try { mv = game.move({ from: from, to: to, promotion: 'q' }); } catch (e) { mv = null; }
      clearSel();
      if (!mv) { draw(); return; }
      var want = p.line[ply];
      if (norm(mv.san) !== norm(want)) {
        try { game.undo(); } catch (e) {}
        draw();
        msg('مش دي، جرّب تاني', 'bad');
        click();
        return;
      }
      ply++;
      draw();
      if (ply >= p.line.length) { success(); return; }
      /* رد الخصم من الحل */
      locked = true;
      msg('صح! كمّل…', 'ok');
      setTimeout(function () {
        var reply = p.line[ply];
        try { game.move(reply); } catch (e) {}
        ply++;
        locked = false;
        draw();
        if (ply >= p.line.length) success();
        else msg('الخصم رد بـ ' + reply + ' — دورك', 'note');
      }, 420);
    }

    function success() {
      if (done) return;
      done = true;
      var n = markSolved();
      msg('صح! 👏 — ' + p.hint, 'win');
      streakEl.textContent = streakText(n);
      if (hintBtn) hintBtn.hidden = true;
      refreshCard();
    }

    boardHost.addEventListener('click', function (e) {
      var cell = e.target && e.target.closest ? e.target.closest('[data-sq]') : null;
      if (!cell) return;
      onSquare(cell.getAttribute('data-sq'));
    });

    hintBtn.addEventListener('click', function () {
      click();
      if (hintShown) return;
      hintShown = true;
      msg(p.hint, 'note');
    });

    function close() {
      overlay.classList.remove('in');
      setTimeout(function () { if (overlay.parentNode) overlay.parentNode.removeChild(overlay); }, 200);
      document.removeEventListener('keydown', onKey);
    }
    function onKey(e) { if (e.key === 'Escape') close(); }
    overlay.querySelector('.pz-x').addEventListener('click', function () { click(); close(); });
    overlay.addEventListener('click', function (e) { if (e.target === overlay) close(); });
    document.addEventListener('keydown', onKey);

    draw();
    if (solvedToday() && !done) {
      msg('حلتها قبل كده النهاردة — جرّب تاني براحتك.', 'note');
    }
  }

  /* ---------------- التوصيل بالصفحة الرئيسية ---------------- */
  function hook() {
    if (!window.App) return;
    if (App.renderHome && !App.renderHome.__pzWrapped) {
      var origHome = App.renderHome;
      App.renderHome = function () {
        var out = origHome.apply(App, arguments);
        try { injectCard(); } catch (e) { if (window.console) console.error('puzzle', e); }
        return out;
      };
      App.renderHome.__pzWrapped = 1;
    }
    if (App.render && !App.render.__pzWrapped) {
      var origRender = App.render;
      App.render = function () {
        var out = origRender.apply(App, arguments);
        try {
          var name = (location.hash || '').replace(/^#\/?/, '').split('/')[0];
          if (!name || name === 'home') injectCard();
        } catch (e) { if (window.console) console.error('puzzle', e); }
        return out;
      };
      App.render.__pzWrapped = 1;
    }
  }

  window.DailyPuzzle = {
    count: function () { return PUZZLES.length; },
    today: function () { return todayPuzzle(); },
    forDate: function (d) { return puzzleFor(d); },
    open: function () { var p = todayPuzzle(); if (p) openPuzzle(p); },
    state: function () { return { solved: solvedToday(), streak: liveStreak() }; }
  };

  function boot() {
    hook();
    if (!location.hash || location.hash === '#/home' || location.hash === '#/') {
      try { injectCard(); } catch (e) {}
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  document.addEventListener('DOMContentLoaded', hook);
  window.addEventListener('hashchange', hook);
  setTimeout(hook, 300);
  setTimeout(boot, 600);
})();
