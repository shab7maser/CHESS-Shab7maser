/* voiceboard.js — كل الجديد في الملف ده لوحده، ومفيش أي ملف قديم اتلمس.
   1) التحكم بالصوت: تقول النقلة (مثال «الحصان إلى f3» أو «e2 e4») والموقع ينفذها
      بـ Web Speech API، وبديل كتابة لو المتصفح مش داعم، ومفتاح في الإعدادات مقفول.
   2) تخصيص كامل للوحة: ألوان المربعات، الإحداثيات، حجم القطع، سهم آخر نقلة،
      مع معاينة حية وحفظ.
   3) وضع «فكّر قبل ما تلعب»: مؤقت إجباري ٥/١٠/١٥ ثانية قبل ما تقدر تلعب.
   الربط كله وقت التشغيل: بنلف App.render و Game/Board، ولو window.App لسه مش
   موجود بنستنى ونعيد المحاولة. */
(function () {
  'use strict';
  if (window.__vbLoaded) return;
  window.__vbLoaded = true;

  var ERRORS = (window.__vbErrors = window.__vbErrors || []);
  function boom(e) { ERRORS.push(String((e && e.message) || e)); }
  function guard(fn) {
    return function () {
      try { return fn.apply(this, arguments); } catch (e) { boom(e); }
    };
  }

  var SVGNS = 'http://www.w3.org/2000/svg';

  /* ================= 0. الإعدادات (محفوظة في Store) ================= */
  var K = {
    voice: 'vbVoice',
    think: 'vbThink',
    secs: 'vbThinkSecs',
    light: 'vbLight',
    dark: 'vbDark',
    size: 'vbPieceSize',
    arrows: 'vbArrows'
  };
  var DEF = { voice: false, think: false, secs: 10, light: '', dark: '', size: 100, arrows: true };

  function sget(name) {
    var v = window.Store ? Store.get(K[name]) : undefined;
    if (v === undefined || v === null) return DEF[name];
    return v;
  }
  function sset(name, v) {
    if (window.Store) Store.set(K[name], v);
  }
  function coordsOn() {
    if (!window.Store) return true;
    var v = Store.get('coords');
    return v === undefined || v === null ? true : !!v;
  }

  /* ================= 1. ألوان اللوحة وحجم القطع والسهم ================= */
  function hex6(v, fallback) {
    v = String(v || '').trim();
    if (/^#[0-9a-f]{6}$/i.test(v)) return v;
    if (/^#[0-9a-f]{3}$/i.test(v)) return '#' + v[1] + v[1] + v[2] + v[2] + v[3] + v[3];
    return fallback;
  }
  function cssVar(name, fallback) {
    try {
      var v = getComputedStyle(document.documentElement).getPropertyValue(name);
      return hex6(v, fallback);
    } catch (e) { return fallback; }
  }

  function applyLook() {
    /* بنحط المتغيرات على body مش على html: حزمة البروفايل (profilesuite)
       بتشيل --board-light/--board-dark من html لما خيارها مقفول، فلو حطيناها
       هناك كانت هتتمسح مع أول إعادة رسم. body بيغلبها للعناصر اللي جواه. */
    var root = document.body || document.documentElement;
    var l = hex6(sget('light'), '');
    var d = hex6(sget('dark'), '');
    if (l) root.style.setProperty('--board-light', l); else root.style.removeProperty('--board-light');
    if (d) root.style.setProperty('--board-dark', d); else root.style.removeProperty('--board-dark');
    var size = Math.max(60, Math.min(140, +sget('size') || 100));
    root.style.setProperty('--vb-pc', (size / 100).toFixed(3));
    root.classList.toggle('vb-no-arrows', !sget('arrows'));
  }

  /* ================= 2. سجل اللوحات + سهم آخر نقلة ================= */
  var BOARDS = [];
  function liveBoards() {
    BOARDS = BOARDS.filter(function (b) { return b && !b.destroyed; });
    return BOARDS;
  }
  function regBoard(b) {
    if (!b || BOARDS.indexOf(b) > -1) return;
    BOARDS.push(b);
  }

  function arrowLayer(board) {
    var svg = board.host.querySelector('.vb-arrow-layer');
    if (svg) return svg;
    svg = document.createElementNS(SVGNS, 'svg');
    svg.setAttribute('class', 'vb-arrow-layer');
    svg.setAttribute('viewBox', '0 0 800 800');
    svg.setAttribute('preserveAspectRatio', 'none');
    svg.setAttribute('aria-hidden', 'true');
    board.host.appendChild(svg);
    return svg;
  }

  function squareCenter(board, sq) {
    if (!sq || typeof board.squareToPos !== 'function') return null;
    var p = board.squareToPos(sq);
    if (!p) return null;
    return { x: p.col * 100 + 50, y: p.row * 100 + 50 };
  }

  function drawArrow(board, from, to) {
    if (!board || !board.host) return;
    var svg = arrowLayer(board);
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    if (!sget('arrows') || !from || !to) return;
    var a = squareCenter(board, from);
    var b = squareCenter(board, to);
    if (!a || !b) return;
    var dx = b.x - a.x, dy = b.y - a.y;
    var len = Math.sqrt(dx * dx + dy * dy);
    if (len < 30) return;
    var ux = dx / len, uy = dy / len;
    var pad = 30, head = 40, w = 12;
    var sx = a.x + ux * pad, sy = a.y + uy * pad;
    var tx = b.x - ux * head, ty = b.y - uy * head;
    var px = -uy, py = ux;
    var g = document.createElementNS(SVGNS, 'g');
    g.setAttribute('class', 'vb-arrow');
    var line = document.createElementNS(SVGNS, 'line');
    line.setAttribute('x1', sx.toFixed(1));
    line.setAttribute('y1', sy.toFixed(1));
    line.setAttribute('x2', tx.toFixed(1));
    line.setAttribute('y2', ty.toFixed(1));
    var poly = document.createElementNS(SVGNS, 'polygon');
    var hw = w * 1.9;
    poly.setAttribute('points', [
      b.x.toFixed(1) + ',' + b.y.toFixed(1),
      (tx + px * hw).toFixed(1) + ',' + (ty + py * hw).toFixed(1),
      (tx - px * hw).toFixed(1) + ',' + (ty - py * hw).toFixed(1)
    ].join(' '));
    g.appendChild(line);
    g.appendChild(poly);
    svg.appendChild(g);
  }

  function redrawArrows() {
    liveBoards().forEach(function (b) {
      var lm = b.lastMove;
      drawArrow(b, lm && lm.from, lm && lm.to);
    });
  }

  function redrawCoords() {
    liveBoards().forEach(function (b) {
      try { b.drawCoords(); } catch (e) { boom(e); }
    });
  }

  function setCoords(v) {
    if (window.Store) Store.set('coords', !!v);
    redrawCoords();
  }

  /* ================= 3. تخصيص اللوحة: المعاينة ================= */
  var PREV = {};
  PREV[0 * 8 + 0] = 'bR';
  PREV[0 * 8 + 4] = 'bK';
  PREV[1 * 8 + 3] = 'bP';
  PREV[3 * 8 + 5] = 'wN';
  PREV[4 * 8 + 3] = 'wP';
  PREV[7 * 8 + 4] = 'wK';
  PREV[7 * 8 + 7] = 'wR';

  function renderPreview(host) {
    if (!host) return;
    var light = hex6(sget('light'), '') || cssVar('--board-light', '#eeeed2');
    var dark = hex6(sget('dark'), '') || cssVar('--board-dark', '#769656');
    var size = Math.max(60, Math.min(140, +sget('size') || 100));
    var showC = coordsOn();
    var files = 'abcdefgh';
    var frag = document.createDocumentFragment();
    for (var r = 0; r < 8; r++) {
      for (var c = 0; c < 8; c++) {
        var isLight = ((r + c) % 2 === 0);
        var sq = document.createElement('div');
        sq.className = 'vb-sq';
        sq.style.background = isLight ? light : dark;
        if (showC) {
          var ink = isLight ? dark : light;
          if (r === 7) {
            var f = document.createElement('i');
            f.className = 'vb-cf';
            f.style.color = ink;
            f.textContent = files[c];
            sq.appendChild(f);
          }
          if (c === 0) {
            var rk = document.createElement('i');
            rk.className = 'vb-cr';
            rk.style.color = ink;
            rk.textContent = String(8 - r);
            sq.appendChild(rk);
          }
        }
        var code = PREV[r * 8 + c];
        if (code) {
          var span = document.createElement('span');
          span.className = 'vb-pc';
          span.style.width = size + '%';
          span.style.height = size + '%';
          span.innerHTML = '<svg viewBox="0 0 45 45" aria-hidden="true">' +
            ((window.PIECE_SVG && PIECE_SVG[code]) || '') + '</svg>';
          sq.appendChild(span);
        }
        frag.appendChild(sq);
      }
    }
    host.innerHTML = '';
    host.appendChild(frag);
  }

  /* ================= 4. الإعدادات: لوحة جديدة في صفحة الإعدادات ================= */
  var noteDirty = 'فيه تغييرات لسه مش متحفظة. دوس «حفظ» عشان تفضل بعد ما تقفل الموقع.';

  function settingsHtml() {
    var light = hex6(sget('light'), '') || cssVar('--board-light', '#eeeed2');
    var dark = hex6(sget('dark'), '') || cssVar('--board-dark', '#769656');
    var size = Math.max(60, Math.min(140, +sget('size') || 100));
    var secs = +sget('secs');
    if (secs !== 5 && secs !== 15) secs = 10;
    return '<div class="set-group vb-set" id="vbSet">' +
      '<div class="vb-sec">' +
        '<div class="vb-h">🎙️ التحكم بالصوت</div>' +
        '<div class="vb-line"><span>شغّل الأوامر الصوتية</span>' +
          '<label class="switch"><input type="checkbox" id="vbSwVoice"' + (sget('voice') ? ' checked' : '') + '><span></span></label></div>' +
        '<div class="vb-note">تقول النقلة والموقع ينفذها: «الحصان إلى f3» أو «e2 e4». شغال على كروم من غير أي سيرفر. ' +
          'لو المتصفح مش بيدعم الصوت، هتلاقي خانة كتابة تحت اللوحة تكتب فيها النقلة.</div>' +
      '</div>' +
      '<div class="vb-sec">' +
        '<div class="vb-h">⏳ فكّر قبل ما تلعب</div>' +
        '<div class="vb-line"><span>المؤقت الإجباري</span>' +
          '<label class="switch"><input type="checkbox" id="vbSwThink"' + (sget('think') ? ' checked' : '') + '><span></span></label></div>' +
        '<div class="vb-line"><span>مدة التفكير</span>' +
          '<div class="chip-row vb-chips" id="vbSecsRow">' +
            '<button type="button" class="chip' + (secs === 5 ? ' on' : '') + '" data-secs="5">٥ ثواني</button>' +
            '<button type="button" class="chip' + (secs === 10 ? ' on' : '') + '" data-secs="10">١٠ ثواني</button>' +
            '<button type="button" class="chip' + (secs === 15 ? ' on' : '') + '" data-secs="15">١٥ ثانية</button>' +
          '</div></div>' +
        '<div class="vb-note">العداد لازم يخلص الأول قبل ما تقدر تلعب النقلة، وبيبان فوق اللوحة وقت دورك.</div>' +
      '</div>' +
      '<div class="vb-sec">' +
        '<div class="vb-h">🎨 تخصيص اللوحة</div>' +
        '<div class="vb-preview-wrap"><div class="vb-preview" id="vbPrev"></div></div>' +
        '<div class="vb-line"><span>لون المربعات الفاتحة</span><input type="color" id="vbLight" value="' + light + '"></div>' +
        '<div class="vb-line"><span>لون المربعات الغامقة</span><input type="color" id="vbDark" value="' + dark + '"></div>' +
        '<div class="vb-line"><span>حجم القطع</span><input type="range" id="vbSize" min="70" max="130" step="5" value="' + size + '"></div>' +
        '<div class="vb-line"><span>إظهار الإحداثيات</span>' +
          '<label class="switch"><input type="checkbox" id="vbSwCoords"' + (coordsOn() ? ' checked' : '') + '><span></span></label></div>' +
        '<div class="vb-line"><span>سهم آخر نقلة</span>' +
          '<label class="switch"><input type="checkbox" id="vbSwArrows"' + (sget('arrows') ? ' checked' : '') + '><span></span></label></div>' +
        '<div class="vb-actions">' +
          '<button type="button" class="btn primary" id="vbSave">حفظ</button>' +
          '<button type="button" class="btn ghost" id="vbReset">رجّع الافتراضي</button>' +
        '</div>' +
        '<div class="vb-note" id="vbSaveNote">المعاينة بتتغير على طول، والتغيير بيطبق على اللوحة الحقيقية كمان.</div>' +
      '</div>' +
      '</div>';
  }

  function injectSettings() {
    var page = document.querySelector('#view .page.settings');
    if (!page || page.querySelector('#vbSet')) return;
    var box = document.createElement('div');
    box.innerHTML = settingsHtml();
    var panel = box.firstElementChild;
    var anchor = page.querySelector('.set-group.danger');
    if (anchor && anchor.parentNode === page) page.insertBefore(panel, anchor);
    else page.appendChild(panel);
    bindSettings(panel);
    renderPreview(panel.querySelector('#vbPrev'));
  }

  function markDirty(panel) {
    var n = panel.querySelector('#vbSaveNote');
    if (n) n.textContent = noteDirty;
    var b = panel.querySelector('#vbSave');
    if (b) b.classList.add('vb-unsaved');
  }

  function bindSettings(panel) {
    var swVoice = panel.querySelector('#vbSwVoice');
    var swThink = panel.querySelector('#vbSwThink');
    var swCoords = panel.querySelector('#vbSwCoords');
    var swArrows = panel.querySelector('#vbSwArrows');
    var inpLight = panel.querySelector('#vbLight');
    var inpDark = panel.querySelector('#vbDark');
    var inpSize = panel.querySelector('#vbSize');
    var prev = panel.querySelector('#vbPrev');

    function live() {
      applyLook();
      renderPreview(prev);
      redrawArrows();
      markDirty(panel);
    }

    swVoice.addEventListener('change', function () {
      sset('voice', !!swVoice.checked);
      sync();
    });
    swThink.addEventListener('change', function () {
      sset('think', !!swThink.checked);
      if (!swThink.checked) stopThink();
      else { T.token = ''; syncThink(currentGame()); }
      renderBadge();
    });
    panel.querySelectorAll('#vbSecsRow .chip').forEach(function (b) {
      b.addEventListener('click', function () {
        var v = +b.dataset.secs;
        sset('secs', v);
        panel.querySelectorAll('#vbSecsRow .chip').forEach(function (x) {
          x.classList.toggle('on', x === b);
        });
        T.token = '';
        if (sget('think')) syncThink(currentGame());
        markDirty(panel);
      });
    });
    inpLight.addEventListener('input', function () {
      sset('light', hex6(inpLight.value, '#eeeed2'));
      live();
    });
    inpDark.addEventListener('input', function () {
      sset('dark', hex6(inpDark.value, '#769656'));
      live();
    });
    inpSize.addEventListener('input', function () {
      sset('size', Math.max(70, Math.min(130, +inpSize.value || 100)));
      live();
    });
    swCoords.addEventListener('change', function () {
      setCoords(!!swCoords.checked);
      renderPreview(prev);
      markDirty(panel);
    });
    swArrows.addEventListener('change', function () {
      sset('arrows', !!swArrows.checked);
      applyLook();
      redrawArrows();
      markDirty(panel);
    });
    panel.querySelector('#vbSave').addEventListener('click', function () {
      /* كل تغيير بيتكتب في Store أول ما تعمله (عشان المعاينة الحية)،
         والزرار بيطبّق ويأكد الحفظ من غير ما يقرا من الشاشة تاني */
      applyLook();
      renderPreview(prev);
      redrawArrows();
      redrawCoords();
      var b = panel.querySelector('#vbSave');
      b.classList.remove('vb-unsaved');
      var n = panel.querySelector('#vbSaveNote');
      if (n) n.textContent = 'اتحفظ ✔ التخصيص هيفضل زي ما هو.';
      if (window.App && App.toast) App.toast('اتحفظ ✔');
    });
    panel.querySelector('#vbReset').addEventListener('click', function () {
      sset('light', '');
      sset('dark', '');
      sset('size', 100);
      sset('arrows', true);
      if (window.Store) Store.set('coords', true);
      inpLight.value = cssVar('--board-light', '#eeeed2');
      inpDark.value = cssVar('--board-dark', '#769656');
      inpSize.value = 100;
      swCoords.checked = true;
      swArrows.checked = true;
      applyLook();
      renderPreview(prev);
      redrawArrows();
      redrawCoords();
      var n = panel.querySelector('#vbSaveNote');
      if (n) n.textContent = 'رجّعنا الألوان والحجم والإحداثيات والسهم للافتراضي.';
      if (window.App && App.toast) App.toast('رجّعنا الافتراضي');
    });
  }

  /* ================= 5. المؤقت الإجباري ================= */
  var T = { g: null, token: '', deadline: 0, timer: null, stamp: 0 };

  function thinkOn() { return !!sget('think'); }
  function thinkSecs() {
    var v = +sget('secs');
    return (v === 5 || v === 15) ? v : 10;
  }
  function currentGame() {
    if (window.Play && Play.game) return Play.game;
    if (window.App && App.currentGame) return App.currentGame();
    return null;
  }
  function humanTurn(g) {
    if (!g || !g.chess) return false;
    if (g.mode === 'local') return true;
    return g.chess.turn() === g.playerColor;
  }
  function leftSecs() {
    return Math.max(0, Math.ceil((T.deadline - Date.now()) / 1000));
  }

  function gateClosed(g) {
    if (!thinkOn() || !g || g.over || !humanTurn(g)) return false;
    if (T.g !== g) return false;
    return leftSecs() > 0;
  }

  function stopThink() {
    if (T.timer) { clearInterval(T.timer); T.timer = null; }
    T.deadline = 0;
    T.g = null;
    T.token = '';
    renderBadge();
  }

  function startThink(g, token) {
    if (T.timer) { clearInterval(T.timer); T.timer = null; }
    T.g = g;
    T.token = token;
    T.deadline = Date.now() + thinkSecs() * 1000;
    renderBadge();
    T.timer = setInterval(function () {
      if (leftSecs() <= 0) {
        if (T.timer) { clearInterval(T.timer); T.timer = null; }
        renderBadge(true);
        return;
      }
      renderBadge();
    }, 200);
  }

  function syncThink(g) {
    if (!thinkOn() || !g || g.over || !humanTurn(g)) { stopThink(); return; }
    var token = String(g.chess.history().length) + ':' + g.chess.turn();
    if (T.g === g && T.token === token) return;
    startThink(g, token);
  }

  function ensureThinkBadge() {
    var wrap = document.querySelector('#view .game-page .board-wrap');
    if (!wrap) return null;
    var el = document.getElementById('vbThink');
    if (el && el.parentNode === wrap) return el;
    if (el && el.parentNode) el.parentNode.removeChild(el);
    el = document.createElement('div');
    el.id = 'vbThink';
    el.className = 'vb-think';
    el.hidden = true;
    wrap.appendChild(el);
    return el;
  }

  function renderBadge(done) {
    var el = document.getElementById('vbThink');
    if (!el) return;
    if (!thinkOn()) { el.hidden = true; return; }
    if (done || leftSecs() <= 0) {
      var stamp = ++T.stamp;
      el.hidden = false;
      el.className = 'vb-think vb-think-done';
      el.innerHTML = '<span class="vb-think-ico">✔</span><span class="vb-think-txt">العب</span>';
      setTimeout(function () {
        if (stamp === T.stamp && leftSecs() <= 0) el.hidden = true;
      }, 900);
      return;
    }
    el.hidden = false;
    el.className = 'vb-think';
    el.innerHTML = '<span class="vb-think-ico">⏳</span><span class="vb-think-txt">فكّر… ' + leftSecs() + '</span>';
  }

  function pulseBadge() {
    var el = document.getElementById('vbThink');
    if (!el) return;
    el.classList.remove('vb-pulse');
    void el.offsetWidth;
    el.classList.add('vb-pulse');
    setTimeout(function () { el.classList.remove('vb-pulse'); }, 400);
  }

  /* ================= 6. فهم الأمر الصوتي ================= */
  var AR_FILE = { 'ا': 'a', 'ب': 'b', 'ج': 'c', 'د': 'd', 'ه': 'e', 'و': 'f', 'ز': 'g', 'ح': 'h' };
  var LETTER_WORD = {
    'ايه': 'a', 'اي': 'e', 'اف': 'f', 'بي': 'b', 'سي': 'c', 'دي': 'd',
    'جي': 'g', 'اتش': 'h', 'هاتش': 'h'
  };
  var PIECE_WORDS = [
    ['n', ['حصان', 'خيل', 'knight', 'horse']],
    ['b', ['فيل', 'bishop']],
    ['r', ['رخ', 'قلعه', 'طابيه', 'rook']],
    ['q', ['وزير', 'ملكه', 'queen']],
    ['k', ['ملك', 'شاه', 'king']],
    ['p', ['بيدق', 'جندي', 'pawn']]
  ];
  var PIECE_NAME = { n: 'الحصان', b: 'الفيل', r: 'الرخ', q: 'الوزير', k: 'الملك', p: 'البيدق' };

  function norm(s) {
    s = String(s == null ? '' : s).toLowerCase();
    s = s.replace(/[\u064B-\u0652\u0670\u0640]/g, '');
    s = s.replace(/[إأآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ئ/g, 'ي').replace(/ؤ/g, 'و').replace(/ة/g, 'ه');
    s = s.replace(/[٠-٩]/g, function (d) { return String(d.charCodeAt(0) - 0x0660); });
    s = s.replace(/[۰-۹]/g, function (d) { return String(d.charCodeAt(0) - 0x06F0); });
    s = s.replace(/[.,،؛;:!?؟"'«»()\[\]]/g, ' ');
    s = s.replace(/\s+/g, ' ').trim();
    return s;
  }

  function extractSquares(n) {
    var out = [];
    var toks = n.split(' ');
    for (var i = 0; i < toks.length; i++) {
      var t = toks[i];
      var m = t.match(/^([a-h])([1-8])([a-h])([1-8])$/);
      if (m) { out.push(m[1] + m[2], m[3] + m[4]); continue; }
      m = t.match(/^([a-h])([1-8])$/);
      if (m) { out.push(m[1] + m[2]); continue; }
      m = t.match(/^([ابجدهوزح])([1-8])$/);
      if (m) { out.push(AR_FILE[m[1]] + m[2]); continue; }
      if (/^[a-h]$/.test(t) && /^[1-8]$/.test(toks[i + 1] || '')) {
        out.push(t + toks[i + 1]); i++; continue;
      }
      if (LETTER_WORD[t] && /^[1-8]$/.test(toks[i + 1] || '')) {
        out.push(LETTER_WORD[t] + toks[i + 1]); i++; continue;
      }
      if (AR_FILE[t] && /^[1-8]$/.test(toks[i + 1] || '')) {
        out.push(AR_FILE[t] + toks[i + 1]); i++; continue;
      }
    }
    return out;
  }

  function pieceTypeOf(n) {
    for (var i = 0; i < PIECE_WORDS.length; i++) {
      var words = PIECE_WORDS[i][1];
      for (var j = 0; j < words.length; j++) {
        if (n.indexOf(words[j]) > -1) return PIECE_WORDS[i][0];
      }
    }
    return null;
  }

  function legalMoves(g) {
    try { return g.chess.moves({ verbose: true }) || []; } catch (e) { return []; }
  }
  function legalFrom(g, from) {
    try { return g.chess.moves({ square: from, verbose: true }) || []; } catch (e) { return []; }
  }

  function parseMove(g, raw) {
    var n = norm(raw);
    if (!n) return { type: 'msg', msg: 'مسمعتش أمر. جرّب «الحصان إلى f3» أو «e2 e4».' };
    if (/تبييت|قلعه صغيره|قلعه قصيره|castl.*short/.test(n)) {
      return castle(g, 'k');
    }
    if (/قلعه كبيره|castl.*long/.test(n)) {
      return castle(g, 'q');
    }
    var squares = extractSquares(n);
    var ptype = pieceTypeOf(n);

    if (squares.length >= 2) {
      var from = squares[0], to = squares[1];
      var ok = legalFrom(g, from).some(function (m) { return m.to === to; });
      if (ok) return { type: 'move', from: from, to: to };
      if (ptype) {
        var alt = legalMoves(g).filter(function (m) { return m.piece === ptype && m.to === to; });
        if (alt.length === 1) return { type: 'move', from: alt[0].from, to: to };
        if (alt.length > 1) return { type: 'choices', list: alt };
      }
      return { type: 'msg', msg: 'النقلة من ' + from + ' لـ ' + to + ' مش قانونية.' };
    }

    if (squares.length === 1) {
      var target = squares[0];
      var cands = legalMoves(g).filter(function (m) {
        return m.to === target && (!ptype || m.piece === ptype);
      });
      if (!cands.length) {
        return {
          type: 'msg',
          msg: ptype ? ('مفيش ' + PIECE_NAME[ptype] + ' يقدر يروح ' + target + '.')
            : ('مفيش نقلة تروح ' + target + '، قول القطعة كمان.')
        };
      }
      if (cands.length === 1) return { type: 'move', from: cands[0].from, to: target };
      return { type: 'choices', list: cands };
    }
    return { type: 'msg', msg: 'مفهمتش الأمر. جرّب «الحصان إلى f3» أو «e2 e4».' };
  }

  function castle(g, side) {
    var turn = g.chess.turn();
    var from = turn === 'w' ? 'e1' : 'e8';
    var to = side === 'k' ? (turn === 'w' ? 'g1' : 'g8') : (turn === 'w' ? 'c1' : 'c8');
    var ok = legalFrom(g, from).some(function (m) { return m.to === to; });
    if (ok) return { type: 'move', from: from, to: to };
    return { type: 'msg', msg: 'التبييت مش متاح دلوقتي.' };
  }

  /* ================= 7. تنفيذ الأمر ================= */
  function setState(txt, kind) {
    var el = document.getElementById('vbState');
    if (el) {
      el.textContent = txt;
      el.className = 'vb-state' + (kind ? ' vb-state-' + kind : '');
    }
  }

  function clearChoices() {
    var box = document.getElementById('vbChoices');
    if (box) box.innerHTML = '';
  }

  function showChoices(list) {
    var box = document.getElementById('vbChoices');
    if (!box) return;
    box.innerHTML = '';
    list.forEach(function (m) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'vb-choice';
      b.textContent = m.from + ' ← ' + m.to;
      b.addEventListener('click', function () {
        clearChoices();
        runMove(m.from, m.to);
      });
      box.appendChild(b);
    });
    setState('فيه أكتر من قطعة تقدر تلعب كده، اختار:', 'warn');
  }

  function runMove(from, to) {
    var g = currentGame();
    if (!g) { setState('مفيش مباراة شغالة دلوقتي.', 'warn'); return; }
    if (g.over) { setState('المباراة خلصت.', 'warn'); return; }
    if (gateClosed(g)) {
      setState('استنى المؤقت: فاضل ' + leftSecs() + ' ثانية.', 'warn');
      pulseBadge();
      return;
    }
    var before = g.chess.history().length;
    g.handleUserMove(from, to, {});
    var after = g.chess.history().length;
    if (after > before) {
      var h = g.chess.history();
      setState('تم: ' + h[h.length - 1], 'ok');
      clearChoices();
      if (window.Sound && Sound.click) Sound.click();
    } else if (gateClosed(g)) {
      setState('استنى المؤقت: فاضل ' + leftSecs() + ' ثانية.', 'warn');
      pulseBadge();
    } else {
      setState('النقلة دي مش قانونية.', 'warn');
    }
  }

  function runCommand(text) {
    var g = currentGame();
    if (!g || !g.chess) { setState('مفيش مباراة شغالة دلوقتي.', 'warn'); return; }
    if (g.over) { setState('المباراة خلصت.', 'warn'); return; }
    var res = parseMove(g, text);
    if (res.type === 'move') runMove(res.from, res.to);
    else if (res.type === 'choices') showChoices(res.list);
    else setState(res.msg, 'warn');
  }

  /* ================= 8. الصوت ================= */
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition || null;
  var rec = null;
  var listening = false;

  function setMicOn(on) {
    var b = document.getElementById('vbMic');
    if (b) b.classList.toggle('on', !!on);
    listening = !!on;
  }

  function listen() {
    if (!SR) return;
    if (listening) { try { rec && rec.stop(); } catch (e) {} setMicOn(false); return; }
    if (!rec) {
      rec = new SR();
      rec.lang = 'ar-EG';
      rec.continuous = false;
      rec.interimResults = true;
      rec.maxAlternatives = 3;
      rec.onstart = function () { setMicOn(true); setState('اتفضل، قول النقلة…'); };
      rec.onresult = function (ev) {
        var finalTxt = '', interim = '';
        for (var i = ev.resultIndex; i < ev.results.length; i++) {
          var r = ev.results[i];
          if (r.isFinal) finalTxt += r[0].transcript;
          else interim += r[0].transcript;
        }
        if (interim) setState('سمعت: ' + interim);
        if (finalTxt) {
          setState('سمعت: ' + finalTxt);
          runCommand(finalTxt);
        }
      };
      rec.onerror = function (ev) {
        setMicOn(false);
        var code = (ev && ev.error) || '';
        if (code === 'not-allowed' || code === 'service-not-allowed') {
          setState('المتصفح مش مسموح له بالميكروفون. اسمح له من إعدادات الموقع.', 'warn');
        } else if (code === 'no-speech') {
          setState('مسمعتش حاجة، دوس المايك تاني.', 'warn');
        } else if (code === 'network') {
          setState('التعرف على الصوت محتاج نت. اكتب النقلة تحت.', 'warn');
        } else {
          setState('الصوت مش شغال دلوقتي. اكتب النقلة تحت.', 'warn');
        }
      };
      rec.onend = function () { setMicOn(false); };
    }
    try { rec.start(); } catch (e) { setState('دوس المايك تاني.', 'warn'); }
  }

  /* ================= 9. شريط الأوامر جوه صفحة اللعب ================= */
  function ensureBar() {
    var side = document.querySelector('#view .game-page .game-side');
    if (!side) return null;
    var bar = document.getElementById('vbBar');
    if (bar && bar.parentNode === side) return bar;
    if (bar && bar.parentNode) bar.parentNode.removeChild(bar);
    bar = document.createElement('div');
    bar.className = 'vb-bar';
    bar.id = 'vbBar';
    bar.innerHTML =
      '<div class="vb-bar-top">' +
        (SR ? '<button type="button" class="vb-mic" id="vbMic" aria-label="اتكلم">🎙️</button>' : '') +
        '<span class="vb-state" id="vbState">' +
          (SR ? 'دوس المايك واقول النقلة' : 'المتصفح مش بيدعم الصوت — اكتب النقلة') +
        '</span>' +
      '</div>' +
      '<form class="vb-form" id="vbForm">' +
        '<input type="text" id="vbText" autocomplete="off" autocapitalize="off" ' +
          'spellcheck="false" placeholder="اكتب: الحصان إلى f3">' +
        '<button type="submit">نفّذ</button>' +
      '</form>' +
      '<div class="vb-choices" id="vbChoices"></div>';
    side.appendChild(bar);

    var mic = bar.querySelector('#vbMic');
    if (mic) mic.addEventListener('click', function () { listen(); });
    bar.querySelector('#vbForm').addEventListener('submit', function (ev) {
      ev.preventDefault();
      var inp = bar.querySelector('#vbText');
      var txt = (inp && inp.value) || '';
      if (!txt.trim()) { setState('اكتب النقلة الأول.', 'warn'); return; }
      runCommand(txt);
      if (inp) inp.value = '';
    });
    return bar;
  }

  function removeBar() {
    var bar = document.getElementById('vbBar');
    if (bar && bar.parentNode) bar.parentNode.removeChild(bar);
    if (rec && listening) { try { rec.stop(); } catch (e) {} }
    setMicOn(false);
  }

  /* ================= 10. لفّ الدوال القديمة وقت التشغيل ================= */
  function wrapApp() {
    if (!window.App || typeof App.render !== 'function' || App.__vbWrapped) return !!window.App;
    App.__vbWrapped = true;
    var orig = App.render;
    App.render = function () {
      var r = orig.apply(this, arguments);
      try { sync(); } catch (e) { boom(e); }
      return r;
    };
    return true;
  }

  function wrapBoard() {
    if (!window.Board || !Board.prototype || Board.prototype.__vbWrapped) return !!window.Board;
    var P = Board.prototype;
    P.__vbWrapped = true;

    var build = P.build;
    P.build = function () {
      var r = build.apply(this, arguments);
      try {
        regBoard(this);
        drawArrow(this, null, null);
      } catch (e) { boom(e); }
      return r;
    };

    var hl = P.highlightLast;
    P.highlightLast = function (from, to) {
      var r = hl.apply(this, arguments);
      try { drawArrow(this, from, to); } catch (e) { boom(e); }
      return r;
    };
    return true;
  }

  function wrapGame() {
    if (!window.Game || !Game.prototype || Game.prototype.__vbWrapped) return !!window.Game;
    var P = Game.prototype;
    P.__vbWrapped = true;

    var handle = P.handleUserMove;
    P.handleUserMove = function (from, to, meta) {
      if (gateClosed(this)) {
        pulseBadge();
        try {
          if (this.board && this.board.clearSelection) this.board.clearSelection();
          if (this.board && this.board.flashIllegal) this.board.flashIllegal();
        } catch (e) { boom(e); }
        if (window.App && App.toast) App.toast('استنى المؤقت: فاضل ' + leftSecs() + ' ثانية');
        return;
      }
      return handle.apply(this, arguments);
    };

    var doMove = P.doMove;
    P.doMove = function () {
      var r = doMove.apply(this, arguments);
      try { syncThink(this); } catch (e) { boom(e); }
      return r;
    };

    var startClock = P.startClock;
    P.startClock = function () {
      var r = startClock.apply(this, arguments);
      try { syncThink(this); } catch (e) { boom(e); }
      return r;
    };

    var takeback = P.takeback;
    P.takeback = function () {
      var r = takeback.apply(this, arguments);
      try { syncThink(this); } catch (e) { boom(e); }
      return r;
    };

    var finish = P.finish;
    P.finish = function () {
      var r = finish.apply(this, arguments);
      try { stopThink(); } catch (e) { boom(e); }
      return r;
    };
    return true;
  }

  /* ================= 11. مزامنة الشاشة مع الصفحة اللي مفتوحة ================= */
  function sync() {
    applyLook();
    var route = (location.hash || '#/home').replace(/^#\/?/, '');
    var inGame = route.indexOf('game') === 0;

    if (inGame) {
      if (sget('voice')) ensureBar();
      else removeBar();
      ensureThinkBadge();
      renderBadge();
      redrawArrows();
    } else {
      removeBar();
    }
    if (route === 'settings') injectSettings();
  }

  /* ================= 12. التشغيل + إعادة المحاولة ================= */
  function boot() {
    if (!wrapApp()) { setTimeout(boot, 80); return; }
    wrapBoard();
    wrapGame();
    applyLook();
    var g = currentGame();
    if (g && sget('think')) { T.token = ''; syncThink(g); }
    sync();
  }

  /* API صغيرة للاختبار والتشخيص بس */
  window.VB = {
    parse: function (txt) {
      var g = currentGame();
      return g ? parseMove(g, txt) : null;
    },
    run: runCommand,
    settings: { get: sget, set: sset },
    errors: function () { return ERRORS.slice(); },
    listening: function () { return listening; },
    think: function () {
      return { on: thinkOn(), left: leftSecs(), secs: thinkSecs(), same: T.g === currentGame() };
    },
    supported: function () { return !!SR; }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
