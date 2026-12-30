/* «الشطرنج الأعمى» و«احفظ الوضع» — صفحتين جديدتين على موقع الشطرنج.

   مفيش أي ملف قديم اتعدل. الصفحتين بيتسجلوا وقت التشغيل بلفّ
   Extras.owns / Extras.render (نفس اللي app.js بينده عليه في الراوتس)،
   وكروت الدخول بتتحط على الرئيسية بلفّ App.renderHome. لو window.App أو
   window.Extras لسه مش موجود وقت التحميل، بنعيد المحاولة بـ setTimeout.

   الرقعة نفسها هي Board الموجودة في js/board.js (يعني نفس الشكل والثيمات
   والإحداثيات)، بس بـ interactive:false — النقلات في الوضع الأعمى بتتكتب،
   وفي «احفظ الوضع» بتترتب بالدوس على المربعات. */
(function () {
  'use strict';

  var ROUTE_BLIND = 'blind';
  var ROUTE_MEM = 'posmem';
  var PREFS_KEY = 'blindPrefs';
  var BEST_KEY = 'posmemBest';
  var FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
  var AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';

  /* مستويات «احفظ الوضع»: القطع بتزيد كل مستوى */
  var MEM_LEVELS = [
    { pieces: 4, name: 'مبتدئ' },
    { pieces: 6, name: 'سهل' },
    { pieces: 8, name: 'متوسط' },
    { pieces: 10, name: 'صعب' },
    { pieces: 12, name: 'صعب أوي' },
    { pieces: 14, name: 'محترف' }
  ];

  var blind = null;   // اللعبة الشغالة في وضع الأعمى
  var mem = null;     // التدريب الشغال في «احفظ الوضع»

  /* ---------- أدوات صغيرة ---------- */
  function esc(v) {
    if (window.App && App.esc) return App.esc(String(v == null ? '' : v));
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }
  function h(html) {
    var d = document.createElement('div');
    d.innerHTML = String(html).trim();
    return d.firstElementChild;
  }
  function view() { return document.getElementById('view'); }
  function go(hash) { if (window.App) App.go(hash); }
  function toast(msg) { if (window.App && App.toast) App.toast(msg); }
  function click() { if (window.Sound && Sound.click) Sound.click(); }
  function qs(root, sel) { return root ? root.querySelector(sel) : null; }
  function routeName() {
    return (location.hash || '').replace(/^#\/?/, '').split('/')[0] || 'home';
  }
  function storeGet(k, d) {
    try { var v = window.Store ? Store.get(k) : d; return v === undefined ? d : v; } catch (e) { return d; }
  }
  function storeSet(k, v) { try { if (window.Store) Store.set(k, v); } catch (e) {} }

  function botName(l) {
    try {
      if (window.I18N && I18N.t) {
        var s = I18N.t('bot.' + l + '.name');
        if (s && s.indexOf('bot.') !== 0) return s;
      }
    } catch (e) {}
    return ['مبتدئ', 'سهل', 'متوسط', 'صعب', 'صعب أوي', 'محترف'][l - 1] || '';
  }

  /* أرقام عربية-هندية في النصوص الصغيرة (٥ ثواني، ٢ لمحة...) */
  function arNum(n) {
    var s = String(n);
    return s.replace(/[0-9]/g, function (d) { return AR_DIGITS[+d]; });
  }

  /* الإحداثيات بتترسم هنا بنفسنا بدل ما نعتمد على إعداد «الإحداثيات» في
     الموقع: في الوضع الأعمى الإحداثيات هي كل اللي اللاعب شايفه. */
  function stampCoords(b) {
    if (!b || !b.squares) return;
    for (var i = 0; i < b.squares.length; i++) {
      var sq = b.squares[i];
      var old = sq.querySelectorAll('.coord');
      for (var o = 0; o < old.length; o++) {
        if (old[o].parentNode) old[o].parentNode.removeChild(old[o]);
      }
      if (sq.querySelector('.bm-coord')) continue;
      var col = +sq.dataset.col, row = +sq.dataset.row;
      var name = b.posToSquare(col, row);
      if (!name) continue;
      if (row === 7) {
        var f = document.createElement('span');
        f.className = 'bm-coord bm-coord-file';
        f.textContent = name[0];
        sq.appendChild(f);
      }
      if (col === 0) {
        var r = document.createElement('span');
        r.className = 'bm-coord bm-coord-rank';
        r.textContent = name[1];
        sq.appendChild(r);
      }
    }
  }

  /* ٣ قطع / قطعتين / قطعة — عشان الجملة تطلع مظبوطة */
  function piecesWord(n) {
    if (n === 1) return 'قطعة';
    if (n === 2) return 'قطعتين';
    return (n >= 3 && n <= 10) ? 'قطع' : 'قطعة';
  }

  function clearMarks(b) {
    if (!b || !b.squares) return;
    for (var i = 0; i < b.squares.length; i++) {
      b.squares[i].classList.remove('pm-ok', 'pm-bad', 'pm-extra', 'sq-last');
    }
  }

  /* ---------- تنظيف الصفحتين ---------- */
  function teardown() {
    if (blind) {
      var g = blind;
      blind = null;
      if (g.peekTimer) clearTimeout(g.peekTimer);
      try { if (g.board) g.board.destroy(); } catch (e) {}
    }
    if (mem) {
      var m = mem;
      mem = null;
      if (m.tick) clearInterval(m.tick);
      if (m.hideTimer) clearTimeout(m.hideTimer);
      try { if (m.board) m.board.destroy(); } catch (e) {}
    }
  }

  /* ==================================================================
     ١) الشطرنج الأعمى
     ================================================================== */

  function blindPrefs() {
    var p = storeGet(PREFS_KEY, null);
    if (!p || typeof p !== 'object') p = {};
    return {
      level: Math.min(6, Math.max(1, +p.level || 3)),
      mode: p.mode === 'empty' ? 'empty' : 'hidden',
      peekEvery: [3, 5, 10].indexOf(+p.peekEvery) > -1 ? +p.peekEvery : 5
    };
  }
  function saveBlindPrefs(patch) {
    var p = blindPrefs();
    for (var k in patch) if (Object.prototype.hasOwnProperty.call(patch, k)) p[k] = patch[k];
    storeSet(PREFS_KEY, p);
    return p;
  }

  function renderBlind() {
    var p = blindPrefs();
    var page = h(
      '<div class="page bm-page blind-page">' +
      '  <div class="bm-head">' +
      '    <h2 class="page-title">الشطرنج الأعمى</h2>' +
      '    <p class="page-sub">العب من غير ما تشوف القطع. الرقعة بتفضل قدامك بالإحداثيات بس، ' +
      '      وانت بتكتب النقلة: <span class="bm-code">e2e4</span> أو <span class="bm-code">Nf3</span> ' +
      '      أو <span class="bm-code">O-O</span>. ولو احتجت، خد «لمحة» سريعة.</p>' +
      '  </div>' +
      '  <div class="bm-layout">' +
      '    <div class="bm-main">' +
      '      <div class="bm-boardwrap"><div class="board-host bm-board" id="bmBoard"></div></div>' +
      '      <div class="bm-status" id="bmStatus">اختار المستوى وشكل الرقعة، وبعدين ابدأ.</div>' +
      '    </div>' +
      '    <aside class="bm-side">' +
      '      <div class="bm-card" id="bmSetup">' +
      '        <div class="bm-lab">مستوى الخصم</div>' +
      '        <div class="bm-chips" id="bmLevels">' +
      [1, 2, 3, 4, 5, 6].map(function (l) {
        return '<button type="button" class="chip' + (l === p.level ? ' on' : '') + '" data-lv="' + l + '">' +
          arNum(l) + ' · ' + esc(botName(l)) + '</button>';
      }).join('') +
      '        </div>' +
      '        <div class="bm-lab">شكل الرقعة</div>' +
      '        <div class="bm-chips" id="bmModes">' +
      '          <button type="button" class="chip' + (p.mode === 'hidden' ? ' on' : '') + '" data-mode="hidden">القطع مختفية</button>' +
      '          <button type="button" class="chip' + (p.mode === 'empty' ? ' on' : '') + '" data-mode="empty">رقعة فاضية</button>' +
      '        </div>' +
      '        <div class="bm-lab">اللمحة</div>' +
      '        <div class="bm-chips" id="bmPeeks">' +
      [3, 5, 10].map(function (n) {
        return '<button type="button" class="chip' + (n === p.peekEvery ? ' on' : '') + '" data-peek="' + n + '">كل ' + arNum(n) + ' نقلات</button>';
      }).join('') +
      '        </div>' +
      '        <button type="button" class="btn primary bm-start" id="bmStart">ابدأ اللعب</button>' +
      '        <div class="bm-note">القطع مختفية = الرقعة بتفضل زي ما هي والقطع مستخبية. رقعة فاضية = مفيش قطع خالص، ' +
      '          ومربعات آخر نقلة بس اللي بتنوّر.</div>' +
      '      </div>' +
      '      <div class="bm-card bm-off" id="bmPlay">' +
      '        <form class="bm-form" id="bmForm" autocomplete="off">' +
      '          <input id="bmInput" class="bm-input" type="text" dir="ltr" inputmode="text" ' +
      '            autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="e2e4" ' +
      '            aria-label="النقلة" maxlength="10">' +
      '          <button type="submit" class="btn primary" id="bmSend">العب</button>' +
      '        </form>' +
      '        <div class="bm-hintline" id="bmHint">اكتب النقلة زي e2e4، أو Nf3، أو e7e8q للترقية.</div>' +
      '        <div class="bm-actions">' +
      '          <button type="button" class="btn" id="bmPeek">لمحة</button>' +
      '          <button type="button" class="btn" id="bmUndo">تراجع</button>' +
      '          <button type="button" class="btn ghost" id="bmResign">استسلم</button>' +
      '        </div>' +
      '      </div>' +
      '      <div class="bm-card bm-logcard" id="bmLogCard">' +
      '        <div class="bm-lab">النقلات</div>' +
      '        <div class="bm-log" id="bmLog"><span class="bm-muted">لسه مفيش نقلات.</span></div>' +
      '      </div>' +
      '    </aside>' +
      '  </div>' +
      '</div>');

    view().appendChild(page);

    var g = {
      board: null,
      chess: null,
      level: p.level,
      mode: p.mode,
      peekEvery: p.peekEvery,
      yourMoves: 0,
      used: 0,
      thinking: false,
      over: false,
      peekTimer: null,
      revealing: false,
      ui: {
        page: page,
        host: qs(page, '#bmBoard'),
        status: qs(page, '#bmStatus'),
        setup: qs(page, '#bmSetup'),
        play: qs(page, '#bmPlay'),
        form: qs(page, '#bmForm'),
        input: qs(page, '#bmInput'),
        send: qs(page, '#bmSend'),
        hint: qs(page, '#bmHint'),
        peek: qs(page, '#bmPeek'),
        undo: qs(page, '#bmUndo'),
        resign: qs(page, '#bmResign'),
        log: qs(page, '#bmLog'),
        levels: qs(page, '#bmLevels'),
        modes: qs(page, '#bmModes'),
        peeks: qs(page, '#bmPeeks')
      }
    };
    blind = g;

    g.board = new Board(g.ui.host, { interactive: false, orientation: 'w' });
    g.board.host.classList.add('bm-blind');
    stampCoords(g.board);

    function chipRow(row, attr, apply) {
      if (!row) return;
      row.addEventListener('click', function (e) {
        var b = e.target.closest ? e.target.closest('[data-' + attr + ']') : null;
        if (!b || !row.contains(b)) return;
        click();
        var val = b.getAttribute('data-' + attr);
        Array.prototype.forEach.call(row.children, function (c) { c.classList.toggle('on', c === b); });
        apply(val);
      });
    }
    chipRow(g.ui.levels, 'lv', function (v) {
      g.level = +v || 3;
      saveBlindPrefs({ level: g.level });
    });
    chipRow(g.ui.modes, 'mode', function (v) {
      g.mode = v === 'empty' ? 'empty' : 'hidden';
      saveBlindPrefs({ mode: g.mode });
      if (g.chess && !g.over) blindPaint(g, false);
    });
    chipRow(g.ui.peeks, 'peek', function (v) {
      g.peekEvery = +v || 5;
      saveBlindPrefs({ peekEvery: g.peekEvery });
      blindPeekButton(g);
    });

    qs(page, '#bmStart').addEventListener('click', function () {
      click();
      blindStart(g);
    });
    g.ui.form.addEventListener('submit', function (e) {
      e.preventDefault();
      blindSubmit(g, g.ui.input.value);
    });
    g.ui.peek.addEventListener('click', function () { blindPeek(g); });
    g.ui.undo.addEventListener('click', function () { blindUndo(g); });
    g.ui.resign.addEventListener('click', function () { blindResign(g); });
  }

  function blindStart(g) {
    teardownKeepBoard(g);
    g.chess = new Chess();
    g.yourMoves = 0;
    g.used = 0;
    g.thinking = false;
    g.over = false;
    g.revealing = false;
    g.ui.setup.classList.add('bm-off');
    g.ui.play.classList.remove('bm-off');
    var stale = qs(g.ui.play, '.bm-endactions');
    if (stale) stale.remove();
    g.ui.input.value = '';
    g.ui.input.disabled = false;
    g.ui.send.disabled = false;
    g.ui.hint.textContent = 'اكتب النقلة زي e2e4، أو Nf3، أو e7e8q للترقية.';
    blindPaint(g, false);
    blindLog(g);
    blindPeekButton(g);
    blindStatus(g, 'دورك — اكتب النقلة.');
    if (window.innerWidth > 720) {
      try { g.ui.input.focus(); } catch (e) {}
    }
  }

  /* اللعبة نفسها بتفضل، بس بنلغي أي مؤقت شغال (لمحة أو تفكير) */
  function teardownKeepBoard(g) {
    if (g.peekTimer) { clearTimeout(g.peekTimer); g.peekTimer = null; }
    g.revealing = false;
  }

  function blindPaint(g, reveal) {
    var b = g.board;
    if (!b || !g.chess) return;
    var showPieces = reveal || g.mode === 'hidden';
    if (showPieces) {
      b.setPosition(g.chess);
    } else {
      b.pieceLayer.innerHTML = '';
      b.pieces = {};
      b.clearSelection();
    }
    b.host.classList.toggle('bm-blind', !reveal && g.mode === 'hidden');
    b.host.classList.toggle('bm-empty', g.mode === 'empty');
    clearMarks(b);
    var hist = g.chess.history({ verbose: true });
    if (hist.length && g.mode === 'hidden' && !reveal) {
      var last = hist[hist.length - 1];
      b.highlightLast(last.from, last.to);
    }
    stampCoords(b);
  }

  function blindStatus(g, text, kind) {
    if (blind !== g) return;
    var el = g.ui.status;
    if (!el) return;
    el.textContent = text;
    el.className = 'bm-status' + (kind ? ' ' + kind : '');
  }

  function blindLog(g) {
    var el = g.ui.log;
    if (!el || !g.chess) return;
    var hist = g.chess.history();
    if (!hist.length) {
      el.innerHTML = '<span class="bm-muted">لسه مفيش نقلات.</span>';
      return;
    }
    var rows = [];
    for (var i = 0; i < hist.length; i += 2) {
      rows.push('<div class="bm-logrow"><span class="bm-num">' + arNum(i / 2 + 1) + '.</span>' +
        '<span class="bm-san">' + esc(hist[i]) + '</span>' +
        '<span class="bm-san">' + esc(hist[i + 1] || '') + '</span></div>');
    }
    el.innerHTML = rows.join('');
    el.scrollTop = el.scrollHeight;
  }

  function blindPeekButton(g) {
    var btn = g.ui.peek;
    if (!btn) return;
    var left = blindPeekLeft(g);
    btn.textContent = 'لمحة (' + arNum(left) + ')';
    btn.disabled = left <= 0 || g.over || g.revealing;
  }

  function blindPeekLeft(g) {
    var earned = 1 + Math.floor(g.yourMoves / Math.max(1, g.peekEvery));
    return Math.max(0, earned - g.used);
  }

  function blindPeek(g) {
    if (blind !== g || g.over || g.revealing) return;
    if (blindPeekLeft(g) <= 0) {
      blindStatus(g, 'اللمحة الجاية بعد ' + arNum(Math.max(1, g.peekEvery - (g.yourMoves % g.peekEvery))) + ' نقلة.', 'warn');
      return;
    }
    click();
    g.used++;
    g.revealing = true;
    blindPeekButton(g);
    blindPaint(g, true);
    blindStatus(g, 'لمحة! بص بسرعة — القطع هتختفي تاني.', 'peek');
    if (g.peekTimer) clearTimeout(g.peekTimer);
    g.peekTimer = setTimeout(function () {
      g.peekTimer = null;
      if (blind !== g) return;
      g.revealing = false;
      blindPaint(g, false);
      blindPeekButton(g);
      if (!g.over) blindStatus(g, g.thinking ? 'الخصم بيفكر…' : 'دورك — اكتب النقلة.');
    }, 2200);
  }

  /* قبول e2e4 / e2 e4 / e2-e4 / e7e8q / e7e8=Q */
  function parseUci(raw) {
    var t = String(raw == null ? '' : raw).trim().toLowerCase();
    t = t.replace(/[٠-٩]/g, function (d) { return String(AR_DIGITS.indexOf(d)); });
    t = t.replace(/[\s\-–—_=]+/g, '');
    var m = /^([a-h][1-8])([a-h][1-8])([qrbn])?$/.exec(t);
    if (m) return { from: m[1], to: m[2], promotion: m[3] || null };
    return null;
  }

  function legalMove(g, from, to, promo) {
    var ms = g.chess.moves({ verbose: true });
    var any = null;
    for (var i = 0; i < ms.length; i++) {
      var m = ms[i];
      if (m.from !== from || m.to !== to) continue;
      if (!promo) {
        if (m.promotion === 'q') return m;
        if (!any) any = m;
        continue;
      }
      if (m.promotion === promo) return m;
    }
    return any;
  }

  function blindSubmit(g, raw) {
    if (blind !== g || g.over) return;
    var text = String(raw == null ? '' : raw).trim();
    if (!text) return;
    if (g.thinking) { blindStatus(g, 'استنى الخصم يخلص نقلته.', 'warn'); return; }

    var mv = null;
    var uci = parseUci(text);
    if (uci) {
      mv = legalMove(g, uci.from, uci.to, uci.promotion);
      if (!mv) {
        g.board.flashIllegal();
        blindStatus(g, 'النقلة ' + text + ' مش قانونية — جرب تاني.', 'warn');
        return;
      }
    } else {
      /* صيغة الشطرنج العادية: Nf3، exd5، O-O */
      var san = text.replace(/0-0-0/g, 'O-O-O').replace(/0-0/g, 'O-O');
      var tries = [san, san.charAt(0).toUpperCase() + san.slice(1)];
      for (var i = 0; i < tries.length && !mv; i++) {
        var probe = new Chess(g.chess.fen());
        var res = null;
        try { res = probe.move(tries[i]); } catch (e) { res = null; }
        if (res) {
          mv = legalMove(g, res.from, res.to, res.promotion || null);
        }
      }
      if (!mv) {
        g.board.flashIllegal();
        blindStatus(g, 'مش فاهم النقلة دي. اكتبها زي e2e4 أو Nf3.', 'warn');
        return;
      }
    }

    var played = null;
    try {
      played = g.chess.move({ from: mv.from, to: mv.to, promotion: mv.promotion || undefined });
    } catch (e) {
      played = null;
    }
    if (!played) {
      g.board.flashIllegal();
      blindStatus(g, 'النقلة مش قانونية — جرب تاني.', 'warn');
      return;
    }

    g.yourMoves++;
    g.ui.input.value = '';
    blindPaint(g, false);
    blindLog(g);
    blindPeekButton(g);

    if (blindCheckEnd(g)) return;
    blindStatus(g, 'الخصم بيفكر…', 'think');
    g.thinking = true;
    g.ui.input.disabled = true;
    g.ui.send.disabled = true;
    blindBot(g);
  }

  function blindBot(g) {
    var fen = g.chess.fen();
    var level = g.level;
    var randomMove = function () {
      var ms = g.chess.moves({ verbose: true });
      return ms.length ? ms[Math.floor(Math.random() * ms.length)] : null;
    };
    var ask;
    if (window.Engine && Engine.getMove) {
      ask = Engine.getMove({
        fen: fen,
        level: level,
        randomFn: Math.random,
        randomMove: randomMove
      });
    } else {
      ask = Promise.resolve(randomMove());
    }
    ask.then(function (mv) {
      if (blind !== g || g.over) return;
      var done = null;
      if (mv && mv.from && mv.to) {
        try { done = g.chess.move({ from: mv.from, to: mv.to, promotion: mv.promotion || 'q' }); } catch (e) { done = null; }
      }
      if (!done) {
        var fallback = randomMove();
        if (fallback) {
          try { done = g.chess.move({ from: fallback.from, to: fallback.to, promotion: fallback.promotion }); } catch (e2) { done = null; }
        }
      }
      g.thinking = false;
      g.ui.input.disabled = false;
      g.ui.send.disabled = false;
      if (!done) { blindStatus(g, 'الخصم مش قادر يلعب — جرب لعبة جديدة.', 'warn'); return; }
      blindPaint(g, false);
      blindLog(g);
      if (blindCheckEnd(g)) return;
      var san = done.san || (done.from + done.to);
      var extra = g.chess.inCheck && g.chess.inCheck() ? ' — وكش عليك!' : '';
      blindStatus(g, 'الخصم لعب ' + san + extra + ' · دورك.');
      blindPeekButton(g);
      if (window.innerWidth > 720) { try { g.ui.input.focus(); } catch (e) {} }
    }).catch(function () {
      if (blind !== g) return;
      g.thinking = false;
      g.ui.input.disabled = false;
      g.ui.send.disabled = false;
      blindStatus(g, 'حصلت مشكلة في المحرك — جرب تاني أو غيّر المستوى.', 'warn');
    });
  }

  function blindCheckEnd(g) {
    var c = g.chess;
    var over = false;
    try { over = c.isGameOver(); } catch (e) { over = false; }
    if (!over) return false;
    g.over = true;
    g.thinking = false;
    g.ui.input.disabled = true;
    g.ui.send.disabled = true;
    blindPeekButton(g);

    var text = 'خلصت.';
    var kind = 'end';
    try {
      if (c.isCheckmate()) {
        if (c.turn() === 'w') { text = 'كش مات — خسرت. الرقعة كانت أصعب من الذاكرة!'; kind = 'lose'; }
        else { text = 'كش مات — كسبت من غير ما تشوف ولا قطعة!'; kind = 'win'; }
      } else if (c.isStalemate()) { text = 'تعادل — مفيش نقلات قانونية.'; }
      else if (c.isThreefoldRepetition()) { text = 'تعادل — نفس الوضع اتكرر ٣ مرات.'; }
      else if (c.isInsufficientMaterial()) { text = 'تعادل — مفيش قطع كفاية للمات.'; }
      else if (c.isDraw()) { text = 'تعادل.'; }
    } catch (e) {}

    blindStatus(g, text, kind);
    blindEndActions(g);
    return true;
  }

  /* أزرار آخر اللعبة: لعبة جديدة / غيّر المستوى / الرئيسية */
  function blindEndActions(g) {
    if (blind !== g) return;
    var oldBox = qs(g.ui.play, '.bm-endactions');
    if (oldBox) oldBox.remove();
    var actions = h('<div class="bm-endactions">' +
      '<button type="button" class="btn primary" id="bmAgain">لعبة جديدة</button>' +
      '<button type="button" class="btn" id="bmChange">غيّر المستوى</button>' +
      '<button type="button" class="btn ghost" id="bmHome">الرئيسية</button></div>');
    g.ui.play.appendChild(actions);
    qs(actions, '#bmAgain').addEventListener('click', function () { click(); actions.remove(); blindStart(g); });
    qs(actions, '#bmChange').addEventListener('click', function () {
      click();
      actions.remove();
      g.over = false;
      g.ui.play.classList.add('bm-off');
      g.ui.setup.classList.remove('bm-off');
      g.ui.host.classList.add('bm-blind');
      g.board.pieceLayer.innerHTML = '';
      g.board.pieces = {};
      blindStatus(g, 'اختار المستوى وشكل الرقعة، وبعدين ابدأ.');
    });
    qs(actions, '#bmHome').addEventListener('click', function () { click(); go('#/home'); });
  }

  function blindUndo(g) {
    if (blind !== g || !g.chess) return;
    if (!g.chess.history().length) { blindStatus(g, 'مفيش نقلات تترجع.', 'warn'); return; }
    if (g.thinking) { blindStatus(g, 'استنى الخصم يخلص نقلته الأول.', 'warn'); return; }
    click();
    var plies = g.chess.turn() === 'w' ? 2 : 1;
    for (var i = 0; i < plies; i++) {
      if (!g.chess.history().length) break;
      try { g.chess.undo(); } catch (e) {}
    }
    g.yourMoves = Math.max(0, Math.ceil(g.chess.history().length / 2));
    g.over = false;
    g.ui.input.disabled = false;
    g.ui.send.disabled = false;
    blindPaint(g, false);
    blindLog(g);
    blindPeekButton(g);
    blindStatus(g, 'رجعت نقلة لورا — دورك.');
  }

  function blindResign(g) {
    if (blind !== g || g.over) return;
    click();
    g.over = true;
    g.thinking = false;
    g.ui.input.disabled = true;
    g.ui.send.disabled = true;
    blindStatus(g, 'استسلمت. مفيش حاجة تتفضح — الذاكرة بتتحسن باللعب.', 'lose');
    blindPeekButton(g);
    blindEndActions(g);
  }

  /* ==================================================================
     ٢) احفظ الوضع
     ================================================================== */

  function memBestAll() {
    var v = storeGet(BEST_KEY, null);
    return (v && typeof v === 'object') ? v : {};
  }
  function memBest(level) {
    var b = memBestAll()[level];
    return b && typeof b.ok === 'number' ? b : null;
  }
  function memSaveBest(level, ok, total) {
    var all = memBestAll();
    var cur = all[level];
    if (!cur || ok > cur.ok) {
      all[level] = { ok: ok, total: total };
      storeSet(BEST_KEY, all);
      return true;
    }
    return false;
  }

  function renderMem() {
    var prefs = storeGet('posmemPrefs', null) || {};
    var level = Math.min(MEM_LEVELS.length, Math.max(1, +prefs.level || 1));
    var sec = (+prefs.sec === 5) ? 5 : 10;

    var page = h(
      '<div class="page bm-page mem-page">' +
      '  <div class="bm-head">' +
      '    <h2 class="page-title">احفظ الوضع</h2>' +
      '    <p class="page-sub">هنوريك وضع لثواني قليلة، بعدها الرقعة تفضى وانت تعيد ترتيب القطع من لوحة القطع. ' +
      '      النتيجة بتقولك كام قطعة صح وكام مربع غلط.</p>' +
      '  </div>' +
      '  <div class="bm-layout">' +
      '    <div class="bm-main">' +
      '      <div class="bm-boardwrap"><div class="board-host bm-board" id="pmBoard"></div>' +
      '        <div class="bm-badge bm-off" id="pmBadge">٥</div></div>' +
      '      <div class="bm-status" id="pmStatus">اختار المستوى ومدة العرض، وبعدين ابدأ.</div>' +
      '    </div>' +
      '    <aside class="bm-side">' +
      '      <div class="bm-card" id="pmSetup">' +
      '        <div class="bm-lab">المستوى</div>' +
      '        <div class="bm-chips" id="pmLevels">' +
      MEM_LEVELS.map(function (lv, i) {
        return '<button type="button" class="chip' + ((i + 1) === level ? ' on' : '') + '" data-lv="' + (i + 1) + '">' +
          arNum(i + 1) + ' · ' + esc(lv.name) + ' (' + arNum(lv.pieces) + ' قطع)</button>';
      }).join('') +
      '        </div>' +
      '        <div class="bm-lab">مدة العرض</div>' +
      '        <div class="bm-chips" id="pmTimes">' +
      '          <button type="button" class="chip' + (sec === 5 ? ' on' : '') + '" data-sec="5">٥ ثواني</button>' +
      '          <button type="button" class="chip' + (sec === 10 ? ' on' : '') + '" data-sec="10">١٠ ثواني</button>' +
      '        </div>' +
      '        <div class="bm-best" id="pmBest"></div>' +
      '        <button type="button" class="btn primary bm-start" id="pmStart">ابدأ</button>' +
      '      </div>' +
      '      <div class="bm-card bm-off" id="pmPlay">' +
      '        <div class="bm-lab">لوحة القطع</div>' +
      '        <div class="bm-palette" id="pmPalette"></div>' +
      '        <div class="bm-actions">' +
      '          <button type="button" class="btn" id="pmHide">خبّي دلوقتي</button>' +
      '          <button type="button" class="btn ghost" id="pmClear">فضّي الرقعة</button>' +
      '          <button type="button" class="btn primary" id="pmSubmit">صحّح</button>' +
      '        </div>' +
      '      </div>' +
      '      <div class="bm-card bm-off" id="pmResult"></div>' +
      '    </aside>' +
      '  </div>' +
      '</div>');

    view().appendChild(page);

    var m = {
      board: null,
      level: level,
      sec: sec,
      phase: 'idle',
      target: {},
      answer: {},
      selected: { type: 'q', color: 'w' },
      tick: null,
      endAt: 0,
      ui: {
        page: page,
        host: qs(page, '#pmBoard'),
        badge: qs(page, '#pmBadge'),
        status: qs(page, '#pmStatus'),
        setup: qs(page, '#pmSetup'),
        play: qs(page, '#pmPlay'),
        palette: qs(page, '#pmPalette'),
        best: qs(page, '#pmBest'),
        result: qs(page, '#pmResult'),
        levels: qs(page, '#pmLevels'),
        times: qs(page, '#pmTimes')
      }
    };
    mem = m;

    m.board = new Board(m.ui.host, { interactive: false, orientation: 'w' });
    stampCoords(m.board);

    /* لوحة القطع: الأبيض فوق والأسود تحت + ممحاة */
    var paletteHtml = '';
    ['w', 'b'].forEach(function (color) {
      ['k', 'q', 'r', 'b', 'n', 'p'].forEach(function (type) {
        paletteHtml += '<button type="button" class="bm-pal' +
          (m.selected.color === color && m.selected.type === type ? ' on' : '') +
          '" data-color="' + color + '" data-type="' + type + '" aria-label="' + color + type + '">' +
          '<span class="bm-pc pc-' + color + '"><svg viewBox="0 0 45 45" aria-hidden="true">' +
          (window.PIECE_SVG ? (window.PIECE_SVG[color + type.toUpperCase()] || '') : '') +
          '</svg></span></button>';
      });
    });
    paletteHtml += '<button type="button" class="bm-pal bm-pal-erase" data-color="" data-type="erase" aria-label="ممحاة">' +
      '<span class="bm-erase">⌫</span></button>';
    m.ui.palette.innerHTML = paletteHtml;

    m.ui.palette.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('.bm-pal') : null;
      if (!b) return;
      click();
      var type = b.getAttribute('data-type');
      if (type === 'erase') {
        m.selected = { type: 'erase', color: '' };
      } else {
        m.selected = { type: type, color: b.getAttribute('data-color') };
      }
      Array.prototype.forEach.call(m.ui.palette.children, function (c) { c.classList.toggle('on', c === b); });
    });

    m.board.grid.addEventListener('click', function (e) {
      var sqEl = e.target.closest ? e.target.closest('.sq') : null;
      if (!sqEl || !m.board.grid.contains(sqEl)) return;
      var sq = m.board.posToSquare(+sqEl.dataset.col, +sqEl.dataset.row);
      if (sq) memPlace(m, sq);
    });

    if (m.ui.levels) {
      m.ui.levels.addEventListener('click', function (e) {
        var b = e.target.closest ? e.target.closest('[data-lv]') : null;
        if (!b) return;
        click();
        m.level = +b.getAttribute('data-lv') || 1;
        Array.prototype.forEach.call(m.ui.levels.children, function (c) { c.classList.toggle('on', c === b); });
        storeSet('posmemPrefs', { level: m.level, sec: m.sec });
        memBestLine(m);
      });
    }
    if (m.ui.times) {
      m.ui.times.addEventListener('click', function (e) {
        var b = e.target.closest ? e.target.closest('[data-sec]') : null;
        if (!b) return;
        click();
        m.sec = (+b.getAttribute('data-sec') === 5) ? 5 : 10;
        Array.prototype.forEach.call(m.ui.times.children, function (c) { c.classList.toggle('on', c === b); });
        storeSet('posmemPrefs', { level: m.level, sec: m.sec });
      });
    }

    qs(page, '#pmStart').addEventListener('click', function () { click(); memStart(m); });
    qs(page, '#pmHide').addEventListener('click', function () { if (m.phase === 'show') { click(); memHide(m); } });
    qs(page, '#pmClear').addEventListener('click', function () {
      if (m.phase !== 'place') return;
      click();
      m.answer = {};
      memDraw(m, {});
      memStatus(m, 'الرقعة فضيت — ابدأ ترتيب من جديد.');
    });
    qs(page, '#pmSubmit').addEventListener('click', function () { memSubmit(m); });

    memBestLine(m);
    memStatus(m, 'اختار المستوى ومدة العرض، وبعدين ابدأ.');
  }

  function memBestLine(m) {
    if (!m.ui.best) return;
    var b = memBest(m.level);
    m.ui.best.innerHTML = b
      ? 'أحسن نتيجة على المستوى ده: <b>' + arNum(b.ok) + ' / ' + arNum(b.total) + '</b>'
      : 'لسه مفيش نتيجة على المستوى ده.';
  }

  function memStatus(m, text, kind) {
    if (mem !== m || !m.ui.status) return;
    m.ui.status.textContent = text;
    m.ui.status.className = 'bm-status' + (kind ? ' ' + kind : '');
  }

  function memDraw(m, map) {
    var b = m.board;
    if (!b) return;
    var keys = Object.keys(b.pieces);
    for (var i = 0; i < keys.length; i++) b.remove(keys[i], false);
    b.pieceLayer.innerHTML = '';
    b.pieces = {};
    Object.keys(map || {}).forEach(function (sq) {
      var p = map[sq];
      b.place(sq, p.type, p.color, false);
    });
    clearMarks(b);
    stampCoords(b);
  }

  /* وضع عشوائي: ملك لكل لون (مش متجاورين) وباقي القطع متنوعة، والعساكر
     مش على الصفين الأخيرين — عشان الوضع يبان طبيعي مش عبيط. */
  function makePosition(count) {
    var wanted = [{ type: 'k', color: 'w' }, { type: 'k', color: 'b' }];
    var pool = ['q', 'r', 'b', 'n', 'p'];
    for (var i = 2; i < count; i++) {
      wanted.push({
        type: pool[Math.floor(Math.random() * pool.length)],
        color: Math.random() < 0.5 ? 'w' : 'b'
      });
    }
    var map = {};
    var kings = [];

    function kingNextTo(sq) {
      var f = FILES.indexOf(sq[0]), r = +sq[1];
      for (var k = 0; k < kings.length; k++) {
        var kf = FILES.indexOf(kings[k][0]), kr = +kings[k][1];
        if (Math.abs(kf - f) <= 1 && Math.abs(kr - r) <= 1) return true;
      }
      return false;
    }

    wanted.forEach(function (p) {
      for (var tries = 0; tries < 400; tries++) {
        var f = Math.floor(Math.random() * 8);
        var rank = Math.floor(Math.random() * 8) + 1;
        var sq = FILES[f] + rank;
        if (map[sq]) continue;
        if (p.type === 'p' && (rank === 1 || rank === 8)) continue;
        if (p.type === 'k' && kingNextTo(sq)) continue;
        map[sq] = { type: p.type, color: p.color };
        if (p.type === 'k') kings.push(sq);
        return;
      }
    });
    return map;
  }

  function memStart(m) {
    if (mem !== m) return;
    if (m.tick) { clearInterval(m.tick); m.tick = null; }
    m.phase = 'show';
    m.answer = {};
    m.target = makePosition(MEM_LEVELS[m.level - 1].pieces);
    m.endAt = Date.now() + m.sec * 1000;
    m.ui.setup.classList.add('bm-off');
    m.ui.result.classList.add('bm-off');
    m.ui.result.innerHTML = '';
    m.ui.play.classList.remove('bm-off');
    m.ui.badge.classList.remove('bm-off');
    qs(m.ui.page, '#pmHide').classList.remove('bm-off');
    qs(m.ui.page, '#pmSubmit').disabled = true;
    memDraw(m, m.target);
    memBadge(m, m.sec);
    memStatus(m, 'احفظ الوضع… ' + arNum(m.sec) + ' ثواني وهيتخبى.', 'show');
    m.tick = setInterval(function () { memTick(m); }, 100);
  }

  function memBadge(m, left) {
    if (!m.ui.badge) return;
    m.ui.badge.textContent = arNum(Math.max(0, Math.ceil(left)));
    m.ui.badge.classList.toggle('bm-badge-low', left <= 3);
  }

  function memTick(m) {
    if (mem !== m || m.phase !== 'show') return;
    var left = (m.endAt - Date.now()) / 1000;
    memBadge(m, left);
    if (left <= 0) memHide(m);
  }

  function memHide(m) {
    if (mem !== m || m.phase !== 'show') return;
    if (m.tick) { clearInterval(m.tick); m.tick = null; }
    m.phase = 'place';
    m.ui.badge.classList.add('bm-off');
    qs(m.ui.page, '#pmHide').classList.add('bm-off');
    qs(m.ui.page, '#pmSubmit').disabled = false;
    memDraw(m, m.answer);
    var total = Object.keys(m.target).length;
    memStatus(m, 'دورك: ركّب ' + arNum(total) + ' ' + piecesWord(total) + ' على الرقعة. اختار قطعة من اللوحة ودوس على المربع.', 'place');
  }

  function memPlace(m, sq) {
    if (mem !== m || m.phase !== 'place') return;
    if (m.selected.type === 'erase') {
      if (!m.answer[sq]) return;
      delete m.answer[sq];
      m.board.remove(sq, false);
      click();
      return;
    }
    var cur = m.answer[sq];
    if (cur && cur.type === m.selected.type && cur.color === m.selected.color) {
      /* نفس القطعة تاني = شيلها */
      delete m.answer[sq];
      m.board.remove(sq, false);
      click();
      return;
    }
    m.answer[sq] = { type: m.selected.type, color: m.selected.color };
    m.board.remove(sq, false);
    m.board.place(sq, m.selected.type, m.selected.color, false);
    stampCoords(m.board);
    click();
  }

  function memSubmit(m) {
    if (mem !== m || m.phase !== 'place') return;
    var target = m.target, answer = m.answer;
    var total = Object.keys(target).length;
    var ok = 0, wrong = 0, miss = 0, extra = 0;

    Object.keys(target).forEach(function (sq) {
      var a = answer[sq];
      var t = target[sq];
      if (!a) { miss++; return; }
      if (a.type === t.type && a.color === t.color) ok++;
      else wrong++;
    });
    Object.keys(answer).forEach(function (sq) { if (!target[sq]) extra++; });

    var bad = wrong + extra;
    m.phase = 'done';
    if (m.tick) { clearInterval(m.tick); m.tick = null; }
    m.ui.badge.classList.add('bm-off');
    qs(m.ui.page, '#pmHide').classList.add('bm-off');
    qs(m.ui.page, '#pmSubmit').disabled = true;
    m.ui.play.classList.add('bm-off');

    /* نعرض الوضع الصح، ونعلّم المربعات: أخضر = انت جبته صح، أحمر = غلط */
    memDraw(m, target);
    Object.keys(target).forEach(function (sq) {
      var el = m.board.squareEl(sq);
      if (!el) return;
      var a = answer[sq];
      var t = target[sq];
      if (a && a.type === t.type && a.color === t.color) el.classList.add('pm-ok');
      else if (a) el.classList.add('pm-bad');
      else el.classList.add('pm-miss');
    });
    Object.keys(answer).forEach(function (sq) {
      if (target[sq]) return;
      var a = answer[sq];
      m.board.remove(sq, false);
      m.board.place(sq, a.type, a.color, false);
      var el = m.board.squareEl(sq);
      if (el) el.classList.add('pm-extra');
    });

    var isBest = ok > 0 ? memSaveBest(m.level, ok, total) : false;
    var next = Math.min(MEM_LEVELS.length, m.level + 1);
    var nextLocked = m.level >= MEM_LEVELS.length;

    m.ui.result.innerHTML =
      '<div class="bm-lab">النتيجة</div>' +
      '<div class="bm-score">' +
      '  <span class="bm-score-big">' + arNum(ok) + ' / ' + arNum(total) + '</span>' +
      '  <span class="bm-score-lab">قطعة صح</span>' +
      '</div>' +
      '<div class="bm-score-rows">' +
      '  <div class="bm-score-row"><span>مربعات غلط</span><b class="' + (bad ? 'bm-bad-t' : 'bm-ok-t') + '">' + arNum(bad) + '</b></div>' +
      '  <div class="bm-score-row"><span>مربعات ناقصة</span><b>' + arNum(miss) + '</b></div>' +
      '  <div class="bm-legend">' +
      '    <span class="bm-lg bm-lg-ok">صح</span>' +
      '    <span class="bm-lg bm-lg-bad">غلط</span>' +
      '    <span class="bm-lg bm-lg-miss">ناقص</span>' +
      '  </div>' +
      (isBest ? '  <div class="bm-newbest">أحسن نتيجة ليك على المستوى ده 👏</div>' : '') +
      '</div>' +
      '<div class="bm-actions">' +
      '  <button type="button" class="btn primary" id="pmAgain">جرّب تاني</button>' +
      (nextLocked ? '' : '  <button type="button" class="btn" id="pmNext">المستوى ' + arNum(next) + '</button>') +
      '  <button type="button" class="btn ghost" id="pmChange">غيّر الإعداد</button>' +
      '</div>';

    m.ui.result.classList.remove('bm-off');
    qs(m.ui.result, '#pmAgain').addEventListener('click', function () { click(); memStart(m); });
    var nextBtn = qs(m.ui.result, '#pmNext');
    if (nextBtn) nextBtn.addEventListener('click', function () {
      click();
      m.level = next;
      storeSet('posmemPrefs', { level: m.level, sec: m.sec });
      Array.prototype.forEach.call(m.ui.levels.children, function (c) {
        c.classList.toggle('on', +c.getAttribute('data-lv') === m.level);
      });
      memBestLine(m);
      memStart(m);
    });
    qs(m.ui.result, '#pmChange').addEventListener('click', function () {
      click();
      m.phase = 'idle';
      m.ui.result.classList.add('bm-off');
      m.ui.play.classList.add('bm-off');
      m.ui.setup.classList.remove('bm-off');
      memDraw(m, {});
      memBestLine(m);
      memStatus(m, 'اختار المستوى ومدة العرض، وبعدين ابدأ.');
    });

    var line = 'صح ' + arNum(ok) + ' من ' + arNum(total) + ' · مربعات غلط ' + arNum(bad) + ' · ناقص ' + arNum(miss);
    memStatus(m, line, ok === total ? 'win' : (ok >= total / 2 ? 'mid' : 'lose'));
  }

  /* ==================================================================
     التوصيل بالموقع (من غير تعديل أي ملف قديم)
     ================================================================== */

  function homeCards() {
    var home = qs(document, '#view .page.home');
    if (!home || qs(home, '.bm-home')) return;
    var secs = home.querySelectorAll('section.modes');
    var last = secs.length ? secs[secs.length - 1] : null;
    var sec = document.createElement('section');
    sec.className = 'modes bm-home';
    sec.innerHTML =
      '<button class="mode-card" data-bm-go="#/' + ROUTE_BLIND + '">' +
      '  <span class="mode-glyph">◑</span>' +
      '  <span class="mode-title">الشطرنج الأعمى</span>' +
      '  <span class="mode-desc">العب من غير ما تشوف القطع، واكتب النقلة بالإحداثيات</span>' +
      '</button>' +
      '<button class="mode-card" data-bm-go="#/' + ROUTE_MEM + '">' +
      '  <span class="mode-glyph">▣</span>' +
      '  <span class="mode-title">احفظ الوضع</span>' +
      '  <span class="mode-desc">شوف الوضع ثواني، وبعدها رتّب القطع من الذاكرة</span>' +
      '</button>';
    if (last && last.parentNode) last.parentNode.insertBefore(sec, last.nextSibling);
    else home.appendChild(sec);
    sec.querySelectorAll('[data-bm-go]').forEach(function (b) {
      b.addEventListener('click', function () {
        if (window.Sound && Sound.click) Sound.click();
        go(b.getAttribute('data-bm-go'));
      });
    });
  }

  function onHash() {
    var n = routeName();
    if (n !== ROUTE_BLIND && n !== ROUTE_MEM) teardown();
  }

  function hook() {
    if (window.App.__bmHooked) return;
    window.App.__bmHooked = true;

    var owns = window.Extras.owns;
    window.Extras.owns = function (name) {
      if (name === ROUTE_BLIND || name === ROUTE_MEM) return true;
      return owns.apply(this, arguments);
    };

    var render = window.Extras.render;
    window.Extras.render = function (name, parts) {
      if (name === ROUTE_BLIND) { teardown(); renderBlind(); return; }
      if (name === ROUTE_MEM) { teardown(); renderMem(); return; }
      return render.apply(this, arguments);
    };

    var renderHome = window.App.renderHome;
    window.App.renderHome = function () {
      var out = renderHome.apply(this, arguments);
      try { homeCards(); } catch (e) {}
      return out;
    };

    window.addEventListener('hashchange', onHash);
    document.addEventListener('DOMContentLoaded', onHash);
  }

  var tries = 0;
  function boot() {
    if (window.App && window.Extras && window.Extras.render && window.Extras.owns && window.App.renderHome && window.Board) {
      hook();
      return;
    }
    if (tries++ > 100) return;   /* ~20 ثانية وبعدها نسيبها بهدوء */
    setTimeout(boot, 200);
  }
  boot();

  /* سطح صغير للاختبارات ولل كونسول */
  window.BlindPos = {
    blind: function () { return blind; },
    mem: function () { return mem; },
    parseUci: parseUci,
    makePosition: makePosition,
    routes: [ROUTE_BLIND, ROUTE_MEM]
  };
})();
