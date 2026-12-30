/* أدوات زيادة على الموقع: قاموس مصطلحات الشطرنج، المعمل (تحليل/لعب أي وضع)،
   بنك أخطائي من تحليل المباريات، والنسخة الاحتياطية من التقدم.
   كل حاجة هنا مكتوبة لوحدها وما بتلمسش ملفات اللعب الأساسية. */
(function () {
  'use strict';

  var START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
  var ROUTES = { tools: 1, glossary: 1, lab: 1, mistakes: 1, backup: 1 };
  var PRESETS = [
    { n: 'مات في نقلة', f: '6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1' },
    { n: 'ملك ووزير ضد ملك', f: '8/8/8/4k3/8/8/8/4K2Q w - - 0 1' },
    { n: 'ملك ورخ ضد ملك', f: '8/8/8/4k3/8/8/8/R3K3 w - - 0 1' },
    { n: 'عسكري والملكين', f: '4k3/8/4K3/4P3/8/8/8/8 w - - 0 1' },
    { n: 'وسط مباراة', f: 'r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4' }
  ];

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
  function toast(msg) { if (window.App) window.App.toast(msg); }
  function click() { if (window.Sound) window.Sound.click(); }
  function store(k, v) { try { return window.Store.get(k); } catch (e) { return v; } }

  function card(glyph, title, desc, hash) {
    return '<button class="mode-card" data-go="' + hash + '">' +
      '<span class="mode-glyph">' + glyph + '</span>' +
      '<span class="mode-title">' + esc(title) + '</span>' +
      '<span class="mode-desc">' + esc(desc) + '</span></button>';
  }
  function wireGo(wrap) {
    wrap.querySelectorAll('[data-go]').forEach(function (b) {
      b.addEventListener('click', function () { click(); go(b.getAttribute('data-go')); });
    });
  }

  function findKing(c, color) {
    var rows = c.board();
    for (var r = 0; r < 8; r++) for (var k = 0; k < 8; k++) {
      var cell = rows[r][k];
      if (cell && cell.type === 'k' && cell.color === color) return cell.square;
    }
    return null;
  }

  /* the san of a uci string played on a position */
  function sanOf(fen, uci) {
    if (!uci || uci.length < 4) return '';
    var c = new Chess();
    try { c.load(fen); } catch (e) { return uci; }
    try {
      var m = c.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci.slice(4, 5) || undefined });
      return m ? m.san : uci;
    } catch (e) { return uci; }
  }

  function evalText(cpWhite, mateWhite) {
    if (mateWhite != null) {
      var n = Math.abs(mateWhite);
      return mateWhite > 0 ? 'مات للأبيض في ' + n : 'مات للأسود في ' + n;
    }
    if (cpWhite == null) return '—';
    var v = cpWhite / 100;
    return (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toFixed(2);
  }

  var Extras = {};

  Extras.owns = function (name) { return !!ROUTES[name]; };

  Extras.render = function (name, parts) {
    if (name === 'tools') Extras.renderTools();
    else if (name === 'glossary') Extras.renderGlossary();
    else if (name === 'lab') Extras.renderLab();
    else if (name === 'mistakes') Extras.renderMistakes();
    else if (name === 'backup') Extras.renderBackup();
  };

  /* ---------- أدوات: صفحة البداية ---------- */
  Extras.renderTools = function () {
    var G = window.GLOSSARY || { terms: [] };
    var mistakes = 0;
    try { mistakes = Extras._collectMistakes().length; } catch (e) {}
    var wrap = h('<div class="page ex-page" dir="rtl">' +
      '<div class="page-head"><h2 class="page-title">أدوات</h2>' +
      '<p class="page-sub">حاجات صغيرة بتخلي التعلم أسرع — كلها شغالة على الجهاز من غير نت.</p></div>' +
      '<section class="modes ex-modes">' +
      card('❖', 'قاموس المصطلحات', (G.terms.length || PHRASE('٩٠')) + ' مصطلح شطرنج بالعربي والإنجليزي مع شرح مبسط', '#/glossary') +
      card('⌕', 'المعمل', 'حلّل أي وضع بالبوت، أو العب منه زي ما تحب', '#/lab') +
      card('✎', 'أخطائي', mistakes ? mistakes + ' غلطة من مبارياتك محفوظة' : 'غلطاتك من تحليل مبارياتك في مكان واحد', '#/mistakes') +
      card('⤓', 'نسخة احتياطية', 'احفظ تقدمك في ملف واسترجعه على أي جهاز', '#/backup') +
      '</section>' +
      '<div class="ex-tip">' +
      '<b>ليه الأدوات دي؟</b> أغلب المواقع الكبيرة بتخلي الحاجات دي ورا اشتراك، وبتشرح المصطلحات بالإنجليزي بس. ' +
      'هنا كلها مفتوحة وبالعربي، وشغالة من غير إنترنت.' +
      '</div>' +
      '</div>');
    view().appendChild(wrap);
    wireGo(wrap);
  };

  /* ---------- قاموس المصطلحات ---------- */
  var norm = function (s) {
    return String(s == null ? '' : s).toLowerCase()
      .replace(/[\u064B-\u0652\u0670\u0640]/g, '')   /* التشكيل والتطويل */
      .replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/[ىئ]/g, 'ي').replace(/ؤ/g, 'و')
      .replace(/\s+/g, ' ').trim();
  };

  Extras.renderGlossary = function () {
    var G = window.GLOSSARY || { cats: [], terms: [] };
    var catName = {};
    (G.cats || []).forEach(function (c) { catName[c.id] = c.name; });
    var state = { q: '', cat: 'all' };

    var wrap = h('<div class="page ex-page" dir="rtl">' +
      '<div class="page-head"><h2 class="page-title">قاموس المصطلحات</h2>' +
      '<p class="page-sub">أي كلمة شطرنج بتشوفها في فيديو أو على موقع تاني — معناها هنا بالعربي، ومثال عليها.</p></div>' +
      '<div class="gl-searchrow">' +
      '  <input class="gl-search" id="glQ" type="search" placeholder="دوّر على كلمة… مثال: شوكة، تثبيت، تبييت" autocomplete="off">' +
      '</div>' +
      '<div class="chip-row" id="glCats"></div>' +
      '<div class="gl-count" id="glCount"></div>' +
      '<div class="gl-list" id="glList"></div>' +
      '</div>');
    view().appendChild(wrap);

    var cats = wrap.querySelector('#glCats');
    cats.innerHTML = '<button class="chip on" data-cat="all">الكل</button>' +
      (G.cats || []).map(function (c) {
        return '<button class="chip" data-cat="' + c.id + '">' + esc(c.name) + '</button>';
      }).join('');
    cats.querySelectorAll('.chip').forEach(function (b) {
      b.addEventListener('click', function () {
        click();
        state.cat = b.getAttribute('data-cat');
        cats.querySelectorAll('.chip').forEach(function (x) { x.classList.toggle('on', x === b); });
        paint();
      });
    });

    var list = wrap.querySelector('#glList');
    var count = wrap.querySelector('#glCount');
    var input = wrap.querySelector('#glQ');

    function paint() {
      var q = norm(state.q);
      var rows = (G.terms || []).filter(function (t) {
        if (state.cat !== 'all' && t.cat !== state.cat) return false;
        if (!q) return true;
        return norm(t.ar).indexOf(q) > -1 || norm(t.en).indexOf(q) > -1 || norm(t.def).indexOf(q) > -1;
      });
      count.textContent = rows.length ? rows.length + ' مصطلح' : '';
      if (!rows.length) {
        list.innerHTML = '<div class="ex-empty">مفيش مصطلح بالاسم ده. جرّب كلمة تانية، أو شيل الفلتر.</div>';
        return;
      }
      list.innerHTML = rows.map(function (t) {
        return '<article class="gl-card">' +
          '<div class="gl-top"><h3 class="gl-ar">' + esc(t.ar) + '</h3>' +
          '<span class="gl-en" dir="ltr">' + esc(t.en) + '</span></div>' +
          '<p class="gl-def">' + esc(t.def) + '</p>' +
          (t.ex ? '<p class="gl-ex"><b>مثال:</b> ' + esc(t.ex) + '</p>' : '') +
          '<span class="gl-cat">' + esc(catName[t.cat] || '') + '</span>' +
          '</article>';
      }).join('');
    }

    input.addEventListener('input', function () { state.q = input.value; paint(); });
    paint();
  };

  /* ---------- المعمل: محرر رقعة بالسحب + تحليل + لعب من الوضع ---------- */
  var LAB_FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
  var LAB_TYPES = ['k', 'q', 'r', 'b', 'n', 'p'];

  /* 8x8 صفوف من فوق (التامن) لتحت، كل خانة {t, c} أو null */
  function labEmpty() {
    var a = [];
    for (var r = 0; r < 8; r++) { var row = []; for (var c = 0; c < 8; c++) row.push(null); a.push(row); }
    return a;
  }
  function labClone(a) {
    return a.map(function (row) {
      return row.map(function (cell) { return cell ? { t: cell.t, c: cell.c } : null; });
    });
  }
  function labFromChess(c) {
    var rows = c.board(), a = [];
    for (var r = 0; r < 8; r++) {
      var row = [];
      for (var k = 0; k < 8; k++) {
        var cell = rows[r][k];
        row.push(cell ? { t: cell.type, c: cell.color } : null);
      }
      a.push(row);
    }
    return a;
  }
  function labFen(a, turn, castling, half, full) {
    var out = [];
    for (var r = 0; r < 8; r++) {
      var s = '', n = 0;
      for (var c = 0; c < 8; c++) {
        var cell = a[r][c];
        if (!cell) { n++; continue; }
        if (n) { s += n; n = 0; }
        s += cell.c === 'w' ? cell.t.toUpperCase() : cell.t;
      }
      if (n) s += n;
      out.push(s || '8');
    }
    return out.join('/') + ' ' + (turn === 'b' ? 'b' : 'w') + ' ' + (castling || '-') +
      ' - ' + (half == null ? 0 : half) + ' ' + (full == null ? 1 : full);
  }
  /* الوضع للعرض حتى لو مش صحيح (مفيش ملك مثلاً): بنعمل شكل زي chess.board() */
  function labView(a) {
    return {
      board: function () {
        var rows = [];
        for (var r = 0; r < 8; r++) {
          var row = [];
          for (var c = 0; c < 8; c++) {
            var cell = a[r][c];
            row.push(cell ? { square: LAB_FILES[c] + (8 - r), type: cell.t, color: cell.c } : null);
          }
          rows.push(row);
        }
        return rows;
      }
    };
  }
  function labFindKing(a, color) {
    for (var r = 0; r < 8; r++) for (var c = 0; c < 8; c++) {
      var cell = a[r][c];
      if (cell && cell.t === 'k' && cell.c === color) return LAB_FILES[c] + (8 - r);
    }
    return null;
  }
  /* حقوق التبييت اللي لسه ليها معنى بعد التعديل */
  function labCastle(a, prev) {
    var home = { K: ['e1', 'h1'], Q: ['e1', 'a1'], k: ['e8', 'h8'], q: ['e8', 'a8'] };
    var out = '';
    (prev || '').split('').forEach(function (ch) {
      var pair = home[ch];
      if (!pair) return;
      var king = ch === ch.toUpperCase() ? 'w' : 'b';
      var rook = ch === ch.toUpperCase() ? 'r' : 'R';
      var at = function (sq) {
        var c = LAB_FILES.indexOf(sq[0]), r = 8 - +sq[1];
        return a[r][c];
      };
      var k1 = at(pair[0]), r1 = at(pair[1]);
      if (k1 && k1.t === 'k' && k1.c === king && r1 && r1.t === 'r' && r1.c === king) out += ch;
    });
    return out || '-';
  }
  /* أعذار عربية واضحة ليه الوضع مش صحيح */
  function labProblem(a, turn) {
    var wk = 0, bk = 0, pawn = false;
    for (var r = 0; r < 8; r++) for (var c = 0; c < 8; c++) {
      var cell = a[r][c];
      if (!cell) continue;
      if (cell.t === 'k') { if (cell.c === 'w') wk++; else bk++; }
      if (cell.t === 'p' && (r === 0 || r === 7)) pawn = true;
    }
    if (!wk) return 'ناقص ملك أبيض — كل وضع لازم يكون فيه ملك أبيض وملك أسود.';
    if (wk > 1) return 'فيه أكتر من ملك أبيض — ملك واحد بس لكل لون.';
    if (!bk) return 'ناقص ملك أسود — كل وضع لازم يكون فيه ملك أبيض وملك أسود.';
    if (bk > 1) return 'فيه أكتر من ملك أسود — ملك واحد بس لكل لون.';
    if (pawn) return 'العسكري ماينفعش يقف على أول صف أو آخر صف.';
    var c2 = new Chess();
    try { c2.load(labFen(a, turn, '-', 0, 1)); } catch (e) { return 'الوضع مش صحيح — راجع القطع.'; }
    if (c2.inCheck() && c2.turn() !== turn) return 'اللي مش دوره في كش — الوضع مش صحيح.';
    return '';
  }

  Extras.renderLab = function () {
    var saved = '';
    try { saved = window.Store.get('labFen') || ''; } catch (e) {}
    var chess = new Chess();
    if (saved) { try { chess.load(saved); } catch (e) { chess.reset(); } }
    var orient = store('labOrient') === 'b' ? 'b' : 'w';
    var startFen = chess.fen();
    var baseFen = startFen;                 /* الوضع اللي بدأنا نعدّل منه */
    var edit = null;                        /* مصفوفة التعديل، null = وضع النقلات */
    var turn = 'w';
    var castling = '-';
    var half = 0, full = 1;
    var tool = null;                        /* {t, c} قطعة بتتحط، أو 'erase' */
    var picked = null;                      /* خانة مختارة للنقل بالدوس */
    var stack = [];                         /* تعديلات عشان «رجوع» */
    var problem = '';                       /* سبب إن الوضع مش صحيح */
    var mode = store('labMode') === 'moves' ? 'moves' : 'edit';

    var wrap = h('<div class="page ex-page" dir="rtl">' +
      '<div class="page-head"><h2 class="page-title">المعمل</h2>' +
      '<p class="page-sub">حرّك القطع بإيدك على أي وضع، حط قطعة من الشريط، اسأل البوت عن أحسن نقلة، أو العب من الوضع ده ضد البوت.</p></div>' +
      '<div class="ex-lab">' +
      '  <div class="ex-main">' +
      '    <div class="ex-modeseg" id="labModeseg">' +
      '      <button type="button" data-mode="edit">تحرير الرقعة</button>' +
      '      <button type="button" data-mode="moves">اللعب بالنقلات</button>' +
      '    </div>' +
      '    <div class="ex-board-wrap">' +
      '      <div class="ex-board"><div id="labBoard"></div></div>' +
      '      <div class="ex-tray" id="labTray"></div>' +
      '    </div>' +
      '    <div class="ex-editrow" id="labEditRow">' +
      '      <div class="ex-turn" id="labTurn">' +
      '        <span class="ex-turn-lab">الدور</span>' +
      '        <button type="button" data-turn="w" class="on">الأبيض</button>' +
      '        <button type="button" data-turn="b">الأسود</button>' +
      '      </div>' +
      '      <button class="btn" id="labClear">فضّي الرقعة</button>' +
      '      <button class="btn ghost" id="labReset">رجّع الوضع الأصلي</button>' +
      '    </div>' +
      '    <div class="ex-warn" id="labWarn" hidden></div>' +
      '    <div class="ex-bar">' +
      '      <button class="btn" id="labUndo">رجوع</button>' +
      '      <button class="btn" id="labFlip">اقلب الرقعة</button>' +
      '      <button class="btn" id="labStart">وضع البداية</button>' +
      '      <button class="btn primary" id="labThink">حلّل الوضع</button>' +
      '    </div>' +
      '    <div class="ex-fen">' +
      '      <label for="labFen">وضع الرقعة (FEN)</label>' +
      '      <textarea id="labFen" dir="ltr" rows="2" spellcheck="false"></textarea>' +
      '      <div class="ex-fen-actions">' +
      '        <button class="btn" id="labLoad">حمّل الوضع</button>' +
      '        <button class="btn ghost" id="labCopy">انسخ الوضع</button>' +
      '      </div>' +
      '    </div>' +
      '  </div>' +
      '  <aside class="ex-side">' +
      '    <div class="ex-card">' +
      '      <div class="ex-card-t">الحكم على الوضع</div>' +
      '      <div class="ex-status" id="labStatus"></div>' +
      '      <div class="ex-evalwrap"><div class="ex-evalbar"><i id="labEvalFill"></i></div>' +
      '      <div class="ex-evaltxt" id="labEval">—</div></div>' +
      '      <div class="ex-best" id="labBest">لسه محلّتناش</div>' +
      '      <div class="ex-note" id="labNote">اضغط «حلّل الوضع» وأقولك أحسن نقلة والتقييم.</div>' +
      '    </div>' +
      '    <div class="ex-card">' +
      '      <div class="ex-card-t">نقلات الوضع</div>' +
      '      <div class="ex-moves" id="labMoves"><span class="ex-muted">لسه مفيش نقلات</span></div>' +
      '    </div>' +
      '    <div class="ex-card">' +
      '      <div class="ex-card-t">العب من الوضع ده</div>' +
      '      <p class="ex-note">هتبدأ مباراة ضد البوت من نفس الوضع اللي على الرقعة، بالدور اللي عليه اللعب.</p>' +
      '      <button class="btn" id="labPlay" style="width:100%">العب ضد البوت من هنا</button>' +
      '    </div>' +
      '    <div class="ex-card">' +
      '      <div class="ex-card-t">أوضاع جاهزة</div>' +
      '      <div class="ex-presets" id="labPresets"></div>' +
      '    </div>' +
      '  </aside>' +
      '</div>');
    view().appendChild(wrap);

    var host = wrap.querySelector('#labBoard');
    var fenBox = wrap.querySelector('#labFen');
    var statusEl = wrap.querySelector('#labStatus');
    var bestEl = wrap.querySelector('#labBest');
    var noteEl = wrap.querySelector('#labNote');
    var evalEl = wrap.querySelector('#labEval');
    var fillEl = wrap.querySelector('#labEvalFill');
    var movesEl = wrap.querySelector('#labMoves');
    var trayEl = wrap.querySelector('#labTray');
    var warnEl = wrap.querySelector('#labWarn');
    var editRow = wrap.querySelector('#labEditRow');
    var undoBtn = wrap.querySelector('#labUndo');
    var thinkBtn = wrap.querySelector('#labThink');
    var playBtn = wrap.querySelector('#labPlay');

    /* شريط القطع: أبيض وأسود + ممحاة */
    (function () {
      var html = '';
      var NAMES = { k: 'ملك', q: 'وزير', r: 'رخ', b: 'فيل', n: 'حصان', p: 'عسكري' };
      ['w', 'b'].forEach(function (col) {
        LAB_TYPES.forEach(function (tp) {
          html += '<button type="button" class="ex-tool" data-t="' + tp + '" data-c="' + col + '" ' +
            'aria-label="' + (col === 'w' ? 'أبيض ' : 'أسود ') + NAMES[tp] + '">' +
            '<svg viewBox="0 0 45 45" aria-hidden="true">' + (window.PIECE_SVG[col + tp.toUpperCase()] || '') + '</svg></button>';
        });
      });
      html += '<button type="button" class="ex-tool ex-tool-erase" data-t="erase" aria-label="امسح قطعة">' +
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round">' +
        '<path d="M4 20h9M7.5 17.5l9.2-9.2 4 4-9.2 9.2z"/><path d="M10.8 8.6l4.6 4.6"/></svg></button>';
      trayEl.innerHTML = html;
    })();

    var board = new Board(host, {
      orientation: orient,
      canSelect: function (sq, color) {
        if (mode === 'edit') return false;           /* التعديل بيتعامل مع نفسه */
        return color === chess.turn();
      },
      getMoves: function (sq) {
        return mode === 'edit' ? [] : chess.moves({ square: sq, verbose: true });
      },
      onMove: function (from, to) { if (mode === 'moves') applyMove(from, to); }
    });
    Extras._labBoard = board;

    function persist() {
      try { window.Store.set('labOrient', orient); } catch (e) {}
      try { window.Store.set('labMode', mode); } catch (e) {}
      if (!problem) { try { window.Store.set('labFen', currentFen()); } catch (e) {} }
    }

    function currentFen() {
      if (mode === 'edit' && edit) return labFen(edit, turn, castling, half, full);
      return chess.fen();
    }

    function statusText() {
      if (mode === 'edit') {
        if (problem) return 'الوضع لسه مش مكتمل';
        var c2 = new Chess();
        try { c2.load(currentFen()); } catch (e) { return 'الوضع لسه مش مكتمل'; }
        if (c2.isCheckmate()) return 'كش مات — ' + (c2.turn() === 'w' ? 'الأسود كسب' : 'الأبيض كسب');
        if (c2.isStalemate()) return 'بات — تعادل';
        return (turn === 'w' ? 'الدور على الأبيض' : 'الدور على الأسود') + (c2.inCheck() ? ' — كش!' : '');
      }
      if (chess.isCheckmate()) return 'كش مات — ' + (chess.turn() === 'w' ? 'الأسود كسب' : 'الأبيض كسب');
      if (chess.isStalemate()) return 'بات — تعادل';
      if (chess.isInsufficientMaterial()) return 'تعادل: القطع مش كفاية للمات';
      if (chess.isThreefoldRepetition()) return 'تعادل: تكرار نفس الوضع';
      if (chess.isDraw()) return 'تعادل';
      return (chess.turn() === 'w' ? 'الدور على الأبيض' : 'الدور على الأسود') + (chess.inCheck() ? ' — كش!' : '');
    }

    function paintMoves() {
      var hist = (mode === 'moves' || !problem) ? chess.history({ verbose: true }) : [];
      if (!hist.length) { movesEl.innerHTML = '<span class="ex-muted">لسه مفيش نقلات</span>'; return; }
      var out = '';
      for (var i = 0; i < hist.length; i += 2) {
        out += '<span class="ex-mv"><i>' + (i / 2 + 1) + '.</i> ' + esc(hist[i].san) +
          (hist[i + 1] ? ' <b>' + esc(hist[i + 1].san) + '</b>' : '') + '</span>';
      }
      movesEl.innerHTML = out;
    }

    function renderView() {
      board.setPosition((mode === 'edit' && edit) ? labView(edit) : chess);
      if (mode === 'moves') {
        board.setCheck(chess.inCheck() ? findKing(chess, chess.turn()) : null);
        var hist = chess.history({ verbose: true });
        if (hist.length) board.highlightLast(hist[hist.length - 1].from, hist[hist.length - 1].to);
      } else {
        board.setCheck(problem ? null : (function () {
          var c2 = new Chess();
          try { c2.load(currentFen()); } catch (e) { return null; }
          return c2.inCheck() ? labFindKing(edit, turn) : null;
        })());
        board.lastMove = null;
        for (var i = 0; i < board.squares.length; i++) board.squares[i].classList.remove('sq-last');
      }
      statusEl.textContent = statusText();
      if (document.activeElement !== fenBox) fenBox.value = currentFen();
      paintMoves();
      bestEl.textContent = 'لسه محلّتناش';
      noteEl.textContent = 'اضغط «حلّل الوضع» وأقولك أحسن نقلة والتقييم.';
      evalEl.textContent = '—';
      fillEl.style.width = '50%';
      /* شريط التعديل بيظهر في وضع التحرير بس */
      var editing = mode === 'edit';
      editRow.hidden = !editing;
      trayEl.hidden = !editing;
      undoBtn.textContent = editing ? 'رجوع' : 'رجوع نقلة';
      undoBtn.disabled = editing ? !stack.length : !chess.history().length;
      warnEl.hidden = !(editing && problem);
      if (editing && problem) warnEl.textContent = problem;
      thinkBtn.disabled = editing && !!problem;
      playBtn.disabled = editing && !!problem;
      wrap.querySelectorAll('#labModeseg button').forEach(function (b) {
        b.classList.toggle('on', b.getAttribute('data-mode') === mode);
      });
      wrap.querySelectorAll('#labTurn button').forEach(function (b) {
        b.classList.toggle('on', b.getAttribute('data-turn') === turn);
      });
      wrap.querySelectorAll('.ex-tool').forEach(function (b) {
        var on = tool && (tool === 'erase'
          ? b.getAttribute('data-t') === 'erase'
          : b.getAttribute('data-t') === tool.t && b.getAttribute('data-c') === tool.c);
        b.classList.toggle('on', !!on);
      });
      if (mode === 'edit' && picked) {
        var el = board.squareEl(picked);
        if (el) el.classList.add('sq-sel');
        if (board.pieces[picked]) board.pieces[picked].classList.add('pc-sel');
      }
      persist();
    }

    /* ---------- تعديل الرقعة ---------- */
    function snapshot() {
      if (!edit) return;
      stack.push({ a: labClone(edit), turn: turn, castling: castling });
      if (stack.length > 40) stack.shift();
    }
    function commit() {
      problem = labProblem(edit, turn);
      if (!problem) {
        var c = new Chess();
        try { c.load(labFen(edit, turn, castling, half, full)); chess = c; }
        catch (e) { problem = 'الوضع مش صحيح — راجع القطع.'; }
      }
    }
    function applyEdit(fn) {
      if (mode !== 'edit' || !edit) return;
      snapshot();
      fn();
      commit();
      renderView();
    }
    function cellAt(sq) {
      if (!sq) return null;
      var f = LAB_FILES.indexOf(sq[0]), r = 8 - +sq[1];
      if (f < 0 || !(r >= 0) || r > 7) return null;
      return edit[r][f];
    }
    function putAt(sq, cell) {
      var f = LAB_FILES.indexOf(sq[0]), r = 8 - +sq[1];
      if (f < 0 || !(r >= 0) || r > 7) return;
      applyEdit(function () { edit[r][f] = cell ? { t: cell.t, c: cell.c } : null; });
    }
    function moveAt(from, to) {
      var fr = 8 - +from[1], fc = LAB_FILES.indexOf(from[0]);
      var tr = 8 - +to[1], tc = LAB_FILES.indexOf(to[0]);
      var cell = edit[fr][fc];
      if (!cell || !to) return;
      applyEdit(function () {
        edit[tr][tc] = cell;
        edit[fr][fc] = null;
      });
    }
    function undoEdit() {
      var prev = stack.pop();
      if (!prev) return;
      edit = labClone(prev.a);
      turn = prev.turn;
      castling = prev.castling;
      picked = null;
      commit();
      renderView();
    }

    /* ---------- السحب بإيدك على الرقعة ---------- */
    var drag = null;
    host.addEventListener('pointerdown', function (e) {
      if (mode !== 'edit' || !edit) return;
      var sq = board.eventSquare(e);
      if (!sq) return;
      e.preventDefault();
      try { host.setPointerCapture(e.pointerId); } catch (err) {}

      if (tool === 'erase') {
        if (cellAt(sq)) { putAt(sq, null); if (window.Sound) window.Sound.click(); }
        return;
      }
      if (picked && picked !== sq) { var fromSq = picked; picked = null; moveAt(fromSq, sq); return; }
      if (picked === sq) { picked = null; renderView(); return; }

      var cell = cellAt(sq);
      drag = {
        from: sq, x: e.clientX, y: e.clientY,
        node: board.pieces[sq] || null, moved: false, rect: null,
        place: tool ? { t: tool.t, c: tool.c } : null
      };
      if (!cell && !tool) { drag = null; picked = null; renderView(); return; }
      if (!tool) picked = sq;
      var sel = board.squareEl(sq);
      if (sel && !tool) sel.classList.add('sq-sel');
      if (drag.node && !tool) drag.node.classList.add('pc-sel');
    });

    host.addEventListener('pointermove', function (e) {
      var d = drag;
      if (!d || mode !== 'edit') return;
      if (!d.moved) {
        if (Math.abs(e.clientX - d.x) < 5 && Math.abs(e.clientY - d.y) < 5) return;
        if (!d.node) { drag = null; return; }          /* مفيش قطعة تسحبها: الدوسة هتحط القطعة */
        d.moved = true;
        d.place = null;                                 /* السحب بيمشي القطعة اللي تحت الإيد */
        picked = null;
        board.clearSelection();
        d.node.classList.add('pc-drag');
        d.node.style.pointerEvents = 'none';
        d.rect = board.pieceLayer.getBoundingClientRect();
      }
      var size = d.rect.width / 8;
      d.node.style.transform = 'translate(' + (e.clientX - d.rect.left - size / 2) + 'px,' +
        (e.clientY - d.rect.top - size / 2) + 'px)';
      var over = board.squareAtPoint(e.clientX, e.clientY);
      wrap.querySelectorAll('.sq-drop').forEach(function (x) { x.classList.remove('sq-drop'); });
      var target = over ? board.squareEl(over) : null;
      if (target && over !== d.from) target.classList.add('sq-drop');
    });

    host.addEventListener('pointerup', function (e) {
      var d = drag;
      drag = null;
      wrap.querySelectorAll('.sq-drop').forEach(function (x) { x.classList.remove('sq-drop'); });
      if (!d) return;
      try { host.releasePointerCapture(e.pointerId); } catch (err) {}
      if (!d.moved) {
        if (d.place) { putAt(d.from, d.place); if (window.Sound) window.Sound.click(); }
        return;                                        /* دوسة على قطعة = اختيار */
      }
      d.node.classList.remove('pc-drag');
      d.node.style.pointerEvents = '';
      var sq = board.squareAtPoint(e.clientX, e.clientY);
      picked = null;
      if (sq && sq !== d.from) { moveAt(d.from, sq); if (window.Sound) window.Sound.move(false, false); }
      else renderView();
    });
    host.addEventListener('pointercancel', function () { drag = null; renderView(); });

    /* ---------- شريط القطع: اختيار قطعة، وسحبها على الرقعة ---------- */
    var trayDrag = null;
    function sameTool(a, b) { return a && b && a !== 'erase' && b !== 'erase' && a.t === b.t && a.c === b.c; }
    function setTool(t) {
      if (t === 'erase') tool = (tool === 'erase') ? null : 'erase';
      else tool = sameTool(tool, t) ? null : { t: t.t, c: t.c };
      picked = null;
      renderView();
    }
    trayEl.addEventListener('pointerdown', function (e) {
      if (mode !== 'edit') return;
      var btn = e.target && e.target.closest ? e.target.closest('.ex-tool') : null;
      if (!btn) return;
      e.preventDefault();
      var t = btn.getAttribute('data-t');
      trayDrag = { t: t, c: btn.getAttribute('data-c'), x: e.clientX, y: e.clientY, moved: false, ghost: null };
      try { trayEl.setPointerCapture(e.pointerId); } catch (err) {}
    });
    trayEl.addEventListener('pointermove', function (e) {
      var d = trayDrag;
      if (!d || mode !== 'edit') return;
      if (!d.moved) {
        if (Math.abs(e.clientX - d.x) < 5 && Math.abs(e.clientY - d.y) < 5) return;
        d.moved = true;
        if (d.t !== 'erase') {
          var r = board.pieceLayer.getBoundingClientRect(), size = r.width / 8;
          var g = document.createElement('div');
          g.className = 'ex-ghost';
          g.style.width = size + 'px';
          g.style.height = size + 'px';
          g.innerHTML = '<svg viewBox="0 0 45 45">' + (window.PIECE_SVG[d.c + d.t.toUpperCase()] || '') + '</svg>';
          document.body.appendChild(g);
          d.ghost = g;
        }
      }
      if (d.ghost) {
        var rr = d.ghost.getBoundingClientRect();
        d.ghost.style.left = (e.clientX - rr.width / 2) + 'px';
        d.ghost.style.top = (e.clientY - rr.height / 2) + 'px';
        var over = board.squareAtPoint(e.clientX, e.clientY);
        wrap.querySelectorAll('.sq-drop').forEach(function (x) { x.classList.remove('sq-drop'); });
        var target = over ? board.squareEl(over) : null;
        if (target) target.classList.add('sq-drop');
      }
    });
    trayEl.addEventListener('pointerup', function (e) {
      var d = trayDrag;
      trayDrag = null;
      wrap.querySelectorAll('.sq-drop').forEach(function (x) { x.classList.remove('sq-drop'); });
      if (!d) return;
      try { trayEl.releasePointerCapture(e.pointerId); } catch (err) {}
      if (d.ghost && d.ghost.parentNode) d.ghost.parentNode.removeChild(d.ghost);
      if (d.moved) {
        var sq = board.squareAtPoint(e.clientX, e.clientY);
        if (sq) {
          if (d.t === 'erase') { tool = 'erase'; putAt(sq, null); }
          else { tool = { t: d.t, c: d.c }; putAt(sq, tool); }
          if (window.Sound) window.Sound.click();
          return;
        }
        return;
      }
      setTool(d.t === 'erase' ? 'erase' : { t: d.t, c: d.c });
    });
    trayEl.addEventListener('pointercancel', function () {
      if (trayDrag && trayDrag.ghost && trayDrag.ghost.parentNode) trayDrag.ghost.parentNode.removeChild(trayDrag.ghost);
      trayDrag = null;
      wrap.querySelectorAll('.sq-drop').forEach(function (x) { x.classList.remove('sq-drop'); });
    });

    /* ---------- الدور، التفضية، والرجوع للأصل ---------- */
    wrap.querySelectorAll('#labTurn button').forEach(function (b) {
      b.addEventListener('click', function () {
        click();
        var t = b.getAttribute('data-turn');
        if (t === turn) return;
        applyEdit(function () { turn = t; });
      });
    });
    wrap.querySelector('#labClear').addEventListener('click', function () {
      click();
      applyEdit(function () {
        edit = labEmpty();
      });
    });
    wrap.querySelector('#labReset').addEventListener('click', function () {
      click();
      loadPosition(baseFen);
      toast('رجّعنا الوضع الأصلي');
    });

    /* ---------- تحميل وضع (من الشريط أو FEN أو أوضاع جاهزة) ---------- */
    function loadPosition(fen) {
      var c = new Chess();
      try { c.load(fen); } catch (e) { return false; }
      chess = c;
      baseFen = c.fen();
      if (mode === 'edit') {
        edit = labFromChess(c);
        var p = c.fen().split(' ');
        turn = p[1] === 'b' ? 'b' : 'w';
        castling = p[2] || '-';
        half = +p[4] || 0; full = +p[5] || 1;
      }
      problem = '';
      picked = null;
      tool = null;
      stack = [];
      renderView();
      return true;
    }

    function applyMove(from, to) {
      var legal = chess.moves({ square: from, verbose: true }).filter(function (m) { return m.to === to; });
      if (!legal.length) return;
      var promo = legal.some(function (m) { return !!m.promotion; }) ? 'q' : undefined;
      var mv = null;
      try { mv = chess.move({ from: from, to: to, promotion: promo }); } catch (e) {}
      if (!mv) return;
      if (window.Sound) window.Sound.move(!!mv.captured, chess.inCheck());
      renderView();
    }

    function setMode(m) {
      if (m === mode) return;
      if (m === 'moves' && problem) { toast('الوضع مش مكتمل — كمّله الأول'); return; }
      if (m === 'moves') {
        baseFen = chess.fen();
        edit = null;
        picked = null;
        tool = null;
      } else {
        baseFen = chess.fen();
        edit = labFromChess(chess);
        var p = chess.fen().split(' ');
        turn = p[1] === 'b' ? 'b' : 'w';
        castling = p[2] || '-';
        half = +p[4] || 0; full = +p[5] || 1;
        problem = '';
        stack = [];
      }
      mode = m;
      renderView();
    }
    wrap.querySelectorAll('#labModeseg button').forEach(function (b) {
      b.addEventListener('click', function () { click(); setMode(b.getAttribute('data-mode')); });
    });

    undoBtn.addEventListener('click', function () {
      click();
      if (mode === 'edit') undoEdit();
      else if (chess.undo()) renderView();
    });
    wrap.querySelector('#labFlip').addEventListener('click', function () {
      click();
      orient = orient === 'w' ? 'b' : 'w';
      board.setOrientation(orient);
      persist();
    });
    wrap.querySelector('#labStart').addEventListener('click', function () {
      click();
      loadPosition(START);
    });
    wrap.querySelector('#labCopy').addEventListener('click', function () {
      click();
      var fen = currentFen();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(fen).then(function () { toast('اتنسخ الوضع'); }, function () { toast('منع النسخ — انسخه من الخانة'); });
      } else {
        fenBox.select();
        toast('انسخ الوضع من الخانة');
      }
    });
    wrap.querySelector('#labLoad').addEventListener('click', function () {
      click();
      var v = String(fenBox.value || '').trim();
      if (!v) { toast('الصق وضع FEN الأول'); return; }
      if (!loadPosition(v)) { toast('الوضع مش صحيح — اتأكد من FEN'); return; }
      toast('اتحمّل الوضع');
    });

    /* ---------- المحرك ---------- */
    var thinking = false;
    thinkBtn.addEventListener('click', function () {
      if (thinking) return;
      if (!window.Engine) { toast('المحرك مش متاح'); return; }
      if (problem) { toast(problem); return; }
      click();
      thinking = true;
      thinkBtn.disabled = true;
      noteEl.textContent = 'بفكر… استنى ثانية';
      var fen = currentFen();
      var t = mode === 'edit' ? turn : chess.turn();
      window.Engine.bestMove(fen, { depth: 14, movetime: 1400 }).then(function (res) {
        thinking = false;
        thinkBtn.disabled = !!problem;
        if (!res || !res.move) { noteEl.textContent = 'المحرك مالوش نقلة في الوضع ده.'; return; }
        var sign = t === 'w' ? 1 : -1;
        var cpW = res.cp == null ? null : res.cp * sign;
        var mateW = res.mate == null ? null : res.mate * sign;
        var san = sanOf(fen, (res.move.from || '') + (res.move.to || '') + (res.move.promotion || ''));
        bestEl.textContent = 'أحسن نقلة: ' + san;
        noteEl.textContent = 'التقييم من ناحية الأبيض. الموجب = الأبيض أحسن، والسالب = الأسود أحسن.';
        evalEl.textContent = evalText(cpW, mateW);
        var pct = mateW != null ? (mateW > 0 ? 100 : 0) : 50 + Math.max(-50, Math.min(50, (cpW || 0) / 12));
        fillEl.style.width = Math.round(pct) + '%';
        if (res.move.from && res.move.to) board.highlightLast(res.move.from, res.move.to);
      }).catch(function () {
        thinking = false;
        thinkBtn.disabled = !!problem;
        noteEl.textContent = 'المحرك مش راضي يشتغل دلوقتي. جرّب تاني.';
      });
    });

    /* ---------- العب من الوضع ده ---------- */
    playBtn.addEventListener('click', function () {
      click();
      if (problem) { toast(problem); return; }
      var fen = currentFen();
      var c = new Chess();
      try { c.load(fen); } catch (e) { toast('الوضع مش صحيح'); return; }
      if (c.isGameOver()) { toast('الوضع ده خلص — مات أو تعادل'); return; }
      if (!window.Play) { toast('اللعب مش متاح دلوقتي'); return; }
      window.Play.pending = {
        mode: 'open',
        level: store('botLevel') || 3,
        playerColor: c.turn(),
        startFen: fen,
        goal: 'win',
        goalValue: 0,
        clock: null,
        takebacks: 3
      };
      go('#/game/lab');
    });

    /* ---------- أوضاع جاهزة ---------- */
    var presets = wrap.querySelector('#labPresets');
    presets.innerHTML = PRESETS.map(function (p, i) {
      return '<button class="ex-preset" data-p="' + i + '">' + esc(p.n) + '</button>';
    }).join('');
    presets.querySelectorAll('[data-p]').forEach(function (b) {
      b.addEventListener('click', function () {
        click();
        var p = PRESETS[+b.getAttribute('data-p')];
        if (!loadPosition(p.f)) toast('الوضع مش متاح');
      });
    });

    /* ---------- أول رسم ---------- */
    if (mode === 'edit') {
      edit = labFromChess(chess);
      var p0 = chess.fen().split(' ');
      turn = p0[1] === 'b' ? 'b' : 'w';
      castling = p0[2] || '-';
      half = +p0[4] || 0; full = +p0[5] || 1;
      problem = '';
      stack = [];
    }
    renderView();
  };

  /* ---------- أخطائي ---------- */
  Extras._collectMistakes = function () {
    var out = [];
    if (!window.History || !window.History.all) return out;
    var list = window.History.all();
    for (var i = 0; i < list.length; i++) {
      var rec = list[i];
      var a = rec && rec.analysis;
      if (!a || !a.m || !a.m.length) continue;
      var me = rec.playerColor === 'b' ? 'b' : 'w';
      var c = new Chess();
      try { c.load(rec.startFen || START); } catch (e) { continue; }
      var plies = [];
      (rec.moves || []).forEach(function (m) {
        var before = c.fen();
        var mv = null;
        try { mv = c.move({ from: m[0], to: m[1], promotion: m[2] || 'q' }); } catch (e) {}
        plies.push(mv ? { san: mv.san, color: mv.color, fen: before } : null);
      });
      for (var j = 0; j < a.m.length; j++) {
        var row = a.m[j];
        if (!row || (row.k !== 'm' && row.k !== 'b')) continue;
        var p = plies[j];
        if (!p || p.color !== me) continue;
        out.push({
          rec: rec,
          kind: row.k === 'b' ? 'blunder' : 'mistake',
          drop: row.d || 0,
          played: p.san,
          best: row.bu ? sanOf(p.fen, row.bu) : '',
          fen: p.fen,
          num: j + 1,
          ts: rec.ts || 0,
          opp: window.History.opponentText ? window.History.opponentText(rec) : '',
          res: window.History.resultKey ? window.History.resultKey(rec.outcome) : 'draw'
        });
      }
    }
    out.sort(function (x, y) { return (y.ts || 0) - (x.ts || 0); });
    return out;
  };

  Extras.renderMistakes = function () {
    var all = Extras._collectMistakes();
    var wrap = h('<div class="page ex-page" dir="rtl">' +
      '<div class="page-head"><h2 class="page-title">أخطائي</h2>' +
      '<p class="page-sub">كل غلطة كبيرة اتسجلت في تحليل مبارياتك — شوف أحسن نقلة كانت إيه، وافتحها على الرقعة.</p></div>' +
      '<div class="chip-row" id="mkCats">' +
      '  <button class="chip on" data-k="all">الكل</button>' +
      '  <button class="chip" data-k="blunder">غلطات كبيرة</button>' +
      '  <button class="chip" data-k="mistake">غلطات</button>' +
      '</div>' +
      '<div class="gl-count" id="mkCount"></div>' +
      '<div class="mk-list" id="mkList"></div>' +
      '</div>');
    view().appendChild(wrap);

    var filter = 'all';
    var listEl = wrap.querySelector('#mkList');
    var countEl = wrap.querySelector('#mkCount');

    wrap.querySelectorAll('#mkCats .chip').forEach(function (b) {
      b.addEventListener('click', function () {
        click();
        filter = b.getAttribute('data-k');
        wrap.querySelectorAll('#mkCats .chip').forEach(function (x) { x.classList.toggle('on', x === b); });
        paint();
      });
    });

    function paint() {
      var rows = all.filter(function (m) { return filter === 'all' || m.kind === filter; });
      if (!all.length) {
        listEl.innerHTML = '<div class="ex-empty">لسه مفيش غلطات مسجلة.<br>العب مباراة ضد البوت، وبعد ما تخلص اضغط «المراجعة الكاملة» — التحليل بيحفظ كل غلطة كبيرة هنا لوحدها.</div>';
        countEl.textContent = '';
        return;
      }
      countEl.textContent = rows.length + ' غلطة من ' + new Set(all.map(function (m) { return m.rec.id; })).size + ' مباراة';
      listEl.innerHTML = rows.slice(0, 80).map(function (m, i) {
        return '<article class="mk-card ' + m.kind + '">' +
          '<div class="mk-head">' +
          '  <span class="mk-kind">' + (m.kind === 'blunder' ? 'غلطة كبيرة' : 'غلطة') + '</span>' +
          '  <span class="mk-meta">' + esc(m.opp || '') + ' · ' + esc(window.History.stamp ? window.History.stamp(m.ts) : '') + '</span>' +
          '</div>' +
          '<div class="mk-body">' +
          '  <div class="mk-row"><span>لعبت</span><b dir="ltr">' + esc(m.played) + '</b></div>' +
          '  <div class="mk-row good"><span>كان الأحسن</span><b dir="ltr">' + esc(m.best || '—') + '</b></div>' +
          '  <div class="mk-drop">النقلة رقم ' + m.num + ' · ضيّعت ' + m.drop + '% من فرصك في الفوز</div>' +
          '</div>' +
          '<div class="mk-actions">' +
          '  <button class="btn" data-lab="' + i + '">افتح في المعمل</button>' +
          '  <button class="btn ghost" data-rev="' + esc(m.rec.id) + '">المراجعة</button>' +
          '</div></article>';
      }).join('');

      listEl.querySelectorAll('[data-lab]').forEach(function (b) {
        b.addEventListener('click', function () {
          click();
          var m = rows[+b.getAttribute('data-lab')];
          if (!m) return;
          try { window.Store.set('labFen', m.fen); } catch (e) {}
          go('#/lab');
        });
      });
      listEl.querySelectorAll('[data-rev]').forEach(function (b) {
        b.addEventListener('click', function () {
          click();
          go('#/analysis/' + b.getAttribute('data-rev'));
        });
      });
    }
    paint();
  };

  /* ---------- النسخة الاحتياطية ---------- */
  var KNOWN = ['lang', 'playerName', 'theme', 'sound', 'volume', 'music', 'musicTrack', 'musicVolume',
    'muted', 'haptics', 'themeMode', 'themeRandom', 'daily', 'botLevel', 'coords', 'currentStage',
    'progress', 'puzzles', 'savedGame', 'stats', 'history', 'pieceStyle', 'boardStyle', 'stageClock',
    'openClock', 'friendClock', 'seenIntro', 'points', 'pointsLog', 'badges', 'labFen', 'labOrient', 'labMode', 'motion'];

  function backupPayload() {
    return { app: 'shab7maser-chess', kind: 'backup', v: 1, at: Date.now(), data: window.Store.all() };
  }

  function summarize(data) {
    var games = Array.isArray(data.history) ? data.history.length : 0;
    var stages = data.progress ? Object.keys(data.progress).length : 0;
    var puzzles = data.puzzles ? Object.keys(data.puzzles).length : 0;
    var pts = typeof data.points === 'number' ? Math.round(data.points) : null;
    var when = data.lastBackup ? new Date(data.lastBackup) : null;
    return { games: games, stages: stages, puzzles: puzzles, points: pts, when: when };
  }

  Extras.renderBackup = function () {
    var all = window.Store.all();
    var s = summarize(all);
    var last = store('lastBackup');
    var wrap = h('<div class="page ex-page" dir="rtl">' +
      '<div class="page-head"><h2 class="page-title">نسخة احتياطية</h2>' +
      '<p class="page-sub">تقدمك كله محفوظ على المتصفح بس. لو مسحت بيانات المتصفح أو غيّرت الموبايل، التقدم بيضيع — الملف ده هو الأمان.</p></div>' +
      '<div class="bk-card">' +
      '  <div class="bk-stats">' +
      '    <div><b>' + (s.points == null ? '—' : s.points) + '</b><span>نقطة</span></div>' +
      '    <div><b>' + s.games + '</b><span>مباراة</span></div>' +
      '    <div><b>' + s.stages + '</b><span>مرحلة</span></div>' +
      '    <div><b>' + s.puzzles + '</b><span>لغز محلول</span></div>' +
      '  </div>' +
      '  <div class="bk-last">' + (last ? 'آخر نسخة: ' + esc(window.History && window.History.stamp ? window.History.stamp(last) : new Date(last).toLocaleString()) : 'لسه ما عملتش نسخة قبل كده') + '</div>' +
      '  <div class="bk-actions">' +
      '    <button class="btn primary" id="bkDown">نزّل نسخة احتياطية</button>' +
      '    <button class="btn" id="bkCopy">انسخ النسخة</button>' +
      '  </div>' +
      '  <div class="ex-note">الملف فيه كل حاجة: النقاط، المراحل، المباريات والتحليل، الإعدادات، والأوسمة. احتفظ بيه في مكان آمن.</div>' +
      '</div>' +
      '<div class="bk-card">' +
      '  <div class="ex-card-t">استرجاع من نسخة</div>' +
      '  <p class="ex-note">اختار ملف النسخة اللي نزّلته، أو الصق محتواه هنا. الاسترجاع بيستبدل اللي على الجهاز دلوقتي.</p>' +
      '  <div class="bk-pickrow"><label class="bk-pick"><input type="file" id="bkFile" accept=".json,application/json"><span>اختار ملف النسخة</span></label>' +
      '  <span class="bk-pickname" id="bkName">مفيش ملف مختار</span></div>' +
      '  <textarea id="bkText" class="bk-text" dir="ltr" rows="4" placeholder="أو الصق محتوى الملف هنا…" spellcheck="false"></textarea>' +
      '  <button class="btn" id="bkUp">استرجع النسخة</button>' +
      '  <div class="ex-note" id="bkMsg"></div>' +
      '</div>' +
      '</div>');
    view().appendChild(wrap);

    var msg = wrap.querySelector('#bkMsg');

    function download() {
      var payload = backupPayload();
      payload.data.lastBackup = payload.at;
      try { window.Store.set('lastBackup', payload.at); } catch (e) {}
      var blob = new Blob([JSON.stringify(payload)], { type: 'application/json' });
      var url = URL.createObjectURL(blob);
      var d = new Date();
      function p2(n) { return (n < 10 ? '0' : '') + n; }
      var a = document.createElement('a');
      a.href = url;
      a.download = 'shab7maser-chess-backup-' + d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()) + '.json';
      document.body.appendChild(a);
      a.click();
      setTimeout(function () { URL.revokeObjectURL(url); if (a.parentNode) a.parentNode.removeChild(a); }, 1200);
      toast('نزّلت النسخة');
      var lastEl = wrap.querySelector('.bk-last');
      if (lastEl && window.History && window.History.stamp) lastEl.textContent = 'آخر نسخة: ' + window.History.stamp(payload.at);
    }

    wrap.querySelector('#bkDown').addEventListener('click', function () { click(); download(); });
    wrap.querySelector('#bkCopy').addEventListener('click', function () {
      click();
      var text = JSON.stringify(backupPayload());
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { toast('اتنسخت النسخة'); }, function () { toast('النسخ ممنوع هنا — استخدم «نزّل»'); });
      } else toast('النسخ مش متاح — استخدم «نزّل»');
    });

    wrap.querySelector('#bkFile').addEventListener('change', function () {
      var f = this.files && this.files[0];
      if (!f) return;
      var r = new FileReader();
      r.onload = function () {
        wrap.querySelector('#bkText').value = String(r.result || '');
        var nm = wrap.querySelector('#bkName');
        if (nm) nm.textContent = f.name || PHRASE('ملف');
        msg.textContent = 'اتقرأ الملف — اضغط «استرجع النسخة»';
      };
      r.onerror = function () { msg.textContent = 'مقدرتش أقرأ الملف'; };
      r.readAsText(f);
    });

    wrap.querySelector('#bkUp').addEventListener('click', function () {
      click();
      var raw = String(wrap.querySelector('#bkText').value || '').trim();
      if (!raw) { msg.textContent = 'اختار ملف أو الصق محتواه الأول'; return; }
      var parsed;
      try { parsed = JSON.parse(raw); } catch (e) { msg.textContent = 'الملف مش نسخة صحيحة (JSON غلط)'; return; }
      var data = parsed && parsed.kind === 'backup' ? parsed.data : parsed;
      if (!data || typeof data !== 'object' || Array.isArray(data)) { msg.textContent = 'الملف مش نسخة صحيحة'; return; }
      var s2 = summarize(data);
      if (!s2.games && !s2.stages && !s2.puzzles && s2.points == null) {
        msg.textContent = 'الملف مفيهوش تقدم واضح — اتأكد إنه نسخة الموقع';
        return;
      }
      window.App.modal({
        title: 'استرجاع النسخة',
        html: '<p style="margin:0 0 10px">النسخة فيها:</p>' +
          '<ul style="margin:0 0 12px;padding-inline-start:18px;line-height:1.9">' +
          '<li>' + s2.games + ' مباراة</li><li>' + s2.stages + ' مرحلة</li>' +
          '<li>' + s2.puzzles + ' لغز محلول</li>' +
          '<li>' + (s2.points == null ? '—' : s2.points) + ' نقطة</li></ul>' +
          '<p style="margin:0;color:var(--danger)">الاسترجاع هيستبدل تقدمك الحالي.</p>',
        actions: [
          { label: 'إلغاء', kind: 'ghost' },
          { label: 'استرجع', kind: 'primary', onClick: function () { applyRestore(data); } }
        ]
      });
    });

    function applyRestore(data) {
      var n = 0;
      Object.keys(data).forEach(function (k) {
        if (KNOWN.indexOf(k) > -1) { try { window.Store.set(k, data[k]); n++; } catch (e) {} }
      });
      if (!n) { toast('مفيش حاجة اتسترجعت'); return; }
      toast('اتسترجع ' + n + ' حاجة — بعيد التحميل');
      setTimeout(function () { location.reload(); }, 900);
    }
  };

  /* ---------- الإعدادات: سطرين زيادة ---------- */
  function settingsExtras() {
    var page = document.querySelector('.page.settings');
    if (!page || page.querySelector('.ex-set')) return;
    var sec = h('<div class="set-group ex-set">' +
      '<div class="set-row"><div class="set-lab">تقليل الحركة</div>' +
      '<label class="switch"><input type="checkbox" id="chkMotion"' + (store('motion') === 'off' ? ' checked' : '') + '><span></span></label></div>' +
      '<div class="set-hint" style="padding:0 0 10px">بيوقف الأنيميشن والحركات البصرية — مريح للعين وبيخفف الحمل على الموبايل القديم.</div>' +
      '<div class="set-row"><div class="set-lab">نسخة احتياطية من تقدمك</div>' +
      '<button class="btn" id="btnGoBackup" style="margin-inline-start:auto">افتح</button></div>' +
      '</div>');
    var danger = page.querySelector('.set-group.danger');
    page.insertBefore(sec, danger || null);

    var chk = sec.querySelector('#chkMotion');
    chk.addEventListener('change', function () {
      try { window.Store.set('motion', chk.checked ? 'off' : 'on'); } catch (e) {}
      applyMotion();
      toast(chk.checked ? 'قللت الحركة' : 'رجّعت الحركة');
    });
    sec.querySelector('#btnGoBackup').addEventListener('click', function () { click(); go('#/backup'); });
  }

  function applyMotion() {
    document.documentElement.setAttribute('data-motion', store('motion') === 'off' ? 'off' : 'on');
  }

  /* ---------- شريط التنقل ---------- */
  function injectNav() {
    var nav = document.getElementById('mainNav');
    if (!nav || nav.querySelector('[data-ex-nav]')) return;
    var b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('data-ex-nav', '1');
    b.textContent = 'أدوات';
    b.addEventListener('click', function () { click(); go('#/tools'); });
    nav.appendChild(b);
  }
  function navLabel() {
    var lg = 'ar';
    try { lg = window.I18N && window.I18N.getLang ? window.I18N.getLang() : 'ar'; } catch (e) {}
    return (lg === 'ar' || lg === 'eg') ? 'أدوات' : 'Tools';
  }
  function syncNav() {
    var b = document.querySelector('[data-ex-nav]');
    if (!b) return;
    var name = (location.hash || '').replace(/^#\/?/, '').split('/')[0];
    b.classList.toggle('active', !!ROUTES[name]);
    if (b.textContent !== navLabel()) b.textContent = navLabel();
  }

  function onRoute() {
    injectNav();
    syncNav();
    if (Extras._labBoard) {
      var name = (location.hash || '').replace(/^#\/?/, '').split('/')[0];
      if (name !== 'lab') {
        try { Extras._labBoard.destroy(); } catch (e) {}
        Extras._labBoard = null;
      }
    }
  }

  /* ---------- التوصيل ---------- */
  applyMotion();
  injectNav();
  syncNav();
  window.addEventListener('hashchange', onRoute);
  document.addEventListener('DOMContentLoaded', onRoute);

  if (window.App && window.App.renderSettings) {
    var origSettings = window.App.renderSettings;
    window.App.renderSettings = function () {
      origSettings.apply(window.App, arguments);
      try { settingsExtras(); } catch (e) {}
    };
  }

  window.Extras = Extras;
})();
