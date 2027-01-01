/* First-visit setup. After the language/name card the site shows one small
   "quick setup" card (look + sound), and only then the tutorial question that
   already ships with the site. Everything here works through the settings the
   site already keeps, and the whole thing runs once per device. */
(function () {
  'use strict';

  var KEY = 'shab7maser_onboard_v1';   // '1' = the quick setup is done with
  var BOARDS = ['classic', 'wood', 'glass', 'pharaoh'];
  var layer = null;
  var timer = 0;

  function t(k, p) {
    try { return window.I18N ? I18N.t(k, p) : k; } catch (e) { return k; }
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }

  function sound(name) {
    try { if (window.Sound && typeof Sound[name] === 'function') Sound[name](); } catch (e) {}
  }

  function done() {
    try { return localStorage.getItem(KEY) === '1'; } catch (e) { return false; }
  }

  function markDone() {
    try { localStorage.setItem(KEY, '1'); } catch (e) {}
  }

  function route() {
    return (location.hash || '#/home').replace(/^#\/?/, '').split('/')[0] || 'home';
  }

  /* has this device been played on before? an old player keeps their own flow */
  function playedBefore() {
    try {
      if (Store.stagesDone() > 0) return true;
      if ((Store.get('currentStage') || 1) > 1) return true;
      var s = Store.get('stats') || {};
      if ((s.wins || 0) + (s.losses || 0) + (s.draws || 0) > 0) return true;
      if ((Store.get('history') || []).length) return true;
      if (Store.get('savedGame')) return true;
    } catch (e) {}
    return false;
  }

  /* ================= when to show it ================= */
  function maybeStart() {
    if (layer || done()) return;
    if (!window.App || !window.Store || !window.I18N) return;
    if (!Store.get('seenIntro') || !Store.get('lang')) return;   // the first-run card comes first
    if (document.querySelector('.overlay')) return;              // another card is already open
    if (window.Tutorial && Tutorial.isOpen && Tutorial.isOpen()) return;
    var r = route();
    if (r === 'game' || r === 'analysis') return;                // never interrupt a match
    if (playedBefore()) { markDone(); return; }
    open();
  }

  /* ================= the card ================= */
  function open() {
    if (layer) return;

    var mode = Store.get('themeMode') || 'dark';
    var eff = window.App && App.resolveTheme ? App.resolveTheme() : (Store.get('theme') || 'dark');
    var curMode = mode === 'auto' ? 'auto' : (mode === 'light' || mode === 'dark' ? mode : eff);
    var board = Store.get('boardStyle') || 'classic';
    if (BOARDS.indexOf(board) < 0) board = 'classic';
    var sfx = Store.get('sound') !== false;
    var music = Store.get('music') !== false;

    layer = el('div', 'overlay onb');
    layer.setAttribute('role', 'dialog');
    layer.setAttribute('aria-modal', 'true');
    layer.innerHTML =
      '<div class="modal onb-modal">' +
      '  <div class="onb-head">' +
      '    <span class="onb-badge" aria-hidden="true">♞</span>' +
      '    <div>' +
      '      <h3 class="modal-title">' + esc(t('onb.title')) + '</h3>' +
      '      <p class="modal-sub">' + esc(t('onb.sub')) + '</p>' +
      '    </div>' +
      '  </div>' +
      '  <div class="onb-rows">' +
      '    <div class="onb-row">' +
      '      <div class="onb-lab"><span>' + esc(t('set.themeMode')) + '</span></div>' +
      '      <div class="chip-row" id="onbMode">' +
      '        <button class="chip' + (curMode === 'light' ? ' on' : '') + '" type="button" data-mode="light">' + esc(t('settings.light')) + '</button>' +
      '        <button class="chip' + (curMode === 'dark' ? ' on' : '') + '" type="button" data-mode="dark">' + esc(t('settings.dark')) + '</button>' +
      '        <button class="chip' + (curMode === 'auto' ? ' on' : '') + '" type="button" data-mode="auto">' + esc(t('set.modeAuto')) + '</button>' +
      '      </div>' +
      '    </div>' +
      '    <div class="onb-row">' +
      '      <div class="onb-lab"><span>' + esc(t('set.boardStyle')) + '</span>' +
      '        <button class="btn link" type="button" id="onbAll">' + esc(t('onb.all')) + '</button></div>' +
      '      <div class="onb-boards" id="onbBoards">' + BOARDS.map(function (k) {
              return '<button class="onb-board' + (k === board ? ' on' : '') + '" type="button" data-board="' + k + '">' +
                App.themePreviewMini(k, 'board') + '<span>' + esc(t('th.' + k)) + '</span></button>';
            }).join('') + '</div>' +
      '    </div>' +
      '    <div class="onb-row">' +
      '      <div class="onb-lab"><span>' + esc(t('set.quality')) + '</span></div>' +
      '      <div class="chip-row" id="onbQual">' +
      '        <button class="chip" type="button" data-q="high">' + esc(t('qual.high')) + '</button>' +
      '        <button class="chip" type="button" data-q="med">' + esc(t('qual.med')) + '</button>' +
      '        <button class="chip" type="button" data-q="low">' + esc(t('qual.low')) + '</button>' +
      '      </div>' +
      '    </div>' +
      '    <div class="onb-row">' +
      '      <div class="onb-lab"><span>' + esc(t('set.boardLight')) + '</span></div>' +
      '      <div class="chip-row" id="onbLight">' +
      '        <button class="chip" type="button" data-l="calm">' + esc(t('light.calm')) + '</button>' +
      '        <button class="chip" type="button" data-l="normal">' + esc(t('light.normal')) + '</button>' +
      '        <button class="chip" type="button" data-l="bright">' + esc(t('light.bright')) + '</button>' +
      '        <button class="chip" type="button" data-l="golden">' + esc(t('light.golden')) + '</button>' +
      '      </div>' +
      '    </div>' +
      '    <div class="onb-row onb-sound">' +
      '      <label class="onb-sw"><span>' + esc(t('settings.sfx')) + '</span>' +
      '        <span class="switch"><input type="checkbox" id="onbSfx"' + (sfx ? ' checked' : '') + '><span></span></span></label>' +
      '      <label class="onb-sw"><span>' + esc(t('settings.music')) + '</span>' +
      '        <span class="switch"><input type="checkbox" id="onbMusic"' + (music ? ' checked' : '') + '><span></span></span></label>' +
      '    </div>' +
      '  </div>' +
      '  <div class="modal-actions onb-actions">' +
      '    <button class="btn primary big" type="button" id="onbGo">' + esc(t('onb.go')) + '</button>' +
      '  </div>' +
      '</div>';

    document.body.appendChild(layer);
    requestAnimationFrame(function () { if (layer) layer.classList.add('in'); });
    hidePwa();
    document.addEventListener('keydown', onKey, true);

    /* quality + board light chips: apply the moment they are tapped */
    function markChips(sel, attr, val) {
      var row = layer.querySelector(sel);
      if (!row) return;
      row.querySelectorAll('.chip').forEach(function (b) {
        b.classList.toggle('on', b.dataset[attr] === val);
        b.addEventListener('click', function () {
          sound('click');
          var v = b.dataset[attr];
          if (window.Quality) { if (attr === 'q') Quality.set(v); else Quality.light(v); }
          else { try { Store.set(attr === 'q' ? 'quality' : 'boardLight', v); } catch (e) {} }
          row.querySelectorAll('.chip').forEach(function (x) { x.classList.toggle('on', x === b); });
        });
      });
    }
    markChips('#onbQual', 'q', (window.Quality && Quality.current && Quality.current()) || Store.get('quality') || 'high');
    markChips('#onbLight', 'l', Store.get('boardLight') || 'normal');

    /* the mode chips: light / dark / follow the device */
    var modeRow = layer.querySelector('#onbMode');
    modeRow.querySelectorAll('.chip').forEach(function (b) {
      b.addEventListener('click', function () {
        sound('click');
        var m = b.dataset.mode;
        if (m === 'auto') Store.set('themeMode', 'auto');
        else { Store.set('themeMode', m); Store.set('theme', m); }
        App.applyTheme();
        modeRow.querySelectorAll('.chip').forEach(function (x) { x.classList.toggle('on', x === b); });
      });
    });

    /* the board: four quick looks, the rest live in the settings */
    var boardRow = layer.querySelector('#onbBoards');
    boardRow.querySelectorAll('.onb-board').forEach(function (b) {
      b.addEventListener('click', function () {
        sound('click');
        Store.set('boardStyle', b.dataset.board);
        App.applyTheme();
        boardRow.querySelectorAll('.onb-board').forEach(function (x) { x.classList.toggle('on', x === b); });
      });
    });

    layer.querySelector('#onbAll').addEventListener('click', function () {
      sound('click');
      finish('settings');
    });

    layer.querySelector('#onbSfx').addEventListener('change', function () {
      Sound.setSfx(this.checked);
      if (this.checked) sound('click');
    });
    layer.querySelector('#onbMusic').addEventListener('change', function () {
      Sound.setMusic(this.checked);
      if (this.checked) sound('click');
    });

    layer.querySelector('#onbGo').addEventListener('click', function () {
      sound('click');
      finish('tour');
    });
  }

  function onKey(e) {
    if (e.key !== 'Escape' && e.key !== 'Esc') return;
    if (!layer) return;
    e.preventDefault();
    e.stopPropagation();
    finish('tour');
  }

  /* keep the install banner out of the way while the card is up */
  function hidePwa() {
    var b = document.getElementById('pwaBanner');
    if (b && b.parentNode) b.parentNode.removeChild(b);
  }

  function drop() {
    var l = layer;
    layer = null;
    document.removeEventListener('keydown', onKey, true);
    if (!l) return;
    l.classList.remove('in');
    setTimeout(function () { if (l.parentNode) l.parentNode.removeChild(l); }, 220);
  }

  function finish(next) {
    markDone();
    drop();
    if (next === 'settings') {
      try { App.go('#/settings'); } catch (e) { location.hash = '#/settings'; }
      return;
    }
    /* hand over to the tutorial question the site already asks on the next render */
    try { App.render(); } catch (e) {}
  }

  /* ================= the first match at the end of the tour ================= */
  function hookPlay() {
    if (!window.Play || Play.__onbHooked) return;
    Play.__onbHooked = true;
    var orig = Play.showResult;
    Play.showResult = function (res, cfg, wrap) {
      if (!cfg || !cfg.onboardFirst) return orig.apply(Play, arguments);
      var title = res.outcome === 'win' ? t('result.win')
        : res.outcome === 'loss' ? t('result.lose')
          : t('result.draw');
      var overlay = App.modal({
        title: title,
        html: '<p class="res-sub">' + esc(t('onb.firstDone')) + '</p>',
        actions: [{ label: t('nav.home'), kind: 'primary', onClick: function () { App.go('#/home'); } }]
      });
      overlay.classList.add('result-' + res.outcome);
      overlay.classList.add('onb-result');
    };
  }

  var Onboard = {
    /* a real match against the easiest bot, as the last step of the tutorial */
    startFirstMatch: function () {
      if (!window.Play || !window.App) return;
      hookPlay();
      Play.pending = {
        mode: 'open',
        level: 1,
        playerColor: 'w',
        clock: null,
        takebacks: (window.Engine && Engine.takebacksFor) ? Engine.takebacksFor(1) : 3,
        onboardFirst: true
      };
      App.go('#/game/open');
    },
    isDone: done,
    reset: function () { try { localStorage.removeItem(KEY); } catch (e) {} },
    open: function () { maybeStart(); }
  };

  function install() {
    if (!window.App || App.__onbInstalled) return;
    App.__onbInstalled = true;

    var origRender = App.render;
    App.render = function () {
      var out = origRender.apply(App, arguments);
      clearTimeout(timer);
      timer = setTimeout(function () { try { maybeStart(); } catch (e) {} }, 420);
      return out;
    };

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', function () {
        setTimeout(function () { try { maybeStart(); } catch (e) {} }, 900);
      });
    } else {
      setTimeout(function () { try { maybeStart(); } catch (e) {} }, 900);
    }
  }

  window.Onboard = Onboard;
  install();
})();
