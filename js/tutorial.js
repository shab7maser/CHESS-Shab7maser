/* Interactive tutorial for the site: a small question on the first open, a
   guided tour over the real pages (spotlight on the real element, a card with
   the explanation), two hands-on boards, and a row in the settings to run it
   again. Nothing here touches the game logic: it reads the page, scrolls it,
   and opens routes the site already has. */
(function () {
  'use strict';

  var KEY = 'shab7maser_tutorial_v1';     // {asked: true, done: true}
  var SKIP_ROUTES = ['game', 'analysis']; // never interrupt a match or a review

  /* ================= text ================= */
  var TEXTS = {
    ar: {
      askTitle: 'تحب تتعلم الموقع في دقيقة؟',
      askBody: 'جولة قصيرة على الرقعة، طريقة تحريك القطع، وبداية مباراة مع البوت أو مع صاحبك.',
      yes: 'أيوه',
      no: 'لا شكرًا',
      next: 'التالي',
      skip: 'تخطي التوتوريال',
      close: 'إغلاق',
      last: 'خلصنا',
      doneToast: 'خلصنا! لو حبيت تفتح التوتوريال تاني: الإعدادات ← التوتوريال.',

      welcomeT: 'أهلًا بيك في شطرنج',
      welcomeB: 'جولة سريعة في دقيقة: الرقعة، إزاي تحرك القطع، وإزاي تبدأ مباراة. تقدر تخرج في أي وقت من ✕ أو «تخطي التوتوريال».',

      boardT: 'الرقعة والقطع',
      boardB: 'الرقعة ٨×٨ مربع. كل لاعب عنده ١٦ قطعة: ملك، وزير، رخّين، فيلين، حصانين، و٨ بيادق. أنت بتلعب من تحت (الأبيض) والبوت من فوق (الأسود). العواميد بحروف a–h والصفوف بأرقام ١–٨.',

      moveT: 'إزاي تحرك قطعة',
      moveB: 'دوس على أي قطعة بيضاء، هتلاقي نقط صغيرة على المربعات اللي تقدر تروحها. دوس على واحدة منهم وخلاص.',
      moveHint: 'جرّب البيدق e2 الأول، وبعدها جرّب الملك.',
      moveDone: 'تمام! دي الطريقة: تدوس على القطعة، تشوف حركاتها، وتدوس على المربع اللي عايزه.',

      captureT: 'الأكل والكش',
      captureB: 'لو المربع اللي هتروحه فيه قطعة للخصم، بتاكلها وتاخد مكانها. جرّب: دوس على الوزير الأبيض (d1) وكُل الرخ الأسود (d8).',
      captureHint: 'دوس على الوزير الأبيض d1، وبعدها على الرخ الأسود d8.',
      captureDone: 'أكلت الرخ ✓ والملك الأسود بقى في كش، شايف المربع الأحمر؟ الكش معناه إن الملك في خطر ولازم صاحبه يدافع عنه فورًا.',

      botT: 'مباراة مع البوت',
      botB: 'من «لعب حر» بتختار مستوى البوت من ١ (سهل جدًا) لحد ٦ (مستحيل)، وتختار الوقت (مفتوح، أو ٥/١٠/١٥ دقيقة، أو وقت تحدده بنفسك)، وتختار لونك. البوت بيلعب لوحده، وفيه زرار «رجوع نقلة» على حسب المستوى.',

      friendT: 'العب مع صاحبك',
      friendB: 'نفس الجهاز، أو بكود من ٦ حروف: بتعمل كود وتدوس «نسخ اللينك» وتبعته لصاحبك يفتحه ويدخل معاك. جوه المباراة فيه شات وإيموجي وإيقاف مؤقت وإعادة، وسجل لكل صاحب لوحده.',

      settingsT: 'الإعدادات',
      settingsB: 'من هنا بتظبط الصوت والموسيقى (كل واحد بمستواه)، والثيم فاتح أو غامق أو تلقائي، واللغة — الموقع فيه ١٦ لغة. إعداداتك وتقدمك بيتحفظوا لوحدهم على جهازك.',

      firstMatchT: 'يلا نلعب أول ماتش',
      firstMatchB: 'آخر خطوة: مباراة حقيقية مع أسهل بوت (المستوى ١). أنت الأبيض، ومفيش وقت — العب على راحتك، ولو حبيت تخرج من المباراة فيه زرار «الرئيسية» جانب الرقعة.',
      startMatch: 'يلا نلعب أول ماتش',

      rowTitle: 'التوتوريال',
      rowHint: 'جولة سريعة تشرح الموقع خطوة بخطوة.',
      rowBtn: 'ابدأ التوتوريال'
    },

    en: {
      askTitle: 'Want to learn the site in a minute?',
      askBody: 'A short tour: the board, how to move a piece, and how to start a match against the bot or a friend.',
      yes: 'Yes',
      no: 'No thanks',
      next: 'Next',
      skip: 'Skip the tutorial',
      close: 'Close',
      last: 'Done',
      doneToast: 'All set. To run the tutorial again: Settings, then Tutorial.',

      welcomeT: 'Welcome to شطرنج',
      welcomeB: 'One quick minute: the board, how to move a piece, and how to start a match. Leave any time with ✕ or "Skip the tutorial".',

      boardT: 'The board and the pieces',
      boardB: 'The board is 8×8 squares. Each side has 16 pieces: king, queen, two rooks, two bishops, two knights and eight pawns. You play from the bottom (White), the bot from the top (Black). Files are a–h, ranks 1–8.',

      moveT: 'How to move a piece',
      moveB: 'Tap a white piece: small dots show every square it can go to. Tap one of them to play the move.',
      moveHint: 'Try the e2 pawn first, then the king.',
      moveDone: 'That is the whole idea: tap the piece, see its moves, tap the square you want.',

      captureT: 'Captures and check',
      captureB: 'If the square you move to holds an enemy piece, you take it. Try it: tap the white queen on d1 and take the black rook on d8.',
      captureHint: 'Tap the white queen on d1, then the black rook on d8.',
      captureDone: 'Rook taken ✓ and the black king is now in check, the red square. Check means the king is attacked and has to be defended right away.',

      botT: 'Play the bot',
      botB: 'In "Free play" you pick the bot level from 1 (very easy) to 6 (impossible), the clock (no clock, 5/10/15 minutes, or your own time), and your colour. The bot moves by itself, and you get a take-back button depending on the level.',

      friendT: 'Play a friend',
      friendB: 'Same device, or with a 6-letter code: create one, tap "Copy link" and send it to your friend to open and join. Inside the match there is chat, emoji, pause and rematch, plus a separate record for each friend.',

      settingsT: 'Settings',
      settingsB: 'Set the sound and the music (each with its own level), the theme (light, dark or auto) and the language, the site has 16. Your settings and progress are saved on your device automatically.',

      firstMatchT: 'Let us play your first match',
      firstMatchB: 'Last step: a real game against the easiest bot (level 1). You are White and there is no clock, so take your time. To leave the game, use the Home button beside the board.',
      startMatch: 'Let us play your first match',

      rowTitle: 'Tutorial',
      rowHint: 'A quick guided tour of the site.',
      rowBtn: 'Start the tutorial'
    }
  };

  function lang() {
    var l = '';
    try { l = window.Store ? Store.get('lang') : ''; } catch (e) {}
    if (l === 'ar' || l === 'eg') return 'ar';
    return l ? 'en' : 'ar';
  }

  function T(k) {
    var d = TEXTS[lang()] || TEXTS.ar;
    return d[k] != null ? d[k] : (TEXTS.ar[k] != null ? TEXTS.ar[k] : k);
  }

  /* ================= the steps ================= */
  var STEPS = [
    { key: 'welcome' },
    { key: 'board', demo: 'start' },
    { key: 'move', demo: 'move' },
    { key: 'capture', demo: 'capture' },
    { key: 'bot', route: '#/play', target: '.level-grid .level-card' },
    { key: 'friend', route: '#/friend', target: '.code-box, #btnCreate' },
    { key: 'settings', route: '#/settings', target: '#chkSound', pick: rowOf },
    { key: 'firstMatch', route: '#/home' }
  ];

  var DEMOS = {
    start: { fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1' },
    move: { fen: '4k3/8/8/8/8/8/4P3/4K3 w - - 0 1' },
    capture: { fen: '3r2k1/8/8/8/8/8/8/3Q2K1 w - - 0 1' }
  };

  /* ================= state ================= */
  var saved = read();
  var layer = null;        // the tour overlay
  var askLayer = null;     // the first-open question
  var idx = 0;
  var demoBoard = null;
  var targetEl = null;
  var startRoute = '';
  var askShown = false;
  var askTimer = 0;
  var rafPending = false;

  function read() {
    try {
      var raw = localStorage.getItem(KEY);
      var o = raw ? JSON.parse(raw) : null;
      return { asked: !!(o && o.asked), done: !!(o && o.done) };
    } catch (e) { return { asked: false, done: false }; }
  }

  function write(p) {
    for (var k in p) if (Object.prototype.hasOwnProperty.call(p, k)) saved[k] = p[k];
    try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch (e) {}
  }

  /* ================= small helpers ================= */
  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  function sound(name) {
    try { if (window.Sound && typeof Sound[name] === 'function') Sound[name](); } catch (e) {}
  }

  function route() {
    return (location.hash || '#/home').replace(/^#\/?/, '').split('/')[0] || 'home';
  }

  function hidePwa() {
    var b = document.getElementById('pwaBanner');
    if (b && b.parentNode) b.parentNode.removeChild(b);
  }

  /* the install banner lives at the bottom too: keep it out of the way while a
     layer is open, and stop watching as soon as both are gone */
  var pwaWatch = 0;
  function watchPwa() {
    if (pwaWatch) return;
    pwaWatch = setInterval(function () {
      if (!layer && !askLayer) { clearInterval(pwaWatch); pwaWatch = 0; return; }
      hidePwa();
    }, 800);
  }

  function rowOf(node) {
    var r = node && node.closest ? node.closest('.set-row') : null;
    return r || node;
  }

  function box(e, x, y, w, h) {
    if (!e) return;
    e.style.left = Math.round(x) + 'px';
    e.style.top = Math.round(y) + 'px';
    e.style.width = Math.max(0, Math.round(w)) + 'px';
    e.style.height = Math.max(0, Math.round(h)) + 'px';
  }

  function kingSquare(chess, color) {
    var rows = chess.board();
    for (var r = 0; r < 8; r++) {
      for (var c = 0; c < 8; c++) {
        var cell = rows[r][c];
        if (cell && cell.type === 'k' && cell.color === color) return cell.square;
      }
    }
    return null;
  }

  /* ================= the first-open question ================= */
  function scheduleAsk() {
    clearTimeout(askTimer);
    askTimer = setTimeout(maybeAsk, 650);
  }

  function maybeAsk() {
    if (askShown || layer || askLayer) return;
    if (!window.App || !window.Store) return;
    if (saved.asked) return;
    if (!Store.get('seenIntro') || !Store.get('lang')) return;   // the first-run card comes first
    if (document.querySelector('.overlay')) return;              // a modal is open
    if (SKIP_ROUTES.indexOf(route()) > -1) return;
    askShown = true;
    showAsk();
  }

  function showAsk() {
    var l = el('div', 'tut-layer ask');
    l.innerHTML =
      '<div class="tut-ask">' +
      '  <div class="tut-ask-art" aria-hidden="true"><span>♞</span></div>' +
      '  <h3 class="tut-ask-title">' + esc(T('askTitle')) + '</h3>' +
      '  <p class="tut-ask-body">' + esc(T('askBody')) + '</p>' +
      '  <div class="tut-ask-actions">' +
      '    <button class="btn primary big" type="button" id="tutYes">' + esc(T('yes')) + '</button>' +
      '    <button class="btn ghost big" type="button" id="tutNo">' + esc(T('no')) + '</button>' +
      '  </div>' +
      '</div>';
    askLayer = l;
    hidePwa();
    watchPwa();
    document.body.appendChild(l);
    requestAnimationFrame(function () { l.classList.add('in'); });

    l.querySelector('#tutYes').addEventListener('click', function () {
      sound('click');
      write({ asked: true });
      dropAsk();
      open();
    });
    l.querySelector('#tutNo').addEventListener('click', function () {
      sound('click');
      write({ asked: true });   // never asked again
      dropAsk();
    });
  }

  function dropAsk() {
    var l = askLayer;
    askLayer = null;
    if (!l) return;
    l.classList.remove('in');
    setTimeout(function () { if (l.parentNode) l.parentNode.removeChild(l); }, 240);
  }

  /* ================= the tour ================= */
  function open() {
    if (layer) return;
    if (askLayer) dropAsk();
    askShown = true;
    if (!saved.asked) write({ asked: true });   // opened on purpose: no need to ask later
    startRoute = location.hash || '#/home';
    idx = 0;
    layer = el('div', 'tut-layer');
    layer.appendChild(el('div', 'tut-pane p-top'));
    layer.appendChild(el('div', 'tut-pane p-bottom'));
    layer.appendChild(el('div', 'tut-pane p-left'));
    layer.appendChild(el('div', 'tut-pane p-right'));
    layer.appendChild(el('div', 'tut-ring'));
    hidePwa();
    watchPwa();
    document.body.appendChild(layer);
    document.addEventListener('keydown', onKey, true);
    window.addEventListener('resize', onResize);
    window.addEventListener('scroll', onScroll, true);
    show(0);
  }

  function show(i) {
    if (!layer) return;
    idx = Math.max(0, Math.min(STEPS.length - 1, i));
    var step = STEPS[idx];
    destroyDemo();
    targetEl = null;

    var old = layer.querySelector('.tut-card');
    if (old && old.parentNode) old.parentNode.removeChild(old);

    var card = buildCard(step);
    layer.appendChild(card);
    layer.classList.add('in');

    if (step.route && location.hash !== step.route) {
      try { App.go(step.route); } catch (e) { location.hash = step.route; }
    }

    if (!step.target) {
      measure();
      mountDemo(card, step);
      return;
    }

    findTarget(step.target, function (node) {
      if (!layer || !card.parentNode) return;
      targetEl = node && step.pick ? step.pick(node) : node;
      if (targetEl) focusTarget(targetEl);
      mountDemo(card, step);
      measure();
    });
  }

  function buildCard(step) {
    var card = el('div', 'tut-card' + (step.target ? '' : ' mid'));
    card.setAttribute('role', 'dialog');
    card.setAttribute('aria-modal', 'true');
    var dots = '';
    for (var i = 0; i < STEPS.length; i++) dots += '<i' + (i === idx ? ' class="on"' : '') + '></i>';
    card.innerHTML =
      '<button class="tut-x" type="button" aria-label="' + esc(T('close')) + '">✕</button>' +
      '<div class="tut-dots" aria-hidden="true">' + dots + '</div>' +
      '<h3 class="tut-title">' + esc(T(step.key + 'T')) + '</h3>' +
      '<p class="tut-body">' + esc(T(step.key + 'B')) + '</p>' +
      '<div class="tut-demo"></div>' +
      '<div class="tut-hint" hidden></div>' +
      '<div class="tut-actions">' +
      '  <button class="btn link tut-skip" type="button">' + esc(T('skip')) + '</button>' +
      '  <button class="btn primary tut-next" type="button">' +
      esc(idx === STEPS.length - 1 ? T('startMatch') : T('next')) + '</button>' +
      '</div>';

    card.querySelector('.tut-x').addEventListener('click', function () { sound('click'); close(); });
    card.querySelector('.tut-skip').addEventListener('click', function () { sound('click'); close(); });
    card.querySelector('.tut-next').addEventListener('click', function () {
      sound('click');
      if (idx === STEPS.length - 1) playFirstMatch();
      else show(idx + 1);
    });
    return card;
  }

  function findTarget(sel, cb, tries) {
    if (tries == null) tries = 14;
    var node = null;
    try { node = document.querySelector(sel); } catch (e) {}
    if (node) return cb(node);
    if (tries <= 0) return cb(null);
    setTimeout(function () { findTarget(sel, cb, tries - 1); }, 70);
  }

  /* put the highlighted element in the upper part of the screen, clear of the card */
  function focusTarget(node) {
    if (!node || !node.isConnected) return;
    try {
      var r = node.getBoundingClientRect();
      var top = 88;
      var bottomRoom = window.innerHeight - 300;
      if (r.top < top || r.bottom > bottomRoom) window.scrollBy(0, r.top - top);
    } catch (e) {}
  }

  function measure() {
    if (!layer) return;
    var W = window.innerWidth, H = window.innerHeight;
    var x = 0, y = 0, w = 0, h = 0;
    if (targetEl && !targetEl.isConnected) targetEl = null;
    if (targetEl) {
      var r = targetEl.getBoundingClientRect();
      var pad = 8;
      x = Math.max(0, r.left - pad);
      y = Math.max(0, r.top - pad);
      w = Math.min(W - x, r.width + pad * 2);
      h = Math.min(H - y, r.height + pad * 2);
      if (w < 10 || h < 10) { x = y = w = h = 0; }
    }
    box(layer.querySelector('.p-top'), 0, 0, W, y);
    box(layer.querySelector('.p-bottom'), 0, y + h, W, H - (y + h));
    box(layer.querySelector('.p-left'), 0, y, x, h);
    box(layer.querySelector('.p-right'), x + w, y, W - (x + w), h);
    var ring = layer.querySelector('.tut-ring');
    if (w) { ring.style.display = 'block'; box(ring, x, y, w, h); }
    else { ring.style.display = 'none'; }
  }

  function onScroll() {
    if (rafPending || !layer) return;
    rafPending = true;
    requestAnimationFrame(function () { rafPending = false; measure(); });
  }

  function onResize() {
    if (!layer) return;
    if (targetEl) focusTarget(targetEl);
    measure();
  }

  function onKey(e) {
    if (e.key !== 'Escape' && e.key !== 'Esc') return;
    if (!layer) return;
    e.preventDefault();
    close();
  }

  function finish() {
    write({ done: true });
    close(true);
    try { if (window.App && App.toast) App.toast(T('doneToast'), 3200); } catch (e) {}
  }

  /* the tour ends on a real game: the easiest bot, then back to the home page */
  function playFirstMatch() {
    write({ done: true });
    close(true);
    if (window.Onboard && typeof Onboard.startFirstMatch === 'function') {
      try { Onboard.startFirstMatch(); return; } catch (e) {}
    }
    try { if (window.App) App.go('#/play'); } catch (e) {}
  }

  function close(finished) {
    if (!layer) return;
    var l = layer;
    layer = null;
    destroyDemo();
    document.removeEventListener('keydown', onKey, true);
    window.removeEventListener('resize', onResize);
    window.removeEventListener('scroll', onScroll, true);
    l.classList.remove('in');
    setTimeout(function () { if (l.parentNode) l.parentNode.removeChild(l); }, 240);
    if (startRoute && location.hash !== startRoute) {
      try { App.go(startRoute); } catch (e) { location.hash = startRoute; }
    }
  }

  /* ================= the two hands-on boards ================= */
  function mountDemo(card, step) {
    if (!step.demo) return;
    var host = card.querySelector('.tut-demo');
    if (!host || !window.Board || !window.Chess) return;
    host.classList.add('on');

    var fen = DEMOS[step.demo].fen;
    var chess = new Chess(fen);
    var canPlay = step.demo !== 'start';

    demoBoard = new Board(host, {
      orientation: 'w',
      interactive: canPlay,
      canSelect: function (sq, color) { return canPlay && color === 'w' && chess.turn() === 'w'; },
      getMoves: function (sq) { return chess.moves({ square: sq, verbose: true }); },
      onMove: function (from, to) { demoMove(step, chess, from, to, card); }
    });
    demoBoard.setPosition(chess);
    if (!canPlay) demoBoard.setInteractive(false);
    if (step.demo === 'move' || step.demo === 'capture') hint(card, T(step.key + 'Hint'), false);
  }

  function demoMove(step, chess, from, to, card) {
    var legal = chess.moves({ square: from, verbose: true }).filter(function (m) { return m.to === to; });
    if (!legal.length) {
      sound('illegal');
      if (demoBoard) demoBoard.flashIllegal();
      return;
    }
    var mv = null;
    try { mv = chess.move({ from: from, to: to, promotion: 'q' }); } catch (e) { return; }
    if (!mv) return;

    if (demoBoard) demoBoard.animateMove(mv);
    sound(mv.captured ? 'capture' : 'move');

    var checkSq = chess.inCheck() ? kingSquare(chess, chess.turn()) : null;
    if (demoBoard) demoBoard.setCheck(checkSq);
    if (checkSq) setTimeout(function () { sound('check'); }, 140);

    if (step.demo === 'move') {
      hint(card, T('moveDone'), true);
      return;
    }

    if (mv.captured) {
      if (demoBoard) demoBoard.setInteractive(false);
      hint(card, T('captureDone'), true);
      return;
    }

    /* the capture lesson needs the rook back */
    setTimeout(function () {
      if (!demoBoard) return;
      chess.load(DEMOS.capture.fen);
      demoBoard.setPosition(chess);
      demoBoard.setCheck(null);
      hint(card, T('captureHint'), false);
    }, 750);
  }

  function hint(card, text, ok) {
    var h = card.querySelector('.tut-hint');
    if (!h) return;
    h.hidden = false;
    h.textContent = text;
    h.classList.toggle('ok', !!ok);
  }

  function destroyDemo() {
    if (!demoBoard) return;
    try { demoBoard.destroy(); } catch (e) {}
    demoBoard = null;
  }

  /* ================= the settings row ================= */
  function injectRow() {
    if (route() !== 'settings') return;
    var view = document.getElementById('view');
    if (!view || view.querySelector('#tutGroup')) return;
    var page = view.querySelector('.page.settings');
    if (!page) return;

    var box_ = el('div', 'set-group');
    box_.id = 'tutGroup';
    box_.innerHTML =
      '<div class="set-row">' +
      '  <div class="set-lab">' + esc(T('rowTitle')) + '<span class="set-hint">' + esc(T('rowHint')) + '</span></div>' +
      '  <button class="btn" type="button" id="btnTutorial">' + esc(T('rowBtn')) + '</button>' +
      '</div>';

    var danger = page.querySelector('.set-group.danger');
    if (danger && danger.parentNode) danger.parentNode.insertBefore(box_, danger);
    else page.appendChild(box_);

    box_.querySelector('#btnTutorial').addEventListener('click', function () {
      sound('click');
      open();
    });
  }

  /* ================= install ================= */
  function install() {
    if (!window.App || App.__tutInstalled) return;
    App.__tutInstalled = true;

    var origRender = App.render;
    App.render = function () {
      var out = origRender.apply(App, arguments);
      try { scheduleAsk(); } catch (e) {}
      return out;
    };

    var origSettings = App.renderSettings;
    if (typeof origSettings === 'function') {
      App.renderSettings = function () {
        var out = origSettings.apply(App, arguments);
        try { injectRow(); } catch (e) {}
        return out;
      };
    }

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', function () { setTimeout(maybeAsk, 1500); });
    } else {
      setTimeout(maybeAsk, 1500);
    }
  }

  window.Tutorial = {
    open: function () { open(); },
    asked: function () { return !!saved.asked; },
    done: function () { return !!saved.done; },
    reset: function () { saved = { asked: false, done: false }; try { localStorage.removeItem(KEY); } catch (e) {} },
    isOpen: function () { return !!layer; }
  };

  install();
})();
