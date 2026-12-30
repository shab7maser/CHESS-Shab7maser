/* «مواقفي» — v38.
   A new button on the analysis page saves the position the board is standing
   on (title + FEN) under its own key, and a #/spots page lists them so any of
   them can be played again as a training game.
   New file: it hooks the existing code from the outside only (App.render is
   wrapped, the analysis page's own buttons are left untouched, the position is
   read through Replay.read() — the same "العب من هنا" method — and a game is
   launched through the existing Play.pending / #/game/open route). */
(function () {
  'use strict';

  var KEY = 'shab7maser_spots_v1';
  var MAX = 60;                          // the newest 60 spots are kept
  var DEFAULT_LEVEL = 3;                 // «متوسط» — used when the game's level is unknown
  var SAVE_ID = 'spSave';
  var ALL_ID = 'spAll';

  /* ---------- the words ---------- */
  var STR = {
    ar: {
      save: 'احفظ الموقف',
      all: 'كل مواقفي',
      saved: 'حفظنا الموقف في «مواقفي».',
      updated: 'الموقف ده محفوظ عندك، حدّثنا عنوانه.',
      saveFail: 'مساحة التخزين ممتلئة، تعذّر الحفظ.',
      saveTitle: 'احفظ الموقف',
      saveHint: 'اكتب عنوانًا صغيرًا يسهّل الرجوع إليه، أو اتركه فاضيًا ونسميه بنفسنا.',
      nameLabel: 'عنوان الموقف',
      cancel: 'إلغاء',
      saveGo: 'احفظ',
      play: 'العب',
      del: 'امسح',
      delTitle: 'امسح الموقف؟',
      delBody: '«{t}» هيتشال من مواقفي، ومفيش رجعة.',
      delYes: 'امسح',
      deleted: 'الموقف اتمسح.',
      started: 'المباراة بدأت من الموقف ده — دورك الآن.',
      playFail: 'تعذّر بدء المباراة من هذا الموقف.',
      playBad: 'الموقف ده مش صالح للعب: المباراة انتهت فيه.',
      pickMove: 'قف على نقلة أولًا، ثم اضغط الزر.',
      badSpot: 'هذا الموقف غير صالح للحفظ.',
      pageTitle: 'مواقفي',
      pageSub: 'كل موقف حفظته من صفحة التحليل — تلعب منه مباراة تدريب وقت ما تحب.',
      back: 'رجوع',
      emptyT: 'لسه مفيش مواقف محفوظة',
      emptyS: 'افتح أي مباراة من السجل، قف على النقلة اللي تعجبك، ودوس «احفظ الموقف» في صفحة التحليل. هتلاقي الموقف هنا جاهز للعب.',
      openLast: 'افتح آخر مباراة',
      openHistory: 'السجل',
      untitled: 'موقف محفوظ',
      turnW: 'دورك بالأبيض',
      turnB: 'دورك بالأسود',
      plyOf: 'النقلة {n} من {t}',
      plyOnly: 'النقلة {n}',
      autoTitle: 'موقف من مباراة ضد {opp} · نقلة {n}',
      autoTitlePlain: 'موقف محفوظ · نقلة {n}',
      countOne: 'موقف واحد',
      countTwo: 'موقفين',
      countMany: '{n} مواقف',
      countLot: '{n} موقفًا'
    },
    eg: {
      save: 'احفظ الموقف',
      all: 'كل مواقفي',
      saved: 'الموقف اتحفظ في مواقفي.',
      updated: 'الموقف ده محفوظ عندك، غيّرنا عنوانه.',
      saveFail: 'المساحة اتملّت، مش قادر أحفظ.',
      saveTitle: 'احفظ الموقف',
      saveHint: 'اكتب اسم صغير تعرف بيه الموقف، أو سيبها فاضية وأنا هسميه.',
      nameLabel: 'اسم الموقف',
      cancel: 'إلغاء',
      saveGo: 'احفظ',
      play: 'العب',
      del: 'امسح',
      delTitle: 'تمسح الموقف؟',
      delBody: '«{t}» هيطلع من مواقفك، ومفيش رجوع.',
      delYes: 'امسح',
      deleted: 'الموقف اتمسح.',
      started: 'يلا دورك، الماتش بدأ من الموقف ده.',
      playFail: 'مش عارف أبدأ من الموقف ده.',
      playBad: 'الموقف ده مش صالح للعب، الماتش خلص فيه.',
      pickMove: 'قف على نقلة الأول، وبعدين دوس.',
      badSpot: 'الموقف ده مش صالح للحفظ.',
      pageTitle: 'مواقفي',
      pageSub: 'كل موقف حفظته من صفحة التحليل — العب منه ماتش تدريب وقت ما تحب.',
      back: 'رجوع',
      emptyT: 'لسه مفيش مواقف محفوظة',
      emptyS: 'افتح أي ماتش من السجل، قف على النقلة اللي تعجبك، ودوس «احفظ الموقف» في صفحة التحليل. هتلاقيه هنا جاهز للعب.',
      openLast: 'افتح آخر ماتش',
      openHistory: 'السجل',
      untitled: 'موقف محفوظ',
      turnW: 'دورك بالأبيض',
      turnB: 'دورك بالأسود',
      plyOf: 'النقلة {n} من {t}',
      plyOnly: 'النقلة {n}',
      autoTitle: 'موقف من ماتش ضد {opp} · نقلة {n}',
      autoTitlePlain: 'موقف محفوظ · نقلة {n}',
      countOne: 'موقف واحد',
      countTwo: 'موقفين',
      countMany: '{n} مواقف',
      countLot: '{n} موقف'
    },
    en: {
      save: 'Save position',
      all: 'All my positions',
      saved: 'Saved to «My positions».',
      updated: 'This position was already saved — its title is updated.',
      saveFail: 'Storage is full, could not save.',
      saveTitle: 'Save position',
      saveHint: 'Give it a short title so you can find it again, or leave it empty and we name it for you.',
      nameLabel: 'Position title',
      cancel: 'Cancel',
      saveGo: 'Save',
      play: 'Play',
      del: 'Delete',
      delTitle: 'Delete this position?',
      delBody: '«{t}» will be removed from your positions. This cannot be undone.',
      delYes: 'Delete',
      deleted: 'Position deleted.',
      started: 'Game started from this position — your turn.',
      playFail: 'Could not start a game from this position.',
      playBad: 'This position cannot be played: the game is already over.',
      pickMove: 'Pick a move first, then press the button.',
      badSpot: 'This position cannot be saved.',
      pageTitle: 'My positions',
      pageSub: 'Every position you saved from the analysis page — play any of them as a training game.',
      back: 'Back',
      emptyT: 'No saved positions yet',
      emptyS: 'Open a game from the history, stop on the move you want, then press «Save position» on the analysis page. It shows up here ready to play.',
      openLast: 'Open the last game',
      openHistory: 'History',
      untitled: 'Saved position',
      turnW: 'White to move',
      turnB: 'Black to move',
      plyOf: 'Move {n} of {t}',
      plyOnly: 'Move {n}',
      autoTitle: 'Position from a game against {opp} · move {n}',
      autoTitlePlain: 'Saved position · move {n}',
      countOne: 'one position',
      countTwo: 'two positions',
      countMany: '{n} positions',
      countLot: '{n} positions'
    }
  };

  function langKey() {
    var l = (window.I18N && I18N.getLang && I18N.getLang()) || 'ar';
    if (l === 'eg') return 'eg';
    if (String(l).indexOf('en') === 0) return 'en';
    return 'ar';
  }

  function s(key, params) {
    var table = STR[langKey()] || STR.ar;
    var out = table[key] != null ? table[key] : (STR.ar[key] != null ? STR.ar[key] : key);
    if (params) {
      out = out.replace(/\{(\w+)\}/g, function (m, k) {
        return params[k] != null ? params[k] : m;
      });
    }
    return out;
  }

  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  function h(html) {
    var d = document.createElement('div');
    d.innerHTML = String(html).trim();
    return d.firstElementChild;
  }

  function click() {
    if (window.Sound && Sound.click) { try { Sound.click(); } catch (e) {} }
  }

  /* ---------- the saved spots ---------- */
  function readSpots() {
    var out = [];
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return out;
      var parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return out;
      for (var i = 0; i < parsed.length; i++) {
        var r = parsed[i];
        if (!r || typeof r !== 'object' || !r.fen) continue;   // a hole in the list is dropped
        out.push(r);
      }
    } catch (e) { return []; }
    return out;
  }

  function writeSpots(list) {
    try { localStorage.setItem(KEY, JSON.stringify(list)); return true; }
    catch (e) { return false; }
  }

  function stampText(ts) {
    if (window.History && History.stamp) return History.stamp(ts);
    return '';
  }

  /* ---------- reading the board on the analysis page ---------- */
  var START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

  /* every position of the game, exactly as the analysis page builds them */
  function positionsOf(rec) {
    var c = new Chess();
    try { c.load((rec && rec.startFen) || START); } catch (e) {
      try { c.load(START); } catch (e2) { return null; }
    }
    var fens = [c.fen()];
    var moves = (rec && rec.moves) || [];
    for (var i = 0; i < moves.length; i++) {
      var mv = null;
      try { mv = c.move({ from: moves[i][0], to: moves[i][1], promotion: moves[i][2] || 'q' }); } catch (e) { mv = null; }
      if (!mv) continue;
      fens.push(c.fen());
    }
    return fens;
  }

  /* a position is playable when chess.js accepts it and the game is not over */
  function playable(fen) {
    var c = new Chess();
    try { c.load(fen); } catch (e) { return false; }
    if (!c.fen()) return false;
    try {
      if (c.isCheckmate() || c.isStalemate() || c.isInsufficientMaterial()) return false;
      if (c.isThreefoldRepetition && c.isThreefoldRepetition()) return false;
      if (c.isDrawByFiftyMoves && c.isDrawByFiftyMoves()) return false;
      if (c.isGameOver && c.isGameOver()) return false;
      if (!c.moves().length) return false;
    } catch (e) { return false; }
    return true;
  }

  function levelOf(rec) {
    var n = rec && rec.level;
    n = n == null ? DEFAULT_LEVEL : Math.round(+n);
    if (!isFinite(n) || n < 1 || n > 6) n = DEFAULT_LEVEL;
    return n;
  }

  /* the same answer the «العب من هنا» button gets: Replay.read() reads #anNav,
     rec.moves and rec.startFen and refuses a preview line or a finished game */
  function currentPos() {
    if (window.Replay && typeof window.Replay.read === 'function') {
      try {
        var st = window.Replay.read();
        if (st) return st;
      } catch (e) {}
    }
    return fallbackPos();
  }

  function fallbackPos() {
    var m = /^#\/analysis\/(.+)$/.exec(location.hash || '');
    if (!m) return { ok: false, why: '' };
    var id = m[1];
    try { id = decodeURIComponent(id); } catch (e) {}
    if (!window.History || !History.get) return { ok: false, why: '' };
    var rec = History.get(id);
    if (!rec) return { ok: false, why: '' };
    var nav = document.querySelector('.analysis-page #anNav');
    if (!nav) return { ok: false, why: '' };
    var txt = String(nav.textContent || '').replace(/[\u2066-\u2069]/g, ' ');
    var mm = /(\d+)\s*\/\s*(\d+)/.exec(txt);
    if (!mm) return { ok: false, why: '' };
    var ply = +mm[1], total = +mm[2];
    if (!ply) return { ok: false, why: s('pickMove'), ply: 0, total: total };
    var fens = positionsOf(rec);
    var fen = fens && fens[ply];
    if (!fen) return { ok: false, why: s('badSpot'), ply: ply, total: total };
    if (!playable(fen)) return { ok: false, why: s('badSpot'), ply: ply, total: total, fen: fen };
    return {
      ok: true, why: '', rec: rec, fen: fen, ply: ply, total: total,
      side: String(fen).split(' ')[1] === 'b' ? 'b' : 'w'
    };
  }

  function autoTitle(st) {
    var opp = '';
    try {
      if (st && st.rec && window.History && History.opponentText) {
        opp = String(History.opponentText(st.rec) || '').trim();
      }
    } catch (e) { opp = ''; }
    var n = (st && st.ply) || 0;
    return opp ? s('autoTitle', { opp: opp, n: n }) : s('autoTitlePlain', { n: n });
  }

  /* ---------- saving ---------- */
  function commit(st, raw) {
    var title = String(raw == null ? '' : raw).replace(/\s+/g, ' ').trim();
    if (!title) title = autoTitle(st);
    if (title.length > 60) title = title.slice(0, 60).trim();

    var list = readSpots();
    var dup = -1;
    for (var i = 0; i < list.length; i++) {
      if (list[i].fen === st.fen) { dup = i; break; }
    }
    var spot = {
      id: 's' + Date.now().toString(36) + Math.floor(Math.random() * 1000).toString(36),
      fen: st.fen,
      title: title,
      ts: Date.now(),
      ply: st.ply || 0,
      total: st.total || 0,
      side: st.side === 'b' ? 'b' : 'w',
      opp: (function () {
        try { return String(History.opponentText(st.rec) || ''); } catch (e) { return ''; }
      })(),
      gameId: st.rec && st.rec.id ? st.rec.id : '',
      level: levelOf(st.rec)
    };
    if (dup > -1) {
      spot.id = list[dup].id;              // the same position saved twice keeps one entry
      list.splice(dup, 1);
    }
    list.unshift(spot);
    if (list.length > MAX) list.length = MAX;
    if (!writeSpots(list)) { App.toast(s('saveFail')); return false; }
    click();
    App.toast(dup > -1 ? s('updated') : s('saved'), 2600);
    return true;
  }

  function askTitle(st) {
    var auto = autoTitle(st);
    var overlay = App.modal({
      title: s('saveTitle'),
      html: '<p class="spots-hint">' + esc(s('saveHint')) + '</p>' +
        '<input type="text" class="spots-input" id="spName" maxlength="60" autocomplete="off" ' +
        'placeholder="' + esc(auto) + '" aria-label="' + esc(s('nameLabel')) + '">',
      actions: [
        { label: s('cancel'), kind: 'ghost' },
        {
          label: s('saveGo'), kind: 'primary', onClick: function (ov) {
            var inp = ov.querySelector('#spName');
            commit(st, inp ? inp.value : '');
          }
        }
      ]
    });
    var inp = overlay.querySelector('#spName');
    if (!inp) return;
    inp.addEventListener('keydown', function (ev) {
      if (ev.key !== 'Enter') return;
      ev.preventDefault();
      commit(st, inp.value);
      App.closeModal(overlay);
    });
    setTimeout(function () { try { inp.focus(); } catch (e) {} }, 60);
  }

  /* ---------- the row on the analysis page ---------- */
  var live = null;

  function unmount() {
    if (live && live.mo) live.mo.disconnect();
    live = null;
  }

  function mount() {
    var page = document.querySelector('.analysis-page');
    if (!page) return;
    var controls = page.querySelector('.an-controls');
    if (!controls || !controls.parentNode) return;
    if (page.querySelector('#' + SAVE_ID)) return;       // already there

    var saveBtn = h('<button type="button" class="btn primary sp-save" id="' + SAVE_ID + '">' +
      '<span class="sp-ic" aria-hidden="true">✦</span>' +
      '<span class="sp-lab">' + esc(s('save')) + '</span></button>');
    var allBtn = h('<button type="button" class="btn link sp-all" id="' + ALL_ID + '">' +
      esc(s('all')) + ' <span class="sp-arw" aria-hidden="true">←</span></button>');

    var box = page.querySelector('#rpBox');
    var goBtn = box && box.querySelector('.rpz-go');
    if (goBtn) {
      /* right beside «العب من هنا»: one card, the two buttons share the row */
      goBtn.parentNode.insertBefore(saveBtn, goBtn.nextSibling);
      box.parentNode.insertBefore(allBtn, box.nextSibling);
    } else {
      var row = h('<div class="sp-box" id="spBox"></div>');
      row.appendChild(saveBtn);
      row.appendChild(allBtn);
      controls.parentNode.insertBefore(row, controls.nextSibling);
    }

    function paint() {
      var st;
      try { st = currentPos(); } catch (e) { st = { ok: false, why: '' }; }
      saveBtn.disabled = !st.ok;
      saveBtn.classList.toggle('sp-off', !st.ok);
      if (!st.ok && st.why) saveBtn.setAttribute('title', st.why);
      else saveBtn.removeAttribute('title');
    }

    saveBtn.addEventListener('click', function (e) {
      e.preventDefault();
      var st;
      try { st = currentPos(); } catch (err) { st = { ok: false, why: s('playFail') }; }
      if (!st.ok) {
        if (st.why) App.toast(st.why);
        paint();
        return;
      }
      askTitle(st);
    });

    allBtn.addEventListener('click', function (e) {
      e.preventDefault();
      click();
      App.go('#/spots');
    });

    /* the page repaints the "n / total" label and the board on every step */
    var mo = new MutationObserver(function () { paint(); });
    var nav = page.querySelector('#anNav');
    if (nav) mo.observe(nav, { childList: true, characterData: true, subtree: true });
    var layer = page.querySelector('.board-pieces');
    if (layer) mo.observe(layer, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-sq'] });
    live = { mo: mo };

    paint();
  }

  /* ---------- #/spots ---------- */
  function routeName() {
    return (location.hash || '').replace(/^#\/?/, '').split('/')[0] || 'home';
  }

  function plyText(sp) {
    var n = Math.round(+sp.ply || 0);
    if (!n) return '';
    var total = Math.round(+sp.total || 0);
    return total > n ? s('plyOf', { n: n, t: total }) : s('plyOnly', { n: n });
  }

  function countText(n) {
    if (n === 1) return s('countOne');
    if (n === 2) return s('countTwo');
    if (n >= 3 && n <= 10) return s('countMany', { n: n });
    return s('countLot', { n: n });
  }

  function lastGameId() {
    var all = (window.History && History.all) ? History.all() : [];
    for (var i = 0; i < all.length; i++) {
      var r = all[i];
      if (r && r.id && r.moves && r.moves.length) return r.id;
    }
    return '';
  }

  function back() {
    var id = lastGameId();
    App.go(id ? '#/analysis/' + id : '#/history');
  }

  function launch(sp) {
    if (!sp || !sp.fen || !window.Play || !window.App) { App.toast(s('playFail')); return; }
    if (!playable(sp.fen)) { App.toast(s('playBad')); return; }
    var level = Math.round(+sp.level);
    if (!isFinite(level) || level < 1 || level > 6) level = DEFAULT_LEVEL;
    var cfg = {
      mode: 'open',                                  // an open bot game: saved and listed in the history
      level: level,
      playerColor: sp.side === 'b' ? 'b' : 'w',      // the side to move plays it
      startFen: sp.fen,
      clock: null,
      takebacks: (window.Engine && Engine.takebacksFor) ? Engine.takebacksFor(level) : 3,
      trainFrom: { id: sp.gameId || '', ply: sp.ply || 0, fen: sp.fen }
    };
    click();
    Play.pending = cfg;
    App.go('#/game/open');
    App.toast(s('started'), 2600);
  }

  function askDelete(sp, wrap) {
    App.modal({
      title: s('delTitle'),
      html: '<p class="spots-hint">' + esc(s('delBody', { t: sp.title || s('untitled') })) + '</p>',
      actions: [
        { label: s('cancel'), kind: 'ghost' },
        {
          label: s('delYes'), kind: 'danger', onClick: function () {
            var list = readSpots(), out = [];
            for (var i = 0; i < list.length; i++) if (list[i].id !== sp.id) out.push(list[i]);
            writeSpots(out);
            click();
            App.toast(s('deleted'));
            paintList(wrap, out);
          }
        }
      ]
    });
  }

  function card(sp, wrap) {
    var el = h('<article class="spot-card" data-id="' + esc(sp.id) + '">' +
      '<span class="spot-chip" aria-hidden="true">' + (sp.side === 'b' ? '♚' : '♔') + '</span>' +
      '<div class="spot-main">' +
      '  <h3 class="spot-title">' + esc(sp.title || s('untitled')) + '</h3>' +
      '  <p class="spot-meta">' +
      '    <span class="spot-turn">' + esc(s(sp.side === 'b' ? 'turnB' : 'turnW')) + '</span>' +
      (plyText(sp) ? '<span class="spot-dot" aria-hidden="true">·</span><span class="spot-ply">' + esc(plyText(sp)) + '</span>' : '') +
      '    <span class="spot-dot" aria-hidden="true">·</span>' +
      '    <span class="spot-date">' + esc(stampText(sp.ts)) + '</span>' +
      '  </p>' +
      '</div>' +
      '<div class="spot-acts">' +
      '  <button type="button" class="btn primary spot-play">' + esc(s('play')) + '</button>' +
      '  <button type="button" class="btn danger spot-del">' + esc(s('del')) + '</button>' +
      '</div>' +
      '</article>');
    el.querySelector('.spot-play').addEventListener('click', function () { launch(sp); });
    el.querySelector('.spot-del').addEventListener('click', function () { askDelete(sp, wrap); });
    return el;
  }

  function paintList(wrap, list) {
    var host = wrap.querySelector('#spotsList');
    var count = wrap.querySelector('#spotsCount');
    if (!host) return;
    if (count) count.textContent = list.length ? countText(list.length) : '';
    host.innerHTML = '';
    if (!list.length) {
      var empty = h('<div class="spots-empty">' +
        '<div class="spots-empty-ic" aria-hidden="true">♟</div>' +
        '<h3 class="spots-empty-t">' + esc(s('emptyT')) + '</h3>' +
        '<p class="spots-empty-s">' + esc(s('emptyS')) + '</p>' +
        '<div class="spots-empty-acts">' +
        '  <button type="button" class="btn primary" id="spotsOpenLast">' + esc(s('openLast')) + '</button>' +
        '</div>' +
        '</div>');
      var open = empty.querySelector('#spotsOpenLast');
      open.addEventListener('click', function () {
        click();
        var id = lastGameId();
        if (id) App.go('#/analysis/' + id);
        else App.go('#/history');
      });
      host.appendChild(empty);
      return;
    }
    for (var i = 0; i < list.length; i++) host.appendChild(card(list[i], wrap));
  }

  function renderPage() {
    var view = document.getElementById('view');
    if (!view) return;
    view.innerHTML = '';
    var wrap = h('<div class="page spots-page">' +
      '<div class="page-head">' +
      '  <h2 class="page-title">' + esc(s('pageTitle')) + '</h2>' +
      '  <p class="page-sub">' + esc(s('pageSub')) + '</p>' +
      '</div>' +
      '<div class="spots-tools">' +
      '  <button type="button" class="btn ghost" id="spotsBack">' + esc(s('back')) + '</button>' +
      '  <span class="spots-count" id="spotsCount"></span>' +
      '</div>' +
      '<div class="spots-list" id="spotsList"></div>' +
      '</div>');
    view.appendChild(wrap);
    wrap.querySelector('#spotsBack').addEventListener('click', function () { click(); back(); });
    paintList(wrap, readSpots());
  }

  /* ---------- hooking the router ---------- */
  function install() {
    if (!window.App || !App.render) return false;
    if (App._spotsHooked) return true;
    App._spotsHooked = true;
    var origRender = App.render;
    App.render = function () {
      unmount();
      var out = origRender.apply(App, arguments);
      try {
        if (routeName() === 'spots') renderPage();
        else mount();
      } catch (e) { /* الصفحة مايقعش لو حصلت مشكلة */ }
      return out;
    };
    return true;
  }

  if (install()) {
    try {
      if (routeName() === 'spots') renderPage();
      else mount();
    } catch (e) {}
  } else {
    document.addEventListener('DOMContentLoaded', function () {
      if (install()) {
        try {
          if (routeName() === 'spots') renderPage();
          else mount();
        } catch (e) {}
      }
    });
  }

  window.Spots = { read: readSpots, write: writeSpots, key: KEY, mount: mount, page: renderPage };
})();
