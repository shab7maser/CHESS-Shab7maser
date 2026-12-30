/* ============================================================================
   حزمة فلسطين (v65) — «فلسطين»: a whole look for the board, a small support
   strip on the home page and a page about the culture (#/palestine).

   The look is built the same way js/themepacks.js and js/citypacks.js build
   theirs: twelve pieces drawn from scratch in the 45x45 box every other set
   uses, a ground made of a keffiyeh weave, and a drawing behind the page.
   It joins App.boardThemes / App.pieceThemes at run time, so it shows up in
   the settings with its own preview, and nothing older has to change.
   Plain SVG and CSS: no images, no fonts, no network.
   ============================================================================ */
(function () {
  "use strict";

  var ID = 'palestine';
  var KEYS = ['wK', 'wQ', 'wR', 'wB', 'wN', 'wP', 'bK', 'bQ', 'bR', 'bB', 'bN', 'bP'];

  /* ------------------------------------------------------------- svg helpers */
  function rect(x, y, w, h, rx, fill, more) {
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h +
      '" rx="' + rx + '" fill="' + fill + '"' + (more || '') + '/>';
  }
  function circ(cx, cy, r, fill, more) {
    return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + fill + '"' + (more || '') + '/>';
  }
  function ell(cx, cy, rx, ry, fill, more) {
    return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="' + fill + '"' + (more || '') + '/>';
  }
  function pth(d, fill, more) {
    return '<path d="' + d + '" fill="' + fill + '"' + (more || '') + '/>';
  }
  function ln(d, stroke, w, more) {
    return '<path d="' + d + '" fill="none" stroke="' + stroke + '" stroke-width="' + w +
      '" stroke-linecap="round" stroke-linejoin="round"' + (more || '') + '/>';
  }
  function out(p, w) {
    return ' stroke="' + p.ln + '" stroke-width="' + (w || 0.95) + '" stroke-linejoin="round"';
  }

  /* ------------------------------------------------------------- palettes
     white set: ivory body, black line, a green accent (the flag's green)
     black set: near-black body, ivory line, a red accent (the flag's red)  */
  var W = { ln: '#15180f', body: 'url(#pzpW)', body2: '#e6dfcb', hi: '#ffffff', g: '#1f7a45', r: '#b5121b' };
  var B = { ln: '#efe9d6', body: 'url(#pzpB)', body2: '#14160f', hi: '#f7f3e5', g: '#39a568', r: '#d8393f' };

  /* every piece stands on the same foot */
  function base(p) {
    return rect(12.6, 32.2, 19.8, 3.2, 1.4, p.body2, out(p)) +
      rect(14.8, 29.4, 15.4, 3.0, 1.0, p.body, out(p)) +
      ln('M16.4 30.6 H28.6', p.hi, 0.55, ' opacity=".45"');
  }

  /* a body that is narrow at the collar and flares to the foot */
  function bell(p, topY, topW, botW) {
    var lt = 22.5 - topW / 2, rt = 22.5 + topW / 2;
    var lb = 22.5 - botW / 2, rb = 22.5 + botW / 2;
    return pth('M' + lt + ' ' + topY +
      ' C' + (lt - 1.2) + ' ' + (topY + 4) + ' ' + lb + ' ' + (topY + 7) + ' ' + lb + ' 29.4' +
      ' H' + rb +
      ' C' + rb + ' ' + (topY + 7) + ' ' + (rt + 1.2) + ' ' + (topY + 4) + ' ' + rt + ' ' + topY +
      ' Z', p.body, out(p));
  }

  /* ------------------------------------------------------------- the pieces */
  function king(p) {
    return base(p) +
      ln('M22.5 3.4 v4.8', p.g, 1.9) + ln('M20.1 5.8 h4.8', p.g, 1.9) +
      circ(22.5, 13.2, 3.2, p.body, out(p)) +
      bell(p, 16.2, 6.6, 14.4) +
      ln('M18.4 25.6 C20.4 26.9 24.6 26.9 26.6 25.6', p.r, 1.6) +
      circ(22.5, 21.4, 1.5, p.g, '');
  }

  function queen(p) {
    return base(p) +
      circ(17.0, 7.4, 1.05, p.g, '') + circ(22.5, 5.6, 1.05, p.g, '') + circ(28.0, 7.4, 1.05, p.g, '') +
      pth('M15.4 15.2 L16.9 8.2 L19.9 12.2 L22.5 6.2 L25.1 12.2 L28.1 8.2 L29.6 15.2 Z', p.body, out(p)) +
      bell(p, 15.4, 7.2, 14.6) +
      ln('M18.6 25.8 C20.6 27.0 24.4 27.0 26.4 25.8', p.r, 1.6) +
      circ(22.5, 20.4, 1.5, p.g, '');
  }

  function rook(p) {
    return base(p) +
      pth('M15.4 16.0 V9.2 H18.6 V12.6 H20.8 V9.2 H24.2 V12.6 H26.4 V9.2 H29.6 V16.0 Z', p.body, out(p)) +
      pth('M17.0 16.0 H28.0 L27.0 29.4 H18.0 Z', p.body, out(p)) +
      rect(20.4, 19.4, 4.2, 4.6, 0.6, p.body2, out(p, 0.7)) +
      ln('M17.6 26.4 H27.4', p.r, 1.5);
  }

  function bishop(p) {
    return base(p) +
      circ(22.5, 5.8, 1.6, p.g, '') +
      pth('M22.5 7.4 C19.7 10.6 17.9 14.6 17.9 18.2 C17.9 21.0 19.9 22.6 22.5 22.6 C25.1 22.6 27.1 21.0 27.1 18.2 C27.1 14.6 25.3 10.6 22.5 7.4 Z', p.body, out(p)) +
      ln('M22.5 11.2 L25.0 16.4', p.r, 1.5) +
      rect(18.4, 22.8, 8.2, 2.2, 0.8, p.body2, out(p, 0.85)) +
      pth('M19.8 25.0 H25.2 L26.0 29.4 H19.0 Z', p.body, out(p, 0.85));
  }

  /* the horse, facing the same way on both sides */
  function knight(p) {
    return base(p) +
      pth('M15.2 30.0 C15.2 26.0 16.1 22.6 18.0 20.2 C19.0 19.0 19.6 17.6 19.4 16.2 L18.0 15.4 ' +
        'C17.6 14.2 18.2 13.2 19.4 13.0 L21.4 12.8 C22.4 11.2 23.6 10.2 25.0 10.0 L25.6 7.6 L27.4 10.2 ' +
        'C29.4 11.4 30.6 13.6 30.8 16.4 C31.0 21.0 31.0 26.0 31.0 30.0 Z', p.body, out(p)) +
      ln('M27.4 10.2 C28.6 12.0 29.4 14.4 29.6 17.0', p.ln, 0.85, ' opacity=".45"') +
      circ(24.0, 13.8, 0.85, p.ln, '') +
      circ(19.9, 14.0, 0.55, p.ln, '') +
      ln('M16.6 26.4 C19.2 27.8 26.6 27.8 30.0 26.4', p.r, 1.4);
  }

  function pawn(p) {
    return base(p) +
      circ(22.5, 15.0, 3.1, p.body, out(p)) +
      rect(19.9, 17.8, 5.2, 1.8, 0.7, p.body2, out(p, 0.8)) +
      bell(p, 19.4, 5.6, 13.2) +
      ln('M20.2 25.0 H24.8', p.g, 1.2, ' opacity=".85"');
  }

  var DRAW = { K: king, Q: queen, R: rook, B: bishop, N: knight, P: pawn };

  /* ------------------------------------------------------------- the sprite */
  function defs() {
    return '<linearGradient id="pzpW" gradientUnits="userSpaceOnUse" x1="14" y1="5" x2="31" y2="36">' +
        '<stop offset="0" stop-color="#fdfbf4"/><stop offset=".55" stop-color="#f2ecdc"/><stop offset="1" stop-color="#ded6c0"/></linearGradient>' +
      '<linearGradient id="pzpB" gradientUnits="userSpaceOnUse" x1="14" y1="5" x2="31" y2="36">' +
        '<stop offset="0" stop-color="#2a2c25"/><stop offset=".5" stop-color="#191b16"/><stop offset="1" stop-color="#0b0c09"/></linearGradient>';
  }

  function groups() {
    var s = '';
    KEYS.forEach(function (k) {
      var color = k.charAt(0) === 'w' ? W : B;
      var type = k.charAt(1);
      s += '<g id="pz-' + ID + '-' + k + '">' + DRAW[type](color) + '</g>';
    });
    return s;
  }

  function mountPieces() {
    if (document.getElementById('pzpSprite')) return;
    var holder = document.createElement('div');
    holder.innerHTML = '<svg id="pzpSprite" aria-hidden="true" focusable="false" ' +
      'style="position:absolute;width:0;height:0;overflow:hidden;pointer-events:none">' +
      '<defs>' + defs() + '</defs>' + groups() + '</svg>';
    document.body.insertBefore(holder.firstChild, document.body.firstChild);
  }

  /* ------------------------------------------------------------- the scene
     an olive tree, the hills, the Dome of the Rock, a draped keffiyeh and two
     doves — drawn thin, like every other pack's scene, and shown only while
     «فلسطين» is the board. */
  function scene() {
    var s = '<g id="pzpScene">';
    var i;

    /* the keffiyeh thrown across the top: two edges and a row of diamonds */
    s += pth('M-20 128 C110 104 236 140 356 118 C470 98 566 124 640 110', 'none', ' class="thin"');
    s += pth('M-20 148 C110 124 236 160 356 138 C470 118 566 144 640 130', 'none', ' class="thin"');
    for (i = 0; i < 9; i++) {
      var dx = 18 + i * 72;
      s += pth('M' + dx + ' 134 L' + (dx + 9) + ' 143 L' + dx + ' 152 L' + (dx - 9) + ' 143 Z', 'none', ' class="thin"');
    }
    /* the two doves */
    s += pth('M300 84 q11 -11 22 0 q11 -11 22 0', 'none', ' class="thin"');
    s += pth('M520 66 q9 -9 18 0 q9 -9 18 0', 'none', ' class="thin"');

    /* the hills */
    s += pth('M-20 404 C120 356 250 380 372 400 C494 420 628 372 764 392 C830 402 874 408 920 400', 'none', ' class="thin"');
    s += pth('M-20 432 C140 410 300 436 460 424 C620 412 780 438 920 426', 'none', ' class="thin"');

    /* the olive tree: a trunk, three branches and a crown of leaves */
    s += pth('M152 430 C156 400 158 374 164 350 C168 334 174 322 182 312', 'none', ' class="thin"');
    s += pth('M164 350 C152 338 142 328 130 322', 'none', ' class="thin"');
    s += pth('M168 358 C182 346 194 336 208 332', 'none', ' class="thin"');
    s += pth('M160 384 C148 376 138 370 126 366', 'none', ' class="thin"');
    s += pth('M176 258 C200 254 218 272 215 292 C224 305 215 322 199 323 C194 338 173 342 161 331 ' +
      'C147 337 133 324 136 310 C124 300 129 282 143 276 C149 262 162 257 176 258 Z', 'none', ' class="fillsoft"');
    s += pth('M158 286 q9 -7 15 1 q-9 7 -15 -1 Z', 'none', ' class="thin"');
    s += pth('M180 300 q9 -7 15 1 q-9 7 -15 -1 Z', 'none', ' class="thin"');
    s += pth('M150 306 q8 -6 14 1 q-8 6 -14 -1 Z', 'none', ' class="thin"');

    /* the Dome of the Rock */
    s += pth('M632 428 L632 362 L644 342 H792 L804 362 L804 428 Z', 'none', ' class="fillsoft"');
    s += pth('M632 362 L804 362', 'none', ' class="thin"');
    for (i = 0; i < 4; i++) {
      var ax = 654 + i * 36;
      s += pth('M' + ax + ' 428 v-34 a11 11 0 0 1 22 0 v34', 'none', ' class="thin"');
    }
    s += pth('M668 342 H768 V322 H668 Z', 'none', ' class="thin"');
    s += pth('M668 322 C668 288 686 264 718 264 C750 264 768 288 768 322 Z', 'none', ' class="fillsoft"');
    s += pth('M718 264 V250', 'none', ' class="thin"');
    s += pth('M718 250 a8 8 0 1 0 0.1 0', 'none', ' class="thin"');
    /* two cypresses beside it */
    s += pth('M846 428 C838 404 838 380 846 358 C854 380 854 404 846 428 Z', 'none', ' class="fillsoft"');
    s += pth('M584 428 C578 408 578 388 584 370 C590 388 590 408 584 428 Z', 'none', ' class="fillsoft"');

    /* the keffiyeh lattice running along the ground */
    for (i = 0; i < 12; i++) {
      var gx = 10 + i * 78;
      s += pth('M' + gx + ' 452 L' + (gx + 11) + ' 441 L' + (gx + 22) + ' 452 L' + (gx + 11) + ' 463 Z', 'none', ' class="thin"');
    }
    return s + '</g>';
  }

  function mountScene() {
    var deco = document.querySelector('.bg-deco');
    if (!deco) {
      deco = document.createElement('div');
      deco.className = 'bg-deco';
      deco.setAttribute('aria-hidden', 'true');
      document.body.insertBefore(deco, document.body.firstChild);
    }
    if (deco.querySelector('.pzp-tint')) return;
    var holder = document.createElement('div');
    holder.innerHTML =
      '<div class="pzp-tint" aria-hidden="true"></div>' +
      '<svg class="pzp-scene" data-scene="palestine" viewBox="0 0 900 460" ' +
      'preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">' + scene() + '</svg>';
    while (holder.firstChild) deco.appendChild(holder.firstChild);
  }

  /* --------------------------------------------------- the pieces on the page
     pieces.js keeps its own list of set names and does not know «palestine»,
     so the <use> for this set is added here: once into the markup every board
     is built from, and then into any piece svg that is already on the page. */
  function patchMarkup() {
    if (!window.PIECE_SVG) return;
    KEYS.forEach(function (k) {
      var m = window.PIECE_SVG[k];
      if (!m || m.indexOf('pz-' + ID + '-' + k) > -1) return;
      window.PIECE_SVG[k] = m.replace(/<\/g>\s*$/, '<use href="#pz-' + ID + '-' + k + '" data-s="' + ID + '"/></g>');
    });
  }

  function addUse(svg) {
    var pz = svg.querySelector('.pz');
    if (!pz || pz.querySelector('use[data-s="' + ID + '"]')) return;
    var ref = pz.querySelector('use[data-s="classic"]') || pz.querySelector('use');
    if (!ref) return;
    var href = ref.getAttribute('href') || ref.getAttribute('xlink:href') || '';
    var m = /#pz-[a-z0-9]+-([wb][KQRBNP])$/.exec(href);
    if (!m) return;
    var u = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    u.setAttribute('href', '#pz-' + ID + '-' + m[1]);
    u.setAttribute('data-s', ID);
    pz.appendChild(u);
  }

  /* which set an svg should show: the nearest [data-pieces] wins, as in pieces.js */
  function paint(svg) {
    var host = svg.closest ? svg.closest('[data-pieces]') : null;
    var v = host ? host.getAttribute('data-pieces') : null;
    if (v === ID) {
      if (svg.getAttribute('data-psp') !== ID) svg.setAttribute('data-psp', ID);
    } else if (svg.hasAttribute('data-psp')) {
      svg.removeAttribute('data-psp');
    }
  }

  function sweep() {
    var list = document.querySelectorAll('svg');
    for (var i = 0; i < list.length; i++) {
      if (!list[i].querySelector('.pz')) continue;
      addUse(list[i]);
      paint(list[i]);
    }
  }

  var queued = false;
  function scheduleSweep() {
    if (queued) return;
    queued = true;
    var run = function () { queued = false; sweep(); };
    if (window.requestAnimationFrame) requestAnimationFrame(run); else setTimeout(run, 16);
  }

  function watchPieces() {
    if (!window.MutationObserver) return;
    new MutationObserver(function (muts) {
      for (var i = 0; i < muts.length; i++) {
        var m = muts[i];
        if (m.type === 'attributes') { scheduleSweep(); return; }
        for (var j = 0; j < m.addedNodes.length; j++) {
          var n = m.addedNodes[j];
          if (n.nodeType !== 1) continue;
          if (n.tagName === 'svg' || (n.querySelector && n.querySelector('svg'))) { scheduleSweep(); return; }
        }
      }
    }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-pieces'] });
  }

  /* ------------------------------------------------------------- registration */
  function isAr() {
    var l = 'ar';
    try { l = window.I18N ? I18N.getLang() : 'ar'; } catch (e) {}
    return String(l).indexOf('ar') === 0 || l === 'eg';
  }

  /* the look is part of the site, not a shop item: mark it owned so a save
     that only knows the old names never pulls it back to «classic» */
  function ensureOwned() {
    try {
      var u = window.Store ? Store.get('unlocks') : null;
      if (!u || typeof u !== 'object') u = {};
      if (!u[ID]) { u[ID] = true; if (window.Store) Store.set('unlocks', u); }
    } catch (e) {}
  }

  function hookApp(n) {
    if (!window.App) {
      if ((n || 0) < 200) setTimeout(function () { hookApp((n || 0) + 1); }, 50);
      return;
    }
    if (App.boardThemes.indexOf(ID) < 0) App.boardThemes.push(ID);
    if (App.pieceThemes.indexOf(ID) < 0) App.pieceThemes.push(ID);
    if (App.__pzp) return;
    App.__pzp = true;
    var innerApply = App.applyTheme;
    App.applyTheme = function () {
      ensureOwned();
      var r = innerApply.apply(App, arguments);
      scheduleSweep();
      syncChips();
      return r;
    };
  }

  /* the name in the settings grids, without touching i18n.js */
  function patchI18N() {
    if (!window.I18N || I18N.__pzpName) return;
    var inner = I18N.t;
    I18N.t = function (key, params) {
      var v = inner.call(I18N, key, params);
      if (v !== key) return v;
      if (key === 'th.' + ID) return isAr() ? 'فلسطين' : 'Palestine';
      return v;
    };
    I18N.__pzpName = true;
  }

  function currentLook() {
    try { return Store.get('boardStyle') === ID && Store.get('pieceStyle') === ID; } catch (e) {}
    return false;
  }

  function applyLook() {
    ensureOwned();
    try { Store.patch({ boardStyle: ID, pieceStyle: ID }); } catch (e) {}
    if (window.App && App.applyTheme) App.applyTheme();
    scheduleSweep();
    syncChips();
    if (window.Sound) Sound.click();
  }

  /* one chip beside «إسلامي / فرعوني / مياه وبحار» in the settings */
  var ICON = '<rect x="0" y="0" width="24" height="24" rx="6" fill="#0d3b2a"/>' +
    '<rect x="4" y="5" width="16" height="4.4" fill="#101210"/>' +
    '<rect x="4" y="9.8" width="16" height="4.4" fill="#f5f2e8"/>' +
    '<rect x="4" y="14.6" width="16" height="4.4" fill="#0f7a3d"/>' +
    '<path d="M4 5 L11.4 12 L4 19 Z" fill="#c8102e"/>';

  function syncChips() {
    var row = document.getElementById('ptpRow');
    if (!row) return;
    var on = currentLook();
    row.querySelectorAll('.chip').forEach(function (x) {
      if (x.getAttribute('data-pack') !== ID) return;
      x.classList.toggle('on', on);
      x.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  function injectChip(n) {
    var row = document.getElementById('ptpRow');
    if (!row) {
      if ((n || 0) < 40) setTimeout(function () { injectChip((n || 0) + 1); }, 60);
      return;
    }
    if (row.querySelector('[data-pack="' + ID + '"]')) { syncChips(); return; }
    var line = row.querySelector('.chip-row') || row;
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'chip pzp-chip';
    b.setAttribute('data-pack', ID);
    b.setAttribute('aria-pressed', 'false');
    b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + ICON + '</svg>' + (isAr() ? 'فلسطين' : 'Palestine');
    b.addEventListener('click', applyLook);
    line.appendChild(b);
    syncChips();
  }

  function watchSettings() {
    if (!window.MutationObserver) return;
    new MutationObserver(function () {
      if (document.getElementById('ptpRow')) injectChip(0);
    }).observe(document.body, { childList: true, subtree: true });
  }

  /* ------------------------------------------------------------- the page */
  function flag(w) {
    var h = Math.round(w * 2 / 3);
    return '<svg class="pzp-flagsvg" viewBox="0 0 60 40" width="' + w + '" height="' + h + '" aria-hidden="true" focusable="false">' +
      '<rect x="0" y="0" width="60" height="13.34" fill="#101210"/>' +
      '<rect x="0" y="13.34" width="60" height="13.33" fill="#f7f5ee"/>' +
      '<rect x="0" y="26.67" width="60" height="13.33" fill="#0f7a3d"/>' +
      '<path d="M0 0 L24 20 L0 40 Z" fill="#c8102e"/>' +
      '<rect x="0.5" y="0.5" width="59" height="39" fill="none" stroke="rgba(0,0,0,.22)"/>' +
      '</svg>';
  }

  function oliveSVG() {
    return '<svg viewBox="0 0 48 48" width="34" height="34" aria-hidden="true" focusable="false">' +
      '<path d="M10 42 C14 32 22 24 36 16" fill="none" stroke="#1f7a45" stroke-width="2" stroke-linecap="round"/>' +
      '<path d="M20 30 q7 -7 13 -3 q-7 7 -13 3 Z" fill="#1f7a45" fill-opacity=".8"/>' +
      '<path d="M26 22 q8 -5 12 1 q-8 5 -12 -1 Z" fill="#1f7a45" fill-opacity=".65"/>' +
      '<path d="M15 34 q-7 -5 -11 1 q7 5 11 -1 Z" fill="#1f7a45" fill-opacity=".65"/>' +
      '<circle cx="31" cy="28" r="2.6" fill="#101210"/><circle cx="23" cy="24" r="2.2" fill="#101210"/>' +
      '</svg>';
  }

  var CITIES = [
    { n: 'القدس', t: 'مدينة عريقة على التلال، فيها المسجد الأقصى وقبة الصخرة وكنيسة القيامة، وأزقتها القديمة وأسواقها جزء من روحها.' },
    { n: 'غزة', t: 'مدينة على ساحل البحر المتوسط، عريقة في البحر والتجارة، وأهلها مضرب المثل في الصبر والكرم.' },
    { n: 'حيفا', t: 'مدينة ساحلية تحت جبل الكرمل، بحدائقها المدرجة على المنحدر ومينائها.' },
    { n: 'يافا', t: 'من مدن الساحل القديمة، اسمها مرتبط بالبحر وبالبرتقال، وبأسواقها ومينائها الصغير.' },
    { n: 'نابلس', t: 'مدينة بين جبلين، مشهورة بالكنافة النابلسية والصابون النابلسي وسوقها القديم.' },
    { n: 'الخليل', t: 'مدينة في جبال الخليل، فيها المسجد الإبراهيمي، وتشتهر بعنبها وحجارتها.' },
    { n: 'رام الله', t: 'مدينة على تلال الضفة، فيها مؤسسات ومسارح ومعارض، وحياتها الثقافية نشطة.' },
    { n: 'بيت لحم', t: 'مدينة الميلاد، فيها كنيسة المهد، وتشتهر بالتطريز وصناعة الخشب والزجاج.' },
    { n: 'عكا', t: 'مدينة ساحلية قديمة، أسوارها وميناؤها وأزقتها من أجمل ما فيها.' },
    { n: 'أريحا', t: 'مدينة في الغور، من مدن العالم القديمة، تشتهر بالنخيل والمواسم الزراعية.' },
    { n: 'طبريا', t: 'مدينة على بحيرة طبريا، تراثها مرتبط بالبحر والصيد.' },
    { n: 'صفد', t: 'مدينة جبلية في الجليل، معروفة بهوائها وأزقتها الحجرية ومقاماتها.' }
  ];

  var SITES = [
    { n: 'المسجد الأقصى', w: 'القدس', t: 'من أعظم مساجد المسلمين، وله في القلب مكانة كبيرة.' },
    { n: 'قبة الصخرة', w: 'القدس', t: 'قبة ذهبية شهيرة على الحرم القدسي، ومن أجمل معالم المدينة.' },
    { n: 'المسجد الإبراهيمي', w: 'الخليل', t: 'مقام عريق في الخليل، له مكانة عند المسلمين.' },
    { n: 'كنيسة المهد', w: 'بيت لحم', t: 'من أقدم كنائس العالم، ومكانتها كبيرة عند المسيحيين.' },
    { n: 'كنيسة القيامة', w: 'القدس', t: 'من أهم كنائس القدس عند المسيحيين.' }
  ];

  var CULTURE = [
    { n: 'التطريز', t: 'الثوب الفلسطيني نقوشه بتختلف من قرية لقرية، وكل نقش له اسمه ومعناه. التطريز بيتوارث من الأم للبنت، وبيظهر على الأثواب والوسادات.' },
    { n: 'الدبكة', t: 'رقصة جماعية على إيقاع الطبلة والشبابة، الصف بيتحرك في خط واحد، وبتتجمع في الأعراس والمناسبات.' },
    { n: 'الأكل الشعبي', t: 'المسخن والمقلوبة والكنافة النابلسية، وزيت وزعتر على الفطور، وحلويات بتتقدم في المناسبات.' }
  ];

  function pageHtml() {
    return '<section class="pzp-hero">' +
        '<span class="pzp-flagbox">' + flag(88) + '</span>' +
        '<div class="pzp-herotxt">' +
          '<h1 class="pzp-title">فلسطين</h1>' +
          '<p class="pzp-lead">فلسطين بلاد على الساحل الشرقي للبحر المتوسط، وتراثها حاضر في كل تفصيلة: زيتونها، وكوفيتها، وأزقة مدنها القديمة، وأغانيها ومأكولاتها. الصفحة دي تعريف بسيط بثقافتها وتراثها، بكلام محترم ومن غير أرقام إحصائية.</p>' +
          '<div class="pzp-heroactions">' +
            '<button type="button" class="btn primary" data-pzp-theme>ثيم «فلسطين» على الرقعة</button>' +
          '</div>' +
        '</div>' +
      '</section>' +

      '<section class="pzp-sec">' +
        '<h2 class="pzp-h2">المدن الفلسطينية</h2>' +
        '<div class="pzp-cities">' + CITIES.map(function (c) {
          return '<article class="pzp-city"><h3 class="pzp-city-n">' + c.n + '</h3><p class="pzp-city-t">' + c.t + '</p></article>';
        }).join('') + '</div>' +
      '</section>' +

      '<section class="pzp-sec">' +
        '<h2 class="pzp-h2">الكوفية والزيتون</h2>' +
        '<div class="pzp-two">' +
          '<article class="pzp-card">' +
            '<div class="pzp-cardhead"><span class="pzp-swatch pzp-keffiyeh" aria-hidden="true"></span><h3>الكوفية</h3></div>' +
            '<p>الكوفية الفلسطينية قماش أبيض بخطوط سوداء، ونقشها بيشبه شبكة الصيد وأوراق الزيتون. لبسها الفلاح في الحقل، وبقت رمز للهوية والانتماء، بتتلبس على الكتف أو على الرأس وشراشيبها على الطرف.</p>' +
            '<p>النهارده بتظهر في الفن والأزياء والصور، وبتفضل علامة على صاحبها في أي مكان.</p>' +
          '</article>' +
          '<article class="pzp-card">' +
            '<div class="pzp-cardhead"><span class="pzp-swatch pzp-olive">' + oliveSVG() + '</span><h3>الزيتون</h3></div>' +
            '<p>شجرة الزيتون في فلسطين مش شجرة عادية: بتعيش سنين طويلة، وبتتحمل العطش والتراب، وجذورها بتمسك الأرض.</p>' +
            '<p>موسم القطف بيجمع العيلة في الحقل، والزيت على مائدة كل بيت. الزيتون والزيت عند أهل البلد رمز للصبر والبركة والثبات.</p>' +
          '</article>' +
        '</div>' +
      '</section>' +

      '<section class="pzp-sec">' +
        '<h2 class="pzp-h2">المقدسات</h2>' +
        '<div class="pzp-sites">' + SITES.map(function (s) {
          return '<article class="pzp-site"><h3 class="pzp-site-n">' + s.n + '</h3>' +
            '<span class="pzp-site-w">' + s.w + '</span><p>' + s.t + '</p></article>';
        }).join('') + '</div>' +
      '</section>' +

      '<section class="pzp-sec">' +
        '<h2 class="pzp-h2">تراث وحياة</h2>' +
        '<div class="pzp-three">' + CULTURE.map(function (c) {
          return '<article class="pzp-card"><h3>' + c.n + '</h3><p>' + c.t + '</p></article>';
        }).join('') + '</div>' +
      '</section>' +

      '<section class="pzp-sec">' +
        '<h2 class="pzp-h2">نبذة عن القضية</h2>' +
        '<article class="pzp-card pzp-cause">' +
          '<p>قضية فلسطين في الأساس قضية شعب له حق في أرضه ووطنه، وفي حياة كريمة وحرية.</p>' +
          '<p>التعريف بثقافة البلد وحفظ تراثه جزء من الحكاية: بيخلي الناس تشوف البلد بأهلها وتفاصيلها، مش بس في الأخبار.</p>' +
        '</article>' +
        '<p class="pzp-note">المحتوى هنا تعريفي وثقافي عام.</p>' +
      '</section>';
  }

  function renderPage() {
    var view = document.getElementById('view');
    if (!view) return;
    view.innerHTML = '';
    var wrap = document.createElement('div');
    wrap.className = 'page pzp-page';
    wrap.innerHTML = pageHtml();
    view.appendChild(wrap);
    var b = wrap.querySelector('[data-pzp-theme]');
    if (b) b.addEventListener('click', function () {
      applyLook();
      if (window.App && App.toast) App.toast('ثيم «فلسطين» اشتغل على الرقعة');
    });
  }

  /* the small support strip at the bottom of the home page */
  function homeStrip() {
    var home = document.querySelector('#view .page.home');
    if (!home || home.querySelector('.pzp-strip')) return;
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'pzp-strip';
    b.innerHTML = '<span class="pzp-strip-flag">' + flag(26) + '</span>' +
      '<span class="pzp-strip-txt"><b>فلسطين في القلب</b><i>مدنها وكوفيتها وزيتونها — تعرّف على تراثها</i></span>' +
      '<span class="pzp-strip-go" aria-hidden="true">‹</span>';
    b.addEventListener('click', function () {
      if (window.Sound) Sound.click();
      if (window.App && App.go) App.go('#/palestine');
    });
    home.appendChild(b);
  }

  /* ------------------------------------------------------------- wiring */
  function routeName() {
    return ((location.hash || '#/home').replace(/^#\/?/, '').split('/')[0]) || 'home';
  }

  function afterRender() {
    var name = routeName();
    if (name === 'palestine') renderPage();
    else if (name === 'home') homeStrip();
    if (name === 'settings') injectChip(0);
    syncChips();
    scheduleSweep();
  }

  function hookRender(n) {
    if (!window.App) {
      if ((n || 0) < 200) setTimeout(function () { hookRender((n || 0) + 1); }, 50);
      return;
    }
    if (App.__pzpRender) return;
    App.__pzpRender = true;
    var inner = App.render;
    App.render = function () {
      var r = inner.apply(App, arguments);
      try { afterRender(); } catch (e) {}
      return r;
    };
  }

  function boot() {
    mountPieces();
    mountScene();
    patchMarkup();
    hookApp(0);
    hookRender(0);
    patchI18N();
    ensureOwned();
    watchPieces();
    watchSettings();
    scheduleSweep();
  }

  if (document.getElementById('pzSprite')) boot();
  else if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else setTimeout(boot, 0);

  window.PALESTINE = { id: ID, apply: applyLook, page: renderPage };
})();
