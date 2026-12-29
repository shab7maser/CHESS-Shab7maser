/* PWA: install prompt, offline service worker, update handling.
   Everything lives here — no edits needed in app.js or index.html beyond the
   tags the main agent adds to <head> (manifest, apple-touch-icon, this file). */
(function () {
  'use strict';

  if (window.__pwaLoaded) return;
  window.__pwaLoaded = true;

  /* ---------- words (own table: no i18n.js edits) ---------- */
  var WORDS = {
    ar: {
      rowTitle: 'التطبيق',
      rowHint: 'ثبّت الموقع يبقى أيقونة على الجهاز، ويفتح من غير إنترنت.',
      install: 'ثبّت التطبيق',
      installed: 'التطبيق متثبّت على الجهاز',
      installedHint: 'بيفتح من غير شريط المتصفح، ومن غير إنترنت.',
      iosTitle: 'تثبيت على الآيفون / الآيباد',
      iosHint: 'المتصفح ده مش بيعرض زرار تثبيت، والخطوتين دول بيعملوا نفس الحاجة:',
      ios1: '١. اضغط زرار المشاركة (المربع اللي فوق بالسهم) في سفاري.',
      ios2: '٢. اختار «إضافة إلى الشاشة الرئيسية» ← «إضافة».',
      iosNote: 'لازم من سفاري، كروم على الآيفون مش بيثبّت.',
      manualTitle: 'تثبيت التطبيق',
      manualHint: 'من قايمة المتصفح (⋮) اختار «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».',
      localHint: 'الموقع مفتوح من ملف على الجهاز، فالتثبيت والعمل من غير نت محتاجين لينك (جيت هاب).',
      bannerTitle: 'ثبّت شطرنج على جهازك',
      bannerBody: 'يفتح من غير إنترنت ومن غير شريط المتصفح.',
      bannerIos: 'من سفاري: المشاركة ← إضافة إلى الشاشة الرئيسية.',
      later: 'مش دلوقتي',
      ok: 'تمام',
      go: 'ثبّت',
      installedToast: 'تم تثبيت التطبيق',
      offlineReady: 'الموقع بقى شغال من غير إنترنت',
      newVersion: 'فيه نسخة جديدة — هيظهر لما تخلص المباراة',
      newVersionNow: 'فيه نسخة جديدة، جارٍ التحديث…',
      offlineNow: 'مفيش نت — الموقع شغال من الملفات المحفوظة',
      onlineAgain: 'رجع النت تاني'
    },
    eg: {
      rowTitle: 'التطبيق',
      rowHint: 'نزّله يبقى أيقونة على الجهاز، ويفتح من غير نت.',
      install: 'نزّل التطبيق',
      installed: 'التطبيق متثبت على الجهاز',
      installedHint: 'بيفتح من غير شريط المتصفح، ومن غير نت.',
      iosTitle: 'التثبيت على الآيفون / الآيباد',
      iosHint: 'المتصفح ده مش بيطلع زرار تثبيت، والخطوتين دول بيعملوا نفس الحاجة:',
      ios1: '١. دوس على زرار المشاركة (المربع اللي فوق بالسهم) في سفاري.',
      ios2: '٢. اختار «إضافة إلى الشاشة الرئيسية» ← «إضافة».',
      iosNote: 'لازم من سفاري، كروم على الآيفون مش بيثبّت.',
      manualTitle: 'تثبيت التطبيق',
      manualHint: 'من قايمة المتصفح (⋮) اختار «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».',
      localHint: 'الموقع مفتوح من ملف على الجهاز، فالتثبيت والعمل من غير نت محتاجين لينك (جيت هاب).',
      bannerTitle: 'نزّل شطرنج على جهازك',
      bannerBody: 'يفتح من غير نت ومن غير شريط المتصفح.',
      bannerIos: 'من سفاري: المشاركة ← إضافة إلى الشاشة الرئيسية.',
      later: 'مش دلوقتي',
      ok: 'تمام',
      go: 'نزّل',
      installedToast: 'التطبيق اتنزل',
      offlineReady: 'الموقع بقى شغال من غير نت',
      newVersion: 'فيه نسخة جديدة — هتظهر لما تخلص المباراة',
      newVersionNow: 'فيه نسخة جديدة، بيحدث…',
      offlineNow: 'مفيش نت — الموقع شغال من الملفات المحفوظة',
      onlineAgain: 'رجع النت تاني'
    },
    en: {
      rowTitle: 'App',
      rowHint: 'Install it as an app: an icon on the device that opens with no internet.',
      install: 'Install app',
      installed: 'Installed on this device',
      installedHint: 'Opens without the browser bar, and without internet.',
      iosTitle: 'Install on iPhone / iPad',
      iosHint: 'This browser has no install button. These two steps do the same thing:',
      ios1: '1. Tap the Share button (square with an arrow) in Safari.',
      ios2: '2. Choose "Add to Home Screen", then "Add".',
      iosNote: 'Safari only — Chrome on iPhone cannot install it.',
      manualTitle: 'Install the app',
      manualHint: 'From the browser menu (⋮) choose "Install app" or "Add to Home Screen".',
      localHint: 'Opened from a local file, so installing and offline need the real link (GitHub Pages).',
      bannerTitle: 'Install شطرنج on this device',
      bannerBody: 'Opens with no internet and no browser bar.',
      bannerIos: 'In Safari: Share, then Add to Home Screen.',
      later: 'Not now',
      ok: 'OK',
      go: 'Install',
      installedToast: 'App installed',
      offlineReady: 'The site now works offline',
      newVersion: 'New version ready — it will load after this game',
      newVersionNow: 'New version found, updating…',
      offlineNow: 'No connection — running from saved files',
      onlineAgain: 'Back online'
    }
  };

  function lang() {
    try { return (window.I18N && window.I18N.getLang && window.I18N.getLang()) || 'ar'; }
    catch (e) { return 'ar'; }
  }

  function t(key) {
    var l = lang();
    var table = WORDS[l] || WORDS.en;
    var s = table && table[key];
    if (s == null) s = WORDS.en[key];
    if (s == null) s = WORDS.ar[key];
    return s == null ? key : s;
  }

  function toast(msg) {
    if (window.App && App.toast) App.toast(msg);
  }

  /* ---------- environment ---------- */
  var deferredPrompt = null;
  var justInstalled = false;
  var reloadPending = false;
  var reloading = false;
  var hadController = false;
  var lastUpdateCheck = 0;
  var SW_PATH = 'sw.js';

  function isStandalone() {
    try {
      if (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) return true;
      if (window.matchMedia && window.matchMedia('(display-mode: fullscreen)').matches) return true;
    } catch (e) {}
    return navigator.standalone === true;
  }

  function isInstalled() {
    return justInstalled || isStandalone();
  }

  function isIOS() {
    var ua = navigator.userAgent || '';
    if (/iphone|ipad|ipod/i.test(ua)) return true;
    return navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
  }

  function isLocalFile() {
    return location.protocol === 'file:';
  }

  function canUseWorker() {
    if (!('serviceWorker' in navigator)) return false;
    if (location.protocol === 'https:') return true;
    return location.hostname === 'localhost' || location.hostname === '127.0.0.1' || location.hostname === '[::1]';
  }

  function onGameRoute() {
    var route = (location.hash || '').replace(/^#\/?/, '').split('/')[0];
    return route === 'game' || route === 'friend';
  }

  /* ---------- styles (own <style>: no app.css edits) ---------- */
  var CSS = [
    '#pwaBanner{position:fixed;left:12px;right:12px;bottom:12px;z-index:60;display:flex;align-items:center;gap:12px;',
    'padding:12px 14px;border-radius:16px;border:1px solid var(--line-2);background:var(--panel);',
    'box-shadow:var(--shadow);transform:translateY(140%);transition:transform .32s var(--ease);max-width:560px;margin:0 auto}',
    '#pwaBanner.in{transform:translateY(0)}',
    '#pwaBanner .pwa-ico{flex:0 0 auto;width:42px;height:42px;border-radius:12px;overflow:hidden;display:block}',
    '#pwaBanner .pwa-ico img{display:block;width:100%;height:100%}',
    '#pwaBanner .pwa-txt{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;gap:2px}',
    '#pwaBanner .pwa-ttl{font-size:14px;font-weight:700;color:var(--text)}',
    '#pwaBanner .pwa-sub{font-size:12.5px;line-height:1.55;color:var(--muted)}',
    '#pwaBanner .pwa-act{display:flex;align-items:center;gap:6px;flex:0 0 auto}',
    '#pwaBanner .pwa-x{width:30px;height:30px;border-radius:9px;border:1px solid var(--line-2);background:transparent;',
    'color:var(--muted);font-size:16px;line-height:1;cursor:pointer;display:grid;place-items:center}',
    '#pwaBanner .pwa-x:hover{color:var(--text);border-color:var(--accent)}',
    '.pwa-steps{display:flex;flex-direction:column;gap:8px;font-size:14px;line-height:1.8;color:var(--text)}',
    '.pwa-steps .pwa-note{font-size:12.5px;color:var(--muted);line-height:1.6}',
    '#pwaRow .pwa-line{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-top:10px}',
    '#pwaRow .pwa-state{font-size:12.5px;color:var(--muted);line-height:1.6}',
    '#pwaRow .pwa-state.ok{color:var(--accent);font-weight:600}',
    '@media(max-width:420px){#pwaBanner{flex-wrap:wrap}#pwaBanner .pwa-txt{order:2;flex-basis:100%}}'
  ].join('');

  function addStyle() {
    if (document.getElementById('pwaStyle')) return;
    var st = document.createElement('style');
    st.id = 'pwaStyle';
    st.textContent = CSS;
    document.head.appendChild(st);
  }

  /* ---------- install ---------- */
  function showSteps() {
    var html = '<div class="pwa-steps"><div>' + t('ios1') + '</div><div>' + t('ios2') + '</div>' +
      '<div class="pwa-note">' + t('iosNote') + '</div></div>';
    if (window.App && App.modal) {
      App.modal({ title: t('iosTitle'), html: html, actions: [{ label: t('ok'), kind: 'primary' }] });
    } else {
      toast(t('ios1') + ' ' + t('ios2'));
    }
  }

  function showManual() {
    if (window.App && App.modal) {
      App.modal({ title: t('manualTitle'), html: '<div class="pwa-steps"><div>' + t('manualHint') + '</div></div>', actions: [{ label: t('ok'), kind: 'primary' }] });
    } else {
      toast(t('manualHint'));
    }
  }

  function requestInstall() {
    if (isInstalled()) { toast(t('installed')); return; }
    if (deferredPrompt) {
      var p = deferredPrompt;
      deferredPrompt = null;
      try { p.prompt(); } catch (e) {}
      if (p.userChoice && p.userChoice.then) {
        p.userChoice.then(function (choice) {
          if (choice && choice.outcome === 'accepted') { justInstalled = true; toast(t('installedToast')); }
          refresh();
        }).catch(function () {});
      }
      setTimeout(refresh, 1200);
      return;
    }
    if (isIOS()) { showSteps(); return; }
    showManual();
  }

  /* ---------- settings row ---------- */
  function stateText() {
    if (isLocalFile()) return { text: t('localHint'), cls: '' };
    if (isInstalled()) return { text: t('installedHint'), cls: 'ok' };
    if (isIOS()) return { text: t('iosHint'), cls: '' };
    return { text: t('rowHint'), cls: '' };
  }

  function buildRow() {
    var st = stateText();
    var row = document.createElement('div');
    row.className = 'set-row col';
    row.id = 'pwaRow';

    var lab = document.createElement('div');
    lab.className = 'set-lab';
    lab.textContent = t('rowTitle');
    row.appendChild(lab);

    var line = document.createElement('div');
    line.className = 'pwa-line';

    if (!isInstalled() && !isLocalFile()) {
      var btn = document.createElement('button');
      btn.className = 'btn primary';
      btn.id = 'pwaInstallBtn';
      btn.textContent = t('install');
      btn.addEventListener('click', function () { if (window.Sound && Sound.click) Sound.click(); requestInstall(); });
      line.appendChild(btn);
    }

    var state = document.createElement('span');
    state.className = 'pwa-state' + (st.cls ? ' ' + st.cls : '');
    state.id = 'pwaState';
    state.textContent = isInstalled() ? t('installed') + ' — ' + st.text : st.text;
    line.appendChild(state);

    row.appendChild(line);
    return row;
  }

  function refresh() {
    var old = document.getElementById('pwaRow');
    if (!old) return;
    var page = old.parentNode;
    var fresh = buildRow();
    page.replaceChild(fresh, old);
    var b = document.getElementById('pwaBanner');
    if (b && isInstalled()) hideBanner();
  }

  function injectSettings() {
    var route = (location.hash || '').replace(/^#\/?/, '').split('/')[0] || 'home';
    if (route !== 'settings') return;
    var view = document.getElementById('view');
    if (!view) return;
    if (view.querySelector('#pwaGroup')) return;
    var page = view.querySelector('.page.settings');
    if (!page) return;
    /* its own card at the top of the settings page, so it is seen without scrolling */
    var box = document.createElement('div');
    box.className = 'set-group';
    box.id = 'pwaGroup';
    box.appendChild(buildRow());
    var first = page.querySelector('.set-group');
    if (first && first.parentNode) first.parentNode.insertBefore(box, first);
    else page.appendChild(box);
  }

  /* ---------- banner ---------- */
  var DISMISS_KEY = 'shab7_pwa_dismiss';

  function dismissed() {
    try { return localStorage.getItem(DISMISS_KEY) === '1'; } catch (e) { return false; }
  }

  function setDismissed() {
    try { localStorage.setItem(DISMISS_KEY, '1'); } catch (e) {}
  }

  function hideBanner() {
    var b = document.getElementById('pwaBanner');
    if (!b) return;
    b.classList.remove('in');
    setTimeout(function () { if (b.parentNode) b.parentNode.removeChild(b); }, 360);
  }

  function showBanner() {
    if (dismissed() || isInstalled() || isLocalFile() || onGameRoute()) return;
    if (document.getElementById('pwaBanner')) return;
    if (document.querySelector('.overlay')) return;

    var b = document.createElement('div');
    b.id = 'pwaBanner';

    var ico = document.createElement('span');
    ico.className = 'pwa-ico';
    var img = document.createElement('img');
    img.src = 'icons/icon-192.png';
    img.alt = '';
    ico.appendChild(img);
    b.appendChild(ico);

    var txt = document.createElement('div');
    txt.className = 'pwa-txt';
    var ttl = document.createElement('span');
    ttl.className = 'pwa-ttl';
    ttl.textContent = t('bannerTitle');
    var sub = document.createElement('span');
    sub.className = 'pwa-sub';
    sub.textContent = isIOS() ? t('bannerIos') : t('bannerBody');
    txt.appendChild(ttl);
    txt.appendChild(sub);
    b.appendChild(txt);

    var act = document.createElement('div');
    act.className = 'pwa-act';

    var go = document.createElement('button');
    go.className = 'btn primary';
    go.textContent = t('go');
    go.addEventListener('click', function () { requestInstall(); });
    act.appendChild(go);

    var x = document.createElement('button');
    x.className = 'pwa-x';
    x.setAttribute('aria-label', t('later'));
    x.textContent = '✕';
    x.addEventListener('click', function () { setDismissed(); hideBanner(); });
    act.appendChild(x);

    b.appendChild(act);
    document.body.appendChild(b);
    requestAnimationFrame(function () { b.classList.add('in'); });
  }

  /* ---------- service worker ---------- */
  function registerWorker() {
    if (!canUseWorker()) return;

    hadController = !!navigator.serviceWorker.controller;

    navigator.serviceWorker.addEventListener('controllerchange', function () {
      if (!hadController || reloading) return;
      if (onGameRoute()) {
        reloadPending = true;
        toast(t('newVersion'));
        return;
      }
      reloading = true;
      toast(t('newVersionNow'));
      setTimeout(function () { location.reload(); }, 120);
    });

    navigator.serviceWorker.register(SW_PATH, { scope: './' }).then(function (reg) {
      lastUpdateCheck = Date.now();

      reg.addEventListener('updatefound', function () {
        var sw = reg.installing;
        if (!sw) return;
        sw.addEventListener('statechange', function () {
          if (sw.state === 'installed' && navigator.serviceWorker.controller) {
            sw.postMessage({ type: 'SKIP_WAITING' });
          }
          if (sw.state === 'activated' && !navigator.serviceWorker.controller) {
            setTimeout(function () { if (!dismissed()) toast(t('offlineReady')); }, 1500);
          }
        });
      });

      document.addEventListener('visibilitychange', function () {
        if (document.visibilityState !== 'visible') return;
        if (Date.now() - lastUpdateCheck < 15 * 60 * 1000) return;
        lastUpdateCheck = Date.now();
        try { reg.update(); } catch (e) {}
      });

      /* a route change away from a game finishes a deferred update */
      window.addEventListener('hashchange', function () {
        if (onGameRoute()) { hideBanner(); return; }
        if (!reloadPending) return;
        if (onGameRoute()) return;
        reloadPending = false;
        reloading = true;
        toast(t('newVersionNow'));
        setTimeout(function () { location.reload(); }, 120);
      });
    }).catch(function () { /* offline or blocked: the site still works online */ });
  }

  /* ---------- wiring ---------- */
  function watchView() {
    var view = document.getElementById('view');
    if (!view || !window.MutationObserver) return;
    var mo = new MutationObserver(function () { injectSettings(); });
    mo.observe(view, { childList: true, subtree: false });
  }

  function start() {
    addStyle();

    window.addEventListener('beforeinstallprompt', function (e) {
      e.preventDefault();
      deferredPrompt = e;
      refresh();
    });

    window.addEventListener('appinstalled', function () {
      justInstalled = true;
      deferredPrompt = null;
      hideBanner();
      refresh();
      toast(t('installedToast'));
    });

    window.addEventListener('online', function () { toast(t('onlineAgain')); });
    window.addEventListener('offline', function () { toast(t('offlineNow')); });

    registerWorker();
    watchView();
    injectSettings();
    window.addEventListener('hashchange', injectSettings);

    setTimeout(showBanner, 4500);
    setTimeout(injectSettings, 1200);
  }

  window.PWA = {
    install: requestInstall,
    isInstalled: isInstalled,
    canInstall: function () { return !!deferredPrompt; }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
