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

  var App = {
    currentGame: function () { return currentGame; },
    setGame: function (g) { currentGame = g; },
    fmtClock: fmtClock,
    esc: esc,
    h: h,

    applyTheme: function () {
      document.documentElement.setAttribute('data-theme', Store.get('theme') || 'dark');
    },
    applyLang: function () {
      I18N.setLang(Store.get('lang') || 'ar');
      document.documentElement.setAttribute('data-theme', Store.get('theme') || 'dark');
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
    renderShell: function () {
      var brand = document.querySelector('.brand-name');
      if (brand) brand.textContent = t('app.name');
      var tag = document.querySelector('.brand-tag');
      if (tag) tag.textContent = t('app.tagline');
      document.querySelectorAll('[data-nav]').forEach(function (b) {
        b.textContent = t('nav.' + b.dataset.nav);
        b.classList.toggle('active', ('#/' + b.dataset.nav) === location.hash);
      });
      var footer = document.getElementById('site-footer');
      if (footer) {
        footer.innerHTML =
          '<div class="foot-made">' + esc(t('footer.made')) + '</div>' +
          '<div class="foot-links">' +
          '<a href="https://t.me/Marwan_maher_7" target="_blank" rel="noopener">' + icon('telegram') + '<span>Telegram</span></a>' +
          '<a href="https://www.instagram.com/mrwn___7" target="_blank" rel="noopener">' + icon('instagram') + '<span>Instagram</span></a>' +
          '<a href="https://www.facebook.com/share/1Fahmi7zrr/" target="_blank" rel="noopener">' + icon('facebook') + '<span>Facebook</span></a>' +
          '</div>' +
          '<div class="foot-online" id="onlineBox"></div>';
      }
    },

    go: function (hash) {
      if (location.hash === hash) App.render();
      else location.hash = hash;
    },

    render: function () {
      if (currentGame) { currentGame.destroy(); currentGame = null; }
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
      else if (name === 'train') window.Play.renderTraining(parts[1], +parts[2] || 0);
      else if (name === 'friend') window.Play.renderFriend();
      else App.renderHome();
      window.scrollTo(0, 0);
    },

    /* ---------- home ---------- */
    renderHome: function () {
      var stats = Store.get('stats');
      var cur = Store.get('currentStage') || 1;
      var saved = Store.get('savedGame');
      var lang = I18N.getLang();

      var wrap = h('<div class="page home">' +
        '<section class="hero">' +
        '  <div class="hero-text">' +
        '    <h1>' + esc(t('home.greeting')) + '</h1>' +
        '    <p>' + esc(t('home.subtitle')) + '</p>' +
        '    <div class="hero-actions">' +
        '      <button class="btn primary big" id="btnContinue">' + esc(t('home.continueStage', { n: cur })) + '</button>' +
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
        '<section class="stat-strip">' +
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
      var times = [[60, 0], [180, 0], [180, 2], [300, 0], [600, 0], [900, 10]];
      var chosenTime = 300, chosenInc = 0, color = 'w';

      var wrap = h('<div class="page setup">' +
        '<h2 class="page-title">' + esc(t('home.playBot')) + '</h2>' +
        '<p class="page-sub">' + esc(t('open.pickLevel')) + '</p>' +
        '<div class="level-grid">' + [1, 2, 3, 4, 5, 6].map(function (l) {
          return '<button class="level-card' + (l === level ? ' on' : '') + '" data-level="' + l + '">' +
            '<span class="lv-num">' + l + '</span>' +
            '<span class="lv-name">' + esc(t('level.' + l)) + '</span>' +
            '<span class="lv-desc">' + esc(t('level.' + l + '.desc')) + '</span>' +
            '<span class="lv-tb">' + esc(t('takebacks', { n: Engine.takebacksFor(l) })) + '</span>' +
            '</button>';
        }).join('') + '</div>' +
        '<p class="page-sub">' + esc(t('open.pickTime')) + '</p>' +
        '<div class="chip-row" id="timeRow">' + times.map(function (tc, i) {
          var label = (tc[0] / 60) + (tc[1] ? '+' + tc[1] : '');
          return '<button class="chip' + (i === 3 ? ' on' : '') + '" data-min="' + tc[0] + '" data-inc="' + tc[1] + '">' + label + '</button>';
        }).join('') +
        '<button class="chip" data-min="0" data-inc="0">' + esc(t('open.noClock')) + '</button>' +
        '</div>' +
        '<div class="custom-time" id="customTime">' +
        '<label>' + esc(t('open.customTime')) + ' <input type="number" id="customMin" min="1" max="120" value="5" inputmode="numeric"></label>' +
        '<label>' + esc(t('open.increment')) + ' <input type="number" id="customInc" min="0" max="60" value="0" inputmode="numeric"></label>' +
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
          chosenTime = +b.dataset.min; chosenInc = +b.dataset.inc;
          wrap.querySelectorAll('#timeRow .chip').forEach(function (x) { x.classList.toggle('on', x === b); });
          wrap.querySelector('#customTime').classList.toggle('show', b.dataset.min === '0');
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
        var minEl = wrap.querySelector('#customMin');
        var incEl = wrap.querySelector('#customInc');
        var base = chosenTime, inc = chosenInc;
        if (wrap.querySelector('#customTime').classList.contains('show')) {
          base = Math.max(1, +minEl.value || 5) * 60;
          inc = Math.max(0, +incEl.value || 0);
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

    /* ---------- settings ---------- */
    renderSettings: function () {
      var lang = I18N.getLang(), theme = Store.get('theme'), sound = Store.get('sound');
      var vol = Math.round((Store.get('volume') || 0.6) * 100);
      var lvl = Store.get('botLevel') || 3;

      var wrap = h('<div class="page settings">' +
        '<h2 class="page-title">' + esc(t('settings.title')) + '</h2>' +
        '<div class="set-group">' +
        '  <div class="set-row"><div class="set-lab">' + esc(t('settings.language')) + '</div>' +
        '    <div class="seg" id="segLang">' + I18N.langs.map(function (l) {
              return '<button data-lang="' + l + '" class="' + (l === lang ? 'on' : '') + '">' + esc(I18N.nameOf(l)) + '</button>';
            }).join('') + '</div></div>' +
        '  <div class="set-row"><div class="set-lab">' + esc(t('settings.theme')) + '</div>' +
        '    <div class="seg" id="segTheme">' +
        '      <button data-theme="light" class="' + (theme === 'light' ? 'on' : '') + '">' + esc(t('settings.light')) + '</button>' +
        '      <button data-theme="dark" class="' + (theme === 'dark' ? 'on' : '') + '">' + esc(t('settings.dark')) + '</button>' +
        '    </div></div>' +
        '  <div class="set-row"><div class="set-lab">' + esc(t('settings.sound')) + '</div>' +
        '    <label class="switch"><input type="checkbox" id="chkSound" ' + (sound ? 'checked' : '') + '><span></span></label></div>' +
        '  <div class="set-row"><div class="set-lab">' + esc(t('settings.volume')) + '</div>' +
        '    <input type="range" id="rngVol" min="0" max="100" value="' + vol + '"></div>' +
        '  <div class="set-row"><div class="set-lab">' + esc(t('settings.coords')) + '</div>' +
        '    <label class="switch"><input type="checkbox" id="chkCoords" ' + (Store.get('coords') ? 'checked' : '') + '><span></span></label></div>' +
        '</div>' +
        '<div class="set-group">' +
        '  <div class="set-row col"><div class="set-lab">' + esc(t('settings.defaultLevel')) + '</div>' +
        '    <div class="chip-row" id="lvlRow">' + [1, 2, 3, 4, 5, 6].map(function (l) {
              return '<button class="chip' + (l === lvl ? ' on' : '') + '" data-lvl="' + l + '">' + esc(t('level.' + l)) + '</button>';
            }).join('') + '</div>' +
        '    <div class="set-hint">' + esc(t('settings.defaultLevelHint')) + '</div></div>' +
        '</div>' +
        '<div class="set-group">' +
        '  <div class="set-row"><div class="set-lab">' + esc(t('settings.about')) + '</div><div class="set-val">' + esc(t('settings.version')) + '</div></div>' +
        '  <p class="about-body">' + esc(t('settings.aboutBody')) + '</p>' +
        '  <p class="about-credits">' + esc(t('settings.credits')) + '</p>' +
        '</div>' +
        '<div class="set-group danger">' +
        '  <button class="btn danger" id="btnReset">' + esc(t('settings.resetProgress')) + '</button>' +
        '</div>' +
        '</div>');
      view.appendChild(wrap);

      wrap.querySelectorAll('#segLang button').forEach(function (b) {
        b.addEventListener('click', function () {
          Store.set('lang', b.dataset.lang);
          App.applyLang();
          App.render();
        });
      });
      wrap.querySelectorAll('#segTheme button').forEach(function (b) {
        b.addEventListener('click', function () {
          Store.set('theme', b.dataset.theme);
          App.applyTheme();
          wrap.querySelectorAll('#segTheme button').forEach(function (x) { x.classList.toggle('on', x === b); });
        });
      });
      wrap.querySelector('#chkSound').addEventListener('change', function () {
        Store.set('sound', this.checked);
        Sound.click();
      });
      wrap.querySelector('#rngVol').addEventListener('input', function () {
        Sound.setVolume(this.value / 100);
      });
      wrap.querySelector('#chkCoords').addEventListener('change', function () {
        Store.set('coords', this.checked);
        var g = App.currentGame();
        if (g && g.board) g.board.drawCoords();
      });
      wrap.querySelectorAll('#lvlRow .chip').forEach(function (b) {
        b.addEventListener('click', function () {
          Store.set('botLevel', +b.dataset.lvl);
          wrap.querySelectorAll('#lvlRow .chip').forEach(function (x) { x.classList.toggle('on', x === b); });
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

    /* ---------- first run ---------- */
    firstRun: function () {
      var overlay = h('<div class="overlay in first-run"><div class="modal wide">' +
        '<h3 class="modal-title">' + esc(t('first.welcome')) + '</h3>' +
        '<p class="modal-sub">' + esc(t('first.subtitle')) + '</p>' +
        '<div class="lang-grid">' +
        '  <button data-l="ar"><b>عربي فصحى</b><span>Modern Standard Arabic</span></button>' +
        '  <button data-l="en"><b>English</b><span>English</span></button>' +
        '  <button data-l="eg"><b>مصري</b><span>Egyptian Arabic</span></button>' +
        '</div>' +
        '<div class="modal-actions"><button class="btn primary big" id="go" disabled>' + esc(t('first.go')) + '</button></div>' +
        '</div></div>');
      document.body.appendChild(overlay);
      var chosen = null;
      overlay.querySelectorAll('.lang-grid button').forEach(function (b) {
        b.addEventListener('click', function () {
          chosen = b.dataset.l;
          overlay.querySelectorAll('.lang-grid button').forEach(function (x) { x.classList.toggle('on', x === b); });
          overlay.querySelector('#go').disabled = false;
          I18N.setLang(chosen);
          // live preview of the chosen language
          overlay.querySelector('.modal-title').textContent = t('first.welcome');
          overlay.querySelector('.modal-sub').textContent = t('first.subtitle');
          overlay.querySelector('#go').textContent = t('first.go');
        });
      });
      overlay.querySelector('#go').addEventListener('click', function () {
        Store.patch({ lang: chosen || 'ar', seenIntro: true });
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

  function logoSVG(size) {
    return '<svg class="logo" viewBox="0 0 120 120" width="' + (size || 96) + '" height="' + (size || 96) + '" aria-hidden="true">' +
      '<defs><linearGradient id="lg1" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="var(--accent)"/><stop offset="1" stop-color="var(--accent-2)"/></linearGradient></defs>' +
      '<rect x="6" y="6" width="108" height="108" rx="28" fill="url(#lg1)" opacity="0.16"/>' +
      '<rect x="6" y="6" width="108" height="108" rx="28" fill="none" stroke="url(#lg1)" stroke-width="2.5"/>' +
      '<g transform="translate(22,18) scale(1.9)" fill="none" stroke="url(#lg1)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M22 10c10.5 1 16.5 8 16 29H15c0-9 10-6.5 8-21" fill="url(#lg1)" fill-opacity="0.85" stroke="none"/>' +
      '<path d="M24 18c.38 2.91-5.55 7.37-8 9-3 2-2.82 4.34-5 4-1.042-.94 1.41-3.04 0-3-1 0 .19 1.23-1 2-1 0-4.003 1-4-4 0-2 6-12 6-12s1.89-1.9 2-3.5c-.73-.994-.5-2-.5-3 1-1 3 2.5 3 2.5h2s.78-1.992 2.5-3c1 0 1 3 1 3" fill="url(#lg1)" stroke="none"/>' +
      '<path d="M9.5 25.5a.5.5 0 1 1-1 0 .5.5 0 1 1 1 0z" fill="#0b0f14" stroke="none"/>' +
      '</g></svg>';
  }

  App.logoSVG = logoSVG;

  window.App = App;

  window.addEventListener('hashchange', function () { App.render(); });
  document.addEventListener('DOMContentLoaded', function () {
    App.applyTheme();
    if (!Store.get('seenIntro') || !Store.get('lang')) App.firstRun();
    else { App.applyLang(); App.render(); }
    document.querySelectorAll('[data-nav]').forEach(function (b) {
      b.addEventListener('click', function () { Sound.click(); App.go('#/' + b.dataset.nav); });
    });
  });
})();
