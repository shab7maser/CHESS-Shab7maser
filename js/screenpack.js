/* «ملء الشاشة + شكل التابلت» — v74
   ملف إضافي بحت: مفيش أي تعديل على منطق اللعب. كل الشغل بيحصل وقت التشغيل:
   بندوّر على عناصر صفحة اللعب اللي موجودة أصلاً، بنحط زرار ملء الشاشة جوه
   .side-actions، وبنزوّد صف في الإعدادات. الشكل كله في css/screenpack.css.

   الحفظ: مفاتيح لوحدنا في localStorage، مش بنلمس shab7maser_chess_v1:
     shab7maser_screenpack_fs_v1   → '1' = اللاعب بيحب يلعب ملء الشاشة
     shab7maser_screenpack_zoom_v1 → '1' = تكبير الرقعة على التابلت */
(function () {
  'use strict';

  if (window.__shab7Screenpack) return;
  window.__shab7Screenpack = true;

  var K_FS = 'shab7maser_screenpack_fs_v1';
  var K_ZOOM = 'shab7maser_screenpack_zoom_v1';
  var root = document.documentElement;

  /* ---------- نصوص ---------- */
  var AR = {
    fs: 'ملء الشاشة',
    fsExit: 'خروج من ملء الشاشة',
    exit: 'خروج',
    undo: 'رجوع نقلة',
    hint: 'تلميح',
    flip: 'اقلب اللوحة',
    resign: 'استسلام',
    home: 'الرئيسية',
    zoomLab: 'تكبير الرقعة على التابلت',
    zoomHint: 'على التابلت: الرقعة تاخد أكبر مساحة، وقائمة النقلات تختفي من الشاشة.',
    unsupported: 'المتصفح ده مش بيسمح بملء الشاشة'
  };
  var EN = {
    fs: 'Full screen',
    fsExit: 'Exit full screen',
    exit: 'Exit',
    undo: 'Undo',
    hint: 'Hint',
    flip: 'Flip board',
    resign: 'Resign',
    home: 'Home',
    zoomLab: 'Bigger board on tablet',
    zoomHint: 'On a tablet the board takes the most room; the move list steps aside.',
    unsupported: 'This browser does not allow full screen'
  };

  function lang() {
    try { return window.I18N ? I18N.getLang() : 'ar'; } catch (e) { return 'ar'; }
  }
  function L(key) {
    var lg = lang();
    if (lg === 'ar' || lg === 'eg') return AR[key];
    return EN[key];
  }
  /* نص جاهز من ترجمة الموقع لو موجود، وإلا الاحتياطي */
  function T(key, fallback) {
    try {
      var v = window.I18N && I18N.t ? I18N.t(key) : null;
      return (v && v !== key) ? v : fallback;
    } catch (e) { return fallback; }
  }

  /* ---------- تخزين آمن (بيفشل بهدوء في وضع التصفح الخاص) ---------- */
  function flag(key) {
    try { return localStorage.getItem(key) === '1'; } catch (e) { return false; }
  }
  function setFlag(key, on) {
    try { localStorage.setItem(key, on ? '1' : '0'); } catch (e) {}
  }

  var st = {
    fs: flag(K_FS),          // اللاعب عايز يلعب ملء الشاشة
    zoom: flag(K_ZOOM),      // تكبير الرقعة على التابلت
    pseudo: false,           // بديل لما المتصفح يرفض Fullscreen API
    restorePending: false
  };

  /* ---------- أدوات صغيرة ---------- */
  function q(sel, ctx) { try { return (ctx || document).querySelector(sel); } catch (e) { return null; } }
  function qa(sel, ctx) { try { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); } catch (e) { return []; } }
  function el(tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  }
  function clickSound() { try { if (window.Sound && Sound.click) Sound.click(); } catch (e) {} }

  /* ---------- ملء الشاشة ---------- */
  function fsEl() {
    return document.fullscreenElement || document.webkitFullscreenElement || document.msFullscreenElement || null;
  }
  function isFs() { return !!fsEl() || st.pseudo; }
  function fsSupported() {
    var d = document.documentElement;
    return !!(d.requestFullscreen || d.webkitRequestFullscreen || d.msRequestFullscreen);
  }

  function requestFs() {
    var d = document.documentElement;
    var fn = d.requestFullscreen || d.webkitRequestFullscreen || d.msRequestFullscreen;
    if (!fn) { pseudoOn(); return; }
    var res;
    try { res = fn.call(d, { navigationUI: 'hide' }); } catch (e) { pseudoOn(); return; }
    if (res && res.catch) {
      res.catch(function () {
        /* iOS Safari وغيره: بنعمل نفس الشكل من غير الـ API */
        pseudoOn();
      });
    }
  }
  function exitFs() {
    var fn = document.exitFullscreen || document.webkitExitFullscreen || document.msExitFullscreen;
    if (st.pseudo) { pseudoOff(); return; }
    if (!fn || !fsEl()) return;
    try {
      var res = fn.call(document);
      if (res && res.catch) res.catch(function () {});
    } catch (e) {}
  }
  function pseudoOn() { st.pseudo = true; applyFs(true); }
  function pseudoOff() { st.pseudo = false; applyFs(false); }

  function applyFs(on) {
    root.classList.toggle('sp-fs', !!on);
    st.fs = !!on;
    setFlag(K_FS, st.fs);
    syncButton();
    ensureBar();
    refit();
  }

  function toggleFs() {
    clickSound();
    if (isFs()) exitFs();
    else requestFs();
  }

  /* ---------- تصنيف الشاشة ---------- */
  function classify() {
    var w = window.innerWidth, h = window.innerHeight;
    var tablet = w >= 768 && w <= 1180;
    var short = h <= 560 && w > h;
    root.classList.toggle('sp-tablet', tablet);
    root.classList.toggle('sp-landscape', w > h);
    root.classList.toggle('sp-portrait', h >= w);
    root.classList.toggle('sp-short', short);
    try { root.classList.toggle('sp-touch', (navigator.maxTouchPoints || 0) > 0); } catch (e) {}
  }

  /* fitBoard في js/play.js بيقيس .board-wrap؛ بننده بعد أي تغيير في الشكل */
  function refit() {
    if (!(window.Play && Play._fit)) return;
    try { Play._fit(); } catch (e) {}
    requestAnimationFrame(function () { try { Play._fit(); } catch (e) {} });
    setTimeout(function () { try { Play._fit(); } catch (e) {} }, 140);
  }

  /* ---------- زرار ملء الشاشة في صفحة اللعب ---------- */
  function syncButton() {
    var btn = document.getElementById('spFsBtn');
    if (!btn) return;
    var on = isFs();
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    btn.classList.toggle('on', on);
    btn.innerHTML = '<span class="sp-ico" aria-hidden="true">' + (on ? '⤢' : '⛶') + '</span>' +
      '<span class="sp-txt">' + (on ? L('fsExit') : L('fs')) + '</span>';
    btn.setAttribute('title', on ? L('fsExit') : L('fs'));
    btn.setAttribute('aria-label', on ? L('fsExit') : L('fs'));
  }

  function ensureButton() {
    var actions = q('.game-page .side-actions');
    if (!actions) return;
    if (document.getElementById('spFsBtn')) { syncButton(); return; }
    var btn = el('button', 'btn sp-fs-btn');
    btn.id = 'spFsBtn';
    btn.type = 'button';
    btn.addEventListener('click', toggleFs);
    actions.appendChild(btn);
    syncButton();
  }

  /* ---------- شريط الأدوات اللي بيقوم مقام الشريط الجانبي في ملء الشاشة ---------- */
  function ensureBar() {
    var main = q('.game-page .game-main');
    var bar = document.getElementById('spFsBar');
    if (!root.classList.contains('sp-fs') || !main) {
      if (bar && bar.parentNode) bar.parentNode.removeChild(bar);
      return;
    }
    if (bar) return;

    var rows = [
      ['#btnUndo', T('game.undo', L('undo')), '↶'],
      ['#btnHint', T('game.hint', L('hint')), '💡'],
      ['#btnFlip', T('game.flip', L('flip')), '⇅'],
      ['#btnResign', T('game.resign', L('resign')), '⚑'],
      ['#btnHome', T('nav.home', L('home')), '←']
    ];

    bar = el('div', 'sp-fsbar');
    bar.id = 'spFsBar';
    bar.setAttribute('role', 'toolbar');

    rows.forEach(function (r) {
      if (!q(r[0])) return;                        // الزرار مش موجود في الوضع ده
      var b = el('button', 'sp-fsbar-btn');
      b.type = 'button';
      b.setAttribute('data-sp-click', r[0]);
      b.innerHTML = '<span aria-hidden="true">' + r[2] + '</span><span>' + r[1] + '</span>';
      b.addEventListener('click', function () {
        clickSound();
        var target = q(r[0]);
        if (target) target.click();                // بنستخدم نفس زرار اللعبة، مش منطق جديد
      });
      bar.appendChild(b);
    });

    var exit = el('button', 'sp-fsbar-btn sp-exit');
    exit.type = 'button';
    exit.innerHTML = '<span aria-hidden="true">⤢</span><span>' + L('exit') + '</span>';
    exit.setAttribute('title', L('fsExit'));
    exit.setAttribute('aria-label', L('fsExit'));
    exit.addEventListener('click', function () { clickSound(); exitFs(); });
    bar.appendChild(exit);

    main.appendChild(bar);
  }

  /* ---------- صف «تكبير الرقعة على التابلت» في الإعدادات ---------- */
  function ensureSettingsRow() {
    var page = q('#view .page.settings');
    if (!page) return;
    if (document.getElementById('chkSpZoom')) { syncZoomInput(); return; }
    var anchor = q('#chkCoords') || q('#chkHaptics') || q('.set-row');
    if (!anchor) return;
    var row = anchor.closest ? anchor.closest('.set-row') : null;
    if (!row || !row.parentNode) return;

    var box = el('div', 'set-row col sp-setrow');
    box.innerHTML =
      '<div class="set-lab">' + L('zoomLab') + '</div>' +
      '<label class="switch" style="margin-inline-start:auto"><input type="checkbox" id="chkSpZoom"' +
      (st.zoom ? ' checked' : '') + '><span></span></label>' +
      '<div class="set-hint">' + L('zoomHint') + '</div>';
    row.parentNode.insertBefore(box, row.nextSibling);

    var input = box.querySelector('#chkSpZoom');
    input.addEventListener('change', function () { setZoom(this.checked); });
  }

  function syncZoomInput() {
    var input = document.getElementById('chkSpZoom');
    if (input) input.checked = st.zoom;
  }

  function applyZoom() {
    root.classList.toggle('sp-zoom', !!st.zoom);
    syncZoomInput();
    refit();
  }
  function setZoom(on) {
    st.zoom = !!on;
    setFlag(K_ZOOM, st.zoom);
    applyZoom();
    return st.zoom;
  }

  /* ---------- المزامنة العامة ---------- */
  function sync() {
    classify();
    ensureButton();
    ensureBar();
    ensureSettingsRow();
  }

  var pending = false;
  function scheduleSync() {
    if (pending) return;
    pending = true;
    setTimeout(function () { pending = false; try { sync(); } catch (e) {} }, 30);
  }

  /* ---------- استرجاع الاختيار ---------- */
  /* المتصفح مايسمحش بملء الشاشة من غير لمسة من اللاعب، فبنستنى أول لمسة
     جوه صفحة اللعب ونكمّل بيها الاختيار المحفوظ */
  function armRestore() {
    if (!st.fs || isFs()) return;
    st.restorePending = true;
  }
  function onFirstGesture(e) {
    if (!st.restorePending) return;
    if (!root.classList.contains('sp-fs') && !q('.game-page')) return;
    if (!q('.game-page')) return;
    st.restorePending = false;
    detachRestore();
    requestFs();
  }
  function detachRestore() {
    document.removeEventListener('pointerdown', onFirstGesture, true);
    document.removeEventListener('keydown', onFirstGesture, true);
    document.removeEventListener('touchstart', onFirstGesture, true);
  }
  function attachRestore() {
    document.addEventListener('pointerdown', onFirstGesture, true);
    document.addEventListener('keydown', onFirstGesture, true);
    document.addEventListener('touchstart', onFirstGesture, true);
  }

  /* ---------- الأحداث ---------- */
  function onFsChange() {
    var on = !!fsEl();
    if (on) st.pseudo = false;
    /* لو اللاعب خرج بـ Esc: ده اختياره وبنحفظه */
    applyFs(on || st.pseudo);
    if (!on) {
      st.fs = false;
      setFlag(K_FS, false);
      root.classList.remove('sp-fs');
      ensureBar();
    }
  }

  function onResize() {
    classify();
    ensureBar();
    refit();
  }

  /* ---------- التركيب ---------- */
  function install() {
    if (!window.App || !window.Play) return false;

    classify();
    applyZoom();
    if (st.fs) armRestore();
    attachRestore();
    sync();

    document.addEventListener('fullscreenchange', onFsChange);
    document.addEventListener('webkitfullscreenchange', onFsChange);
    document.addEventListener('MSFullscreenChange', onFsChange);
    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', onResize);

    /* Esc بيخرج من ملء الشاشة: المتصفح بيعملها لوحده في الحالة العادية،
       وبنعملها إحنا كمان عشان تبقى مضمونة (وكمان في الوضع البديل) */
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape' && e.key !== 'Esc') return;
      if (isFs()) exitFs();
    });

    /* كل صفحة بتترسم من App.render: بنزامن بعدها */
    if (!App.__spRenderHooked) {
      var render = App.render;
      App.render = function () {
        var out = render.apply(this, arguments);
        scheduleSync();
        return out;
      };
      App.__spRenderHooked = true;
    }
    if (!App.__spSettingsHooked) {
      var renderSettings = App.renderSettings;
      App.renderSettings = function () {
        var out = renderSettings.apply(this, arguments);
        try { ensureSettingsRow(); } catch (e) {}
        return out;
      };
      App.__spSettingsHooked = true;
    }

    /* لو حاجة أعادت رسم #view بنفسها */
    try {
      var view = document.getElementById('view');
      if (view && window.MutationObserver) {
        new MutationObserver(scheduleSync).observe(view, { childList: true });
      }
    } catch (e) {}

    return true;
  }

  /* ---------- السطح اللي الاختبارات والكونسول بيستخدموه ---------- */
  window.ScreenPack = {
    toggle: toggleFs,
    enter: function () { if (!isFs()) requestFs(); },
    exit: function () { if (isFs()) exitFs(); },
    setZoom: setZoom,
    refit: refit,
    sync: sync,
    state: function () {
      return {
        fs: isFs(),
        savedFs: flag(K_FS),
        pseudo: st.pseudo,
        zoom: st.zoom,
        supported: fsSupported(),
        tablet: root.classList.contains('sp-tablet'),
        short: root.classList.contains('sp-short'),
        bar: !!document.getElementById('spFsBar'),
        button: !!document.getElementById('spFsBtn'),
        settingsRow: !!document.getElementById('chkSpZoom')
      };
    }
  };

  function boot() {
    if (!install()) {
      document.addEventListener('DOMContentLoaded', function () { install(); }, { once: true });
    }
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }
})();
