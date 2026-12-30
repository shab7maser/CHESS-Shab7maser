/* ============================================================================
   js/piecesounds.js — أصوات قطع الشطرنج: ٣ مجموعات صوتية، ولكل قطعة صوتها.

   إيه اللي الملف بيعمله:
     • ٣ مجموعات يختار منها اللاعب من الإعدادات: خشب / كلاسيك / إلكتروني.
     • جوه كل مجموعة، كل قطعة ليها صوت مختلف: بيدق، حصان، فيل، رخ، وزير، ملك.
       وفيه كمان أصوات للأكل، التبييت، الكش، والكش مات.
     • كل الأصوات بتتولّد بالـ Web Audio — مفيش ولا ملف صوت واحد.
     • الاختيار بيتحفظ في Store، وبيفضل زي ما هو بعد إعادة تحميل الصفحة.
     • في الإعدادات زرار تجربة لكل قطعة، تسمع الصوت قبل ما تختار.

   طريقة الربط: بنلفّ window.Sound وقت التشغيل (بعد ما الموقع يحمّل) — مفيش
   أي ملف قديم اتعدّل. الصوت الأصلي بيفضل شغال لو اللاعب مختارش مجموعة.
   ============================================================================ */
(function () {
  'use strict';

  var PACK_KEY = 'tmSoundPack';
  var PACKS = ['wood', 'classic', 'electronic'];

  function sget(k, d) {
    try { return window.Store ? Store.get(k) : d; } catch (e) { return d; }
  }
  function sset(k, v) {
    try { if (window.Store) Store.set(k, v); } catch (e) {}
  }

  /* ==========================================================================
     ١) محرّك الصوت — Web Audio بس، مفيش ملفات
     ========================================================================== */

  var AC = window.AudioContext || window.webkitAudioContext;
  var actx = null, bus = null;
  var played = { count: 0, last: '' };

  function ac() {
    if (!AC) return null;
    if (!actx) {
      try {
        actx = new AC();
        bus = actx.createGain();
        bus.gain.value = 0.9;
        bus.connect(actx.destination);
      } catch (e) { actx = null; return null; }
    }
    if (actx.state === 'suspended') { try { actx.resume(); } catch (e) {} }
    return actx;
  }

  function unlock() { ac(); }
  document.addEventListener('pointerdown', unlock, true);
  document.addEventListener('touchstart', unlock, true);
  document.addEventListener('keydown', unlock, true);

  /* مستوى المؤثرات اللي في الإعدادات، لو موجود */
  function level() {
    var v = 0.6;
    try {
      var st = window.Sound && Sound.stats ? Sound.stats() : null;
      if (st && st.cfg && typeof st.cfg.sfxVol === 'number') v = st.cfg.sfxVol;
    } catch (e) {}
    v = Math.max(0, Math.min(1, v));
    return v <= 0 ? 0 : (0.4 + 0.6 * v);
  }

  function noise(t, dur, freq, q, gain, type) {
    var c = ac(); if (!c || gain <= 0) return;
    var len = Math.max(1, Math.floor(c.sampleRate * Math.max(0.02, dur)));
    var buf = c.createBuffer(1, len, c.sampleRate);
    var d = buf.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    var src = c.createBufferSource(); src.buffer = buf;
    var f = c.createBiquadFilter();
    f.type = type || 'bandpass';
    f.frequency.setValueAtTime(freq, t);
    f.Q.value = q || 1;
    var g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(0.03, dur));
    src.connect(f); f.connect(g); g.connect(bus);
    src.start(t); src.stop(t + dur + 0.03);
  }

  function tone(t, freq, dur, gain, type, glide) {
    var c = ac(); if (!c || gain <= 0) return;
    var o = c.createOscillator();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, t);
    if (glide) o.frequency.exponentialRampToValueAtTime(Math.max(24, glide), t + dur);
    var g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(0.03, dur));
    o.connect(g); g.connect(bus);
    o.start(t); o.stop(t + dur + 0.04);
  }

  /* ==========================================================================
     ٢) صوت كل قطعة في كل مجموعة
     ========================================================================== */

  /* كل قطعة ليها نغمة و«خشونة» مختلفة: البيدق أعلى وأقصر حاجة، والملك أعمق
     وأطول حاجة. المجموعة بتغيّر نوع الموجة وطريقة الطقطقة. */
  var VOICE = {
    wood: {
      wave: 'sine', click: 1,
      p: { f: 620, d: 0.045, g: 0.16, nf: 2300, ng: 0.22 },
      n: { f: 400, d: 0.065, g: 0.18, nf: 1700, ng: 0.30 },
      b: { f: 320, d: 0.085, g: 0.19, nf: 1300, ng: 0.28 },
      r: { f: 210, d: 0.10, g: 0.22, nf: 950, ng: 0.38 },
      q: { f: 285, d: 0.105, g: 0.21, nf: 1150, ng: 0.32 },
      k: { f: 150, d: 0.135, g: 0.24, nf: 720, ng: 0.42 }
    },
    classic: {
      wave: 'triangle', click: 0.25,
      p: { f: 880, d: 0.07, g: 0.15, nf: 2600, ng: 0.05 },
      n: { f: 660, d: 0.09, g: 0.16, nf: 2000, ng: 0.06 },
      b: { f: 587, d: 0.11, g: 0.17, nf: 1700, ng: 0.06 },
      r: { f: 392, d: 0.13, g: 0.19, nf: 1400, ng: 0.07 },
      q: { f: 494, d: 0.14, g: 0.18, nf: 1550, ng: 0.06 },
      k: { f: 262, d: 0.18, g: 0.21, nf: 1100, ng: 0.08 }
    },
    electronic: {
      wave: 'square', click: 0,
      p: { f: 1040, d: 0.04, g: 0.11, nf: 0, ng: 0 },
      n: { f: 780, d: 0.05, g: 0.12, nf: 0, ng: 0 },
      b: { f: 620, d: 0.06, g: 0.12, nf: 0, ng: 0 },
      r: { f: 420, d: 0.07, g: 0.13, nf: 0, ng: 0 },
      q: { f: 520, d: 0.075, g: 0.12, nf: 0, ng: 0 },
      k: { f: 300, d: 0.10, g: 0.14, nf: 0, ng: 0 }
    }
  };

  var PIECE_NAME = { p: 'بيدق', n: 'حصان', b: 'فيل', r: 'رخ', q: 'وزير', k: 'ملك' };

  /* صوت القطعة نفسها. لكل قطعة لمستها: الحصان نقرتين، الفيل لمعة، الوزير
     نغمتين، الملك نغمة تحته غليظة، البيدق نقرة واحدة قصيرة. */
  function pieceSound(pack, piece, v, t) {
    var V = VOICE[pack] || VOICE.wood;
    var q = V[piece] || V.p;
    var w = V.wave;

    if (q.ng > 0) noise(t, q.d * 0.8, q.nf, 1.3, q.ng * v, 'bandpass');
    tone(t, q.f, q.d, q.g * v, w, q.f * 0.84);

    if (piece === 'n') {
      tone(t + 0.055, q.f * 1.12, q.d * 0.8, q.g * 0.85 * v, w, q.f * 0.95);
    } else if (piece === 'b') {
      tone(t + 0.03, q.f * 2.4, q.d * 0.9, q.g * 0.35 * v, 'sine');
    } else if (piece === 'q') {
      tone(t + 0.04, q.f * 1.5, q.d * 0.9, q.g * 0.7 * v, w);
    } else if (piece === 'k') {
      tone(t + 0.01, q.f * 0.5, q.d * 1.5, q.g * 0.9 * v, 'sine');
    }
  }

  /* الأكل: صوت القطعة + ضربة تحت */
  function captureSound(pack, piece, v, t) {
    var V = VOICE[pack] || VOICE.wood;
    var q = V[piece] || V.p;
    if (V.click > 0) noise(t, q.d * 1.4, q.nf * 0.75, 1.1, q.ng * 1.5 * v, 'bandpass');
    tone(t, q.f * 0.92, q.d * 1.2, q.g * 1.25 * v, V.wave, q.f * 0.6);
    tone(t + 0.045, q.f * 0.55, q.d * 1.4, q.g * 1.05 * v, V.wave === 'square' ? 'sawtooth' : 'sine', q.f * 0.4);
  }

  function castleSound(pack, v, t) {
    var V = VOICE[pack] || VOICE.wood;
    var q = V.r;
    if (V.click > 0) {
      noise(t, 0.05, q.nf * 1.4, 1.5, q.ng * 0.8 * v, 'bandpass');
      noise(t + 0.085, 0.05, q.nf * 1.2, 1.5, q.ng * 0.8 * v, 'bandpass');
    }
    tone(t, q.f * 1.6, 0.06, q.g * 0.9 * v, V.wave);
    tone(t + 0.085, q.f * 1.15, 0.08, q.g * v, V.wave, q.f);
  }

  function checkSound(pack, v, t) {
    var V = VOICE[pack] || VOICE.wood;
    if (V.click > 0) noise(t, 0.045, 2600, 2.2, 0.34 * v, 'bandpass');
    tone(t, V.wave === 'square' ? 1180 : 880, 0.12, 0.22 * v, V.wave);
    tone(t + 0.085, V.wave === 'square' ? 1180 : 1320, 0.10, 0.16 * v, V.wave);
  }

  function mateSound(pack, v, t) {
    var V = VOICE[pack] || VOICE.wood;
    var base = V.wave === 'square' ? 1040 : (V.wave === 'triangle' ? 784 : 320);
    var steps = V.wave === 'square' ? [1, 0.75, 0.5, 0.29] : [1, 0.74, 0.5, 0.33];
    for (var i = 0; i < steps.length; i++) {
      var at = t + i * (V.wave === 'square' ? 0.10 : 0.13);
      if (V.click > 0) noise(at, 0.06, 1200 - i * 150, 1.2, 0.30 * v, 'bandpass');
      tone(at, base * steps[i], 0.14 + i * 0.03, 0.22 * v, V.wave, base * steps[i] * 0.85);
    }
  }

  function currentPack() {
    var p = sget(PACK_KEY, '');
    return PACKS.indexOf(p) > -1 ? p : '';
  }

  /* بيشغّل صوت واحد. بيرجع true لو اتعمل (أو لو الصوت مقفول في الموقع). */
  function playPack(kind, piece) {
    var pack = currentPack();
    if (!pack) return false;
    /* مفتاح المؤثرات في الموقع هو اللي بيحكم: لو مقفول، مفيش صوت */
    try { if (window.Sound && Sound.on && Sound.on() === false) return true; } catch (e) {}
    var v = level();
    if (!v) return true;
    var c = ac();
    if (!c) return false;
    var t = c.currentTime + 0.012;
    var pc = PIECE_NAME[piece] ? piece : 'p';
    try {
      if (kind === 'capture') captureSound(pack, pc, v, t);
      else if (kind === 'castle') castleSound(pack, v, t);
      else if (kind === 'check') checkSound(pack, v, t);
      else if (kind === 'mate') mateSound(pack, v, t);
      else pieceSound(pack, pc, v, t);
    } catch (e) { return false; }
    played.count++;
    played.last = kind + ':' + pc + ':' + pack;
    return true;
  }

  /* ==========================================================================
     ٣) ربط الأصوات: بناخد مكان الأصوات الأصلية بس لما مجموعة مختارة
     ========================================================================== */

  /* آخر نقلة اتلعبت على الرقعة، عشان نعرف القطعة اللي اتحركت */
  function lastMove() {
    try {
      var g = window.Play && Play.game;
      if (g && g.chess && g.chess.history) {
        var h = g.chess.history({ verbose: true });
        if (h && h.length) return h[h.length - 1];
      }
    } catch (e) {}
    return null;
  }

  function movingPiece() {
    var mv = lastMove();
    return (mv && mv.piece) ? mv.piece : 'p';
  }

  function isMate() {
    try {
      var g = window.Play && Play.game;
      if (g && g.chess && g.chess.isCheckmate) return !!g.chess.isCheckmate();
    } catch (e) {}
    return false;
  }

  var mateAt = 0;

  function hookSound() {
    var S = window.Sound;
    if (!S || S.__tmPacks || typeof S.move !== 'function') return false;
    var orig = {
      move: S.move, capture: S.capture, castle: S.castle,
      check: S.check, win: S.win, lose: S.lose
    };
    S.move = function (captured, check) {
      if (currentPack()) { playPack(captured ? 'capture' : 'move', movingPiece()); return; }
      return orig.move.apply(S, arguments);
    };
    S.capture = function () {
      if (currentPack()) { playPack('capture', movingPiece()); return; }
      return orig.capture.apply(S, arguments);
    };
    S.castle = function () {
      if (currentPack()) { playPack('castle'); return; }
      return orig.castle.apply(S, arguments);
    };
    S.check = function () {
      if (!currentPack()) return orig.check.apply(S, arguments);
      if (isMate()) { mateAt = Date.now(); playPack('mate'); return; }
      playPack('check');
    };
    S.win = function () {
      /* كش مات صوته اتشغّل خلاص في Sound.check، فمش بنكرّره */
      if (currentPack() && isMate() && Date.now() - mateAt < 2000) return;
      return orig.win.apply(S, arguments);
    };
    S.lose = function () {
      if (currentPack() && isMate() && Date.now() - mateAt < 2000) return;
      return orig.lose.apply(S, arguments);
    };
    S.__tmPacks = true;
    return true;
  }

  /* ==========================================================================
     ٤) قسم «أصوات القطع» في الإعدادات
     ========================================================================== */

  var PACK_LABEL = { '': 'أصوات الموقع', wood: 'خشب', classic: 'كلاسيك', electronic: 'إلكتروني' };
  var PIECES = [['p', 'بيدق'], ['n', 'حصان'], ['b', 'فيل'], ['r', 'رخ'], ['q', 'وزير'], ['k', 'ملك']];

  function packHint() {
    var p = currentPack();
    if (!p) return 'الموقع بيشتغل بأصواته الأصلية. اختار مجموعة لو عايز لكل قطعة صوتها الخاص.';
    if (p === 'wood') return 'خشب: طقطقة جافة على الرقعة — البيدق نقرة خفيفة، والملك ضربة غليظة.';
    if (p === 'classic') return 'كلاسيك: نغمات نضيفة هادية، وكل قطعة ليها درجة مختلفة.';
    return 'إلكتروني: بليبات قصيرة حادة — الحصان بليتين، والوزير بليبتين متتابعين.';
  }

  function sectionHtml() {
    var cur = currentPack();
    return '<div class="set-group tm-sound-group" id="tmSoundGroup">' +
      '<div class="tm-set-head">' +
        '<span class="set-lab">أصوات القطع</span>' +
        '<span class="tm-set-sub">٣ مجموعات، ولكل قطعة صوتها — كلها بتتولّد من المتصفح، مفيش ملفات صوت</span>' +
      '</div>' +
      '<div class="set-row col">' +
        '<div class="chip-row tm-packrow" id="tmPackRow">' +
          ['', 'wood', 'classic', 'electronic'].map(function (k) {
            return '<button type="button" class="chip' + (k === cur ? ' on' : '') +
              '" data-tmpack="' + k + '">' + PACK_LABEL[k] + '</button>';
          }).join('') +
        '</div>' +
        '<div class="set-hint" id="tmPackHint">' + packHint() + '</div>' +
      '</div>' +
      '<div class="set-row col">' +
        '<div class="set-lab">اسمع كل قطعة</div>' +
        '<div class="tm-testrow" id="tmTestRow">' +
          PIECES.map(function (f) {
            return '<button type="button" class="tm-chip" data-tmtest="' + f[0] + '">' + f[1] + '</button>';
          }).join('') +
        '</div>' +
        '<div class="tm-testrow tm-testrow2">' +
          '<button type="button" class="tm-chip" data-tmtest="capture">أكل</button>' +
          '<button type="button" class="tm-chip" data-tmtest="castle">تبييت</button>' +
          '<button type="button" class="tm-chip" data-tmtest="check">كش</button>' +
          '<button type="button" class="tm-chip" data-tmtest="mate">مات</button>' +
        '</div>' +
        '<div class="set-hint">لو مختار «أصوات الموقع» التجربة بتسمعك الأصوات الأصلية.</div>' +
      '</div>' +
      '</div>';
  }

  function refresh() {
    var row = document.getElementById('tmPackRow');
    if (!row) return;
    var cur = currentPack();
    var btns = row.querySelectorAll('[data-tmpack]');
    for (var i = 0; i < btns.length; i++) btns[i].classList.toggle('on', btns[i].dataset.tmpack === cur);
    var hint = document.getElementById('tmPackHint');
    if (hint) hint.textContent = packHint();
  }

  function bind() {
    var row = document.getElementById('tmPackRow');
    if (row && !row.__tmBound) {
      row.addEventListener('click', function (e) {
        var b = e.target.closest('[data-tmpack]');
        if (!b) return;
        sset(PACK_KEY, b.dataset.tmpack || '');
        refresh();
        if (currentPack()) playPack('move', 'q');
        else { try { if (window.Sound && Sound.click) Sound.click(); } catch (e2) {} }
      });
      row.__tmBound = true;
    }
    var test = document.getElementById('tmTestRow');
    var test2 = test ? test.parentNode : null;
    if (test2 && !test2.__tmBound) {
      test2.addEventListener('click', function (e) {
        var b = e.target.closest('[data-tmtest]');
        if (!b) return;
        var key = b.dataset.tmtest;
        if (currentPack()) {
          if (key === 'capture' || key === 'castle' || key === 'check' || key === 'mate') playPack(key, 'q');
          else playPack('move', key);
          return;
        }
        var map = { capture: 'capture', castle: 'castle', check: 'check', mate: 'mate' };
        try {
          if (window.Sound && Sound.preview) Sound.preview(map[key] || 'move');
        } catch (e2) {}
      });
      test2.__tmBound = true;
    }
  }

  function mountSection() {
    var page = document.querySelector('#view .page.settings');
    if (!page) return;
    if (document.getElementById('tmSoundGroup')) { refresh(); return; }
    var box = document.createElement('div');
    box.innerHTML = sectionHtml();
    var node = box.firstElementChild;
    if (!node) return;
    var anchor = document.getElementById('audioGroup') || page.querySelector('.set-group');
    if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(node, anchor.nextSibling);
    else page.appendChild(node);
    bind();
    refresh();
  }

  /* ==========================================================================
     ٥) الربط وقت التشغيل — لفة على App.renderSettings مع إعادة محاولة
     ========================================================================== */

  function hookSettings() {
    var App = window.App;
    if (!App || typeof App.renderSettings !== 'function' || App.__tmSoundSettings) return false;
    var orig = App.renderSettings;
    App.renderSettings = function () {
      var out = orig.apply(App, arguments);
      try { mountSection(); } catch (e) {}
      return out;
    };
    App.__tmSoundSettings = true;
    return true;
  }

  var tries = 0;
  function boot() {
    var okSound = hookSound();
    var okSet = hookSettings();
    /* لو window.App لسه مش موجود، بنعيد المحاولة بـ setTimeout */
    if (!(okSound && okSet) && tries < 60) {
      tries++;
      setTimeout(boot, 120);
      return;
    }
    try { if (document.querySelector('#view .page.settings')) mountSection(); } catch (e) {}
  }

  /* واجهة صغيرة للاختبار والتشخيص */
  window.PieceSounds = {
    packs: function () { return PACKS.slice(); },
    pack: function () { return currentPack(); },
    set: function (p) { sset(PACK_KEY, PACKS.indexOf(p) > -1 ? p : ''); return currentPack(); },
    play: function (kind, piece) { return playPack(kind || 'move', piece || 'q'); },
    stats: function () {
      return {
        pack: currentPack(),
        count: played.count,
        last: played.last,
        context: actx ? actx.state : 'none',
        names: PIECE_NAME
      };
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
