/* App shell: routing, home, stages, settings, first run, shared UI helpers. */
(function () {
  var t = function (k, p) { return window.I18N.t(k, p); };
  var view = null;
  var currentGame = null;

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  function playerName() {
    var n = Store.get('playerName');
    return (n && String(n).trim()) || '';
  }

  function h(html) {
    var d = document.createElement('div');
    d.innerHTML = html.trim();
    return d.firstElementChild;
  }

  function fmtClock(ms) {
    if (ms == null) return '--:--';
    if (ms < 0) ms = 0;
    var total = Math.floor(ms / 1000);
    var m = Math.floor(total / 60), s = total % 60;
    if (ms < 20000) {
      var tenth = Math.floor((ms % 1000) / 100);
      return m + ':' + (s < 10 ? '0' : '') + s + '.' + tenth;
    }
    return m + ':' + (s < 10 ? '0' : '') + s;
  }

  /* today's exercise: one puzzle a day, the same for everyone on that day */
  var Daily = {
    dayKey: function (d) {
      d = d || new Date();
      function p2(n) { return (n < 10 ? '0' : '') + n; }
      return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate());
    },
    state: function () {
      var d = Store.get('daily');
      if (!d || typeof d !== 'object') d = { day: '', key: '', solved: false, streak: 0, lastDone: '' };
      if (typeof d.streak !== 'number') d.streak = 0;
      return d;
    },
    /* needs the puzzle data loaded */
    pick: function () {
      var all = [];
      ['mate1', 'mate2', 'mate3'].forEach(function (sec) {
        var arr = (window.PUZZLES && window.PUZZLES[sec]) || [];
        for (var i = 0; i < arr.length; i++) all.push(sec + ':' + i);
      });
      if (!all.length) return null;
      var day = Daily.dayKey();
      var st = Daily.state();
      if (st.day !== day || !st.key) {
        var h = 7;
        for (var i = 0; i < day.length; i++) h = (h * 31 + day.charCodeAt(i)) % 100003;
        st = { day: day, key: all[h % all.length], solved: false, streak: st.streak || 0, lastDone: st.lastDone || '' };
        Store.set('daily', st);
      }
      var parts = String(st.key).split(':');
      return {
        key: st.key, section: parts[0], index: +parts[1],
        solved: !!st.solved, streak: st.streak || 0
      };
    },
    complete: function () {
      var day = Daily.dayKey();
      var st = Daily.state();
      if (st.day === day && st.solved) return st;
      var y = new Date();
      y.setDate(y.getDate() - 1);
      var streak = (st.lastDone === Daily.dayKey(y) ? (st.streak || 0) : 0) + 1;
      var next = { day: day, key: st.key || '', solved: true, streak: streak, lastDone: day };
      Store.set('daily', next);
      return next;
    }
  };

  /* الصفحتين الجداد (الفتحات / نهايات اللعب): نصوصهم جوه ملفاتهم، وهنا بس
     اسم التاب في القائمة وكارت الرئيسية. */
  var NEW_SECTIONS = {
    openings: {
      glyph: '♝',
      nav: { ar: 'الفتحات', eg: 'الفتحات', en: 'Openings' },
      short: { ar: 'الفتحات', eg: 'الفتحات', en: 'Openings' },
      desc: { ar: 'أشهر الفتحات نقلة نقلة، وتدريب عليها', eg: 'أشهر الفتحات نقلة نقلة، وتدريب عليها', en: 'The main openings move by move, with practice' }
    },
    endgames: {
      glyph: '♟',
      nav: { ar: 'نهايات اللعب', eg: 'نهايات اللعب', en: 'Endgames' },
      short: { ar: 'النهايات', eg: 'النهايات', en: 'Endgames' },
      desc: { ar: 'أوضاع كش مات جاهزة تتدرب عليها لحد المات', eg: 'أوضاع كش مات جاهزة تتدرب عليها لحد المات', en: 'Ready mating positions to play out until mate' }
    }
  };
  function secText(key, field) {
    var s = NEW_SECTIONS[key];
    if (!s) return '';
    var m = s[field] || {};
    var l = (window.I18N && I18N.getLang()) || 'ar';
    return m[l] || m.en || '';
  }


  /* ---------- top bar: a few tabs, the rest behind the ⋮ menu ----------
     The nav is fed by many modules, so it grows on its own. We keep the bar to
     one row: the first few tabs stay, the rest move into a menu button that is
     only there when something is actually hidden. The active tab is never
     hidden. */
  var navAll = [];
  var navStamp = 0;
  /* آخر شكل اتظبط للشريط: بنقارن بيه عشان ما نعيدش الترتيب في كل رسمة */
  var navSig = '';
  var navBusy = false;
  var navTimer = 0;
  var navWired = false;

  function navCap() {
    var w = window.innerWidth || 1024;
    if (w <= 620) return 5;      /* ٥ تابات + «المزيد» على الموبايل (v118) */
    if (w <= 1024) return 5;
    return 6;      /* ٦ أزرار + «المزيد»: الشريط كان بياخد ٧ على الديسكتوب */
  }

  function navLabel() {
    var v = '';
    try { v = t('nav.more'); } catch (e) {}
    return (v && v !== 'nav.more') ? v : 'المزيد';
  }

  function navPopToggle(on) {
    var pop = document.getElementById('navPop');
    var more = document.getElementById('navMore');
    if (!pop || !more) return;
    if (on && !pop.children.length) on = false;
    pop.hidden = !on;
    more.classList.toggle('on', !!on);
    more.setAttribute('aria-expanded', on ? 'true' : 'false');
  }

  function navParts() {
    var nav = document.getElementById('mainNav');
    if (!nav || !nav.parentNode) return null;
    var host = nav.parentNode;
    var more = document.getElementById('navMore');
    if (!more) {
      more = document.createElement('button');
      more.id = 'navMore';
      more.type = 'button';
      more.className = 'nav-more';
      more.hidden = true;
      more.setAttribute('aria-haspopup', 'true');
      more.setAttribute('aria-expanded', 'false');
      more.setAttribute('aria-controls', 'navPop');
      more.setAttribute('aria-label', navLabel());
      more.title = navLabel();
      more.innerHTML = '<span class="nav-more-dots" aria-hidden="true"><i></i><i></i><i></i></span>';
      more.addEventListener('click', function (e) {
        e.stopPropagation();
        var pop = document.getElementById('navPop');
        navPopToggle(!pop || pop.hidden);
      });
      if (nav.nextSibling) host.insertBefore(more, nav.nextSibling);
      else host.appendChild(more);
    }
    var pop = document.getElementById('navPop');
    if (!pop) {
      pop = document.createElement('div');
      pop.id = 'navPop';
      pop.className = 'nav-pop';
      pop.hidden = true;
      /* inside the nav on purpose: modules check nav.querySelector() for their
         own tab and would add a second one if it moved somewhere else */
      nav.appendChild(pop);
      pop.addEventListener('click', function (e) {
        var b = e.target && e.target.closest ? e.target.closest('button') : null;
        if (b) navPopToggle(false);
      });
    }
    return { nav: nav, more: more, pop: pop };
  }

  function layoutNav(force) {
    var p = navParts();
    if (!p || navBusy) return;
    var nav = p.nav, pop = p.pop, more = p.more;
    navBusy = true;
    try {
      var seen = [].slice.call(nav.children).concat([].slice.call(pop.children));
      for (var i = 0; i < seen.length; i++) {
        var b = seen[i];
        if (b.tagName === 'BUTTON' && navAll.indexOf(b) < 0) navAll.push(b);
      }
      navAll = navAll.filter(function (x) { return x && x.parentNode; });
      if (!navAll.length) return;

      /* لو مفيش تاب جديد ولا الشاشة اتغيرت ولا التاب النشط اتنقل،
         مفيش داعي نرجّع كل التابات للشريط ونخبيها تاني — ده اللي كان
         بيعمل رفة في الشريط وإعادة حساب للشكل مع كل رسمة */
      var activeIx = -1;
      for (var ai = 0; ai < navAll.length; ai++) {
        if (navAll[ai].classList.contains('active')) { activeIx = ai; break; }
      }
      var langNow = '';
      try { langNow = window.I18N && I18N.getLang ? I18N.getLang() : ''; } catch (e) {}
      var sig = Math.round(nav.clientWidth) + '|' + navAll.length + '|' + activeIx + '|' + langNow;
      if (!force && sig === navSig) return;
      navSig = sig;

      navAll.forEach(function (x) { if (x.parentNode !== nav) nav.insertBefore(x, pop); });

      var cap = navCap();
      var active = null;
      for (var j = 0; j < navAll.length; j++) {
        if (navAll[j].classList.contains('active')) { active = navAll[j]; break; }
      }
      var keep = navAll.slice(0, cap);
      if (active && keep.indexOf(active) < 0 && cap > 1) keep = navAll.slice(0, cap - 1).concat([active]);

      var rest = navAll.filter(function (x) { return keep.indexOf(x) < 0; });
      rest.forEach(function (x) { pop.appendChild(x); });

      /* long labels in some languages: give tabs back until the row fits */
      function overflows() {
        var nr = nav.getBoundingClientRect();
        for (var q = 0; q < keep.length; q++) {
          var r = keep[q].getBoundingClientRect();
          if (r.right > nr.right + 1 || r.left < nr.left - 1) return true;
        }
        return false;
      }
      var guard = 0;
      while (overflows() && keep.length > 2 && guard++ < 40) {
        var drop = null;
        for (var k = keep.length - 1; k >= 0; k--) { if (keep[k] !== active) { drop = keep[k]; break; } }
        if (!drop) break;
        keep.splice(keep.indexOf(drop), 1);
        rest.push(drop);
      }
      rest.sort(function (a, c) { return navAll.indexOf(a) - navAll.indexOf(c); });
      rest.forEach(function (x) { pop.appendChild(x); });

      more.hidden = !rest.length;
      if (!rest.length) navPopToggle(false);
      navStamp = Date.now();
    } finally {
      navBusy = false;
    }
  }

  function wireNav() {
    if (navWired) return;
    navWired = true;
    document.addEventListener('click', function (e) {
      var pop = document.getElementById('navPop');
      var more = document.getElementById('navMore');
      if (!pop || pop.hidden) return;
      if (pop.contains(e.target) || (more && more.contains(e.target))) return;
      navPopToggle(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' || e.key === 'Esc') navPopToggle(false);
    });
    window.addEventListener('resize', function () {
      clearTimeout(navTimer);
      navTimer = setTimeout(function () { layoutNav(true); }, 120);
    });
    window.addEventListener('hashchange', function () { navPopToggle(false); });
    var nav = document.getElementById('mainNav');
    if (nav && window.MutationObserver) {
      new MutationObserver(function (muts) {
        /* only a tab nobody has placed yet is worth a second pass */
        for (var i = 0; i < muts.length; i++) {
          var added = muts[i].addedNodes;
          for (var k = 0; k < added.length; k++) {
            var n = added[k];
            if (n.nodeType === 1 && n.tagName === 'BUTTON' && navAll.indexOf(n) < 0) {
              clearTimeout(navTimer);
              navTimer = setTimeout(function () { layoutNav(true); }, 40);
              return;
            }
          }
        }
      }).observe(nav, { childList: true });
    }
    if (document.fonts && document.fonts.ready && document.fonts.ready.then) {
      try { document.fonts.ready.then(function () { layoutNav(); }); } catch (e) {}
    }
  }

  var App = {
    currentGame: function () { return currentGame; },
    setGame: function (g) { currentGame = g; },
    fmtClock: fmtClock,
    esc: esc,
    h: h,

    /* the device preference, used by the auto mode */
    systemDark: function () {
      try {
        if (window.matchMedia) return !window.matchMedia('(prefers-color-scheme: light)').matches;
      } catch (e) {}
      return true;
    },
    resolveTheme: function () {
      var mode = Store.get('themeMode') || 'manual';
      if (mode === 'auto') return App.systemDark() ? 'dark' : 'light';
      if (mode === 'light' || mode === 'dark') return mode;
      return Store.get('theme') || 'dark';
    },
    /* fade the colours for a moment so a theme change does not flash */
    fadeThemes: function () {
      var id = 'theme-fade-style';
      if (!document.getElementById(id)) {
        var st = document.createElement('style');
        st.id = id;
        st.textContent = 'html,body,body *{transition:background-color .55s ease,color .55s ease,border-color .55s ease,fill .55s ease,stroke .55s ease!important}';
        document.head.appendChild(st);
      }
      clearTimeout(App._fadeTimer);
      App._fadeTimer = setTimeout(function () {
        var el = document.getElementById(id);
        if (el && el.parentNode) el.parentNode.removeChild(el);
      }, 700);
    },
    /* one random look for the site, the board and the pieces together */
    rotateThemes: function () {
      function pick(list, cur) {
        var n = cur;
        for (var i = 0; i < 10 && n === cur; i++) n = list[Math.floor(Math.random() * list.length)];
        return n;
      }
      Store.patch({
        theme: pick(App.siteThemes, Store.get('theme')),
        boardStyle: pick(App.boardThemes, Store.get('boardStyle')),
        pieceStyle: pick(App.pieceThemes, Store.get('pieceStyle'))
      });
      App.fadeThemes();
      App.applyTheme();
    },
    startThemeRotation: function () {
      if (App._rotTimer) { clearInterval(App._rotTimer); App._rotTimer = null; }
      var mode = Store.get('themeRandom') || 'off';
      if (mode !== '2m' && mode !== '3m') return;
      var ms = (mode === '2m' ? 2 : 3) * 60 * 1000;
      App._rotTimer = setInterval(function () {
        if (!document.hidden) App.rotateThemes();
      }, ms);
    },
    themeAfterMatch: function () {
      var mode = Store.get('themeRandom') || 'off';
      if (mode !== 'match' && mode !== '2match') return;
      var n = (Store.get('themeMatchCount') || 0) + 1;
      if (n >= (mode === 'match' ? 1 : 2)) {
        Store.set('themeMatchCount', 0);
        App.rotateThemes();
      } else {
        Store.set('themeMatchCount', n);
      }
    },

    applyTheme: function () {
      var root = document.documentElement;
      root.setAttribute('data-theme', App.resolveTheme());
      var board = Store.get('boardStyle');
      var pieces = Store.get('pieceStyle');
      root.setAttribute('data-board', App.boardThemes.indexOf(board) > -1 ? board : 'classic');
      root.setAttribute('data-pieces', App.pieceThemes.indexOf(pieces) > -1 ? pieces : 'classic');
      /* the marks are drawn in the theme's colours, so they are redrawn too */
      App.applyLogo();
    },
    applyLang: function () {
      I18N.setLang(Store.get('lang') || 'ar');
      App.applyTheme();
    },

    themes: ['classic', 'flat', 'outline', 'soft', 'stone', 'glass', 'wood', 'metal',
      'water', 'ice', 'fire', 'desert', 'pharaoh', 'islamic', 'night'],
    /* boards and pieces are two separate lists: a board skin never has to have a
       piece drawing of the same name, and the other way round */
    boardThemes: ['classic', 'flat', 'outline', 'soft', 'stone', 'glass', 'wood', 'metal',
      'water', 'ice', 'fire', 'desert', 'pharaoh', 'islamic', 'night',
      'round', 'carved', 'marble', 'line',
      'sky', 'marbleblack', 'woodlight', 'wooddark', 'felt', 'sand', 'violet', 'neon'],
    pieceThemes: ['classic', 'flat', 'outline', 'soft', 'stone', 'glass', 'wood', 'metal',
      'water', 'ice', 'fire', 'desert', 'pharaoh', 'islamic', 'night',
      'round', 'carved', 'marble', 'line',
      'modern', 'kids', 'pixel'],
    siteThemes: ['dark', 'light', 'classic', 'flat', 'outline', 'soft', 'stone', 'glass',
      'wood', 'metal', 'water', 'ice', 'fire', 'desert', 'pharaoh', 'islamic', 'night', 'retro'],

    /* one settings block: live preview + the theme names + a save button */
    themeBlock: function (kind, label, list, current, previewHtml) {
      return '<div class="set-row col" data-kind="' + kind + '">' +
        '<div class="set-lab">' + esc(label) + '</div>' +
        '<div class="theme-live">' + previewHtml + '</div>' +
        '<div class="theme-grid" id="' + kind + 'Row">' + list.map(function (k) {
          return '<button class="th-opt' + (k === current ? ' on' : '') + '" data-k="' + k + '">' +
            App.themePreviewMini(k, kind) + '<span class="th-name">' + esc(t('th.' + k)) + '</span></button>';
        }).join('') + '</div>' +
        '<div class="theme-actions"><span class="set-hint">' + esc(t('set.themeHint')) + '</span></div>' +
        '</div>';
    },

    /* a small page card drawn in the given site theme */
    themeSitePreview: function (k) {
      return '<div class="site-preview" id="sitePreview" data-theme="' + k + '">' +
        '<div class="sp-card">' +
        '  <span class="sp-title">Aa · ' + esc(t('app.name')) + '</span>' +
        '  <span class="sp-line"></span><span class="sp-line short"></span>' +
        '  <span class="sp-btn">' + esc(t('common.start')) + '</span>' +
        '</div></div>';
    },

    /* a small live board drawn in the given theme */
    themePreviewBoard: function (k, kind) {
      var cells = '', r, c;
      for (r = 0; r < 8; r++) for (c = 0; c < 8; c++) cells += '<i class="' + ((r + c) % 2 ? 'd' : 'l') + '"></i>';
      var back = ['R', 'N', 'B', 'Q', 'K', 'B', 'N', 'R'];
      var pcs = '';
      function put(type, color, col, row) {
        pcs += '<span class="pc pc-' + color + '" style="transform:translate(' + (col * 100) + '%,' + (row * 100) + '%)">' +
          '<svg viewBox="0 0 45 45" aria-hidden="true">' + (window.PIECE_SVG[color + type] || '') + '</svg></span>';
      }
      for (c = 0; c < 8; c++) { put(back[c], 'b', c, 0); put('P', 'b', c, 1); put('P', 'w', c, 6); put(back[c], 'w', c, 7); }
      var attr = kind === 'pieces' ? 'data-pieces' : 'data-board';
      return '<div class="th-preview" id="' + kind + 'Preview" ' + attr + '="' + k + '" data-board="' +
        (Store.get('boardStyle') || 'classic') + '" data-pieces="' + (Store.get('pieceStyle') || 'classic') + '">' +
        '<div class="th-grid">' + cells + '</div><div class="th-pcs">' + pcs + '</div></div>';
    },

    themePreviewMini: function (k, kind) {
      if (kind === 'site') {
        return '<span class="th-mini-site" data-theme="' + k + '"><i></i><b></b><u></u></span>';
      }
      var cells = '', r, c;
      for (r = 0; r < 4; r++) for (c = 0; c < 4; c++) cells += '<i class="' + ((r + c) % 2 ? 'd' : 'l') + '"></i>';
      var set = [['K', 'w', 0, 0], ['R', 'b', 2, 1], ['P', 'w', 1, 2], ['N', 'b', 3, 3]];
      var pcs = set.map(function (p) {
        return '<span class="pc pc-' + p[1] + '" style="transform:translate(' + (p[2] * 100) + '%,' + (p[3] * 100) + '%)">' +
          '<svg viewBox="0 0 45 45" aria-hidden="true">' + (window.PIECE_SVG[p[1] + p[0]] || '') + '</svg></span>';
      }).join('');
      var attr = kind === 'pieces' ? 'data-pieces' : (kind === 'site' ? 'data-theme' : 'data-board');
      return '<span class="th-mini" ' + attr + '="' + k + '" data-board="' + (Store.get('boardStyle') || 'classic') +
        '" data-pieces="' + (Store.get('pieceStyle') || 'classic') + '">' + cells + pcs + '</span>';
    },

    toast: function (msg, ms) {
      var box = document.getElementById('toasts');
      if (!box) return;
      var el = h('<div class="toast">' + esc(msg) + '</div>');
      box.appendChild(el);
      setTimeout(function () { el.classList.add('out'); }, ms || 2200);
      setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, (ms || 2200) + 350);
    },

    modal: function (opts) {
      var overlay = h('<div class="overlay"><div class="modal">' +
        (opts.title ? '<h3 class="modal-title">' + esc(opts.title) + '</h3>' : '') +
        '<div class="modal-body">' + (opts.html || '') + '</div>' +
        '<div class="modal-actions"></div></div></div>');
      var actions = overlay.querySelector('.modal-actions');
      (opts.actions || []).forEach(function (a) {
        var b = h('<button class="btn ' + (a.kind || '') + '">' + esc(a.label) + '</button>');
        b.addEventListener('click', function () {
          if (a.onClick) a.onClick(overlay);
          if (a.keepOpen !== true) App.closeModal(overlay);
        });
        actions.appendChild(b);
      });
      document.body.appendChild(overlay);
      requestAnimationFrame(function () { overlay.classList.add('in'); });
      return overlay;
    },

    closeModal: function (overlay) {
      overlay = overlay || document.querySelector('.overlay');
      if (!overlay) return;
      overlay.classList.remove('in');
      setTimeout(function () { if (overlay.parentNode) overlay.parentNode.removeChild(overlay); }, 200);
    },

    /* ---------- shell ---------- */
    initFullscreen: function () {
      var btn = document.getElementById('fsToggle');
      if (!btn || btn._wired) return;
      btn._wired = true;
      var doc = document;
      function isFs() { return !!(doc.fullscreenElement || doc.webkitFullscreenElement || doc.msFullscreenElement); }
      function sync() {
        var on = isFs();
        btn.classList.toggle('on', on);
        btn.setAttribute('title', t(on ? 'fs.exit' : 'fs.enter'));
        btn.setAttribute('aria-label', t(on ? 'fs.exit' : 'fs.enter'));
        if (window.Play && window.Play._fit) setTimeout(window.Play._fit, 120);
      }
      btn.addEventListener('click', function () {
        Sound.click();
        var el = doc.documentElement;
        if (isFs()) {
          var exit = doc.exitFullscreen || doc.webkitExitFullscreen || doc.msExitFullscreen;
          if (exit) { var q = exit.call(doc); if (q && q.catch) q.catch(function () {}); }
          return;
        }
        var req = el.requestFullscreen || el.webkitRequestFullscreen || el.msRequestFullscreen;
        if (!req) { App.toast(t('fs.unsupported')); return; }
        var res = req.call(el, { navigationUI: 'hide' });
        if (res && res.catch) res.catch(function () { App.toast(t('fs.unsupported')); });
      });
      doc.addEventListener('fullscreenchange', sync);
      doc.addEventListener('webkitfullscreenchange', sync);
      sync();
    },

    renderShell: function () {
      App.initFullscreen();
      var brand = document.querySelector('.brand-name');
      if (brand) brand.textContent = t('app.name');
      var tag = document.querySelector('.brand-tag');
      if (tag) tag.textContent = t('app.tagline');
      // phones: the six tabs plus the tools would not fit, so use the short labels
      var SHORT_AR = { home: 'الرئيسية', stages: 'مراحل', training: 'تدريب', learn: 'اتعلم', history: 'السجل', settings: 'إعدادات' };
      var lg = I18N.getLang();
      var useShort = window.innerWidth <= 620 && (lg === 'ar' || lg === 'eg');
      document.querySelectorAll('[data-nav]').forEach(function (b) {
        b.textContent = NEW_SECTIONS[b.dataset.nav]
          ? secText(b.dataset.nav, useShort ? 'short' : 'nav')
          : ((useShort && SHORT_AR[b.dataset.nav]) ? SHORT_AR[b.dataset.nav] : t('nav.' + b.dataset.nav));
        b.classList.toggle('active', ('#/' + b.dataset.nav) === location.hash);
      });
      // long translations (German, Russian...) make the bar scroll on phones:
      // keep the current tab in view instead of leaving it half cut
      var nav = document.getElementById('mainNav');
      var activeTab = nav && nav.querySelector('button.active');
      if (nav && activeTab && nav.scrollWidth > nav.clientWidth + 2) {
        try { activeTab.scrollIntoView({ block: 'nearest', inline: 'center' }); } catch (e) {}
      }
      var footer = document.getElementById('site-footer');
      if (footer) {
        footer.innerHTML =
          '<div class="foot-made">' + esc(t('footer.made')) + '</div>' +
          '<div class="foot-ask" style="max-width:34em;margin:6px auto 12px;opacity:.75;font-size:.92em;line-height:1.7;">' + esc(t('footer.ask')) + '</div>' +
          '<div class="foot-links">' +
          '<a href="https://t.me/Marwan_maher_7" target="_blank" rel="noopener">' + icon('telegram') + '<span>Telegram</span></a>' +
          '<a href="https://www.instagram.com/mrwn___7" target="_blank" rel="noopener">' + icon('instagram') + '<span>Instagram</span></a>' +
          '<a href="https://www.facebook.com/share/1Fahmi7zrr/" target="_blank" rel="noopener">' + icon('facebook') + '<span>Facebook</span></a>' +
          '</div>';
      }
      wireNav();
      layoutNav();
    },

    go: function (hash) {
      if (location.hash === hash) App.render();
      else location.hash = hash;
    },

    render: function () {
      if (App._pendingTheme) {
        document.documentElement.setAttribute('data-theme', Store.get('theme') || 'dark');
        document.documentElement.setAttribute('data-board', Store.get('boardStyle') || 'classic');
        document.documentElement.setAttribute('data-pieces', Store.get('pieceStyle') || 'classic');
        App._pendingTheme = null;
      }
      if (currentGame) { currentGame.destroy(); currentGame = null; }
      if (window.Play) window.Play.game = null;
      document.body.classList.remove('game-mode');
      document.body.classList.remove('analysis-mode');
      App.applyLang();
      App.renderShell();
      var route = (location.hash || '#/home').replace(/^#\/?/, '');
      var parts = route.split('/');
      view = document.getElementById('view');
      view.innerHTML = '';
      var name = parts[0] || 'home';
      if (name === 'home') App.renderHome();
      else if (name === 'play') App.renderOpenSetup();
      else if (name === 'stages') App.renderStages();
      else if (name === 'chapter') App.renderChapter(+parts[1] || 1);
      else if (name === 'settings') App.renderSettings();
      else if (name === 'game') window.Play.renderGame(parts[1]);
      else if (name === 'train' || name === 'training') window.Play.renderTraining(parts[1], +parts[2] || 0);
      else if (name === 'friend') window.Play.renderFriend(parts[1]);
      else if (name === 'history') window.History.render();
      else if (name === 'analysis') window.Analysis.render(parts[1]);
      else if (name === 'stats') App.renderStats();
      else if (name === 'daily') App.renderDaily();
      else if (name === 'openings') window.Openings.render(parts[1]);
      else if (name === 'endgames') window.Endgames.render(parts[1]);
      else if (window.Quests && Quests.owns(name)) window.Quests.render(parts[1]);
      else if (window.Extras && Extras.owns(name)) Extras.render(name, parts);
      else App.renderHome();
      window.scrollTo(0, 0);
    },

    /* ---------- home ---------- */
    renderHome: function () {
      var stats = Store.get('stats');
      var cur = Store.get('currentStage') || 1;
      var saved = Store.get('savedGame');
      var lang = I18N.getLang();
      var st = window.History ? History.stats() : { games: 0, winRate: 0 };
      var dstate = Daily.state();
      var dailyDone = dstate.day === Daily.dayKey() && !!dstate.solved;
      var dailyStreak = dstate.streak || 0;
      // nothing played yet: the hero button starts the first stage, it does not continue one
      var startedAny = Store.stagesDone() > 0 || cur > 1;

      var wrap = h('<div class="page home">' +
        '<section class="hero">' +
        '  <div class="hero-text">' +
        '    <h1>' + esc(playerName() ? t('home.hello', { name: playerName() }) : t('home.greeting')) + '</h1>' +
        '    <p>' + esc(t('home.subtitle')) + '</p>' +
        '    <div class="hero-actions">' +
        '      <button class="btn primary big" id="btnContinue">' + esc(t(startedAny ? 'home.continueStage' : 'home.startStage', { n: cur })) + '</button>' +
        (saved ? '      <button class="btn ghost big" id="btnResume">' + esc(t('home.continueGame')) + '</button>' : '') +
        '    </div>' +
        '  </div>' +
        '  <div class="hero-art">' + logoSVG(150) + '</div>' +
        '</section>' +
        '<section class="modes">' +
        modeCard('play', '♞', t('home.playBot'), t('home.playBotDesc'), '#/play') +
        modeCard('stages', '♜', t('home.stagesTitle'), t('home.stagesDesc'), '#/stages') +
        modeCard('friend', '♚', t('home.friendTitle'), t('home.friendDesc'), '#/friend') +
        modeCard('train', '♛', t('home.trainTitle'), t('home.trainDesc'), '#/train') +
        '</section>' +
        '<section class="modes">' +
        modeCard('daily', '☀', t('daily.title'), (dailyDone ? '✓ ' : '') + t('daily.streakText', { n: dailyStreak }), '#/daily') +
        modeCard('stats', '▤', t('stats.title'), st.games ? t('stats.winRate') + ' ' + st.winRate + '%' : t('stats.empty'), '#/stats') +
        '</section>' +
        '<section class="modes">' +
        modeCard('openings', NEW_SECTIONS.openings.glyph, secText('openings', 'nav'), secText('openings', 'desc'), '#/openings') +
        modeCard('endgames', NEW_SECTIONS.endgames.glyph, secText('endgames', 'nav'), secText('endgames', 'desc'), '#/endgames') +
        '</section>' +
        '<section class="stat-strip">' +
        '  <div class="stat stat-points"><span class="stat-num">' + (window.Points ? Points.get() : '') + '</span><span class="stat-lab">' + esc(t('points.title')) + '</span></div>' +
        '  <div class="stat"><span class="stat-num">' + Store.stagesDone() + '</span><span class="stat-lab">' + esc(t('home.stagesDone', { n: '' }).replace(/\s+/g, ' ').trim()) + '</span></div>' +
        '  <div class="stat"><span class="stat-num">' + stats.wins + '</span><span class="stat-lab">' + esc(t('home.wins')) + '</span></div>' +
        '  <div class="stat"><span class="stat-num">' + stats.draws + '</span><span class="stat-lab">' + esc(t('home.draws')) + '</span></div>' +
        '  <div class="stat"><span class="stat-num">' + stats.losses + '</span><span class="stat-lab">' + esc(t('home.losses')) + '</span></div>' +
        '  <div class="stat"><span class="stat-num">' + Store.puzzlesSolved() + '</span><span class="stat-lab">' + esc(t('train.solved', { n: '', t: '' }).replace(/[/\s]+/g, ' ').trim()) + '</span></div>' +
        '</section>' +
        '</div>');

      view.appendChild(wrap);
      wrap.querySelector('#btnContinue').addEventListener('click', function () {
        Sound.click();
        window.Play.startStage(Math.min(cur, Stages.TOTAL));
      });
      var resume = wrap.querySelector('#btnResume');
      if (resume) resume.addEventListener('click', function () {
        Sound.click();
        window.Play.resumeSaved();
      });
      wrap.querySelectorAll('[data-go]').forEach(function (c) {
        c.addEventListener('click', function () { Sound.click(); App.go(c.dataset.go); });
      });
      // the training streak pill comes from progress.js
      if (window.Progress && Progress.onHome) Progress.onHome(wrap);

      function modeCard(kind, glyph, title, desc, go) {
        return '<button class="mode-card" data-go="' + go + '">' +
          '<span class="mode-glyph">' + glyph + '</span>' +
          '<span class="mode-title">' + esc(title) + '</span>' +
          '<span class="mode-desc">' + esc(desc) + '</span>' +
          '</button>';
      }
    },

    /* ---------- open setup ---------- */
    renderOpenSetup: function () {
      var level = Store.get('botLevel') || 3;
      var savedMin = Store.get('openClock');
      if (savedMin == null) savedMin = 10;
      var incPref = +(Store.get('inc') || 0);
      if (!isFinite(incPref) || incPref < 0) incPref = 0;
      var chosenTime = savedMin, chosenInc = incPref, color = 'w';
      var CUSTOM = -1;

      function chip(min) {
        var label = min === CUSTOM ? t('time.custom')
          : (min ? min + (incPref ? '+' + incPref : '') + ' ' + t('time.unit') : t('open.noClock'));
        var on = (min === CUSTOM ? chosenTime === CUSTOM : min === chosenTime);
        return '<button class="chip' + (on ? ' on' : '') + '" data-min="' + min + '">' + esc(label) + '</button>';
      }

      var wrap = h('<div class="page setup">' +
        '<h2 class="page-title">' + esc(t('home.playBot')) + '</h2>' +
        '<p class="page-sub">' + esc(t('open.pickLevel')) + '</p>' +
        '<div class="level-grid">' + [1, 2, 3, 4, 5, 6].map(function (l) {
          return '<button class="level-card' + (l === level ? ' on' : '') + '" data-level="' + l + '">' +
            '<span class="lv-num">' + l + '</span>' +
            '<span class="lv-name">' + esc(t('bot.' + l + '.name')) + '</span>' +
            '<span class="lv-desc">' + esc(t('level.' + l) + ' · ' + t('level.' + l + '.desc')) + '</span>' +
            '<span class="lv-tb">' + esc(t('takebacks', { n: Engine.takebacksFor(l) })) + '</span>' +
            '</button>';
        }).join('') + '</div>' +
        '<p class="page-sub">' + esc(t('open.pickTime')) + '</p>' +
        '<div class="chip-row" id="timeRow">' +
        [0, 5, 10, 15].map(chip).join('') + chip(CUSTOM) +
        '</div>' +
        '<div class="custom-time" id="customTime">' +
        '<label>' + esc(t('open.customTime')) + ' <input type="number" id="customMin" min="1" max="120" value="5" inputmode="numeric"></label>' +
        '<label>' + esc(t('open.increment')) + ' <input type="number" id="customInc" min="0" max="60" value="' + incPref + '" inputmode="numeric"></label>' +
        '</div>' +
        '<p class="page-sub">' + esc(t('open.yourColor')) + '</p>' +
        '<div class="chip-row" id="colorRow">' +
        '  <button class="chip on" data-color="w">' + esc(t('open.white')) + '</button>' +
        '  <button class="chip" data-color="b">' + esc(t('open.black')) + '</button>' +
        '  <button class="chip" data-color="r">' + esc(t('open.randomColor')) + '</button>' +
        '</div>' +
        '<div class="setup-actions"><button class="btn primary big" id="btnStart">' + esc(t('open.start')) + '</button></div>' +
        '</div>');
      view.appendChild(wrap);

      var customBox = wrap.querySelector('#customTime');
      customBox.classList.toggle('show', chosenTime === CUSTOM);

      wrap.querySelectorAll('.level-card').forEach(function (b) {
        b.addEventListener('click', function () {
          Sound.click();
          level = +b.dataset.level;
          Store.set('botLevel', level);
          wrap.querySelectorAll('.level-card').forEach(function (x) { x.classList.toggle('on', x === b); });
        });
      });
      wrap.querySelectorAll('#timeRow .chip').forEach(function (b) {
        b.addEventListener('click', function () {
          Sound.click();
          chosenTime = +b.dataset.min;
          if (chosenTime !== CUSTOM) { chosenInc = incPref; Store.set('openClock', chosenTime); }
          wrap.querySelectorAll('#timeRow .chip').forEach(function (x) { x.classList.toggle('on', x === b); });
          customBox.classList.toggle('show', chosenTime === CUSTOM);
        });
      });
      wrap.querySelectorAll('#colorRow .chip').forEach(function (b) {
        b.addEventListener('click', function () {
          Sound.click();
          color = b.dataset.color;
          wrap.querySelectorAll('#colorRow .chip').forEach(function (x) { x.classList.toggle('on', x === b); });
        });
      });
      wrap.querySelector('#btnStart').addEventListener('click', function () {
        var base = 0, inc = 0;
        if (chosenTime === CUSTOM) {
          var minEl = wrap.querySelector('#customMin');
          var incEl = wrap.querySelector('#customInc');
          base = Math.max(1, +minEl.value || 5) * 60;
          inc = Math.max(0, +incEl.value || 0);
        } else if (chosenTime > 0) {
          base = chosenTime * 60;
          inc = incPref;
        }
        var playerColor = color === 'r' ? (Math.random() < 0.5 ? 'w' : 'b') : color;
        var cfg = {
          mode: 'open', level: level, playerColor: playerColor,
          clock: base ? { base: base, inc: inc } : null,
          takebacks: Engine.takebacksFor(level)
        };
        window.Play.pending = cfg;
        App.go('#/game/open');
      });
    },

    /* ---------- stages ---------- */
    renderStages: function () {
      var cur = Store.get('currentStage') || 1;
      var totalStars = 0;
      for (var k in Store.get('progress')) totalStars += Store.get('progress')[k];

      var wrap = h('<div class="page">' +
        '<div class="page-head"><h2 class="page-title">' + esc(t('stages.title')) + '</h2>' +
        '<p class="page-sub">' + esc(t('stages.subtitle')) + '</p></div>' +
        '<div class="stage-toolbar">' +
        '  <button class="btn primary" id="btnCont">' + esc(t('stages.continue', { n: Math.min(cur, Stages.TOTAL) })) + '</button>' +
        '  <span class="pill">' + esc(t('stages.starsTotal', { n: totalStars })) + '</span>' +
        '</div>' +
        '<div class="stage-clock"><span class="set-lab">' + esc(t('stage.timeMode')) + '</span>' +
        '<div class="chip-row" id="stageTimeRow">' + App.stageClockChips() + '</div></div>' +
        '<div class="chapter-grid" id="chapters"></div>' +
        '</div>');
      view.appendChild(wrap);

      var grid = wrap.querySelector('#chapters');
      for (var ch = 1; ch <= Stages.chapters; ch++) {
        var range = Stages.chapterRange(ch);
        var unlocked = Stages.chapterUnlocked(ch);
        var done = 0;
        for (var id = range.a; id <= range.b; id++) if (Store.stageStars(id) > 0) done++;
        var pct = Math.round(done / (range.b - range.a + 1) * 100);
        var card = h('<button class="chapter-card' + (unlocked ? '' : ' locked') + '" data-ch="' + ch + '">' +
          '<span class="ch-title">' + esc(t('stages.chapter', { n: ch })) + '</span>' +
          '<span class="ch-range">' + esc(t('stages.chapterRange', { a: range.a, b: range.b })) + '</span>' +
          '<span class="ch-bar"><i style="width:' + pct + '%"></i></span>' +
          '<span class="ch-meta">' + (unlocked ? esc(t('stages.progress', { n: done, t: range.b - range.a + 1 })) : esc(t('common.locked'))) + '</span>' +
          '</button>');
        card.addEventListener('click', function () {
          var c = +this.dataset.ch;
          if (!Stages.chapterUnlocked(c)) { App.toast(t('stages.lockedNote')); return; }
          Sound.click();
          App.go('#/chapter/' + c);
        });
        grid.appendChild(card);
      }

      wrap.querySelector('#btnCont').addEventListener('click', function () {
        Sound.click();
        window.Play.startStage(Math.min(cur, Stages.TOTAL));
      });
      wrap.querySelectorAll('#stageTimeRow .chip').forEach(function (b) {
        b.addEventListener('click', function () {
          Sound.click();
          Store.set('stageClock', b.dataset.mode);
          wrap.querySelectorAll('#stageTimeRow .chip').forEach(function (x) { x.classList.toggle('on', x === b); });
        });
      });
    },

    stageClockChips: function () {
      var mode = Store.get('stageClock') || 'stage';
      var inc = +(Store.get('inc') || 0);
      if (!isFinite(inc) || inc < 0) inc = 0;
      var mins = function (m) { return m + (inc ? '+' + inc : '') + ' ' + t('time.unit'); };
      var opts = [['stage', t('stage.timeStage')], ['open', t('open.noClock')],
        ['5', mins(5)], ['10', mins(10)], ['15', mins(15)]];
      return opts.map(function (o) {
        return '<button class="chip' + (o[0] === mode ? ' on' : '') + '" data-mode="' + o[0] + '">' + esc(o[1]) + '</button>';
      }).join('');
    },

    renderChapter: function (ch) {
      if (!Stages.chapterUnlocked(ch)) { App.go('#/stages'); return; }
      var range = Stages.chapterRange(ch);
      var wrap = h('<div class="page">' +
        '<div class="page-head">' +
        '  <button class="btn link" id="back">← ' + esc(t('common.back')) + '</button>' +
        '  <h2 class="page-title">' + esc(t('stages.chapter', { n: ch })) + '</h2>' +
        '  <p class="page-sub">' + esc(t('stages.chapterRange', { a: range.a, b: range.b })) + '</p>' +
        '</div>' +
        '<div class="stage-grid" id="stageGrid"><div class="loading-inline">' + esc(t('common.loading')) + '</div></div>' +
        '</div>');
      view.appendChild(wrap);
      wrap.querySelector('#back').addEventListener('click', function () { App.go('#/stages'); });

      Stages.loadChapter(ch).then(function () {
        var grid = wrap.querySelector('#stageGrid');
        grid.innerHTML = '';
        for (var id = range.a; id <= range.b; id++) {
          var st = Stages.get(id);
          var stars = Store.stageStars(id);
          var locked = !Stages.unlocked(id);
          var cell = h('<button class="stage-cell' + (locked ? ' locked' : '') + (stars ? ' done' : '') + '" data-id="' + id + '">' +
            '<span class="sc-num">' + id + '</span>' +
            '<span class="sc-stars">' + (stars ? '★'.repeat(stars) : '') + '</span>' +
            '<span class="sc-lvl">' + (st ? esc(t('level.' + st.level)) : '') + '</span>' +
            '</button>');
          cell.addEventListener('click', function () {
            var sid = +this.dataset.id;
            if (!Stages.unlocked(sid)) { App.toast(t('stages.needPrev')); return; }
            Sound.click();
            window.Play.startStage(sid);
          });
          grid.appendChild(cell);
        }
      }).catch(function () {
        wrap.querySelector('#stageGrid').innerHTML = '<div class="loading-inline">⚠</div>';
      });
    },

    /* language picker: flag + native name, two columns, inline styles only */
    langGrid: function (current, id) {
      return '<div id="' + id + '" style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:10px;width:100%">' +
        I18N.langs.map(function (l) {
          var on = l === current;
          return '<button type="button" data-lang="' + l + '" style="display:flex;align-items:center;gap:8px;min-width:0;padding:9px 10px;border-radius:12px;cursor:pointer;font:inherit;font-size:13px;font-weight:600;text-align:start;color:var(--text);border:1px solid ' +
            (on ? 'var(--accent)' : 'var(--line-2)') + ';background:' +
            (on ? 'color-mix(in srgb, var(--accent) 16%, var(--panel-2))' : 'var(--panel-2)') + '">' +
            I18N.flag(l) +
            '<span style="min-width:0;overflow:hidden;line-height:1.18">' + esc(I18N.nameOf(l)) + '</span></button>';
        }).join('') + '</div>';
    },

    /* ---------- settings ---------- */
    renderSettings: function () {
      var lang = I18N.getLang(), theme = Store.get('theme'), sound = Store.get('sound');
      var vol = Math.round((Store.get('volume') || 0.6) * 100);
      var musicOn = Store.get('music') !== false;
      var musicTrack = Store.get('musicTrack') || 'calm';
      var mvol = Math.round((Store.get('musicVolume') == null ? 0.4 : Store.get('musicVolume')) * 100);
      var muted = Store.get('muted') === true;
      var haptics = Store.get('haptics') !== false;
      var themeMode = Store.get('themeMode') || 'manual';
      var effTheme = App.resolveTheme();
      var randMode = Store.get('themeRandom') || 'off';
      var RAND = [['off', 'rand.off'], ['2m', 'rand.2m'], ['3m', 'rand.3m'], ['match', 'rand.match'], ['2match', 'rand.2match']];
      var lvl = Store.get('botLevel') || 3;
      var incVal = +(Store.get('inc') || 0);
      if (!isFinite(incVal) || incVal < 0) incVal = 0;
      var MUSIC_TRACKS = ['calm', 'focus', 'epic', 'oriental'];
      var TEST_FX = ['move', 'capture', 'check', 'castle', 'promote', 'win', 'lose', 'click'];

      var wrap = h('<div class="page settings">' +
        '<h2 class="page-title">' + esc(t('settings.title')) + '</h2>' +
        '<div class="set-group">' +
        '  <div class="set-row col"><div class="set-lab">' + esc(t('settings.language')) + '</div>' +
        App.langGrid(lang, 'segLang') + '</div>' +
        '  <div class="set-row col"><div class="set-lab">' + esc(t('name.label')) + '</div>' +
        '    <input id="inpName" type="text" maxlength="40" autocomplete="off" placeholder="' + esc(t('name.placeholder')) + '" value="' + esc(playerName()) + '" style="width:100%;box-sizing:border-box;margin-top:10px;padding:10px 12px;border-radius:12px;border:1px solid var(--line-2);background:var(--panel-2);color:var(--text);font:inherit;font-size:14px">' +
        '  </div>' +
        '  <div class="set-row"><div class="set-lab">' + esc(t('settings.sfx')) + '</div>' +
        '    <label class="switch"><input type="checkbox" id="chkSound" ' + (sound ? 'checked' : '') + '><span></span></label></div>' +
        '  <div class="set-row"><div class="set-lab">' + esc(t('settings.sfxVolume')) + '</div>' +
        '    <input type="range" id="rngVol" min="0" max="100" value="' + vol + '"></div>' +
        '  <div class="set-row col"><div class="set-lab">' + esc(t('settings.music')) + '</div>' +
        '    <div class="chip-row" id="musicRow" style="margin-top:10px;margin-bottom:0">' +
        '      <button class="chip' + (!musicOn ? ' on' : '') + '" data-music="off">' + esc(t('music.off')) + '</button>' +
        MUSIC_TRACKS.map(function (k) {
              return '<button class="chip' + (musicOn && k === musicTrack ? ' on' : '') + '" data-music="' + k + '">' + esc(t('music.' + k)) + '</button>';
            }).join('') +
        '    </div>' +
        '    <div class="set-hint">' + esc(t('settings.musicHint')) + '</div></div>' +
        '  <div class="set-row"><div class="set-lab">' + esc(t('settings.musicVolume')) + '</div>' +
        '    <input type="range" id="rngMusic" min="0" max="100" value="' + mvol + '"></div>' +
        '  <div class="set-row"><div class="set-lab">' + esc(t('settings.muteAll')) + '</div>' +
        '    <button class="btn' + (muted ? ' danger' : '') + '" id="btnMute" style="margin-inline-start:auto">' +
        esc(muted ? t('settings.unmute') : t('settings.mute')) + '</button></div>' +
        '  <div class="set-row col"><div class="set-lab">' + esc(t('settings.soundTest')) + '</div>' +
        '    <div class="chip-row" id="testRow" style="margin-top:10px;margin-bottom:0">' +
        TEST_FX.map(function (k) {
              return '<button class="chip" data-fx="' + k + '">' + esc(t('sfx.' + k)) + '</button>';
            }).join('') +
        '    </div>' +
        '    <div class="set-hint">' + esc(t('settings.soundTestHint')) + '</div></div>' +
        '  <div class="set-row"><div class="set-lab">' + esc(t('set.haptics')) + '</div>' +
        '    <label class="switch"><input type="checkbox" id="chkHaptics" ' + (haptics ? 'checked' : '') + '><span></span></label></div>' +
        '  <div class="set-row"><div class="set-lab">' + esc(t('settings.coords')) + '</div>' +
        '    <label class="switch"><input type="checkbox" id="chkCoords" ' + (Store.get('coords') ? 'checked' : '') + '><span></span></label></div>' +
        '  <div class="set-row col"><div class="set-lab">' + esc(t('set.themeMode')) + '</div>' +
        '    <div class="chip-row" id="modeRow" style="margin-top:10px;margin-bottom:0">' +
        '      <button class="chip' + (themeMode !== 'auto' && effTheme === 'light' ? ' on' : '') + '" data-mode="light">' + esc(t('settings.light')) + '</button>' +
        '      <button class="chip' + (themeMode !== 'auto' && effTheme === 'dark' ? ' on' : '') + '" data-mode="dark">' + esc(t('settings.dark')) + '</button>' +
        '      <button class="chip' + (themeMode === 'auto' ? ' on' : '') + '" data-mode="auto">' + esc(t('set.modeAuto')) + '</button>' +
        '    </div>' +
        '    <div class="set-hint">' + esc(t('set.modeHint')) + '</div></div>' +
        '  <div class="set-row col"><div class="set-lab">' + esc(t('set.randomTheme')) + '</div>' +
        '    <div class="chip-row" id="randRow" style="margin-top:10px;margin-bottom:0">' +
        RAND.map(function (r) {
              return '<button class="chip' + (randMode === r[0] ? ' on' : '') + '" data-rand="' + r[0] + '">' + esc(t(r[1])) + '</button>';
            }).join('') +
        '    </div>' +
        '    <div class="set-hint">' + esc(t('set.randomThemeHint')) + '</div></div>' +
        App.themeBlock('site', t('set.siteTheme'), App.siteThemes, Store.get('theme') || 'dark', App.themeSitePreview(Store.get('theme') || 'dark')) +
        App.themeBlock('board', t('set.boardStyle'), App.boardThemes, Store.get('boardStyle') || 'classic', App.themePreviewBoard(Store.get('boardStyle') || 'classic', 'board')) +
        App.themeBlock('pieces', t('set.pieceStyle'), App.pieceThemes, Store.get('pieceStyle') || 'classic', App.themePreviewBoard(Store.get('pieceStyle') || 'classic', 'pieces')) +
        App.logoBlock() +
        '</div>' +
        '<div class="set-group">' +
        '  <div class="set-row col"><div class="set-lab">' + esc(t('settings.defaultLevel')) + '</div>' +
        '    <div class="chip-row" id="lvlRow">' + [1, 2, 3, 4, 5, 6].map(function (l) {
              return '<button class="chip' + (l === lvl ? ' on' : '') + '" data-lvl="' + l + '">' + esc(t('level.' + l)) + '</button>';
            }).join('') + '</div>' +
        '    <div class="set-hint">' + esc(t('settings.defaultLevelHint')) + '</div></div>' +
        '</div>' +
        (window.AnLevel ? AnLevel.block() : '') +
        '<div class="set-group">' +
        '  <div class="set-row col"><div class="set-lab">' + esc(t('settings.inc')) + '</div>' +
        '    <div class="chip-row" id="incRow" style="margin-top:10px;margin-bottom:0">' +
        [0, 2, 3, 5, 10].map(function (n) {
              return '<button class="chip' + (n === incVal ? ' on' : '') + '" data-inc="' + n + '">' +
                esc(n ? '\u200E+' + n + ' ' + t('time.sec') : t('settings.incOff')) + '</button>';
            }).join('') +
        '    </div>' +
        '    <div class="set-hint">' + esc(t('settings.incHint')) + '</div></div>' +
        '</div>' +
        '<div class="set-group">' +
        '  <div class="set-row"><div class="set-lab">' + esc(t('settings.about')) + '</div><div class="set-val">' + esc(t('settings.version')) + '</div></div>' +
        '  <p class="about-body">' + esc(t('settings.aboutBody')) + '</p>' +
        '  <p class="about-credits">' + esc(t('settings.credits')) + '</p>' +
        '</div>' +
        '<div class="set-group">' +
        '  <div class="set-row col"><div class="set-lab">' + esc(t('keys.title')) + '</div>' +
        '    <div class="set-hint" style="margin-top:6px">' + esc(t('keys.hint')) + '</div>' +
        '    <div style="display:grid;gap:9px;margin-top:12px">' +
        [['← →', t('keys.nav')], ['U', t('keys.undo')], ['F', t('keys.flip')], ['N', t('keys.newGame')], ['Esc', t('keys.esc')]]
          .map(function (r) {
            return '<div style="display:flex;align-items:center;gap:10px;justify-content:space-between">' +
              '<span style="font-size:13.5px;color:var(--muted)">' + esc(r[1]) + '</span>' +
              '<kbd style="font:inherit;font-size:12px;font-weight:700;padding:3px 9px;border-radius:8px;border:1px solid var(--line-2);background:var(--panel-2);white-space:nowrap">' + esc(r[0]) + '</kbd></div>';
          }).join('') +
        '    </div></div>' +
        '</div>' +
        '<div class="set-group danger">' +
        '  <button class="btn danger" id="btnReset">' + esc(t('settings.resetProgress')) + '</button>' +
        '</div>' +
        '</div>');
      view.appendChild(wrap);
      if (window.AnLevel) AnLevel.bind(wrap);

      wrap.querySelectorAll('#segLang button').forEach(function (b) {
        b.addEventListener('click', function () {
          Store.set('lang', b.dataset.lang);
          App.applyLang();
          App.render();
        });
      });
      var nameInput = wrap.querySelector('#inpName');
      if (nameInput) {
        nameInput.addEventListener('input', function () { Store.set('playerName', this.value); });
        nameInput.addEventListener('change', function () {
          this.value = this.value.trim();
          Store.set('playerName', this.value);
          App.toast(t('common.saved'));
        });
      }
      wrap.querySelectorAll('#segTheme button').forEach(function (b) {
        b.addEventListener('click', function () {
          Store.set('theme', b.dataset.theme);
          App.applyTheme();
          wrap.querySelectorAll('#segTheme button').forEach(function (x) { x.classList.toggle('on', x === b); });
        });
      });
      wrap.querySelector('#chkSound').addEventListener('change', function () {
        Sound.setSfx(this.checked);
        Sound.click();
      });
      wrap.querySelector('#rngVol').addEventListener('input', function () {
        Sound.setVolume(this.value / 100);
        Sound.click();
      });
      var musicChips = wrap.querySelectorAll('#musicRow .chip');
      musicChips.forEach(function (b) {
        b.addEventListener('click', function () {
          var k = b.dataset.music;
          if (k === 'off') { Store.set('music', false); Sound.refresh(); }
          else { Sound.setMusicTrack(k); Sound.refresh(); }
          musicChips.forEach(function (x) {
            var on = (k === 'off') ? (x.dataset.music === 'off') : (x.dataset.music === k);
            x.classList.toggle('on', on);
          });
        });
      });
      wrap.querySelector('#rngMusic').addEventListener('input', function () {
        Sound.setMusicVolume(this.value / 100);
      });
      var muteBtn = wrap.querySelector('#btnMute');
      muteBtn.addEventListener('click', function () {
        var next = !(Store.get('muted') === true);
        Sound.setMuted(next);
        muteBtn.textContent = next ? t('settings.unmute') : t('settings.mute');
        muteBtn.classList.toggle('danger', next);
      });
      wrap.querySelectorAll('#testRow .chip').forEach(function (b) {
        b.addEventListener('click', function () { Sound.preview(b.dataset.fx); });
      });
      wrap.querySelector('#chkHaptics').addEventListener('change', function () {
        Sound.setHaptics(this.checked);
        if (this.checked) Sound.haptic('move');
        else if (navigator.vibrate) { try { navigator.vibrate(0); } catch (e) {} }
      });
      wrap.querySelectorAll('#modeRow .chip').forEach(function (b) {
        b.addEventListener('click', function () {
          Sound.click();
          var m = b.dataset.mode;
          if (m === 'auto') Store.set('themeMode', 'auto');
          else { Store.set('themeMode', m); Store.set('theme', m); }
          App.applyTheme();
          wrap.querySelectorAll('#modeRow .chip').forEach(function (x) {
            x.classList.toggle('on', m === 'auto' ? x.dataset.mode === 'auto' : x.dataset.mode === m);
          });
          wrap.querySelectorAll('#siteRow .th-opt').forEach(function (x) {
            x.classList.toggle('on', x.dataset.k === (Store.get('theme') || 'dark'));
          });
        });
      });
      wrap.querySelectorAll('#randRow .chip').forEach(function (b) {
        b.addEventListener('click', function () {
          Sound.click();
          Store.set('themeRandom', b.dataset.rand);
          Store.set('themeMatchCount', 0);
          App.startThemeRotation();
          wrap.querySelectorAll('#randRow .chip').forEach(function (x) { x.classList.toggle('on', x === b); });
        });
      });
      wrap.querySelector('#chkCoords').addEventListener('change', function () {
        Store.set('coords', this.checked);
        var g = App.currentGame();
        if (g && g.board) g.board.drawCoords();
      });
      var ATTR = { site: 'data-theme', board: 'data-board', pieces: 'data-pieces' };
      var KEY = { site: 'theme', board: 'boardStyle', pieces: 'pieceStyle' };
      App._pendingTheme = {
        site: Store.get('theme') || 'dark',
        board: Store.get('boardStyle') || 'classic',
        pieces: Store.get('pieceStyle') || 'classic'
      };
      ['site', 'board', 'pieces'].forEach(function (kind) {
        var saveBtn = wrap.querySelector('#' + kind + 'Save');
        var pv = wrap.querySelector('#' + kind + 'Preview');
        var row = wrap.querySelectorAll('#' + kind + 'Row .th-opt');
        if (!row.length) return;
        function pick(k) {
          App._pendingTheme[kind] = k;
          document.documentElement.setAttribute(ATTR[kind], k);
          if (pv) pv.setAttribute(ATTR[kind], k);
          row.forEach(function (x) { x.classList.toggle('on', x.dataset.k === k); });
          // choosing a look saves it right away: picking a board and leaving must not lose it
          Store.set(KEY[kind], k);
          if (kind === 'site') Store.set('themeMode', 'manual');
          if (saveBtn) saveBtn.disabled = true;
        }
        row.forEach(function (b) {
          b.addEventListener('click', function () { Sound.click(); pick(b.dataset.k); });
        });
        if (saveBtn) saveBtn.addEventListener('click', function () {
          Sound.click();
          Store.set(KEY[kind], App._pendingTheme[kind]);
          if (kind === 'site') Store.set('themeMode', 'manual');
          if (saveBtn) saveBtn.disabled = true;
          App.toast(t('common.saved'));
        });
      });
      wrap.querySelectorAll('#logoRow .logo-opt').forEach(function (b) {
        b.addEventListener('click', function () {
          Sound.click();
          App.setLogo(b.dataset.logo);
          wrap.querySelectorAll('#logoRow .logo-opt').forEach(function (x) {
            var on = x === b;
            x.classList.toggle('on', on);
            x.setAttribute('aria-pressed', on ? 'true' : 'false');
          });
        });
      });
      wrap.querySelectorAll('#lvlRow .chip').forEach(function (b) {
        b.addEventListener('click', function () {
          Store.set('botLevel', +b.dataset.lvl);
          wrap.querySelectorAll('#lvlRow .chip').forEach(function (x) { x.classList.toggle('on', x === b); });
        });
      });
      wrap.querySelectorAll('#incRow .chip').forEach(function (b) {
        b.addEventListener('click', function () {
          Sound.click();
          Store.set('inc', +b.dataset.inc);
          wrap.querySelectorAll('#incRow .chip').forEach(function (x) { x.classList.toggle('on', x === b); });
        });
      });
      wrap.querySelector('#btnReset').addEventListener('click', function () {
        App.modal({
          title: t('settings.resetProgress'),
          html: '<p>' + esc(t('settings.resetConfirm')) + '</p>',
          actions: [
            { label: t('common.cancel'), kind: 'ghost' },
            { label: t('common.yes'), kind: 'danger', onClick: function () {
              Store.reset();
              App.applyLang(); App.applyTheme(); App.render();
              App.toast(t('toast.progressReset'));
            } }
          ]
        });
      });
    },

    /* ---------- stats ---------- */
    pointsGraph: function (w, h) {
      var list = (window.Points ? Points.history() : []).slice(-60);
      if (list.length < 2) return '';
      var vals = list.map(function (p) { return p.v; });
      var min = Math.min.apply(null, vals), max = Math.max.apply(null, vals);
      if (max === min) { max = min + 1; }
      var pad = 6;
      var pts = list.map(function (p, i) {
        var x = pad + (i * (w - pad * 2)) / (list.length - 1);
        var y = h - pad - ((p.v - min) * (h - pad * 2)) / (max - min);
        return Math.round(x) + ',' + Math.round(y);
      }).join(' ');
      return '<svg class="pts-graph" viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="none" role="img" aria-label="' + esc(t('points.title')) + '">' +
        '<polyline points="' + pts + '" fill="none" stroke="var(--accent)" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>' +
        '</svg>';
    },

    renderStats: function () {
      var s = window.History.stats();
      function tile(num, lab) {
        return '<div class="stat"><span class="stat-num">' + esc(num) + '</span><span class="stat-lab">' + esc(lab) + '</span></div>';
      }
      function row(lab, val) {
        return '<div class="set-row"><div class="set-lab">' + esc(lab) + '</div><div class="set-val">' + esc(val) + '</div></div>';
      }
      var wrap = h('<div class="page">' +
        '<div class="page-head"><h2 class="page-title">' + esc(t('stats.title')) + '</h2>' +
        '<p class="page-sub">' + esc(t('stats.subtitle')) + '</p></div>' +
        (s.games ? '' : '<div class="hist-empty">' + esc(t('stats.empty')) + '</div>') +
        '<div class="set-group"><div class="set-row col">' +
        '<div class="set-lab">' + esc(t('points.title')) + '</div>' +
        '<div style="font-size:26px;font-weight:800;color:var(--accent);margin-top:4px">' + (window.Points ? Points.get() : '') + '</div>' +
        App.pointsGraph(320, 90) +
        '</div></div>' +
        '<div class="stat-strip">' +
        tile(s.winRate + '%', t('stats.winRate')) +
        tile(String(s.streak), t('stats.streak')) +
        tile(String(s.avgMoves), t('stats.avgLength')) +
        '</div>' +
        (s.opening ? '<div class="set-group"><div class="set-row col">' +
          '<div class="set-lab">' + esc(t('stats.opening')) + '</div>' +
          '<div style="font-size:19px;font-weight:700;margin-top:10px;direction:ltr;text-align:start">' + esc(s.opening) + '</div>' +
          '<div class="set-hint">' + esc(s.openingCount + ' ×') + '</div></div></div>' : '') +
        '<div class="set-group">' +
        row(t('stats.white'), s.whiteWins + ' / ' + s.whiteGames + ' · ' + s.whiteRate + '%') +
        row(t('stats.black'), s.blackWins + ' / ' + s.blackGames + ' · ' + s.blackRate + '%') +
        row(t('stats.games'), String(s.games)) +
        '</div>' +
        '</div>');
      view.appendChild(wrap);
      // sections that live in progress.js: insights, per-time ratings, streak,
      // badges, tournament and the stars shop
      if (window.Progress && Progress.onStats) Progress.onStats(wrap);
    },

    /* ---------- the daily exercise ---------- */
    renderDaily: function () {
      view.innerHTML = '<div class="page"><div class="loading-inline">' + esc(t('common.loading')) + '</div></div>';
      Training.load().then(function () {
        var p = Daily.pick();
        if (!p) { App.go('#/home'); return; }
        view.innerHTML = '';
        window.Play.renderPuzzle(p.section, p.index, { daily: true });
      }).catch(function () { App.go('#/home'); });
    },
    dailyComplete: function () {
      var before = Daily.state();
      var after = Daily.complete();
      if ((after.streak || 0) > (before.streak || 0) || !before.solved) App.toast(t('daily.solvedToast'));
      return after;
    },

    /* ---------- keyboard ---------- */
    closeTop: function () {
      if (window.Play && Play.previewExit && Play.previewExit()) return true;
      var ovs = document.querySelectorAll('.overlay');
      if (ovs.length) { App.closeModal(ovs[ovs.length - 1]); return true; }
      return false;
    },
    newGameKey: function () {
      var g = App.currentGame();
      var live = g && !g.over && g.chess && g.chess.history().length > 0;
      if (!live) { App.go('#/play'); return; }
      App.modal({
        title: t('keys.newGame'),
        html: '<p>' + esc(t('keys.newConfirm')) + '</p>',
        actions: [
          { label: t('common.cancel'), kind: 'ghost' },
          { label: t('common.yes'), kind: 'primary', onClick: function () {
            if (App.currentGame()) App.currentGame().save();
            App.go('#/play');
          } }
        ]
      });
    },
    bindKeys: function () {
      if (App._keysBound) return;
      App._keysBound = true;
      document.addEventListener('keydown', function (e) {
        if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
        var el = e.target || {};
        var tag = String(el.tagName || '').toUpperCase();
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable) return;
        if (e.key === 'Escape') { if (App.closeTop()) e.preventDefault(); return; }
        if (!document.querySelector('.game-page')) return;
        var k = String(e.key || '').toLowerCase();
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
          if (window.Play && Play.previewStep(1)) e.preventDefault();
          return;
        }
        if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
          if (window.Play && Play.previewStep(-1)) e.preventDefault();
          return;
        }
        if (k === 'u') {
          var ub = document.getElementById('btnUndo');
          if (ub && !ub.disabled) { e.preventDefault(); ub.click(); }
          return;
        }
        if (k === 'f') {
          var fb = document.getElementById('btnFlip');
          if (fb && !fb.disabled) { e.preventDefault(); fb.click(); }
          return;
        }
        if (k === 'n') { e.preventDefault(); App.newGameKey(); }
      });
    },

    /* ---------- first run ----------
       One screen, shown once, before anything else (the tutorial waits for it):
       only the two site languages, and Arabic (فصحى) is already picked so a new
       visitor starts there. Every other language and dialect stays where it has
       always been: the language section of the settings page. */
    firstRun: function () {
      var FIRST = [['ar', 'عربي فصحى'], ['en-US', 'English']];
      var chosen = 'ar';
      I18N.setLang(chosen);
      var overlay = h('<div class="overlay in first-run"><div class="modal wide">' +
        '<h3 class="modal-title">' + esc(t('first.welcome')) + '</h3>' +
        '<p class="modal-sub">' + esc(t('first.subtitle')) + '</p>' +
        '<div class="lang-grid" id="langGrid" style="grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;max-height:54vh;overflow-y:auto;padding:2px">' +
        FIRST.map(function (p) {
          var on = p[0] === chosen;
          return '<button type="button" data-l="' + p[0] + '" class="' + (on ? 'on' : '') + '" aria-pressed="' + (on ? 'true' : 'false') + '" style="flex-direction:row;align-items:center;gap:8px;padding:9px 10px;min-width:0">' +
            I18N.flag(p[0]) + '<span style="min-width:0;overflow:hidden;font-size:13px;line-height:1.18;font-weight:650;color:var(--text)">' + esc(p[1]) + '</span></button>';
        }).join('') + '</div>' +
        '<div style="margin-top:14px">' +
        '  <div id="nameLab" style="font-size:13.5px;font-weight:650;margin-bottom:8px">' + esc(t('name.ask')) + '</div>' +
        '  <input id="nameInput" type="text" maxlength="40" autocomplete="off" placeholder="' + esc(t('name.placeholder')) + '" style="width:100%;box-sizing:border-box;padding:11px 12px;border-radius:12px;border:1px solid var(--line-2);background:var(--panel-2);color:var(--text);font:inherit;font-size:14px">' +
        '  <div id="nameHint" style="font-size:11.5px;color:var(--muted);margin-top:6px">' + esc(t('name.askSub')) + '</div>' +
        '</div>' +
        '<div class="modal-actions"><button class="btn primary big" id="go">' + esc(t('first.go')) + '</button></div>' +
        '</div></div>');
      document.body.appendChild(overlay);
      overlay.querySelectorAll('.lang-grid button').forEach(function (b) {
        b.addEventListener('click', function () {
          chosen = b.dataset.l;
          overlay.querySelectorAll('.lang-grid button').forEach(function (x) {
            x.classList.toggle('on', x === b);
            x.setAttribute('aria-pressed', x === b ? 'true' : 'false');
          });
          I18N.setLang(chosen);
          // live preview of the chosen language
          overlay.querySelector('.modal-title').textContent = t('first.welcome');
          overlay.querySelector('.modal-sub').textContent = t('first.subtitle');
          overlay.querySelector('#go').textContent = t('first.go');
          overlay.querySelector('#nameLab').textContent = t('name.ask');
          overlay.querySelector('#nameHint').textContent = t('name.askSub');
          overlay.querySelector('#nameInput').placeholder = t('name.placeholder');
        });
      });
      overlay.querySelector('#go').addEventListener('click', function () {
        Store.patch({
          lang: chosen || 'ar',
          seenIntro: true,
          playerName: (overlay.querySelector('#nameInput').value || '').trim()
        });
        App.applyLang();
        overlay.classList.remove('in');
        setTimeout(function () { if (overlay.parentNode) overlay.parentNode.removeChild(overlay); }, 200);
        App.render();
      });
    }
  };

  function icon(name) {
    var paths = {
      telegram: '<path d="M21 4 3 11l5 2 2 6 3-4 5 3z"/>',
      instagram: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17" cy="7" r="1"/>',
      facebook: '<path d="M14 9V7c0-1 1-2 2-2h2V2h-3c-3 0-4 2-4 5v2H8v3h3v8h3v-8h3l1-3z"/>'
    };
    return '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + (paths[name] || '') + '</svg>';
  }

  /* ---------- the site logo ----------
     Every mark lives in js/logos.js; the player picks one in settings and it
     follows into the header, the home card, the tab icon and the app icon. */
  function logoId() {
    var id = Store.get('logo');
    if (!window.Logos) return 'default';
    return (id && Logos.has(id)) ? id : 'default';
  }

  function logoSVG(size) {
    if (window.Logos) return Logos.svg(logoId(), size || 96);
    return '';
  }

  function applyLogo() {
    if (!window.Logos) return;
    var id = logoId();
    var el = document.getElementById('brandLogo');
    if (el) el.innerHTML = Logos.svg(id, 40);
    var icon = document.getElementById('faviconLink') || document.querySelector('link[rel="icon"]');
    if (icon) icon.setAttribute('href', Logos.dataUri(id, 64));
    var apple = document.getElementById('appleIcon');
    if (apple) apple.setAttribute('href', 'icons/logo-' + id + '-192.png');
    var man = document.getElementById('manifestLink');
    if (man) man.setAttribute('href', id === 'default' ? 'manifest.json' : 'manifest-' + id + '.json');
    /* keep the previews in settings in the current theme's colours */
    var row = document.getElementById('logoRow');
    if (row) {
      row.querySelectorAll('.logo-opt').forEach(function (b) {
        var svg = b.querySelector('svg');
        if (svg) svg.outerHTML = Logos.svg(b.dataset.logo, 46);
      });
    }
  }

  function setLogo(id) {
    if (!window.Logos || !Logos.has(id)) id = 'default';
    Store.set('logo', id);
    applyLogo();
  }

  /* the logo picker in settings: every mark is drawn inline, the choice saves at once */
  function logoBlock() {
    var cur = logoId();
    var marks = window.Logos ? Logos.list : [{ id: 'default' }];
    return '<div class="set-row col"><div class="set-lab">' + esc(t('set.logo')) + '</div>' +
      '<div class="logo-grid" id="logoRow">' + marks.map(function (m) {
        var nm = window.Logos ? Logos.name(m.id) : '';
        return '<button type="button" class="logo-opt' + (m.id === cur ? ' on' : '') + '" data-logo="' + esc(m.id) + '" title="' + esc(nm) + '" aria-pressed="' + (m.id === cur) + '">' +
          logoSVG2(m.id, 46) + '<span class="logo-name">' + esc(nm) + '</span></button>';
      }).join('') + '</div>' +
      '<div class="set-hint">' + esc(t('set.logoHint')) + '</div></div>';
  }

  function logoSVG2(id, size) {
    return window.Logos ? Logos.svg(id, size) : '';
  }

  App.logoSVG = logoSVG;
  App.applyLogo = applyLogo;
  App.setLogo = setLogo;
  App.logoId = logoId;
  App.logoBlock = logoBlock;

  App.layoutNav = layoutNav;
  window.App = App;
  window.Daily = Daily;

  window.addEventListener('hashchange', function () { App.render(); });
  document.addEventListener('DOMContentLoaded', function () {
    App.applyTheme();
    App.bindKeys();
    App.startThemeRotation();
    try {
      var mq = window.matchMedia('(prefers-color-scheme: light)');
      var onSys = function () { if ((Store.get('themeMode') || '') === 'auto') App.applyTheme(); };
      if (mq.addEventListener) mq.addEventListener('change', onSys);
      else if (mq.addListener) mq.addListener(onSys);
    } catch (e) {}
    if (!Store.get('seenIntro') || !Store.get('lang')) App.firstRun();
    else { App.applyLang(); App.render(); }
    document.querySelectorAll('[data-nav]').forEach(function (b) {
      b.addEventListener('click', function () { Sound.click(); App.go('#/' + b.dataset.nav); });
    });
  });
})();
