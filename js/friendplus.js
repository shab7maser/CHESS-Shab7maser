/* Friend-match extras: one honest connection line, a row of quick phrases,
   a «ماتش تاني» button for both friend modes, and a shareable result card.

   Nothing here rewrites a friend flow. It mounts beside the game view that
   js/play.js already builds, and it sends over the transport that is already
   open (FriendChat.say when js/chat.js is there, Play.netSend otherwise). */
(function () {
  'use strict';
  if (window.FriendPlus) return;

  /* ---------- words ---------- */
  var T = {
    ar: {
      connOk: 'متصل بصاحبك', connOkName: 'متصل · {n}',
      connTrying: 'بيحاول يرجع للاتصال…', connTryingN: 'بيحاول يرجع للاتصال… ({n})',
      connDead: 'الاتصال بصاحبك انقطع', connOff: 'مفيش اتصال',
      connLocal: 'اللاعب التاني على نفس الجهاز', connOver: 'الماتش خلص',
      retry: 'حاول تاني', retryTip: 'الماتش محفوظ — المحاولة مش هتلغي حاجة',
      quickLabel: 'كلام سريع',
      q1: 'نقلتك حلوة', q2: 'فكر شوية 😄', q3: 'ماتش حلو', q4: 'وريني حركة',
      qOff: 'مش متصل — الكلام مش هيوصل',
      rematch: 'ماتش تاني', rematchSent: 'بعتنا طلب ماتش تاني — مستنيين موافقة صاحبك',
      rematchTitle: 'مش قادر أبعت طلب الماتش',
      rematchBody: 'الاتصال بصاحبك مقفول دلوقتي، فالطلب مش هيوصله. الماتش اللي خلص محفوظ في السجل. لو فتح لينك الماتش تاني هنقدر نبدأ ماتش جديد.',
      copyLink: 'انسخ لينك الماتش', copied: 'اللينك اتنسخ',
      friendsPage: 'صفحة الأصحاب',
      shareCard: 'صورة النتيجة', cardTitle: 'صورة النتيجة', cardDownload: 'نزّل الصورة',
      cardFail: 'مش قادر أعمل الصورة',
      cardSite: 'شطرنج', cardTag: 'العب واتعلم', cardVs: 'ضد',
      localOpp: 'صاحبك',
      win: 'كسبت', loss: 'خسرت', draw: 'تعادل', white: 'الأبيض كسب', black: 'الأسود كسب'
    },
    eg: {
      connOk: 'متصل بصاحبك', connOkName: 'متصل · {n}',
      connTrying: 'بيحاول يرجع للاتصال…', connTryingN: 'بيحاول يرجع للاتصال… ({n})',
      connDead: 'الاتصال بصاحبك اتقطع', connOff: 'مفيش نت',
      connLocal: 'اللاعب التاني على نفس الجهاز', connOver: 'الماتش خلص',
      retry: 'حاول تاني', retryTip: 'الماتش محفوظ — المحاولة مش هتلغي حاجة',
      quickLabel: 'كلام سريع',
      q1: 'نقلتك حلوة', q2: 'فكر شوية 😄', q3: 'ماتش حلو', q4: 'وريني حركة',
      qOff: 'مش متصل — الكلام مش هيوصل',
      rematch: 'ماتش تاني', rematchSent: 'بعتنا طلب ماتش تاني — مستنيين صاحبك',
      rematchTitle: 'مش قادر أبعت طلب الماتش',
      rematchBody: 'الاتصال بصاحبك مقفول دلوقتي، فالطلب مش هيوصله. الماتش اللي خلص محفوظ في السجل. لو فتح لينك الماتش تاني هنقدر نبدأ ماتش جديد.',
      copyLink: 'انسخ لينك الماتش', copied: 'اللينك اتنسخ',
      friendsPage: 'صفحة الأصحاب',
      shareCard: 'صورة النتيجة', cardTitle: 'صورة النتيجة', cardDownload: 'نزّل الصورة',
      cardFail: 'مش قادر أعمل الصورة',
      cardSite: 'شطرنج', cardTag: 'العب واتعلم', cardVs: 'ضد',
      localOpp: 'صاحبك',
      win: 'كسبت', loss: 'خسرت', draw: 'تعادل', white: 'الأبيض كسب', black: 'الأسود كسب'
    },
    'en-US': {
      connOk: 'Connected to your friend', connOkName: 'Connected · {n}',
      connTrying: 'Reconnecting…', connTryingN: 'Reconnecting… ({n})',
      connDead: 'Your friend dropped out', connOff: 'No connection',
      connLocal: 'Both players on this device', connOver: 'Game over',
      retry: 'Try again', retryTip: 'The game is saved — retrying costs nothing',
      quickLabel: 'Quick chat',
      q1: 'Nice move', q2: 'Think a bit 😄', q3: 'Good game', q4: 'Show me a move',
      qOff: 'Not connected — that will not arrive',
      rematch: 'Rematch', rematchSent: 'Rematch asked — waiting for your friend',
      rematchTitle: 'Cannot send the rematch',
      rematchBody: 'The link to your friend is down, so the request will not reach them. The finished game is saved in your history. If they open the match link again you can start a new game.',
      copyLink: 'Copy match link', copied: 'Link copied',
      friendsPage: 'Friends page',
      shareCard: 'Result card', cardTitle: 'Result card', cardDownload: 'Download the card',
      cardFail: 'Could not build the card',
      cardSite: 'Chess', cardTag: 'Play and learn', cardVs: 'vs',
      localOpp: 'your friend',
      win: 'You win', loss: 'You lost', draw: 'Draw', white: 'White wins', black: 'Black wins'
    }
  };
  T['en-GB'] = T['en-US'];

  /* ---------- tiny helpers ---------- */
  function lang() {
    var l = null;
    try { if (window.I18N && I18N.getLang) l = I18N.getLang(); } catch (e) {}
    if (!l) {
      try { l = (JSON.parse(localStorage.getItem('shab7maser_chess_v1') || '{}') || {}).lang; } catch (e) {}
    }
    if (l === 'en') l = 'en-US';
    if (T[l]) return l;
    return (l && String(l).indexOf('ar') === 0) ? 'ar' : 'en-US';
  }
  function w() { return T[lang()] || T.eg; }
  function arabic() { return lang() === 'ar' || lang() === 'eg'; }
  function fill(s, name) { return String(s == null ? '' : s).replace(/\{n\}/g, name || ''); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function el(html) {
    var d = document.createElement('div');
    d.innerHTML = String(html).trim();
    return d.firstElementChild;
  }
  function t(k, p) { try { return I18N.t(k, p); } catch (e) { return k; } }
  function toast(msg) { try { if (window.App && App.toast) App.toast(msg); } catch (e) {} }
  function click() { try { if (window.Sound && Sound.click) Sound.click(); } catch (e) {} }
  function myName() {
    var n = null;
    try { n = window.Store && Store.get('playerName'); } catch (e) {}
    n = n && String(n).trim();
    return n || t('game.you');
  }
  function oppName(cfg) {
    var n = null;
    try { n = window.Play && Play.online && Play.online.oppName; } catch (e) {}
    n = n && String(n).trim();
    if (n) return n;
    return (cfg && cfg.mode === 'online') ? t('friend.opponent') : w().localOpp;
  }
  function game() { return window.Play ? Play.game : null; }
  function mode() {
    var g = game();
    if (g && (g.mode === 'local' || g.mode === 'online')) return g.mode;
    var p = window.Play && Play.pending;
    return (p && (p.mode === 'local' || p.mode === 'online')) ? p.mode : '';
  }
  function live() {
    var o = window.Play && Play.online;
    return !!(o && o.conn && o.conn.open && !o.dead);
  }

  /* ---------- 1. the connection line ---------- */
  function connState() {
    var g = game();
    if (!g) return { kind: 'off', cls: 'off', text: w().connOff, retry: false };
    if (g.mode === 'local') return { kind: 'local', cls: 'ok', text: w().connLocal, retry: false };
    if (g.over) return { kind: 'over', cls: 'idle', text: w().connOver, retry: false };
    var o = window.Play && Play.online;
    if (!o) return { kind: 'off', cls: 'bad', text: w().connOff, retry: false };
    var net = window.Play.net || {};
    var name = String(o.oppName || '').trim();
    if (o.conn && o.conn.open && !o.dead) {
      state.downSince = 0;
      return { kind: 'ok', cls: 'ok', text: name ? fill(w().connOkName, name) : w().connOk, retry: false };
    }
    if (net.givenUp) return { kind: 'dead', cls: 'bad', text: w().connDead, retry: true };
    var tries = +net.tries || 0;
    if (!state.downSince) state.downSince = Date.now();
    if (Date.now() - state.downSince > DOWN_MS) {
      return { kind: 'dead', cls: 'bad', text: w().connDead, retry: true };
    }
    return {
      kind: 'trying', cls: 'warn',
      text: tries ? fill(w().connTryingN, tries) : w().connTrying, retry: true
    };
  }

  var state = { mounted: false, timer: null, wrap: null, downSince: 0 };

  /* a drop that lasts is no longer "trying": after this long it is a drop */
  var DOWN_MS = 20000;

  function mount() {
    unmount();
    var wrap = document.querySelector('#view .game-page');
    if (!wrap || !mode()) return;
    var main = wrap.querySelector('.game-main');
    if (!main) return;

    var bar = el('<div class="fp-conn" id="fpConn" role="status" aria-live="polite">' +
      '<span class="fp-dot" aria-hidden="true"></span>' +
      '<span class="fp-txt"></span>' +
      '<button class="fp-retry" id="fpRetry" type="button" title="' + esc(w().retryTip) + '" hidden>' +
      esc(w().retry) + '</button></div>');
    main.insertBefore(bar, main.firstChild);
    bar.querySelector('#fpRetry').addEventListener('click', function () { retry(); });

    /* quick phrases: a friend game over the link only; on one device there is
       nobody to send to */
    if (mode() === 'online') {
      var bottom = main.querySelector('#barBottom');
      var row = el('<div class="fp-quick" id="fpQuick" role="group" aria-label="' + esc(w().quickLabel) + '">' +
        [w().q1, w().q2, w().q3, w().q4].map(function (p, i) {
          return '<button class="fp-chip" type="button" data-i="' + i + '">' + esc(p) + '</button>';
        }).join('') + '</div>');
      row.addEventListener('click', function (ev) {
        var b = ev.target.closest('.fp-chip');
        if (!b) return;
        sendQuick([w().q1, w().q2, w().q3, w().q4][+b.dataset.i]);
      });
      if (bottom && bottom.parentNode === main) main.insertBefore(row, bottom.nextSibling);
      else main.appendChild(row);
    }

    state.mounted = true;
    state.wrap = wrap;
    state.downSince = 0;
    paint();
    state.timer = setInterval(paint, 900);
    /* the two new strips change how much room the board has */
    try { if (window.Play && Play.fit) requestAnimationFrame(function () { Play.fit(wrap); }); } catch (e) {}
  }

  function paint() {
    var bar = document.getElementById('fpConn');
    if (!bar) { unmount(); return; }
    var st = connState();
    if (bar._kind !== st.kind) {
      bar._kind = st.kind;
      bar.className = 'fp-conn ' + st.cls;
      bar.querySelector('.fp-txt').textContent = st.text;
    } else {
      bar.querySelector('.fp-txt').textContent = st.text;
    }
    var btn = bar.querySelector('#fpRetry');
    if (btn) btn.hidden = !st.retry;
    var chips = document.querySelectorAll('#fpQuick .fp-chip');
    var on = st.kind === 'ok' || st.kind === 'local';
    Array.prototype.forEach.call(chips, function (c) { c.disabled = !on; });
  }

  function retry() {
    var net = window.Play && Play.net;
    if (!net || !net.retryNow) { toast(w().connOff); return; }
    click();
    state.downSince = 0;
    try { net.retryNow(); } catch (e) {}
    paint();
  }

  /* ---------- 2. quick phrases over the open chat channel ---------- */
  function sendQuick(text) {
    text = String(text == null ? '' : text).slice(0, 120).trim();
    if (!text) return false;
    if (!live()) { toast(w().qOff); return false; }
    click();
    var sent = false;
    try {
      if (window.FriendChat && FriendChat.say) { FriendChat.say(text, 'quick'); sent = true; }
    } catch (e) { sent = false; }
    if (!sent) {
      try { sent = !!(window.Play && Play.netSend && Play.netSend('cm-chat', { k: 'quick', v: text, n: myName() })); } catch (e) { sent = false; }
    }
    if (!sent) toast(w().qOff);
    return sent;
  }

  /* ---------- 3. rematch, both friend modes ---------- */
  var REMATCH_WORDS = null;
  function rematchWords() {
    if (REMATCH_WORDS) return REMATCH_WORDS;
    var out = {};
    [t('result.rematch'), t('friend.rematch'), w().rematch,
      'ماتش تاني', 'ماتش جديد', 'مباراة جديدة'].forEach(function (x) {
      x = String(x || '').trim();
      if (x) out[x] = true;
    });
    REMATCH_WORDS = out;
    return out;
  }

  function lastActions() {
    var ovs = document.querySelectorAll('.overlay');
    var last = ovs[ovs.length - 1];
    return last ? last.querySelector('.modal-actions') : null;
  }

  function addResultExtras(res, cfg) {
    if (!cfg || (cfg.mode !== 'local' && cfg.mode !== 'online')) return;
    var row = lastActions();
    if (!row) return;
    var words = rematchWords();
    var mine = null;

    /* play.js puts a generic rematch action on an online result; when the link
       is down it does nothing useful, so it goes and this one takes its place */
    Array.prototype.forEach.call(row.querySelectorAll('button'), function (b) {
      var txt = (b.textContent || '').trim();
      if (!mine && words[txt]) mine = b;
    });
    if (mine) row.removeChild(mine);

    /* one device: play.js's plain "new game" would sit next to the rematch and
       do exactly the same thing, so the rematch is the only one left */
    if (cfg.mode === 'local') {
      var plain = String(t('common.newGame') || '').trim();
      var dup = null;
      Array.prototype.forEach.call(row.querySelectorAll('button'), function (b) {
        if (!dup && plain && (b.textContent || '').trim() === plain) dup = b;
      });
      if (dup) row.removeChild(dup);
    }

    var btn = el('<button class="btn primary fp-rematch" type="button">' + esc(w().rematch) + '</button>');
    btn.addEventListener('click', function () { click(); doRematch(cfg); });
    row.insertBefore(btn, row.firstChild);

    /* كارت النتيجة في js/sharecard.js (صورة مربعة فيها الرقعة) — مش بنكرره هنا */
  }

  function closeOverlays() {
    document.querySelectorAll('.overlay').forEach(function (o) {
      if (o.parentNode) o.parentNode.removeChild(o);
    });
  }

  function doRematch(cfg) {
    closeOverlays();
    if (cfg && cfg.mode === 'local') { againLocal(cfg); return; }
    if (live() && window.FriendChat && FriendChat.askRematch) {
      try { FriendChat.askRematch(); return; } catch (e) {}
    }
    if (live()) {
      try { window.Play.netSend('rematch', {}); toast(w().rematchSent); return; } catch (e) {}
    }
    askByLink();
  }

  /* same device: both players are right here, so a fresh game just starts */
  function againLocal(cfg) {
    var p = {};
    for (var k in (cfg || {})) if (Object.prototype.hasOwnProperty.call(cfg, k)) p[k] = cfg[k];
    p.moves = null;
    p.clocks = null;
    p.takebacksUsed = 0;
    window.Play.pending = p;
    try { App.render(); } catch (e) { App.go('#/game/local'); }
  }

  /* the link is down: say so plainly, keep the match, offer the way back */
  function askByLink() {
    var o = window.Play && Play.online;
    var code = (o && o.code) || '';
    var link = code ? location.origin + location.pathname + '#/friend/' + code : '';
    var ov = App.modal({
      title: w().rematchTitle,
      html: '<p class="res-sub">' + esc(w().rematchBody) + '</p>',
      actions: [
        { label: w().retry, kind: 'primary', onClick: function () { retry(); } },
        { label: w().friendsPage, kind: 'ghost', onClick: function () { App.go('#/friend'); } },
        { label: t('common.close'), kind: 'ghost' }
      ]
    });
    if (!link) return ov;
    var row = ov.querySelector('.modal-actions');
    var copy = el('<button class="btn ghost" type="button">' + esc(w().copyLink) + '</button>');
    copy.addEventListener('click', function () {
      click();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(link).then(function () { toast(w().copied); }, function () { toast(link); });
      } else toast(link);
    });
    row.insertBefore(copy, row.firstChild);
    return ov;
  }

  /* ---------- 4. the result card ---------- */
  function resultWord(res) {
    var o = (res && res.outcome) || 'draw';
    if (o === 'win') return w().win;
    if (o === 'loss') return w().loss;
    if (o === 'white') return w().white;
    if (o === 'black') return w().black;
    return w().draw;
  }
  function resultInk(res, c) {
    var o = (res && res.outcome) || 'draw';
    if (o === 'win' || o === 'white') return c.accent;
    if (o === 'loss' || o === 'black') return c.danger;
    return c.gold;
  }
  function reasonText(res) {
    var map = {
      checkmate: 'result.byCheckmate', stalemate: 'result.byStalemate',
      repetition: 'result.byRepetition', insufficient: 'result.byInsufficient',
      fifty: 'result.byFifty', timeout: 'result.byTimeout',
      resign: 'result.byResign', goal: 'result.goalFailed'
    };
    return t(map[(res && res.reason) || 'checkmate'] || 'result.byCheckmate');
  }
  function palette() {
    var cs = getComputedStyle(document.documentElement);
    function v(n, f) { var x = (cs.getPropertyValue(n) || '').trim(); return x || f; }
    return {
      bg: v('--bg', '#0b0f14'), panel: v('--panel', '#131b25'), panel2: v('--panel-2', '#18222e'),
      text: v('--text', '#e8eef5'), muted: v('--muted', '#90a0b0'), line: v('--line-2', 'rgba(255,255,255,.14)'),
      accent: v('--accent', '#34d399'), danger: v('--danger', '#f87171'), gold: v('--gold', '#fbbf24')
    };
  }
  function roundRect(ctx, x, y, ww, hh, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + ww - r, y);
    ctx.quadraticCurveTo(x + ww, y, x + ww, y + r);
    ctx.lineTo(x + ww, y + hh - r);
    ctx.quadraticCurveTo(x + ww, y + hh, x + ww - r, y + hh);
    ctx.lineTo(x + r, y + hh);
    ctx.quadraticCurveTo(x, y + hh, x, y + hh - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }
  function two(n) { return (n < 10 ? '0' : '') + n; }
  function today() {
    var d = new Date();
    return two(d.getDate()) + '/' + two(d.getMonth() + 1) + '/' + d.getFullYear() +
      ' · ' + two(d.getHours()) + ':' + two(d.getMinutes());
  }

  /* one PNG drawn here: no library, no network, nothing to load */
  function drawCard(res, cfg) {
    var W = 1080, H = 1350;
    var cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    var ctx = cv.getContext('2d');
    if (!ctx) return '';
    var c = palette();
    var font = 'system-ui, -apple-system, "Segoe UI", Tahoma, "Noto Sans Arabic", "Noto Naskh Arabic", Arial, sans-serif';

    var g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, c.panel2);
    g.addColorStop(1, c.bg);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = c.accent;
    ctx.globalAlpha = 0.45;
    ctx.lineWidth = 6;
    roundRect(ctx, 30, 30, W - 60, H - 60, 36);
    ctx.stroke();
    ctx.globalAlpha = 1;

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (arabic()) ctx.direction = 'rtl';

    ctx.fillStyle = c.accent;
    ctx.font = '800 66px ' + font;
    ctx.fillText(t('app.name') || w().cardSite, W / 2, 150);

    ctx.fillStyle = c.muted;
    ctx.font = '500 30px ' + font;
    ctx.fillText(w().cardTag, W / 2, 212);

    ctx.strokeStyle = c.line;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(W * 0.18, 272);
    ctx.lineTo(W * 0.82, 272);
    ctx.stroke();

    /* the big word first: that is what he shares */
    ctx.fillStyle = resultInk(res, c);
    ctx.font = '800 132px ' + font;
    ctx.fillText(resultWord(res), W / 2, 448);

    ctx.fillStyle = c.text;
    ctx.font = '700 54px ' + font;
    ctx.fillText(myName() + '  ' + w().cardVs + '  ' + oppName(cfg), W / 2, 610);

    ctx.fillStyle = c.muted;
    ctx.font = '500 38px ' + font;
    ctx.fillText(reasonText(res), W / 2, 692);

    ctx.globalAlpha = 0.16;
    ctx.fillStyle = c.accent;
    ctx.font = '600 380px "Noto Sans Symbols 2", "DejaVu Sans", serif';
    ctx.fillText('♞', W / 2, 985);
    ctx.globalAlpha = 1;

    ctx.strokeStyle = c.line;
    ctx.beginPath();
    ctx.moveTo(W * 0.18, 1150);
    ctx.lineTo(W * 0.82, 1150);
    ctx.stroke();

    ctx.fillStyle = c.muted;
    ctx.font = '500 30px ' + font;
    ctx.direction = 'ltr';            // a date reads the same way in both languages
    ctx.fillText(today(), W / 2, 1205);
    if (arabic()) ctx.direction = 'rtl';

    ctx.fillStyle = c.text;
    ctx.font = '700 26px ' + font;
    ctx.fillText('shab7maser-chess', W / 2, 1258);

    try { return cv.toDataURL('image/png'); } catch (e) { return ''; }
  }

  function openCard(res, cfg) {
    var url = drawCard(res, cfg);
    if (!url) { toast(w().cardFail); return null; }
    var ov = App.modal({
      title: w().cardTitle,
      html: '<div class="fp-card-wrap"><img class="fp-card-img" alt="" src="' + url + '"></div>' +
        '<div class="fp-card-actions"><a class="btn primary" download="shab7maser-result.png" ' +
        'href="' + url + '">' + esc(w().cardDownload) + '</a></div>',
      actions: [{ label: t('common.close'), kind: 'ghost' }]
    });
    return ov;
  }

  /* ---------- 5. hooks: nothing in play.js or chat.js is replaced ---------- */
  function install() {
    var Play = window.Play, App = window.App;
    if (!Play || !App) return;

    if (!Play.__fpRender) {
      var origRender = Play.renderGame;
      Play.renderGame = function () {
        var out = origRender.apply(Play, arguments);
        try { mount(); } catch (e) {}
        return out;
      };
      Play.__fpRender = true;
    }

    if (!App.__fpRender) {
      var origApp = App.render;
      App.render = function () {
        try { unmount(); } catch (e) {}
        return origApp.apply(App, arguments);
      };
      App.__fpRender = true;
    }

    if (!Play.__fpResult) {
      var origShow = Play.showResult;
      Play.showResult = function (res, cfg) {
        var out = origShow.apply(Play, arguments);
        try { addResultExtras(res, cfg); } catch (e) {}
        return out;
      };
      Play.__fpResult = true;
    }
  }

  function unmount() {
    if (state.timer) { clearInterval(state.timer); state.timer = null; }
    state.mounted = false;
    state.wrap = null;
    var bar = document.getElementById('fpConn');
    if (bar && bar.parentNode) bar.parentNode.removeChild(bar);
    var row = document.getElementById('fpQuick');
    if (row && row.parentNode) row.parentNode.removeChild(row);
  }

  function init() {
    try { install(); } catch (e) {}
  }

  window.FriendPlus = {
    mount: mount,
    unmount: unmount,
    conn: connState,
    quick: sendQuick,
    rematch: doRematch,
    card: openCard,
    draw: drawCard,
    lang: lang,
    mounted: function () { return state.mounted; }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
