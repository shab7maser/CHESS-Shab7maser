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
      updateBar: 'في نسخة جديدة من الموقع — اضغط للتحديث',
      updateBtn: 'تحديث',
      updateNow: 'بنحدّث الموقع…',
      updateLater: 'بعدين',
      updateFailed: 'التحديث ما كمّلش — اقفل الصفحة وافتحها تاني',
      loadFailTitle: 'الموقع ما فتحش كامل',
      loadFailBody: 'بعض ملفات الموقع ما وصلتش. اضغط تحديث وتفتح تاني.',
      loadFailBtn: 'حدّث الصفحة',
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
      updateBar: 'في نسخة جديدة من الموقع — اضغط للتحديث',
      updateBtn: 'تحديث',
      updateNow: 'بنحدّث الموقع…',
      updateLater: 'بعدين',
      updateFailed: 'التحديث ما كمّلش — اقفل الصفحة وافتحها تاني',
      loadFailTitle: 'الموقع ما فتحش كامل',
      loadFailBody: 'بعض ملفات الموقع ما وصلتش. اضغط تحديث وتفتح تاني.',
      loadFailBtn: 'حدّث الصفحة',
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
      updateBar: 'A new version of the site is ready — tap to update',
      updateBtn: 'Update',
      updateNow: 'Updating the site…',
      updateLater: 'Later',
      updateFailed: 'The update did not finish — close the page and open it again',
      loadFailTitle: 'The site did not load fully',
      loadFailBody: 'Some of the site files did not arrive. Tap update to open it again.',
      loadFailBtn: 'Reload the page',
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
    if (!('serviceWorker' in navigator) || !navigator.serviceWorker) return false;
    if (location.protocol === 'https:') return true;
    return location.hostname === 'localhost' || location.hostname === '127.0.0.1' || location.hostname === '[::1]';
  }

  function onGameRoute() {
    var route = (location.hash || '').replace(/^#\/?/, '').split('/')[0];
    return route === 'game' || route === 'friend';
  }

  /* ---------- styles (own <style>: no app.css edits) ---------- */
  var CSS = [
    '#pwaBanner{position:fixed;left:50%;transform:translate(-50%,120%);bottom:10px;max-width:min(560px,calc(100% - 20px));z-index:60;display:flex;align-items:center;gap:8px;',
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
    /* سطر واحد صغير: العنوان + زر التثبيت + قفل، من غير شرح طويل على الموبايل */
    '#pwaBanner{background:color-mix(in srgb, var(--panel) 92%, transparent);backdrop-filter:blur(10px);border:1px solid var(--line-2);border-radius:99px;padding:6px 8px 6px 6px;box-shadow:var(--shadow)}',
    '#pwaBanner .pwa-ico{width:24px;height:24px;border-radius:7px}',
    '#pwaBanner .pwa-ttl{font-size:12.5px;font-weight:700}',
    '#pwaBanner .pwa-sub{display:none}',
    '#pwaBanner .btn.primary{font-size:12px;padding:5px 12px}',
    '#pwaBanner .pwa-x{width:26px;height:26px;font-size:12px}',
    '@media(max-width:420px){#pwaBanner{flex-wrap:nowrap}#pwaBanner .pwa-txt{order:1;flex-basis:auto}#pwaBanner .pwa-ttl{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}}',
    /* the new-version bar: same look as the install banner, one line of text */
    '#pwaUpdate{position:fixed;left:12px;right:12px;bottom:12px;z-index:150;display:flex;align-items:center;gap:10px;',
    'padding:10px 12px;border-radius:14px;border:1px solid var(--line-2);background:var(--panel);',
    'box-shadow:var(--shadow);transform:translateY(170%);transition:transform .28s var(--ease);max-width:560px;margin:0 auto}',
    '#pwaUpdate.in{transform:translateY(0)}',
    '#pwaUpdate .pu-txt{flex:1 1 auto;min-width:0;text-align:start;background:none;border:0;padding:4px 2px;',
    'font:inherit;font-size:13.5px;font-weight:600;line-height:1.55;color:var(--text);cursor:pointer}',
    '#pwaUpdate .pu-btn{flex:0 0 auto;padding:8px 14px;font-size:13px;border-radius:10px}',
    '#pwaUpdate .pu-x{flex:0 0 auto;width:28px;height:28px;border-radius:8px;border:1px solid var(--line-2);',
    'background:transparent;color:var(--muted);font-size:13px;line-height:1;cursor:pointer;display:grid;place-items:center}',
    '#pwaUpdate .pu-x:hover{color:var(--text);border-color:var(--accent)}',
    '@media(max-width:420px){#pwaUpdate{gap:8px}#pwaUpdate .pu-txt{font-size:13px}}',
    /* last-resort notice when a partial deploy left a file missing */
    '#pwaLoadFail{max-width:520px;margin:18vh auto 0;padding:20px;border-radius:16px;border:1px solid var(--line-2);',
    'background:var(--panel);color:var(--text);box-shadow:var(--shadow);text-align:center}',
    '#pwaLoadFail h2{margin:0 0 8px;font-size:16px}#pwaLoadFail p{margin:0 0 14px;font-size:13.5px;line-height:1.7;color:var(--muted)}'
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

  /* ---------- إمتى نعرض سطر التثبيت ----------
     مش أول ما الموقع يفتح: بعد أول مباراة أو أول تمرين، أو بعد ٣ زيارات.
     أول واحد يفتح الموقع لازم يشوف الموقع نفسه، مش طلب تثبيت. */
  var VISITS_KEY = 'shab7_pwa_visits';
  function visits() { try { return +(localStorage.getItem(VISITS_KEY) || 0) || 0; } catch (e) { return 0; } }
  function bumpVisits() {
    try { var n = visits() + 1; localStorage.setItem(VISITS_KEY, String(n)); return n; } catch (e) { return 0; }
  }
  function playedSomething() {
    try {
      if (window.Store) {
        if (Store.puzzlesSolved && Store.puzzlesSolved() > 0) return true;
        if (Store.stagesDone && Store.stagesDone() > 0) return true;
        var h = Store.get('history');
        if (Array.isArray(h) && h.length) return true;
      }
    } catch (e) {}
    return false;
  }
  function earnedInstall() { return playedSomething() || visits() >= 3; }

  function showBanner() {
    if (!earnedInstall()) return;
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
  var swReg = null;
  var waitingWorker = null;
  var activating = false;
  var reloadedOnce = false;
  var pendingUpdate = false;
  var pendingTimer = null;
  var DISMISS_UPDATE = 'shab7_sw_update_dismissed';
  var RELOADS_KEY = 'shab7_sw_reloads';

  function sGet(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }
  function sSet(k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} }

  function updateDismissed() { return sGet(DISMISS_UPDATE) === '1'; }
  function updateReloads() { return parseInt(sGet(RELOADS_KEY) || '0', 10) || 0; }

  /* a game in progress must never be pulled out from under the player */
  function inGame() {
    var route = (location.hash || '').replace(/^#\/?/, '').split('/')[0];
    if (route === 'friend') return true;
    var g = window.Play && window.Play.game;
    return !!(g && !g.over);
  }

  function updateBar() { return document.getElementById('pwaUpdate'); }

  /* a modal that is really on screen (the site keeps some overlays in the DOM
     after they close, so the class alone is not enough) */
  function modalOpen() {
    var list = document.querySelectorAll('.overlay');
    for (var i = 0; i < list.length; i++) {
      var o = list[i];
      if (o.hidden) continue;
      var cs = null;
      try { cs = getComputedStyle(o); } catch (e) {}
      if (cs && (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) === 0)) continue;
      if (o.getBoundingClientRect().height < 40) continue;
      return true;
    }
    return false;
  }

  function hideUpdateBar() {
    var b = updateBar();
    if (!b) return;
    b.classList.remove('in');
    setTimeout(function () { if (b.parentNode) b.parentNode.removeChild(b); }, 280);
  }

  function showUpdateBar() {
    if (!waitingWorker || updateBar()) return;
    if (updateDismissed() || updateReloads() >= 3) return;
    /* the install banner and the update bar must not fight for the same spot */
    hideBanner();

    var b = document.createElement('div');
    b.id = 'pwaUpdate';
    b.dir = 'rtl';
    b.setAttribute('role', 'status');
    b.setAttribute('aria-live', 'polite');

    var txt = document.createElement('button');
    txt.type = 'button';
    txt.className = 'pu-txt';
    txt.textContent = t('updateBar');
    txt.addEventListener('click', activateUpdate);
    b.appendChild(txt);

    var go = document.createElement('button');
    go.type = 'button';
    go.className = 'btn primary pu-btn';
    go.textContent = t('updateBtn');
    go.addEventListener('click', function () { if (window.Sound && Sound.click) Sound.click(); activateUpdate(); });
    b.appendChild(go);

    var x = document.createElement('button');
    x.type = 'button';
    x.className = 'pu-x';
    x.setAttribute('aria-label', t('updateLater'));
    x.textContent = '✕';
    x.addEventListener('click', function () { sSet(DISMISS_UPDATE, '1'); hideUpdateBar(); });
    b.appendChild(x);

    document.body.appendChild(b);
    requestAnimationFrame(function () { b.classList.add('in'); });
  }

  /* a waiting worker is only worth a bar when this page is already controlled:
     on the very first install there is no older version to replace */
  function offerUpdate(worker) {
    if (worker) waitingWorker = worker;
    if (!waitingWorker) return;
    if (!navigator.serviceWorker.controller) return;
    if (activating || reloadedOnce) return;
    if (updateDismissed() || updateReloads() >= 3) return;
    if (inGame() || modalOpen()) { waitForUpdate(); return; }
    showUpdateBar();
  }

  /* hold the bar back until the game (or the open modal) is finished */
  function waitForUpdate() {
    pendingUpdate = true;
    if (pendingTimer) return;
    var tries = 0;
    pendingTimer = setInterval(function () {
      tries++;
      if (!pendingUpdate || activating || reloadedOnce || tries > 150) {
        clearInterval(pendingTimer);
        pendingTimer = null;
        return;
      }
      if (inGame() || modalOpen()) return;
      pendingUpdate = false;
      clearInterval(pendingTimer);
      pendingTimer = null;
      offerUpdate();
    }, 4000);
  }

  function activateUpdate() {
    var w = waitingWorker || (swReg && swReg.waiting);
    if (!w) { hideUpdateBar(); return; }
    if (activating) return;
    activating = true;
    hideUpdateBar();
    sSet(RELOADS_KEY, String(updateReloads() + 1));
    toast(t('updateNow'));
    try { w.postMessage({ type: 'SKIP_WAITING' }); }
    catch (e) { activating = false; return; }
    /* if the worker never takes over, say so instead of hanging on "updating…" */
    setTimeout(function () {
      if (activating && !reloadedOnce) {
        activating = false;
        toast(t('updateFailed'));
      }
    }, 9000);
  }

  function onControllerChange() {
    if (reloadedOnce) return;
    /* only reload when this page asked for the update: a first install, or a
       newer version activated in another tab, must not reload this one */
    if (!activating) return;
    reloadedOnce = true;
    activating = false;
    pendingUpdate = false;
    if (pendingTimer) { clearInterval(pendingTimer); pendingTimer = null; }
    location.reload();
  }

  function registerWorker() {
    if (!canUseWorker()) return;

    hadController = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener('controllerchange', onControllerChange);

    navigator.serviceWorker.register(SW_PATH, { scope: './' }).then(function (reg) {
      swReg = reg;
      lastUpdateCheck = Date.now();

      /* a version that was already waiting when this page opened */
      if (reg.waiting && hadController) offerUpdate(reg.waiting);

      /* the last update stuck (nothing waiting): the anti-loop counter starts over */
      setTimeout(function () {
        if (swReg && !swReg.waiting && !activating && !reloadedOnce) sSet(RELOADS_KEY, '0');
      }, 20000);

      reg.addEventListener('updatefound', function () {
        var sw = reg.installing;
        if (!sw) return;
        sw.addEventListener('statechange', function () {
          if (sw.state !== 'installed') return;
          if (!navigator.serviceWorker.controller) {
            /* very first install: no bar, just the "works offline" note */
            setTimeout(function () { if (!dismissed()) toast(t('offlineReady')); }, 1500);
            return;
          }
          offerUpdate(reg.waiting || sw);
        });
      });

      document.addEventListener('visibilitychange', function () {
        if (document.visibilityState !== 'visible') return;
        if (Date.now() - lastUpdateCheck < 15 * 60 * 1000) return;
        lastUpdateCheck = Date.now();
        try { reg.update(); } catch (e) {}
      });

      /* the bar never sits over a game: it goes away when one starts and comes
         back when the player is out of it */
      window.addEventListener('hashchange', function () {
        if (inGame()) {
          if (updateBar()) hideUpdateBar();
          if (waitingWorker) { pendingUpdate = true; waitForUpdate(); }
          return;
        }
        if (!pendingUpdate) return;
        pendingUpdate = false;
        offerUpdate();
      });
    }).catch(function () { /* offline or blocked: the site still works online */ });
  }

  /* ---------- safety net: one missing file must not blank the page ---------- */
  function guardAssets() {
    window.addEventListener('error', function (e) {
      var el = e.target;
      if (!el || !el.tagName) return;
      var tag = el.tagName.toLowerCase();
      if (tag !== 'script' && tag !== 'link') return;
      var url = el.src || el.href || '';
      if (!url) return;
      try { console.warn('[pwa] asset failed to load: ' + url); } catch (er) {}
    }, true);

    /* if the shell never painted and no modal is up, say what happened */
    setTimeout(function () {
      var view = document.getElementById('view');
      if (!view || view.childElementCount) return;
      if (document.querySelector('.overlay')) return;
      if (document.getElementById('pwaLoadFail')) return;
      var box = document.createElement('div');
      box.id = 'pwaLoadFail';
      box.dir = 'rtl';
      var h = document.createElement('h2');
      h.textContent = t('loadFailTitle');
      var p = document.createElement('p');
      p.textContent = t('loadFailBody');
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn primary';
      btn.textContent = t('loadFailBtn');
      btn.addEventListener('click', function () { location.reload(); });
      box.appendChild(h);
      box.appendChild(p);
      box.appendChild(btn);
      view.appendChild(box);
    }, 3500);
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

    guardAssets();
    registerWorker();
    watchView();
    injectSettings();
    window.addEventListener('hashchange', injectSettings);
    /* the install banner must not sit over the board: it goes away as soon as
       the player is in a game (installing stays available from settings) */
    window.addEventListener('hashchange', function () {
      if (onGameRoute() && document.getElementById('pwaBanner')) hideBanner();
    });

    /* زيارة واحدة تتحسب في الجلسة */
    try {
      if (!sessionStorage.getItem('shab7_pwa_visit_counted')) {
        sessionStorage.setItem('shab7_pwa_visit_counted', '1');
        bumpVisits();
      }
    } catch (e) {}
    /* السطر بيظهر لما يستحق: أول مباراة/تمرين أو تالت زيارة — مش أول ثانية */
    setTimeout(showBanner, 6000);
    setInterval(showBanner, 25000);
    window.addEventListener('hashchange', function () { setTimeout(showBanner, 2500); });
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
