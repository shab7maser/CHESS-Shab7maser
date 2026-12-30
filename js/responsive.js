/* ضبط الشاشات — تعديلات خفيفة وقت التشغيل فقط.
   ملف مستقل بالكامل: مش بيعدّل أي ملف قديم، وكل حاجة هنا بتشتغل بعد تحميل الموقع. */
(function () {
  'use strict';

  var RS = { version: 1 };

  /* ============ 1) صفحة الإعدادات: منع تعليق الريندرر عند إعادة الدخول ============ */
  /* صفحة الإعدادات بتبني ~30 ألف عنصر في كل مرة. التنقل home → settings كذا مرة
     ورا بعض بيكبّر الذاكرة لحد ما الريندرر بيقف. الحل: نحتفظ بنفس شجرة الصفحة
     ونرجّعها بدل ما نعيد بناءها، فعدد العناصر ثابت مهما دخلت وخرجت. */
  var settingsTree = null;
  var settingsSig = '';

  function routeName() {
    return (location.hash || '#/home').replace(/^#\/?/, '').split('/')[0] || 'home';
  }

  /* بصمة لحالة الإعدادات: لو اتغيّرت، الشجرة القديمة بايتة ولازم نعيد البناء */
  function settingsSignature() {
    try {
      var all = window.Store ? window.Store.all() : {};
      var keys = ['lang', 'theme', 'themeMode', 'themeRandom', 'sound', 'music', 'muted', 'haptics',
        'volume', 'musicVolume', 'musicTrack', 'coords', 'pieceStyle', 'boardStyle', 'logo',
        'stageClock', 'openClock', 'friendClock', 'inc', 'botLevel', 'playerName'];
      var out = [];
      for (var i = 0; i < keys.length; i++) out.push(keys[i] + '=' + String(all[keys[i]]));
      return out.join('|');
    } catch (e) { return 'x'; }
  }

  function installRenderGuard() {
    var App = window.App;
    if (!App || typeof App.render !== 'function' || App.__rsGuard) return false;
    App.__rsGuard = true;
    var orig = App.render;

    App.render = function () {
      var name = routeName();

      /* إعادة استخدام شجرة الإعدادات لو موجودة ومفصولة ولسه مطابقة للحالة.
         renderSettings بتبني ~30 ألف عنصر في كل مرة، وتكرارها بيكبّر الذاكرة
         لحد ما الريندرر بيقف. بالطريقة دي عدد العناصر ثابت مهما دخلت وخرجت. */
      if (name === 'settings' && settingsTree && settingsTree.isConnected === false &&
          settingsSig === settingsSignature()) {
        var view = document.getElementById('view');
        if (view) {
          try { App.applyLang(); } catch (e) {}
          try { App.renderShell(); } catch (e) {}
          view.innerHTML = '';
          view.appendChild(settingsTree);
          window.scrollTo(0, 0);
          return;
        }
      }

      var out = orig.apply(this, arguments);

      if (name === 'settings') {
        var v = document.getElementById('view');
        settingsTree = (v && v.firstElementChild) ? v.firstElementChild : null;
        settingsSig = settingsTree ? settingsSignature() : '';
      }
      return out;
    };
    return true;
  }

  /* ============ 2) الجداول: سكرول جوه الجدول مش الصفحة ============ */
  function wrapTables(root) {
    var scope = root || document.getElementById('view') || document.body;
    if (!scope || !scope.querySelectorAll) return;
    var tables = scope.querySelectorAll('table');
    for (var i = 0; i < tables.length; i++) {
      var t = tables[i];
      var p = t.parentElement;
      if (!p || p.classList.contains('rs-scroll')) continue;
      var box = document.createElement('div');
      box.className = 'rs-scroll';
      p.insertBefore(box, t);
      box.appendChild(t);
    }
  }

  /* ============ 3) حارس التمرير الأفقي ============ */
  /* أي عنصر أوسع من الشاشة ومالوش سكرول خاص بيه بيتقصّ للعرض المتاح */
  function tameWide(root) {
    if (!root || !root.querySelectorAll) return;
    var W = window.innerWidth;
    var els = root.querySelectorAll('div, section, ul, ol, table, pre, p, header, footer');
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (el.classList.contains('rs-scroll') || el.closest('.rs-scroll')) continue;
      if (el.scrollWidth > W + 2 && el.getBoundingClientRect().width > W + 2) {
        var st = getComputedStyle(el);
        if (st.overflowX === 'auto' || st.overflowX === 'scroll') continue;
        el.style.maxWidth = '100%';
      }
    }
  }

  function decorate() {
    var view = document.getElementById('view');
    if (!view) return;
    wrapTables(view);
    tameWide(view);
  }

  /* ============ 4) التشغيل ============ */
  function boot() {
    if (!installRenderGuard()) {
      // لو App لسه ما اتحمّلش، نستنى شوية ونحاول تاني
      setTimeout(boot, 120);
      return;
    }
    decorate();
    window.addEventListener('hashchange', function () {
      setTimeout(decorate, 60);
    });
    var mo = new MutationObserver(function () {
      clearTimeout(boot._t);
      boot._t = setTimeout(decorate, 120);
    });
    var view = document.getElementById('view');
    if (view) mo.observe(view, { childList: true });
    window.addEventListener('resize', function () {
      clearTimeout(boot._r);
      boot._r = setTimeout(decorate, 180);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

  window.RS = RS;
})();
