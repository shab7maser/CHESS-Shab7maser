/* Accessibility + daily-streak reminder.
   Two switches and one reminder, all from the settings page:
     - تباين عالي للقطع      : html[data-contrast="high"]  (css/a11y.css)
     - وضع عمى الألوان       : html[data-cb="1"]           (css/a11y.css)
     - تذكير تمرين اليوم     : Notification API + service worker (sw.js)
   Its own file and its own words table, so app.js / i18n.js / pieces.js stay
   untouched.  The settings rows are injected the same way js/pwa.js does it. */
(function () {
  'use strict';

  if (window.__a11yLoaded) return;
  window.__a11yLoaded = true;

  /* ---------- words ---------- */
  var WORDS = {
    ar: {
      group: 'الوصول والتنبيهات',
      groupHint: 'إعدادات تخلي الرقعة أوضح، وتذكير لو نسيت تمرين اليوم.',
      contrast: 'تباين عالي للقطع',
      contrastHint: 'حدود سودا حوالين القطع البيضا وبيضا حوالين السودا، فتبان على أي رقعة.',
      cb: 'وضع عمى الألوان',
      cbHint: 'القطع تفرق بالشكل والحدود مش باللون بس: دايرة للفريق الأبيض ومعيّن للأسود، والألوان بتتغير للأزرق والبرتقالي.',
      preview: 'شكلها دلوقتي',
      on: 'مفعّل',
      off: 'مقفول',
      remind: 'تذكير تمرين اليوم',
      remindHint: 'إشعار واحد في اليوم لو لسه ما لعبتش تمرين اليوم، في الوقت اللي تختاره.',
      remindTime: 'وقت التذكير',
      askTitle: 'محتاجين إذن الإشعارات',
      askBody: 'الموقع مش بيبعت إشعارات من نفسه. لما تسمح، هيجيلك إشعار واحد بس في اليوم — ولو لعبت التمرين قبل الوقت ده مش هيجيلك حاجة. مفيش أي إشعار تاني، ومفيش بيانات بتطلع من جهازك.',
      askBtn: 'اسمح بالإشعارات',
      later: 'مش دلوقتي',
      granted: 'الإشعارات متاحة — التذكير شغال.',
      grantedOff: 'الإشعارات متاحة. شغّل التذكير عشان يوصلك إشعار.',
      denied: 'الإذن مرفوض. لازم تسمح بالإشعارات من إعدادات المتصفح للموقع ده:',
      deniedStep1: 'دوس على علامة القفل (أو أيقونة الإعدادات) جنب رابط الموقع فوق.',
      deniedStep2: 'اختار «الإشعارات» ← «السماح» (Allow).',
      deniedStep3: 'ارجع هنا وشغّل التذكير تاني.',
      deniedIos: 'على الآيفون: الإعدادات ← الإشعارات ← الموقع ده ← «السماح بالإشعارات». ولازم تكون مضيفه للشاشة الرئيسية الأول.',
      unsupported: 'المتصفح ده مش بيدعم الإشعارات، فالتذكير مش هيشتغل عليه.',
      test: 'جرّب الإشعار',
      testSent: 'بعتنا إشعار تجربة — لو مشفتهوش، الإشعارات مقفولة من إعدادات المتصفح.',
      testDenied: 'مش هنقدر نبعت إشعار قبل ما تسمح بيه.',
      needTime: 'اختار وقت الأول.',
      saved: 'اتحفظ',
      doneToday: 'تمرين النهارده خلص — مش هيجيلك تذكير النهارده.',
      notToday: 'لسه ما لعبتش تمرين النهارده.',
      closeOnly: 'التذكير بيشتغل والموقع مفتوح (ولو في تاب ورا). لو الموقع مقفول خالص، الإشعار ممكن مايجيش — إلا على كروم لو مضيف التطبيق على الجهاز.',
      notifyTitle: 'تمرين النهارده مستنيك',
      notifyBody: 'لسه ما لعبتش تمرين اليوم. دوس تفتح التمرين وتحافظ على الستريك.',
      notifyBodyStreak: 'ستريكك {n} يوم — متسيبهوش يقطع. دوس تفتح تمرين النهارده.',
      permOn: 'التذكير اتفعّل الساعة {t}.',
      permOff: 'التذكير اتقفل.'
    },
    eg: {
      group: 'الوصول والتنبيهات',
      groupHint: 'إعدادات تخلي الرقعة أوضح، وتذكير لو نسيت تمرين اليوم.',
      contrast: 'تباين عالي للقطع',
      contrastHint: 'حدود سودا حوالين القطع البيضا وبيضا حوالين السودا، فتبان على أي رقعة.',
      cb: 'وضع عمى الألوان',
      cbHint: 'القطع تفرق بالشكل والحدود مش باللون بس: دايرة للفريق الأبيض ومعيّن للأسود، والألوان بتتغير للأزرق والبرتقالي.',
      preview: 'شكلها دلوقتي',
      on: 'شغال',
      off: 'مقفول',
      remind: 'تذكير تمرين اليوم',
      remindHint: 'إشعار واحد في اليوم لو لسه ما لعبتش تمرين اليوم، في الوقت اللي تختاره.',
      remindTime: 'وقت التذكير',
      askTitle: 'محتاجين إذن الإشعارات',
      askBody: 'الموقع مش بيبعت إشعارات من نفسه. لما تسمح، هيجيلك إشعار واحد بس في اليوم — ولو لعبت التمرين قبل الوقت ده مش هيجيلك حاجة. مفيش أي إشعار تاني، ومفيش بيانات بتطلع من جهازك.',
      askBtn: 'اسمح بالإشعارات',
      later: 'مش دلوقتي',
      granted: 'الإشعارات متاحة — التذكير شغال.',
      grantedOff: 'الإشعارات متاحة. شغّل التذكير عشان يوصلك إشعار.',
      denied: 'الإذن مرفوض. لازم تسمح بالإشعارات من إعدادات المتصفح للموقع ده:',
      deniedStep1: 'دوس على علامة القفل (أو أيقونة الإعدادات) جنب رابط الموقع فوق.',
      deniedStep2: 'اختار «الإشعارات» ← «السماح» (Allow).',
      deniedStep3: 'ارجع هنا وشغّل التذكير تاني.',
      deniedIos: 'على الآيفون: الإعدادات ← الإشعارات ← الموقع ده ← «السماح بالإشعارات». ولازم تكون مضيفه للشاشة الرئيسية الأول.',
      unsupported: 'المتصفح ده مش بيدعم الإشعارات، فالتذكير مش هيشتغل عليه.',
      test: 'جرّب الإشعار',
      testSent: 'بعتنا إشعار تجربة — لو مشفتهوش، الإشعارات مقفولة من إعدادات المتصفح.',
      testDenied: 'مش هنقدر نبعت إشعار قبل ما تسمح بيه.',
      needTime: 'اختار وقت الأول.',
      saved: 'اتحفظ',
      doneToday: 'تمرين النهارده خلص — مش هيجيلك تذكير النهارده.',
      notToday: 'لسه ما لعبتش تمرين النهارده.',
      closeOnly: 'التذكير بيشتغل والموقع مفتوح (ولو في تاب ورا). لو الموقع مقفول خالص، الإشعار ممكن مايجيش — إلا على كروم لو مضيف التطبيق على الجهاز.',
      notifyTitle: 'تمرين النهارده مستنيك',
      notifyBody: 'لسه ما لعبتش تمرين اليوم. دوس تفتح التمرين وتحافظ على الستريك.',
      notifyBodyStreak: 'ستريكك {n} يوم — متسيبهوش يقطع. دوس تفتح تمرين النهارده.',
      permOn: 'التذكير اتفعّل الساعة {t}.',
      permOff: 'التذكير اتقفل.'
    },
    en: {
      group: 'Access and reminders',
      groupHint: 'Make the board easier to read, and get a nudge if you miss today\'s exercise.',
      contrast: 'High-contrast pieces',
      contrastHint: 'A black rim around the light pieces and a white one around the dark ones, so they read on any board.',
      cb: 'Colour-blind mode',
      cbHint: 'The two sides differ by shape and border, not colour alone: a round badge for white, a diamond for black, and blue/orange highlights.',
      preview: 'How they look now',
      on: 'On',
      off: 'Off',
      remind: 'Daily exercise reminder',
      remindHint: 'One notification a day if today\'s exercise is still unsolved, at the time you pick.',
      remindTime: 'Reminder time',
      askTitle: 'Notifications need your permission',
      askBody: 'The site cannot send notifications on its own. If you allow it you get one notification a day at most — nothing if you already solved the exercise — and no data leaves your device.',
      askBtn: 'Allow notifications',
      later: 'Not now',
      granted: 'Notifications allowed — the reminder is on.',
      grantedOff: 'Notifications are allowed. Turn the reminder on to get one.',
      denied: 'Permission is blocked. Allow notifications for this site in your browser settings:',
      deniedStep1: 'Tap the lock (or settings) icon next to the site address.',
      deniedStep2: 'Open "Notifications" and choose "Allow".',
      deniedStep3: 'Come back here and turn the reminder on again.',
      deniedIos: 'On iPhone: Settings → Notifications → this site → Allow Notifications. You need it added to the Home Screen first.',
      unsupported: 'This browser does not support notifications, so the reminder cannot work here.',
      test: 'Send a test',
      testSent: 'Test notification sent — if you did not see it, notifications are blocked in the browser.',
      testDenied: 'Nothing can be sent until notifications are allowed.',
      needTime: 'Pick a time first.',
      saved: 'Saved',
      doneToday: 'Today\'s exercise is done — no reminder today.',
      notToday: 'Today\'s exercise is still unsolved.',
      closeOnly: 'The reminder runs while the site is open (a background tab counts). If the site is fully closed the notification may not arrive — except on Chrome with the app installed.',
      notifyTitle: 'Today\'s exercise is waiting',
      notifyBody: 'You have not done today\'s exercise yet. Tap to open it and keep your streak.',
      notifyBodyStreak: 'Your streak is {n} days — do not break it. Tap to open today\'s exercise.',
      permOn: 'Reminder on, every day at {t}.',
      permOff: 'Reminder off.'
    }
  };

  function lang() {
    var l = 'ar';
    try { l = window.I18N ? I18N.getLang() : 'ar'; } catch (e) {}
    l = String(l || 'ar');
    if (l === 'eg') return 'eg';
    if (l.indexOf('ar') === 0) return 'ar';
    return 'en';
  }
  function t(key, params) {
    var table = WORDS[lang()] || WORDS.en;
    var s = table[key];
    if (s == null) s = WORDS.en[key];
    if (s == null) s = WORDS.ar[key];
    if (s == null) return key;
    if (params) s = s.replace(/\{(\w+)\}/g, function (m, k) { return params[k] == null ? m : params[k]; });
    return s;
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function toast(msg) { if (window.App && App.toast) App.toast(msg); }
  function click() { if (window.Sound && Sound.click) Sound.click(); }

  /* ---------- saved state ---------- */
  var K_CONTRAST = 'a11yContrast';
  var K_CB = 'a11yColorblind';
  var K_ON = 'remindOn';
  var K_TIME = 'remindTime';
  var K_LAST = 'remindLast';
  var K_ASKED = 'remindAsked';
  var K_DONE = 'remindDoneDay';

  function g(k, d) {
    try { var v = window.Store ? Store.get(k) : null; return v == null ? d : v; } catch (e) { return d; }
  }
  function s(k, v) { try { if (window.Store) Store.set(k, v); } catch (e) {} }

  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function dayKey(d) {
    d = d || new Date();
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }
  function timeStr() {
    var v = String(g(K_TIME, '20:00') || '20:00');
    if (!/^\d{1,2}:\d{2}$/.test(v)) v = '20:00';
    var p = v.split(':');
    var h = Math.max(0, Math.min(23, parseInt(p[0], 10) || 0));
    var m = Math.max(0, Math.min(59, parseInt(p[1], 10) || 0));
    return pad2(h) + ':' + pad2(m);
  }

  /* today's exercise solved? the same record the streak uses */
  function dailyDone() {
    try {
      var d = Store.get('daily');
      return !!(d && d.lastDone === dayKey());
    } catch (e) { return false; }
  }
  function streakNow() {
    try { if (window.Progress && Progress.streak) return Progress.streak() || 0; } catch (e) {}
    try {
      var d = Store.get('daily');
      return (d && (d.lastDone === dayKey())) ? (d.streak || 0) : 0;
    } catch (e) { return 0; }
  }

  /* ---------- the two look switches ---------- */
  function applyLook() {
    var root = document.documentElement;
    if (g(K_CONTRAST, false)) root.setAttribute('data-contrast', 'high');
    else root.removeAttribute('data-contrast');
    if (g(K_CB, false)) root.setAttribute('data-cb', '1');
    else root.removeAttribute('data-cb');
  }

  /* ---------- notifications ---------- */
  function supported() {
    return typeof window.Notification !== 'undefined' && 'Notification' in window;
  }
  function permission() {
    if (!supported()) return 'unsupported';
    try { return Notification.permission; } catch (e) { return 'unsupported'; }
  }
  function canUseWorker() {
    if (!('serviceWorker' in navigator)) return false;
    if (location.protocol === 'https:') return true;
    return location.hostname === 'localhost' || location.hostname === '127.0.0.1' || location.hostname === '[::1]';
  }
  function workerReady() {
    if (!canUseWorker()) return Promise.resolve(null);
    return navigator.serviceWorker.ready.then(function (reg) { return reg; }).catch(function () { return null; });
  }

  function notifyOptions(body) {
    return {
      body: body,
      icon: 'icons/icon-192.png',
      badge: 'icons/icon-192.png',
      tag: 'shab7-daily-reminder',
      renotify: false,
      dir: lang() === 'en' ? 'ltr' : 'rtl',
      lang: lang() === 'en' ? 'en' : 'ar',
      vibrate: [90, 50, 90],
      data: { url: './index.html#/daily' }
    };
  }

  /* show one notification, through the service worker when there is one */
  function showNotification(title, body) {
    var opts = notifyOptions(body);
    return workerReady().then(function (reg) {
      if (reg && reg.showNotification) return reg.showNotification(title, opts).then(function () { return true; });
      if (permission() !== 'granted') return false;
      try { new Notification(title, opts); return true; } catch (e) { return false; }
    }).catch(function () { return false; });
  }

  function bodyText() {
    var st = streakNow();
    return st > 0 ? t('notifyBodyStreak', { n: st }) : t('notifyBody');
  }

  /* the schedule the service worker reads when the page is closed */
  function pushSchedule() {
    if (!canUseWorker()) return;
    workerReady().then(function (reg) {
      if (!reg || !reg.active) return;
      reg.active.postMessage({
        type: 'REMINDER_SET',
        on: !!g(K_ON, false),
        time: timeStr(),
        last: String(g(K_LAST, '') || ''),
        doneDay: dailyDone() ? dayKey() : '',
        lang: lang()
      });
    }).catch(function () {});
  }

  function requestPermission() {
    if (!supported()) return Promise.resolve('unsupported');
    var p;
    try { p = Notification.requestPermission(); } catch (e) { return Promise.resolve('denied'); }
    s(K_ASKED, true);
    return Promise.resolve(p).then(function (res) { return res; }).catch(function () { return permission(); });
  }

  /* one check a minute: cheap, and it survives a background tab's timer throttling */
  var lastTick = 0;
  function tick() {
    if (!g(K_ON, false)) return;
    if (!supported() || permission() !== 'granted') return;
    var now = new Date();
    var today = dayKey(now);
    if (String(g(K_LAST, '')) === today) return;
    if (dailyDone()) return;
    var p = timeStr().split(':');
    var target = (+p[0]) * 60 + (+p[1]);
    var cur = now.getHours() * 60 + now.getMinutes();
    if (cur < target) return;
    /* more than three hours late: too late to be useful, skip today */
    if (cur > target + 180) { s(K_LAST, today); pushSchedule(); return; }
    showNotification(t('notifyTitle'), bodyText()).then(function (sent) {
      /* only a notification that really went out counts for today, so a
         failure is retried on the next check instead of being lost */
      if (!sent) return;
      s(K_LAST, today);
      pushSchedule();
    });
  }

  function startClock() {
    if (startClock._on) return;
    startClock._on = true;
    setInterval(tick, 60 * 1000);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) tick(); });
    window.addEventListener('focus', tick);
    setTimeout(tick, 1500);
  }

  /* periodic background sync: best effort, Chrome + installed app only */
  function registerPeriodic() {
    if (!canUseWorker() || !('serviceWorker' in navigator)) return;
    workerReady().then(function (reg) {
      if (!reg || !reg.periodicSync || !reg.periodicSync.register) return;
      reg.periodicSync.register('shab7-daily-reminder', { minInterval: 6 * 60 * 60 * 1000 }).catch(function () {});
    }).catch(function () {});
  }

  /* ---------- settings rows ---------- */
  function switchRow(id, label, hint, on) {
    return '<div class="set-row col">' +
      '<div class="set-lab">' + esc(label) + '</div>' +
      '<div class="a11y-sw"><label class="switch"><input type="checkbox" id="' + id + '"' + (on ? ' checked' : '') + '><span></span></label>' +
      '<span class="a11y-onoff">' + esc(on ? t('on') : t('off')) + '</span></div>' +
      (hint ? '<div class="set-hint">' + esc(hint) + '</div>' : '') +
      '</div>';
  }

  function pieceSample(color) {
    var key = color + 'K';
    var svg = (window.PIECE_SVG && window.PIECE_SVG[key]) || '';
    return '<span class="a11y-sample' + (color === 'b' ? ' dark' : '') + '">' +
      '<span class="pc pc-' + color + '"><svg viewBox="0 0 45 45" aria-hidden="true">' + svg + '</svg></span></span>';
  }

  /* the little on/off word next to a switch (never the switch's own span) */
  function setOnOff(input, on) {
    var wrap = input && input.closest ? input.closest('.a11y-sw') : null;
    var lab = wrap ? wrap.querySelector('.a11y-onoff') : null;
    if (lab) lab.textContent = on ? t('on') : t('off');
  }

  function stateHtml() {
    var perm = permission();
    if (perm === 'unsupported') return '<div class="a11y-state bad" id="a11yPerm">' + esc(t('unsupported')) + '</div>';
    if (perm === 'granted') {
      if (!g(K_ON, false)) {
        return '<div class="a11y-state ok" id="a11yPerm">' + esc(t('grantedOff')) + '</div>';
      }
      return '<div class="a11y-state ok" id="a11yPerm">' + esc(t('granted')) + ' ' +
        (dailyDone() ? esc(t('doneToday')) : esc(t('notToday'))) + '</div>';
    }
    if (perm === 'denied') {
      return '<div class="a11y-state bad" id="a11yPerm">' + esc(t('denied')) + '</div>' +
        '<ol class="a11y-steps" id="a11ySteps">' +
        '<li>' + esc(t('deniedStep1')) + '</li>' +
        '<li>' + esc(t('deniedStep2')) + '</li>' +
        '<li>' + esc(t('deniedStep3')) + '</li>' +
        '</ol>' +
        '<div class="a11y-note">' + esc(t('deniedIos')) + '</div>';
    }
    return '<div class="a11y-state" id="a11yPerm">' + esc(t('askTitle')) + '</div>';
  }

  function buildGroup() {
    var box = document.createElement('div');
    box.className = 'set-group';
    box.id = 'a11yGroup';
    var contrastOn = !!g(K_CONTRAST, false);
    var cbOn = !!g(K_CB, false);
    var remindOn = !!g(K_ON, false);
    box.innerHTML =
      '<div class="set-row col" style="border-bottom:1px solid var(--line)">' +
      '<div class="set-lab">' + esc(t('group')) + '</div>' +
      '<div class="set-hint">' + esc(t('groupHint')) + '</div>' +
      '</div>' +
      switchRow('a11yContrast', t('contrast'), t('contrastHint'), contrastOn) +
      switchRow('a11yCb', t('cb'), t('cbHint'), cbOn) +
      '<div class="set-row col">' +
      '<div class="set-hint" style="margin-top:0">' + esc(t('preview')) + '</div>' +
      '<div class="a11y-samples">' + pieceSample('w') + pieceSample('b') + '</div>' +
      '</div>' +
      '<div class="set-row col">' +
      '<div class="set-lab">' + esc(t('remind')) + '</div>' +
      '<div class="set-hint">' + esc(t('remindHint')) + '</div>' +
      '<div class="a11y-line">' +
      '<label class="switch" style="margin-inline-start:0"><input type="checkbox" id="a11yRemind"' + (remindOn ? ' checked' : '') + '><span></span></label>' +
      '<span style="font-size:13px;color:var(--muted)">' + esc(t('remindTime')) + '</span>' +
      '<input type="time" class="a11y-time" id="a11yTime" step="300" value="' + timeStr() + '">' +
      '<button class="btn ghost" id="a11yTest" type="button">' + esc(t('test')) + '</button>' +
      '</div>' +
      '<div id="a11yAsk"></div>' +
      stateHtml() +
      '<div class="a11y-note">' + esc(t('closeOnly')) + '</div>' +
      '</div>';

    /* high contrast */
    var swC = box.querySelector('#a11yContrast');
    swC.addEventListener('change', function () {
      click();
      s(K_CONTRAST, swC.checked);
      applyLook();
      setOnOff(swC, swC.checked);
      toast(t('saved'));
    });

    /* colour-blind mode */
    var swB = box.querySelector('#a11yCb');
    swB.addEventListener('change', function () {
      click();
      s(K_CB, swB.checked);
      applyLook();
      setOnOff(swB, swB.checked);
      toast(t('saved'));
    });

    /* reminder time */
    var timeInput = box.querySelector('#a11yTime');
    timeInput.addEventListener('change', function () {
      if (!this.value) { this.value = timeStr(); return; }
      s(K_TIME, this.value);
      pushSchedule();
      toast(t('saved'));
    });

    /* the reminder switch: explain first, ask once */
    var swR = box.querySelector('#a11yRemind');
    var ask = box.querySelector('#a11yAsk');
    swR.addEventListener('change', function () {
      click();
      if (!swR.checked) {
        s(K_ON, false);
        ask.innerHTML = '';
        pushSchedule();
        toast(t('permOff'));
        refreshPerm();
        return;
      }
      var perm = permission();
      if (perm === 'granted') {
        s(K_ON, true);
        pushSchedule();
        registerPeriodic();
        startClock();
        toast(t('permOn', { t: timeStr() }));
        refreshPerm();
        return;
      }
      /* not granted yet: put the switch back and show the explanation */
      swR.checked = false;
      if (perm === 'unsupported' || perm === 'denied') { refreshPerm(); return; }
      ask.innerHTML = '<div class="a11y-card">' +
        '<div class="a11y-note"><b>' + esc(t('askTitle')) + '</b></div>' +
        '<div class="a11y-note">' + esc(t('askBody')) + '</div>' +
        '<div class="a11y-line">' +
        '<button class="btn primary" id="a11yAllow" type="button">' + esc(t('askBtn')) + '</button>' +
        '<button class="btn ghost" id="a11yNo" type="button">' + esc(t('later')) + '</button>' +
        '</div></div>';
      var allow = ask.querySelector('#a11yAllow');
      var no = ask.querySelector('#a11yNo');
      no.addEventListener('click', function () { click(); ask.innerHTML = ''; });
      allow.addEventListener('click', function () {
        click();
        requestPermission().then(function (res) {
          ask.innerHTML = '';
          if (res === 'granted') {
            s(K_ON, true);
            swR.checked = true;
            pushSchedule();
            registerPeriodic();
            startClock();
            toast(t('permOn', { t: timeStr() }));
          }
          refreshPerm();
        });
      });
    });

    /* test button */
    var testBtn = box.querySelector('#a11yTest');
    testBtn.addEventListener('click', function () {
      click();
      var perm = permission();
      if (perm === 'granted') {
        showNotification(t('notifyTitle'), bodyText()).then(function () { toast(t('testSent')); });
        return;
      }
      if (perm === 'unsupported' || perm === 'denied') { toast(t('testDenied')); refreshPerm(); return; }
      requestPermission().then(function (res) {
        if (res === 'granted') {
          showNotification(t('notifyTitle'), bodyText()).then(function () { toast(t('testSent')); });
        } else {
          toast(t('testDenied'));
        }
        refreshPerm();
      });
    });

    return box;
  }

  /* re-draw just the permission block, so a change shows without a reload */
  /* the browser's answer can change while the page is open (the player flips
     the site permission in the browser settings), so the line is kept honest */
  var lastPerm = null;
  function watchPermission() {
    setInterval(function () {
      if (!document.getElementById('a11yGroup')) return;
      var p = permission();
      if (p === lastPerm) return;
      lastPerm = p;
      refreshPerm();
    }, 1500);
  }

  function syncSwitches() {
    var box = document.getElementById('a11yGroup');
    if (!box) return;
    [['#a11yContrast', K_CONTRAST], ['#a11yCb', K_CB], ['#a11yRemind', K_ON]].forEach(function (pair) {
      var input = box.querySelector(pair[0]);
      if (!input) return;
      var on = !!g(pair[1], false);
      if (input.checked !== on) input.checked = on;
      setOnOff(input, on);
    });
  }

  function refreshPerm() {
    var box = document.getElementById('a11yGroup');
    if (!box) return;
    syncSwitches();
    var old = box.querySelector('#a11yPerm');
    var steps = box.querySelector('#a11ySteps');
    if (steps && steps.parentNode) steps.parentNode.removeChild(steps);
    if (!old) return;
    var holder = document.createElement('div');
    holder.innerHTML = stateHtml();
    var fresh = holder.querySelector('#a11yPerm');
    if (fresh) old.parentNode.replaceChild(fresh, old);
    var extraSteps = holder.querySelector('#a11ySteps');
    if (extraSteps && fresh) fresh.parentNode.insertBefore(extraSteps, fresh.nextSibling);
  }

  function injectSettings() {
    var route = (location.hash || '').replace(/^#\/?/, '').split('/')[0] || 'home';
    if (route !== 'settings') return;
    var view = document.getElementById('view');
    if (!view || view.querySelector('#a11yGroup')) return;
    var page = view.querySelector('.page.settings');
    if (!page) return;
    var box = buildGroup();
    var first = page.querySelector('.set-group');
    if (first && first.parentNode) {
      /* right under the look/theme card, before the level + about cards */
      first.parentNode.insertBefore(box, first.nextSibling);
    } else {
      page.appendChild(box);
    }
  }

  /* ---------- boot ---------- */
  function boot() {
    applyLook();
    /* a tap on the reminder notification opens today's exercise */
    if (canUseWorker()) {
      navigator.serviceWorker.addEventListener('message', function (e) {
        if (e && e.data && e.data.type === 'REMINDER_OPEN') {
          if (window.App && App.go) App.go('#/daily');
          else location.hash = '#/daily';
        }
      });
    }
    startClock();
    registerPeriodic();
    pushSchedule();
    injectSettings();
    [60, 250, 600, 1200, 2400, 4000].forEach(function (ms) { setTimeout(injectSettings, ms); });
    if (window.MutationObserver) {
      var view = document.getElementById('view');
      if (view) new MutationObserver(function () { injectSettings(); }).observe(view, { childList: true });
    }
    window.addEventListener('hashchange', function () { setTimeout(injectSettings, 0); });
    /* the browser's permission can change outside the app: keep the line honest */
    document.addEventListener('visibilitychange', function () {
      if (!document.hidden) setTimeout(refreshPerm, 120);
    });
    setTimeout(refreshPerm, 400);
    watchPermission();
    /* the exercise was solved: tell the worker, so a closed-site check skips it */
    if (window.App && App.dailyComplete && !App.__a11yHooked) {
      App.__a11yHooked = true;
      var orig = App.dailyComplete;
      App.dailyComplete = function () {
        var out = orig.apply(App, arguments);
        try { pushSchedule(); } catch (e) {}
        return out;
      };
    }
  }

  window.A11y = {
    contrast: function (v) { s(K_CONTRAST, !!v); applyLook(); },
    colorblind: function (v) { s(K_CB, !!v); applyLook(); },
    remind: {
      on: function () { return !!g(K_ON, false); },
      time: timeStr,
      permission: permission,
      test: function () { return showNotification(t('notifyTitle'), bodyText()); },
      check: tick
    },
    refresh: function () { applyLook(); injectSettings(); }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
