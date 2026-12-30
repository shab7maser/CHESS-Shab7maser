/* ============================================================================
   CITY LOOKS (v47) — «إسكندرية», «القاهرة», «الجيزة» and a full «الزجاجي».
   Each look is a whole scene, not a colour: twelve pieces drawn from scratch,
   a ground that is a real material (net over sand, asphalt with road paint,
   carved sand-stone, glowing glass panels) and a drawing behind the page.
   Everything is inline SVG and CSS: no images, no fonts, no network.
   The pieces go into the sprite pieces.js already renders, exactly like
   js/folkpacks.js does; the ground and the scene live in css/citypacks.css.
   ============================================================================ */
(function () {
  "use strict";

  /* ---------------------------------------------------------------- helpers */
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
  function poly(pts, fill, more) {
    return '<polygon points="' + pts + '" fill="' + fill + '"' + (more || '') + '/>';
  }
  /* every piece keeps the same 45x45 box: outline first, then the shape */
  function out(p, w) { return ' stroke="' + p.ln + '" stroke-width="' + (w || 1) + '" stroke-linejoin="round"'; }

  /* the pedestal every piece stands on (drawn first, so shapes sit on it) */
  function base(p, top) {
    var y = top || 41.6;
    return rect(11.2, y - 2.9, 22.6, 2.9, 1.4, p.body2, out(p)) +
      rect(13.2, y - 6.3, 18.6, 3.6, 1.3, p.body, out(p)) +
      ln('M14.4 ' + (y - 5.4) + ' H30.6', p.ln, 0.5, ' opacity=".35"');
  }

  /* ---------------------------------------------------------------- palettes */
  var ALEX_W = { ln: '#16303b', ink: '#0b1d26', body: '#fdfaf0', body2: '#e2ecf1', body3: '#c4d6de',
    trim: '#0d7591', trim2: '#f3c33f', skin: '#f4d3ac', skin2: '#e2bb92', hair: '#3b2a1e', white: '#ffffff', deep: '#124a5e' };
  var ALEX_B = { ln: '#eafaff', ink: '#061218', body: '#2b4f62', body2: '#183a48', body3: '#0e2733',
    trim: '#5fd3e8', trim2: '#f7cd63', skin: '#b07a4e', skin2: '#94603a', hair: '#120c07', white: '#dbedf4', deep: '#0a1c25' };

  var CAI_W = { ln: '#141a1e', ink: '#0a0f12', body: '#f5f3ec', body2: '#ddd9cc', body3: '#c2bdb0',
    suit: '#3a444c', suit2: '#55636c', trim: '#d8533c', trim2: '#25b3cc', skin: '#f0cba6', skin2: '#dcb287',
    hair: '#2f2419', white: '#ffffff', deep: '#1b2329' };
  var CAI_B = { ln: '#e2edf3', ink: '#070b0e', body: '#37424a', body2: '#242c32', body3: '#161c21',
    suit: '#1e252a', suit2: '#2e383f', trim: '#ff7a5c', trim2: '#5fe0f2', skin: '#a9713f', skin2: '#8c5a31',
    hair: '#0d0905', white: '#cdd9e0', deep: '#0d1216' };

  var GIZ_W = { ln: '#3a2a12', ink: '#20160a', body: '#f7e6bf', body2: '#e3c98f', body3: '#c9a860',
    gold: '#eec471', gold2: '#c99a44', lapis: '#1f5f9e', lapis2: '#154472', skin: '#e9c095', skin2: '#d3a878',
    white: '#fdf7e8', trim: '#b8342a', deep: '#5a3f18' };
  var GIZ_B = { ln: '#f6e7c2', ink: '#150e04', body: '#8a6432', body2: '#6d4d24', body3: '#4b3315',
    gold: '#d8ac57', gold2: '#a87c2f', lapis: '#154a7d', lapis2: '#0c3257', skin: '#a3723f', skin2: '#835729',
    white: '#dcc99e', trim: '#d0492f', deep: '#2e1f0a' };

  var GL_W = { ln: '#eaffff', ink: '#0b2530', body: 'url(#pzG-glw)', body2: 'url(#pzG-glw2)', body3: 'url(#pzG-glw3)',
    edge: '#ffffff', hi: '#ffffff', deep: '#8fd0e6', white: '#ffffff' };
  var GL_B = { ln: '#cdf1ff', ink: '#02101a', body: 'url(#pzG-glb)', body2: 'url(#pzG-glb2)', body3: 'url(#pzG-glb3)',
    edge: '#9fe2ff', hi: '#bfeaff', deep: '#1f5d7c', white: '#a9dcef' };

  /* ============================================================ إسكندرية */
  /* king: the harbour captain — peaked cap, gold buttons, belt */
  function alexK(p) {
    return base(p) +
      pth('M16.4 20.2 C14.4 22.9 14.1 27.6 15.1 31.6 L17.8 31 C16.9 27.2 17.1 23.2 18.6 20.6 Z', p.body2, out(p)) +
      pth('M28.6 20.2 C30.6 22.9 30.9 27.6 29.9 31.6 L27.2 31 C28.1 27.2 27.9 23.2 26.4 20.6 Z', p.body2, out(p)) +
      pth('M16.2 19.8 C16.2 18 18.9 16.9 22.5 16.9 C26.1 16.9 28.8 18 28.8 19.8 L30.3 35.3 H14.7 Z', p.body, out(p)) +
      pth('M20.3 17.4 L22.5 23.6 L24.7 17.4 Z', p.white, out(p, .7)) +
      pth('M22.5 18.7 L23.5 20 L22.8 27.4 L22.2 27.4 L21.5 20 Z', p.trim, '') +
      rect(15.2, 30.4, 14.6, 2.5, .7, p.trim, out(p, .8)) +
      circ(22.5, 24.7, .8, p.trim2) + circ(22.5, 27.2, .8, p.trim2) +
      rect(14.8, 18.4, 3.6, 1.7, .8, p.trim2, out(p, .7)) +
      rect(26.6, 18.4, 3.6, 1.7, .8, p.trim2, out(p, .7)) +
      circ(22.5, 13.1, 5.1, p.skin, out(p)) +
      pth('M16.4 10.9 C16.4 6.5 19.2 4.4 22.5 4.4 C25.8 4.4 28.6 6.5 28.6 10.9 Z', p.white, out(p)) +
      pth('M15.2 10.5 C15.2 9.6 16 9.1 17 9.1 H28 C29 9.1 29.8 9.6 29.8 10.5 C29.8 11.4 29 11.9 28 11.9 H17 C16 11.9 15.2 11.4 15.2 10.5 Z', p.trim, out(p)) +
      circ(22.5, 7.5, 1.5, p.trim2, out(p, .6)) +
      ln('M17.8 9.4 H27.2', p.ln, .5, ' opacity=".3"');
  }

  /* queen: a lady in a summer dress and a straw hat */
  function alexQ(p) {
    return base(p) +
      pth('M16.4 14.4 C15 7.8 17.8 4.8 22.5 4.8 C27.2 4.8 30 7.8 28.6 14.4 C28.6 17.4 27.2 18.9 25.3 18.9 H19.7 C17.8 18.9 16.4 17.4 16.4 14.4 Z', p.hair, out(p)) +
      pth('M19.2 18.9 C19.2 17.4 25.8 17.4 25.8 18.9 L31.4 35.3 H13.6 Z', p.body, out(p)) +
      pth('M18.6 22.6 H26.4 L27 24.9 H18 Z', p.trim, out(p, .6)) +
      pth('M13.6 35.3 H31.4 L30.8 32.9 H14.2 Z', p.body2, out(p, .6)) +
      ln('M19.4 19.6 C17.4 21.8 16.8 25 17.2 27.6', p.body2, 2.5) +
      ln('M25.6 19.6 C27.6 21.8 28.2 25 27.8 27.6', p.body2, 2.5) +
      rect(21.1, 16.2, 2.8, 2.9, .8, p.skin, '') +
      circ(22.5, 12.4, 4.9, p.skin, out(p)) +
      pth('M17.7 10.9 C18.4 6.6 26.6 6.6 27.3 10.9 C25 8.4 20 8.4 17.7 10.9 Z', p.hair, '') +
      ell(22.5, 7.1, 7.3, 1.7, p.trim2, out(p, .8)) +
      pth('M18.6 7 C18.6 4.4 20.3 3.2 22.5 3.2 C24.7 3.2 26.4 4.4 26.4 7 Z', p.trim2, out(p, .8)) +
      ln('M18.9 5.6 C20.4 4.7 24.6 4.7 26.1 5.6', p.trim, .7);
  }

  /* rook: the lighthouse — bands, gallery, lantern and two beams */
  function alexR(p) {
    return base(p) +
      pth('M19.6 7.4 L9.4 4 L9.4 10.8 Z', p.trim2, ' opacity=".36"') +
      pth('M25.4 7.4 L35.6 4 L35.6 10.8 Z', p.trim2, ' opacity=".36"') +
      pth('M17.9 35.3 L19.7 12.2 H25.3 L27.1 35.3 Z', p.body, out(p)) +
      pth('M18.9 20.6 H26.1 L26.4 24.2 H18.6 Z', p.trim, out(p, .7)) +
      pth('M18.1 28.6 H26.9 L27.2 32.2 H17.8 Z', p.trim, out(p, .7)) +
      pth('M21.1 35.3 V31.7 C21.1 30.4 23.9 30.4 23.9 31.7 V35.3 Z', p.body3, out(p, .7)) +
      rect(16.2, 9.4, 12.6, 2.9, 1, p.body2, out(p)) +
      ln('M17.6 9.5 V12.2 M22.5 9.5 V12.2 M27.4 9.5 V12.2', p.ln, .6) +
      rect(19.5, 5.6, 6, 3.9, .6, p.trim2, out(p, .8)) +
      ln('M22.5 5.7 V9.4', p.ln, .6) +
      pth('M19.7 5.6 L22.5 2.6 L25.3 5.6 Z', p.trim, out(p, .8)) +
      circ(22.5, 7.6, 1.1, p.white, ' opacity=".9"');
  }

  /* bishop: Stanley bridge — deck, steel arch, two little towers */
  function alexB(p) {
    return base(p) +
      rect(13.9, 29.2, 3.8, 6.4, .6, p.body2, out(p)) +
      rect(26.8, 29.2, 3.8, 6.4, .6, p.body2, out(p)) +
      pth('M12.6 26.6 C14.8 15.2 30.2 15.2 32.4 26.6 L29.6 26.6 C27.8 18.4 17.2 18.4 15.4 26.6 Z', p.body, out(p)) +
      ln('M15.9 24.4 C18 19.8 27 19.8 29.1 24.4', p.ln, .6, ' opacity=".4"') +
      rect(10.2, 26.2, 24.6, 3, .8, p.body, out(p)) +
      ln('M10.4 27.7 H34.6', p.ln, .5, ' opacity=".3"') +
      ln('M11.8 26.1 V23.4 M14.2 26.1 V23.4 M17 26.1 V23.4 M28 26.1 V23.4 M30.8 26.1 V23.4 M33.2 26.1 V23.4', p.ln, .7) +
      ln('M11.5 23.5 H17.2 M27.8 23.5 H33.5', p.body2, 1.4) +
      rect(10.6, 19.4, 3.4, 7, .6, p.body2, out(p)) +
      rect(31, 19.4, 3.4, 7, .6, p.body2, out(p)) +
      pth('M10.4 19.5 L12.3 16.7 L14.2 19.5 Z', p.trim2, out(p, .8)) +
      pth('M30.8 19.5 L32.7 16.7 L34.6 19.5 Z', p.trim2, out(p, .8)) +
      circ(12.3, 18.4, 1, p.trim2, out(p, .6)) +
      circ(32.7, 18.4, 1, p.trim2, out(p, .6)) +
      ln('M15.6 33.4 C18 32 20 34.6 22.4 33.2 C24.8 31.8 26.8 34.4 29.2 33', p.trim, 1.2, ' opacity=".5"');
  }

  /* knight: a sea-horse — horse head, fin crest, scaled neck */
  function alexN(p) {
    return base(p) +
      pth('M15.6 35.2 C15.9 30.4 17.7 26.6 20.5 24 C21.3 23.3 21.7 22.3 21.5 21.2 L20.4 17.1 C20.1 15.6 21.3 14.8 22.6 15.5 L24.7 16.8 L26.9 13.5 C27.6 12.5 28.8 12.7 29.1 13.9 L30.5 20 C31.2 23.1 30.5 26.3 28.5 28.5 C26.5 30.7 24.9 32.8 24.5 35.2 Z', p.body, out(p)) +
      pth('M26.9 13.5 L27.6 9.6 L29.9 12.2 Z', p.body, out(p)) +
      ln('M22.6 16.4 C21 18.2 19.8 20.4 19 22.8 C18.2 25.2 17.6 27.8 17.4 30.4', p.trim, 3.2) +
      ln('M22.6 16.4 C21.4 18.6 20.4 21 19.8 23.6', p.trim2, 1, ' opacity=".55"') +
      ln('M24.2 21.6 C25.4 23.2 26.6 24.6 28 25.6', p.ln, .6, ' opacity=".35"') +
      ln('M27.4 19.6 L29.6 19.2', p.trim2, 1.2) +
      circ(26.2, 18.5, .9, p.ink) +
      circ(29.4, 20.2, .55, p.ink) +
      ln('M24.9 32.2 C26 33.4 27.6 33.8 28.8 33', p.trim2, 1.2, ' opacity=".7"');
  }

  /* pawn: the sailor — cap with a pompom, striped jersey */
  function alexP(p) {
    return base(p, 41.4) +
      ln('M19.7 20.8 C17.9 22.8 17.3 25.6 17.7 28.6', p.body2, 2.4) +
      ln('M25.3 20.8 C27.1 22.8 27.7 25.6 27.3 28.6', p.body2, 2.4) +
      pth('M18.7 20 H26.3 L28.3 33.6 H16.7 Z', p.white, out(p)) +
      ln('M17.7 23.8 H27.3 M17.2 27.2 H27.8 M16.9 30.6 H28.1', p.trim, 1.7) +
      pth('M20 20.2 L22.5 23.6 L25 20.2', '', ' fill="none" stroke="' + p.trim + '" stroke-width="1.5" stroke-linejoin="round"') +
      rect(21.1, 16.4, 2.8, 2.9, .8, p.skin, '') +
      circ(22.5, 14.2, 4.3, p.skin, out(p)) +
      pth('M17.8 12.7 C17.8 9.4 19.9 7.6 22.5 7.6 C25.1 7.6 27.2 9.4 27.2 12.7 Z', p.white, out(p)) +
      rect(16.7, 12.2, 11.6, 2.1, 1, p.trim, out(p, .7)) +
      circ(22.5, 6.9, 1.2, p.trim2, out(p, .6));
  }

  /* ============================================================== القاهرة */
  /* king: a formal suit, tie and a small gold crown */
  function caiK(p) {
    return base(p) +
      pth('M16.6 20.4 C14.6 23 14.3 27.6 15.2 31.6 L17.9 31 C17 27.4 17.2 23.4 18.7 20.9 Z', p.suit, out(p)) +
      pth('M28.4 20.4 C30.4 23 30.7 27.6 29.8 31.6 L27.1 31 C28 27.4 27.8 23.4 26.3 20.9 Z', p.suit, out(p)) +
      pth('M16.4 19.9 C16.4 18.1 19 17 22.5 17 C26 17 28.6 18.1 28.6 19.9 L30 35.3 H15 Z', p.suit, out(p)) +
      pth('M20.2 17.3 L22.5 25.6 L24.8 17.3 Z', p.white, out(p, .7)) +
      pth('M20.2 17.3 L22.5 25.6 L19.4 21.4 Z', p.suit2, out(p, .6)) +
      pth('M24.8 17.3 L22.5 25.6 L25.6 21.4 Z', p.suit2, out(p, .6)) +
      pth('M21.9 17.9 H23.1 L23.7 19.7 L22.5 27.2 L21.3 19.7 Z', p.trim, out(p, .6)) +
      rect(17.2, 21.8, 2.4, 1.5, .3, p.trim2, ' opacity=".9"') +
      circ(22.5, 30.4, .8, p.trim2) +
      circ(22.5, 12.7, 4.9, p.skin, out(p)) +
      pth('M17.6 11.8 C17.6 7 19.9 5.2 22.5 5.2 C25.1 5.2 27.4 7 27.4 11.8 C26.3 9.5 24.9 8.5 22.5 8.5 C20.1 8.5 18.7 9.5 17.6 11.8 Z', p.hair, out(p, .8)) +
      pth('M18.3 5.7 L19.5 2.2 L22.5 4.3 L25.5 2.2 L26.7 5.7 Z', p.trim2, out(p, .8)) +
      circ(19.5, 2.4, .7, p.trim2) + circ(22.5, 3.7, .7, p.trim2) + circ(25.5, 2.4, .7, p.trim2);
  }

  /* queen: an evening dress, a wrap over the shoulders, a tiara */
  function caiQ(p) {
    return base(p) +
      pth('M16.6 13.6 C16 7.6 18.6 5.4 22.5 5.4 C26.4 5.4 29 7.6 28.4 13.6 C28.4 16.4 27 18 25.2 18 H19.8 C18 18 16.6 16.4 16.6 13.6 Z', p.hair, out(p)) +
      pth('M19 18.4 C19 17.2 26 17.2 26 18.4 L31.2 35.3 H13.8 Z', p.body, out(p)) +
      pth('M18.4 18.6 C20.4 21.4 24.6 21.4 26.6 18.6 L27.6 21.4 C24.6 24.4 20.4 24.4 17.4 21.4 Z', p.suit2, out(p, .7)) +
      ln('M22.5 26.4 V35.2', p.body3, 1, ' opacity=".5"') +
      ln('M19.2 19.4 C17.4 21.6 16.8 24.6 17.2 27.2', p.body2, 2.4) +
      ln('M25.8 19.4 C27.6 21.6 28.2 24.6 27.8 27.2', p.body2, 2.4) +
      rect(21.1, 15.8, 2.8, 2.9, .8, p.skin, '') +
      circ(22.5, 12, 4.8, p.skin, out(p)) +
      circ(22.5, 5.9, 2.5, p.hair, out(p, .8)) +
      pth('M18.9 8.7 L20.2 6.2 L22.5 7.8 L24.8 6.2 L26.1 8.7 Z', p.trim2, out(p, .7)) +
      circ(17.7, 13.2, .8, p.trim2) + circ(27.3, 13.2, .8, p.trim2);
  }

  /* rook: Cairo Tower — the lattice shaft and the flared lotus crown */
  function caiR(p) {
    return base(p) +
      circ(22.5, 9.4, 8, p.trim2, ' opacity=".14"') +
      rect(21.8, 2.4, 1.4, 5.2, .6, p.trim2, out(p, .6)) +
      pth('M17.2 13.9 C18.2 9.2 26.8 9.2 27.8 13.9 Z', p.body2, out(p)) +
      rect(16.4, 13.2, 12.2, 2.4, 1, p.body, out(p)) +
      pth('M19.1 35.3 L20.3 15.6 H24.7 L25.9 35.3 Z', p.body, out(p)) +
      ln('M20 20 H25 M19.8 24 H25.2 M19.6 28 H25.4 M19.4 32 H25.6', p.ln, .5, ' opacity=".45"') +
      ln('M21.2 15.6 L19.9 35.3 M23.8 15.6 L25.1 35.3', p.ln, .45, ' opacity=".3"') +
      ln('M20.3 15.6 L25.9 35.3 M24.7 15.6 L19.1 35.3', p.ln, .4, ' opacity=".18"') +
      rect(17.6, 33.4, 9.8, 1.9, .6, p.body2, out(p, .8)) +
      ln('M19.4 13.2 V15.4 M22.5 13.2 V15.4 M25.6 13.2 V15.4', p.ln, .5, ' opacity=".4"');
  }

  /* bishop: a city block — lit windows, roof tanks, an aerial */
  function caiB(p) {
    var s = base(p) +
      rect(14.6, 9.4, 15.8, 25.9, 1, p.body, out(p)) +
      rect(14, 7.6, 17, 2.4, .6, p.body2, out(p)) +
      ln('M22.5 7.7 V4.4', p.ln, 1) + circ(22.5, 4, .9, p.trim2, out(p, .5)) +
      rect(16.6, 4.9, 3.2, 2.7, .4, p.body3, out(p, .5)) +
      rect(25.2, 5.4, 2.8, 2.2, .4, p.body3, out(p, .5)) +
      rect(15.6, 10.8, 1.2, 3.4, .4, p.trim2, ' opacity=".45"');
    var rows = [12.2, 16.3, 20.4, 24.5, 28.6], cols = [16.6, 20.4, 24.2], i, j;
    for (i = 0; i < rows.length; i++) {
      for (j = 0; j < cols.length; j++) {
        s += rect(cols[j], rows[i], 2.6, 2.4, .3, p.trim2, ' opacity="' + ((i + j) % 3 === 0 ? '0.95' : '0.6') + '"');
      }
    }
    return s + rect(21, 31.2, 3.2, 4.1, .4, p.body3, out(p, .6));
  }

  /* knight: a standing horse — saddle, bridle, tail */
  function caiN(p) {
    return base(p) +
      ln('M14.4 24.4 C11.4 25.4 10.2 28.6 11 32', p.body2, 2.2) +
      ln('M17.8 29.4 L16.8 35.2 M21 29.8 L20.6 35.2 M26.6 29.6 L27.4 35.2 M29.6 29 L30.8 35.2', p.body, 2.6) +
      pth('M14 26.6 C14 23.4 17 21.8 21 21.8 C24.6 21.8 27.4 23 29 25 L30.4 27.6 C27.6 29.6 24 30.2 20 29.8 C16.4 29.4 14 28.6 14 26.6 Z', p.body, out(p)) +
      pth('M27.4 24.6 L30.2 15.8 C30.6 14.2 31.8 13.6 33 14.4 L34.2 15.4 L36.4 15 C37.4 14.8 37.8 16 37 16.8 L34.4 19.4 C33.8 20 33.4 20.8 33.4 21.6 L33.2 27.2 Z', p.body, out(p)) +
      pth('M31 14.6 L31.4 11.4 L33.4 13.6 Z', p.body, out(p)) +
      ln('M30.4 15.4 C29.2 17.8 28.6 20.4 28.6 23', p.body3, 1.6) +
      rect(19.4, 22.2, 6, 2.6, .6, p.trim, out(p, .8)) +
      ln('M32.4 16.6 C33.4 16.2 34.6 16.4 35.2 17.2', p.ln, .7) +
      circ(34, 16.8, .8, p.ink);
  }

  /* pawn: a city kid — t-shirt, trousers, a small cap of hair */
  function caiP(p) {
    return base(p, 41.4) +
      rect(18.8, 29.4, 3.2, 6.8, .6, p.suit2, out(p, .8)) +
      rect(23, 29.4, 3.2, 6.8, .6, p.suit2, out(p, .8)) +
      pth('M18 19.8 H27 L28.4 30.4 H16.6 Z', p.body, out(p)) +
      ln('M20.4 20 L22.5 22.9 L24.6 20', p.ln, .9) +
      ln('M19.4 20.4 C17.6 22.4 17.2 25.4 17.6 28.2', p.skin, 2.2) +
      ln('M25.6 20.4 C27.4 22.4 27.8 25.4 27.4 28.2', p.skin, 2.2) +
      rect(21.1, 16.2, 2.8, 2.9, .8, p.skin, '') +
      circ(22.5, 14, 4.3, p.skin, out(p)) +
      pth('M18.1 12.7 C18.1 9.4 20 7.8 22.5 7.8 C25 7.8 26.9 9.4 26.9 12.7 C26 10.6 24.6 9.8 22.5 9.8 C20.4 9.8 19 10.6 18.1 12.7 Z', p.hair, out(p, .8)) +
      rect(20, 23.2, 5, 2, .4, p.trim2, ' opacity=".75"');
  }

  /* =============================================================== الجيزة */
  /* king: a pharaoh — nemes headdress, usekh collar, crook and flail */
  function gizK(p) {
    return base(p) +
      ln('M13.4 24.4 C11.8 24.4 11 25.8 11.4 27.2 C11.8 28.6 13.4 28.8 14.2 27.8', p.gold, 1.7) +
      ln('M13.4 24.6 V32.4', p.gold, 1.7) +
      ln('M31.6 24.6 V32.4', p.gold, 1.7) +
      ln('M31.6 24.6 C33.2 24.8 34 26.2 33.6 27.6', p.gold, 1.7) +
      pth('M16.4 24.6 H28.6 L29.6 35.3 H15.4 Z', p.white, out(p)) +
      ln('M17.4 27.4 H27.6 M17 30.4 H28 M16.6 33.4 H28.4', p.body3, .8, ' opacity=".55"') +
      pth('M15.4 21.6 C17.6 25.8 27.4 25.8 29.6 21.6 L30.6 24.6 C27.4 29.4 17.6 29.4 14.4 24.6 Z', p.gold, out(p)) +
      ln('M15.9 23.4 C18.2 27.2 26.8 27.2 29.1 23.4', p.gold2, .8) +
      pth('M15.2 13 C15.2 6.6 18.4 3.2 22.5 3.2 C26.6 3.2 29.8 6.6 29.8 13 L31.6 20.6 C29.4 21.6 27.2 21.6 25.8 20.4 L25.2 12.8 H19.8 L19.2 20.4 C17.8 21.6 15.6 21.6 13.4 20.6 Z', p.lapis, out(p)) +
      ln('M16.6 8.6 C18.4 10.8 26.6 10.8 28.4 8.6 M15.8 12.4 C18 14.8 27 14.8 29.2 12.4 M15 16.8 C17.6 19.2 27.4 19.2 30 16.8', p.gold, .9, ' opacity=".75"') +
      pth('M19.6 12.6 C19.6 9.4 20.9 8 22.5 8 C24.1 8 25.4 9.4 25.4 12.6 L25.4 15.6 C25.4 17.8 24.2 19 22.5 19 C20.8 19 19.6 17.8 19.6 15.6 Z', p.skin, out(p, .8)) +
      ln('M20.6 12.4 H24.4', p.ink, .9) +
      pth('M21.2 18.6 H23.8 L23.4 23 H21.6 Z', p.lapis2, out(p, .7)) +
      ln('M21.4 20.4 H23.6 M21.4 21.8 H23.6', p.gold, .5);
  }

  /* queen: the Nefertiti bust — the tall blue crown over a long neck */
  function gizQ(p) {
    return base(p) +
      pth('M13.6 35.3 C13.6 28.6 17.6 24.6 22.5 24.6 C27.4 24.6 31.4 28.6 31.4 35.3 Z', p.white, out(p)) +
      pth('M17.4 27.6 C19 30.8 26 30.8 27.6 27.6 L28.6 29.8 C26 33.8 19 33.8 16.4 29.8 Z', p.gold, out(p, .8)) +
      circ(22.5, 31.6, 1.1, p.lapis) +
      pth('M19.6 20 H25.4 L24.8 25.2 H20.2 Z', p.skin2, out(p, .8)) +
      pth('M18.8 11.8 C18.8 8.6 20.4 6.9 22.5 6.9 C24.6 6.9 26.2 8.6 26.2 11.8 L26.2 16.6 C26.2 19.4 24.6 20.8 22.5 20.8 C20.4 20.8 18.8 19.4 18.8 16.6 Z', p.skin, out(p)) +
      ln('M20.4 12.8 H24.6', p.ink, 1) +
      pth('M17.6 11.6 L18.6 3.4 H26.4 L27.4 11.6 Z', p.lapis, out(p)) +
      rect(17.4, 9.6, 10.2, 2.4, .6, p.gold, out(p, .8)) +
      ln('M19.4 4.8 V9.4 M22.5 4.4 V9.4 M25.6 4.8 V9.4', p.lapis2, .8, ' opacity=".65"') +
      pth('M22.5 8.4 L23.4 10.4 L22.5 11.6 L21.6 10.4 Z', p.trim, out(p, .5));
  }

  /* rook: a pyramid — shaded face, gold capstone */
  function gizR(p) {
    return base(p) +
      pth('M11 35.3 L18.8 23.4 L26.6 35.3 Z', p.gold2, ' opacity=".42"') +
      pth('M22.5 6.4 L34.8 35.3 H10.2 Z', p.gold, out(p)) +
      pth('M22.5 6.4 L34.8 35.3 H22.5 Z', p.gold2, ' opacity=".45"') +
      pth('M22.5 6.4 L26.6 15.8 H18.4 Z', p.white, out(p, .8)) +
      ln('M22.5 6.8 V35.2', p.ln, .5, ' opacity=".3"') +
      ln('M14.4 28.6 H30.6 M17.4 21.6 H27.6', p.ln, .45, ' opacity=".18"');
  }

  /* bishop: the Sphinx — lion body, nemes head, front paws */
  function gizB(p) {
    return base(p) +
      pth('M12.6 35.3 C12.6 31.4 15.6 29.2 19.6 29.2 H29.6 C32.4 29.2 34 30.6 34 32.2 C34 34 32.4 35.3 30 35.3 Z', p.gold, out(p)) +
      rect(28.6, 31.2, 6.4, 4.1, .7, p.gold2, out(p)) +
      ln('M31 33.4 V35.1 M32.6 33.4 V35.1 M34.2 33.4 V35.1', p.ln, .5) +
      ln('M13 31.6 C10.6 32.4 9.8 34 10.2 35.2', p.gold2, 1.8) +
      pth('M22.4 29.2 L21.6 17.6 C21.6 13.4 24 10.8 27 10.8 C30 10.8 32.4 13.4 32.4 17.6 L31.4 29.2 Z', p.lapis, out(p)) +
      ln('M22.4 15.4 C24.4 17.6 29.6 17.6 31.6 15.4 M21.9 20 C24.4 22.6 29.6 22.6 32 20 M21.7 24.8 C24.4 27.2 29.6 27.2 32 24.8', p.gold, .8, ' opacity=".75"') +
      pth('M24.6 17.6 C24.6 15 26 13.8 27.4 13.8 C28.8 13.8 30.2 15 30.2 17.6 L30.2 21 C30.2 23 28.9 24 27.4 24 C25.9 24 24.6 23 24.6 21 Z', p.skin, out(p, .7)) +
      ln('M25.4 17.6 H29.4', p.ink, .8) +
      rect(26.2, 23.4, 2, 2.6, .4, p.lapis2, out(p, .5));
  }

  /* knight: a rearing horse with a decorated blanket */
  function gizN(p) {
    return base(p) +
      ln('M13.8 27.4 C11.2 28.8 10.4 31.4 11 33.6', p.gold2, 2) +
      ln('M15.8 30.4 L14.8 35.2 M19.6 31 L19.2 35.2', p.body, 2.4) +
      pth('M14.6 29.4 C13.6 25.6 15.6 21.6 19.4 19.6 C22.4 18 25.6 18.2 27.6 20 L29.4 23.4 C27 26.4 23 28.8 19 30.2 Z', p.body, out(p)) +
      pth('M26.4 20.6 L28.4 12.4 C28.8 10.8 30 10.2 31.2 11 L32.4 12 L34.6 11.4 C35.6 11.2 36 12.4 35.2 13.2 L32.6 15.8 C32 16.4 31.6 17.2 31.6 18 L31.4 24 Z', p.body, out(p)) +
      pth('M29.2 10.8 L29.6 7.6 L31.6 9.8 Z', p.body, out(p)) +
      circ(32.4, 13.4, .8, p.ink) +
      ln('M27.2 22.4 L31.6 27.6 M25.8 24 L29.2 29.4', p.body, 2.4) +
      ln('M30.8 28.6 L33.6 29.6 M28.8 30.4 L31.6 31.6', p.body2, 1.6) +
      pth('M18.6 20.4 C21.4 19 24.4 19.2 26.4 20.6 L27.6 23.6 C25 25.2 21.6 25.6 19 24.6 Z', p.trim, out(p, .8)) +
      ln('M19.6 24.4 L19 26.6 M21.4 25.2 L21 27.6 M23.4 25.6 L23.2 28', p.gold, .8);
  }

  /* pawn: a pharaoh's soldier — headband, spear, round shield, kilt */
  function gizP(p) {
    return base(p, 41.4) +
      ln('M31.4 8.2 V35.2', p.gold2, 1.4) +
      pth('M31.4 4.4 L32.6 8.4 H30.2 Z', p.gold, out(p, .6)) +
      circ(15.6, 25.6, 5.2, p.gold, out(p)) +
      circ(15.6, 25.6, 2, p.gold2, '') +
      pth('M18.8 25.6 H26.4 L28 33.6 H17.2 Z', p.white, out(p)) +
      ln('M19.4 28 H27 M18.6 30.6 H27.6', p.body3, .8, ' opacity=".55"') +
      pth('M19.4 20.4 H25.8 L26.4 26.6 H18.8 Z', p.skin, out(p)) +
      ln('M19.6 21 C17.6 22.4 16.6 24 16.2 25.6', p.skin, 2.2) +
      ln('M25.6 21 C27.8 22.6 29.6 24.4 31.2 26.6', p.skin, 2.2) +
      circ(22.5, 15.4, 4.2, p.skin, out(p)) +
      rect(18.2, 12.2, 8.6, 2.2, .8, p.lapis, out(p, .8)) +
      ln('M20.6 13.2 H24.4', p.gold, .7) +
      pth('M19 16.8 C20.2 18.2 24.8 18.2 26 16.8', p.hair, ' opacity=".45"');
  }

  /* ============================================================ الزجاجي */
  /* real glass: a translucent body, a bright rim, a lit streak inside */
  /* the shapes are cut, not smooth: flat facets, sharp corners, a lit rim */
  function glK(p) {
    return base(p) +
      pth('M21.2 2.2 H23.8 V5 H26.4 V7.6 H23.8 V10.4 H21.2 V7.6 H18.6 V5 H21.2 Z', p.body2, out(p, .9)) +
      pth('M16.6 17.8 L18.2 11.4 L20.8 14.8 L22.5 10.4 L24.2 14.8 L26.8 11.4 L28.4 17.8 Z', p.body, out(p, 1)) +
      pth('M16.6 17.8 H28.4 L27.4 21.2 H17.6 Z', p.body2, out(p, 1)) +
      pth('M17.6 21.2 H27.4 L29 35.3 H16 Z', p.body, out(p, 1.1)) +
      pth('M18.4 21.6 H21 L20 34.6 H17.6 Z', p.hi, ' opacity=".5"') +
      pth('M20.2 12.2 L21.4 14.6 L20.2 16.8 L19 14.6 Z', p.hi, ' opacity=".5"') +
      ln('M22.5 21.6 V34.6 M26.2 21.6 L27.4 34.6', p.deep, .9, ' opacity=".65"') +
      ln('M17.8 18.4 H27.2', p.hi, 1, ' opacity=".55"');
  }
  function glQ(p) {
    return base(p) +
      pth('M15.8 18.6 L17 11.8 L19.6 15.6 L22.5 9.4 L25.4 15.6 L28 11.8 L29.2 18.6 Z', p.body, out(p, 1)) +
      pth('M21.2 7.6 L22.5 9.4 L23.8 7.6 L22.5 6.2 Z', p.body2, out(p, .7)) +
      pth('M15.4 11.4 L17 11.8 L16.2 13.6 Z', p.body2, out(p, .7)) +
      pth('M29.6 11.4 L28 11.8 L28.8 13.6 Z', p.body2, out(p, .7)) +
      pth('M16 18.6 H29 L28 21.8 H17 Z', p.body2, out(p, 1)) +
      pth('M17 21.8 H28 L29.4 35.3 H15.6 Z', p.body, out(p, 1.1)) +
      pth('M17.8 22.2 H20.4 L19.4 34.6 H16.8 Z', p.hi, ' opacity=".5"') +
      ln('M22.5 22.2 V34.6 M26 22.2 L27.6 34.6', p.deep, .9, ' opacity=".6"') +
      ln('M17 19.2 H28', p.hi, 1, ' opacity=".55"');
  }
  function glR(p) {
    return base(p) +
      pth('M14.4 8.6 H18.2 V12.2 H20.6 V8.6 H24.4 V12.2 H26.8 V8.6 H30.6 V17.8 H14.4 Z', p.body, out(p, 1)) +
      pth('M17.4 17.8 H27.6 L26.4 21.4 H18.6 Z', p.body2, out(p, 1)) +
      pth('M18.6 21.4 H26.4 L28.2 35.3 H16.8 Z', p.body, out(p, 1.1)) +
      pth('M19.4 21.8 H21.4 L20.4 34.6 H18.2 Z', p.hi, ' opacity=".5"') +
      pth('M15 9.2 H17.6 V12 H15 Z', p.hi, ' opacity=".45"') +
      ln('M22.5 21.8 V34.6 M25.8 21.8 L27.2 34.6', p.deep, .9, ' opacity=".6"');
  }
  function glB(p) {
    return base(p) +
      pth('M22.5 3.2 L25.4 6.6 L22.5 10 L19.6 6.6 Z', p.body2, out(p, .9)) +
      pth('M22.5 10 L28.8 15.6 L27 21.4 H18 L16.2 15.6 Z', p.body, out(p, 1.1)) +
      pth('M18 21.4 H27 L26 24.4 H19 Z', p.body2, out(p, 1)) +
      pth('M19 24.4 H26 L28 35.3 H17 Z', p.body, out(p, 1.1)) +
      ln('M22.5 11.4 V20.6', p.deep, .9, ' opacity=".55"') +
      pth('M19.4 15.8 L20.8 12.6 L21.4 21 H19.8 Z', p.hi, ' opacity=".45"') +
      pth('M19.6 24.8 H21.6 L20.6 34.6 H18.8 Z', p.hi, ' opacity=".5"');
  }
  function glN(p) {
    return base(p) +
      pth('M15.6 35.2 C15.9 30.4 17.7 26.6 20.5 24 C21.3 23.3 21.7 22.3 21.5 21.2 L20.4 17.1 C20.1 15.6 21.3 14.8 22.6 15.5 L24.7 16.8 L26.9 13.5 C27.6 12.5 28.8 12.7 29.1 13.9 L30.5 20 C31.2 23.1 30.5 26.3 28.5 28.5 C26.5 30.7 24.9 32.8 24.5 35.2 Z', p.body, out(p, 1.1)) +
      pth('M26.9 13.5 L27.6 9.6 L29.9 12.2 Z', p.body, out(p, 1)) +
      pth('M18.6 22.6 C17.8 25.4 17.4 28.4 17.6 31.4 L19 31.4 C18.8 28.4 19.2 25.6 20 22.8 Z', p.hi, ' opacity=".5"') +
      ln('M21.4 20.2 L24.2 24.6 L24.4 30.6 L26.6 28.4 L28.6 24.4', p.deep, .9, ' opacity=".6"') +
      ln('M23 18 L25.6 21.6 L26.4 26.4', p.hi, .9, ' opacity=".5"') +
      circ(26.2, 18.5, .9, p.ink) + circ(29.4, 20.2, .55, p.ink);
  }
  function glP(p) {
    return base(p, 41.4) +
      pth('M18.8 10.2 H26.2 L27.9 14.4 L26.2 18.6 H18.8 L17.1 14.4 Z', p.body, out(p, 1.1)) +
      pth('M17.5 18.6 H27.5 L26.5 21.8 H18.5 Z', p.body2, out(p, 1)) +
      pth('M18.6 21.8 H26.4 L27.6 35.3 H17.4 Z', p.body, out(p, 1.1)) +
      pth('M20 12.4 L21.4 14.4 L20 16.6 L19 14.4 Z', p.hi, ' opacity=".55"') +
      pth('M19.4 22.4 H21.2 L20.2 34.6 H18.6 Z', p.hi, ' opacity=".5"') +
      ln('M22.5 22.4 V34.6', p.deep, .9, ' opacity=".6"');
  }

  /* --------------------------------------------------------------- sprite */
  var DEFS =
    '<linearGradient id="pzG-glw" x1="0.12" y1="0" x2="0.88" y2="1">' +
      '<stop offset="0" stop-color="#ffffff" stop-opacity=".97"/>' +
      '<stop offset=".34" stop-color="#eafaff" stop-opacity=".9"/>' +
      '<stop offset=".62" stop-color="#c4e7f7" stop-opacity=".84"/>' +
      '<stop offset="1" stop-color="#93cfe6" stop-opacity=".92"/>' +
    '</linearGradient>' +
    '<linearGradient id="pzG-glw2" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="#ffffff" stop-opacity="1"/>' +
      '<stop offset="1" stop-color="#d3eefa" stop-opacity=".9"/>' +
    '</linearGradient>' +
    '<linearGradient id="pzG-glw3" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#ffffff" stop-opacity=".96"/>' +
      '<stop offset="1" stop-color="#a9dcee" stop-opacity=".86"/>' +
    '</linearGradient>' +
    '<linearGradient id="pzG-glb" x1="0.12" y1="0" x2="0.88" y2="1">' +
      '<stop offset="0" stop-color="#63bede" stop-opacity=".92"/>' +
      '<stop offset=".34" stop-color="#1f6d90" stop-opacity=".9"/>' +
      '<stop offset=".68" stop-color="#0d3f58" stop-opacity=".93"/>' +
      '<stop offset="1" stop-color="#04141f" stop-opacity=".97"/>' +
    '</linearGradient>' +
    '<linearGradient id="pzG-glb2" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="#8ad8f0" stop-opacity=".9"/>' +
      '<stop offset="1" stop-color="#0a2a3b" stop-opacity=".95"/>' +
    '</linearGradient>' +
    '<linearGradient id="pzG-glb3" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#4fa6c8" stop-opacity=".9"/>' +
      '<stop offset="1" stop-color="#03121b" stop-opacity=".97"/>' +
    '</linearGradient>';

  var KEYS = ['K', 'Q', 'R', 'B', 'N', 'P'];
  function setOf(name, fns, pw, pb) {
    var s = '', i, k;
    for (i = 0; i < KEYS.length; i++) {
      k = KEYS[i];
      s += '<g id="pz-' + name + '-w' + k + '">' + fns[k](pw) + '</g>';
      s += '<g id="pz-' + name + '-b' + k + '">' + fns[k](pb) + '</g>';
    }
    return s;
  }
  var GROUPS =
    setOf('alex', { K: alexK, Q: alexQ, R: alexR, B: alexB, N: alexN, P: alexP }, ALEX_W, ALEX_B) +
    setOf('cairo', { K: caiK, Q: caiQ, R: caiR, B: caiB, N: caiN, P: caiP }, CAI_W, CAI_B) +
    setOf('giza', { K: gizK, Q: gizQ, R: gizR, B: gizB, N: gizN, P: gizP }, GIZ_W, GIZ_B) +
    setOf('glass', { K: glK, Q: glQ, R: glR, B: glB, N: glN, P: glP }, GL_W, GL_B);

  var LOOKS = ['alex', 'cairo', 'giza', 'glass'];

  function patchSprite() {
    var sprite = document.getElementById('pzSprite');
    if (!sprite) return false;
    var i, j, old;
    for (i = 0; i < LOOKS.length; i++) {
      old = sprite.querySelectorAll('g[id^="pz-' + LOOKS[i] + '-"]');
      for (j = old.length - 1; j >= 0; j--) old[j].parentNode.removeChild(old[j]);
    }
    var holder = document.createElement('div');
    holder.innerHTML = '<svg id="pzCityPacks" aria-hidden="true" focusable="false" ' +
      'style="position:absolute;width:0;height:0;overflow:hidden;pointer-events:none">' +
      '<defs>' + DEFS + '</defs>' + GROUPS + '</svg>';
    document.body.insertBefore(holder.firstChild, document.body.firstChild);
    return true;
  }
  if (!patchSprite()) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', patchSprite);
    else window.setTimeout(patchSprite, 0);
  }

  /* ============================================================ the scenes */
  function scene(id, inner) {
    return '<svg class="city-scene" id="' + id + '" viewBox="0 0 900 460" aria-hidden="true" focusable="false">' + inner + '</svg>';
  }
  function palmTree(x, y, sc) {
    var fronds = '', a, i, rad, len, ex, ey;
    var angles = [196, 214, 236, 258, 274, 292, 314, 336];
    for (i = 0; i < angles.length; i++) {
      a = angles[i];
      len = 26 + (i % 3) * 6;
      rad = a * Math.PI / 180;
      ex = Math.cos(rad) * len;
      ey = Math.sin(rad) * len * 0.55;
      fronds += '<path d="M0 0 C ' + (ex * 0.32).toFixed(1) + ' ' + (ey * 0.32 - 9).toFixed(1) + ' ' +
        (ex * 0.76).toFixed(1) + ' ' + (ey * 0.78 - 6).toFixed(1) + ' ' + ex.toFixed(1) + ' ' + ey.toFixed(1) + '"/>';
    }
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + sc + ')">' +
      '<path d="M0 0 C -5 -26 -4 -48 0 -70" fill="none" stroke="#6b4a2c" stroke-width="5" stroke-linecap="round"/>' +
      '<g transform="translate(0 -70)" fill="none" stroke="#1f6b48" stroke-width="3" stroke-linecap="round">' + fronds + '</g>' +
      '<circle cx="-1" cy="-64" r="3.4" fill="#8a6231"/>' +
      '<circle cx="3" cy="-58" r="2.8" fill="#8a6231"/></g>';
  }

  /* ---- إسكندرية: البحر, ستانلي, and a yellow taxi on the corniche ---- */
  function alexScene() {
    var s = '<defs>' +
      '<linearGradient id="cgAlexSky" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="0" stop-color="#7ec9e4"/><stop offset=".55" stop-color="#c6e8f1"/>' +
        '<stop offset="1" stop-color="#f7e7c9"/></linearGradient>' +
      '<linearGradient id="cgAlexSea" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="0" stop-color="#3197b1"/><stop offset=".45" stop-color="#1d7b96"/>' +
        '<stop offset="1" stop-color="#0d5468"/></linearGradient>' +
      '</defs>';
    s += rect(0, 0, 900, 306, 0, 'url(#cgAlexSky)');
    s += circ(768, 82, 88, '#ffeaa6', ' opacity=".26"');
    s += circ(768, 82, 33, '#fff0bb', ' opacity=".92"');
    s += ell(170, 66, 68, 15, '#ffffff', ' opacity=".45"');
    s += ell(226, 58, 42, 12, '#ffffff', ' opacity=".36"');
    s += ell(560, 104, 54, 12, '#ffffff', ' opacity=".3"');
    s += ln('M118 148 q9 -8 18 0 q9 -8 18 0', '#ffffff', 2.2, ' opacity=".75"');
    s += ln('M262 122 q7 -7 14 0 q7 -7 14 0', '#ffffff', 2, ' opacity=".6"');
    s += ln('M640 158 q7 -7 14 0 q7 -7 14 0', '#ffffff', 2, ' opacity=".55"');
    /* the sea */
    s += rect(0, 300, 900, 160, 0, 'url(#cgAlexSea)');
    s += ln('M0 300 H900', '#ffffff', 1.4, ' opacity=".35"');
    var wy = [318, 334, 352, 372, 394], k, i;
    for (k = 0; k < wy.length; k++) {
      var d = 'M-20 ' + wy[k];
      for (i = 0; i < 10; i++) d += ' q24 ' + (i % 2 ? 7 : -7) + ' 48 0';
      s += ln(d, '#ffffff', 2.4, ' opacity="' + (0.24 - k * 0.03) + '"');
    }
    /* Stanley bridge: deck, steel arch, two towers */
    s += rect(424, 304, 476, 15, 2, '#f2e7cf', ' stroke="#c6b491" stroke-width="1.6"');
    s += ln('M424 311 H900', '#c6b491', 1, ' opacity=".6"');
    for (i = 0; i < 30; i++) s += ln('M' + (434 + i * 16) + ' 304 V296', '#f2e7cf', 1.8, ' opacity=".9"');
    s += ln('M430 295 H898', '#efe2c6', 2, ' opacity=".9"');
    s += rect(556, 248, 34, 58, 1, '#f4ead4', ' stroke="#c6b491" stroke-width="1.6"');
    s += rect(702, 248, 34, 58, 1, '#f4ead4', ' stroke="#c6b491" stroke-width="1.6"');
    s += pth('M556 249 C556 232 590 232 590 249 Z', '#f4ead4', ' stroke="#c6b491" stroke-width="1.6"');
    s += pth('M702 249 C702 232 736 232 736 249 Z', '#f4ead4', ' stroke="#c6b491" stroke-width="1.6"');
    s += ln('M573 232 V222 M719 232 V222', '#c6b491', 2.4);
    s += ln('M590 306 C616 222 676 222 702 306', '#f6ecd8', 15, ' opacity="1"');
    s += ln('M590 306 C616 222 676 222 702 306', '#cbb996', 4, ' opacity=".9"');
    s += ln('M590 306 C616 222 676 222 702 306', '#fdf7e6', 1.6, ' opacity=".8"');
    s += ln('M600 320 C620 330 640 320 660 330 C680 340 690 328 700 336', '#ffffff', 2, ' opacity=".22"');
    s += rect(0, 396, 900, 8, 0, '#4a4b4e');
    s += rect(0, 404, 900, 56, 0, '#191a1c');
    s += ln('M0 434 H900', '#e9e9e9', 3, ' stroke-dasharray="26 20" opacity=".5"');
    /* the yellow taxi */
    s += '<g transform="translate(150 396) scale(1.05)">' +
      pth('M2 27 H110 V35 C110 38 108 40 105 40 H7 C4 40 2 38 2 35 Z', '#f3c516', ' stroke="#1a1a1a" stroke-width="1.7" stroke-linejoin="round"') +
      pth('M22 27 L31 10 H81 L90 27 Z', '#f3c516', ' stroke="#1a1a1a" stroke-width="1.7" stroke-linejoin="round"') +
      pth('M34 25 L39 13 H54 V25 Z', '#26343d', ' stroke="#1a1a1a" stroke-width="1.2"') +
      pth('M58 25 V13 H77 L83 25 Z', '#26343d', ' stroke="#1a1a1a" stroke-width="1.2"') +
      rect(45, 3, 22, 6, 2, '#ffe066', ' stroke="#1a1a1a" stroke-width="1.3"') +
      rect(2, 33, 108, 2.4, 0, '#1a1a1a', ' opacity=".45"') +
      circ(26, 40, 7.4, '#141414') + circ(26, 40, 3, '#8f8f8f') +
      circ(86, 40, 7.4, '#141414') + circ(86, 40, 3, '#8f8f8f') +
      rect(103, 29, 6, 4, 1, '#fff6c8') +
      '</g>';
    s += palmTree(64, 400, 1.15);
    s += palmTree(836, 398, 1.0);
    s += palmTree(300, 404, 0.78);
    return s;
  }

  /* ---- القاهرة: Cairo Tower, the Nile, Qasr el-Nil bridge, city blocks ---- */
  function cairoScene() {
    var s = '<defs>' +
      '<linearGradient id="cgCaiSky" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="0" stop-color="#182742"/><stop offset=".5" stop-color="#3d4a69"/>' +
        '<stop offset="1" stop-color="#a9714f"/></linearGradient>' +
      '<linearGradient id="cgCaiNile" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="0" stop-color="#1c4a66"/><stop offset="1" stop-color="#0a2233"/></linearGradient>' +
      '</defs>';
    s += rect(0, 0, 900, 336, 0, 'url(#cgCaiSky)');
    s += circ(150, 74, 26, '#f8eecb', ' opacity=".9"');
    s += circ(150, 74, 58, '#f8eecb', ' opacity=".12"');
    var st = [[240, 40], [318, 96], [470, 52], [556, 118], [640, 34], [760, 88], [820, 130]];
    var i;
    for (i = 0; i < st.length; i++) s += circ(st[i][0], st[i][1], 1.8, '#ffffff', ' opacity=".6"');
    /* the city blocks with lit windows */
    var bl = [[40, 236, 74], [126, 208, 60], [200, 250, 66], [274, 194, 54], [338, 228, 62],
      [412, 262, 72], [492, 214, 56], [556, 240, 64], [628, 202, 52]];
    var b, x, y, w, wx, wy;
    for (b = 0; b < bl.length; b++) {
      x = bl[b][0]; y = bl[b][1]; w = bl[b][2];
      s += rect(x, y, w, 336 - y, 1.5, '#0d1826');
      for (wy = y + 14; wy < 324; wy += 19) {
        for (wx = x + 8; wx < x + w - 9; wx += 14) {
          if ((wx * 7 + wy * 3) % 41 < 26) s += rect(wx, wy, 5, 7, 1, '#ffd88a', ' opacity=".8"');
        }
      }
    }
    /* Cairo Tower */
    s += ell(704, 176, 62, 54, '#6fe0f2', ' opacity=".1"');
    s += pth('M690 336 L696 182 H712 L718 336 Z', '#1b2b3d', ' stroke="#5fe0f2" stroke-width="1.6"');
    for (i = 0; i < 8; i++) s += ln('M' + (696 - i * 0.9) + ' ' + (200 + i * 18) + ' H' + (712 + i * 0.9), '#5fe0f2', .9, ' opacity=".45"');
    s += ln('M696 182 L718 336 M712 182 L690 336', '#5fe0f2', .7, ' opacity=".3"');
    s += pth('M684 182 C688 158 720 158 724 182 Z', '#1b2b3d', ' stroke="#5fe0f2" stroke-width="1.6"');
    s += rect(682, 178, 44, 7, 3, '#1b2b3d', ' stroke="#5fe0f2" stroke-width="1.4"');
    s += rect(702, 138, 4, 42, 1, '#5fe0f2', ' opacity=".8"');
    s += circ(704, 134, 4, '#d8fbff', ' opacity=".9"');
    /* the Nile */
    s += rect(0, 336, 900, 124, 0, 'url(#cgCaiNile)');
    s += ln('M0 337 H900', '#8fd6ea', 1.2, ' opacity=".35"');
    for (i = 0; i < 16; i++) {
      s += rect(20 + i * 56, 348 + (i % 4) * 14, 30, 2, 1, '#9fe6f7', ' opacity=".14"');
    }
    /* Qasr el-Nil bridge with its lions */
    s += rect(0, 330, 470, 12, 1, '#22303c', ' stroke="#5fe0f2" stroke-width="1"');
    for (i = 0; i < 9; i++) {
      s += ln('M' + (26 + i * 52) + ' 330 V310', '#2b3d4c', 3) +
        circ(26 + i * 52, 307, 3.4, '#ffe6a6', ' opacity=".9"');
    }
    s += pth('M14 342 C14 330 22 324 30 324 C38 324 44 330 44 338 L44 342 Z', '#0d1620', '');
    s += pth('M18 324 C18 316 24 312 30 312 C36 312 40 316 40 322 Z', '#0d1620', '');
    s += pth('M410 342 C410 330 418 324 426 324 C434 324 440 330 440 338 L440 342 Z', '#0d1620', '');
    s += pth('M414 324 C414 316 420 312 426 312 C432 312 436 316 436 322 Z', '#0d1620', '');
    /* a felucca on the water */
    s += pth('M196 402 C210 414 244 414 258 402 Z', '#12222e', ' stroke="#5fe0f2" stroke-width="1.2"');
    s += pth('M228 402 L228 344 L206 402 Z', '#e8f6fb', ' opacity=".9"');
    s += pth('M232 402 L232 352 L252 402 Z', '#cfe8f2', ' opacity=".8"');
    s += ln('M228 344 V404', '#8fa8b4', 1.4);
    return s;
  }

  /* ---- الجيزة: the pyramids, the Sphinx and the Nile ---- */
  function gizaScene() {
    var s = '<defs>' +
      '<linearGradient id="cgGizSky" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="0" stop-color="#f9dca6"/><stop offset=".52" stop-color="#eebd7c"/>' +
        '<stop offset="1" stop-color="#dda362"/></linearGradient>' +
      '<linearGradient id="cgGizSand" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="0" stop-color="#e2bc7c"/><stop offset="1" stop-color="#c89a55"/></linearGradient>' +
      '</defs>';
    s += rect(0, 0, 900, 344, 0, 'url(#cgGizSky)');
    s += circ(742, 84, 96, '#fff3cf', ' opacity=".3"');
    s += circ(742, 84, 38, '#fff6dc', ' opacity=".95"');
    s += pth('M0 300 C120 274 240 292 360 280 C480 268 600 288 720 276 C800 268 860 276 900 272 V344 H0 Z', '#e8c58c', ' opacity=".65"');
    /* three pyramids */
    s += pth('M150 336 L262 148 L374 336 Z', '#d9ab63', ' stroke="#b98d47" stroke-width="1.6"');
    s += pth('M262 148 L374 336 H262 Z', '#c1934d', ' opacity=".85"');
    s += pth('M262 148 L282 180 H242 Z', '#f6e2b4', '');
    s += pth('M404 336 L486 208 L568 336 Z', '#d2a55f', ' stroke="#b98d47" stroke-width="1.4"');
    s += pth('M486 208 L568 336 H486 Z', '#bd8f49', ' opacity=".8"');
    s += pth('M486 208 L500 230 H472 Z', '#f6e2b4', '');
    s += pth('M586 336 L648 240 L710 336 Z', '#c99c57', ' stroke="#a97f3d" stroke-width="1.3"');
    s += pth('M648 240 L710 336 H648 Z', '#b2853f', ' opacity=".8"');
    /* the Sphinx, front paws out */
    s += pth('M120 344 C120 330 132 320 150 318 C168 316 196 316 214 322 C230 328 236 336 236 344 Z', '#8f6733', ' opacity=".9"');
    s += pth('M170 322 C170 300 180 288 194 288 C208 288 216 300 216 318 L216 322 Z', '#8f6733', ' opacity=".9"');
    s += pth('M182 300 C182 288 188 282 195 282 C202 282 207 288 207 296 Z', '#a97c40', '');
    /* sand and dunes */
    s += rect(0, 344, 900, 116, 0, 'url(#cgGizSand)');
    s += pth('M0 360 C140 342 260 372 400 356 C540 340 660 368 800 352 C850 346 880 350 900 348 V460 H0 Z', '#d7ac6a', ' opacity=".85"');
    s += pth('M0 404 C160 388 300 416 460 400 C620 384 760 410 900 394 V460 H0 Z', '#c79755', ' opacity=".8"');
    s += ln('M40 388 C160 372 280 396 420 382 C560 368 700 392 860 378', '#b4853f', 2, ' opacity=".35"');
    /* a camel walking the dune */
    s += '<g transform="translate(596 392) scale(.9)" fill="none" stroke="#7d5626" stroke-width="2.6" stroke-linecap="round">' +
      '<path d="M4 22 C10 12 22 10 30 14 C38 18 44 16 48 10"/>' +
      '<path d="M48 10 C50 4 54 2 56 6"/>' +
      '<path d="M8 24 L6 34 M16 24 L15 34 M34 24 L35 34 M42 22 L44 34"/>' +
      '<path d="M30 14 C30 20 28 24 24 26"/>' +
      '</g>';
    /* the Nile at the very bottom */
    s += rect(0, 428, 900, 32, 0, '#2f7391', ' opacity=".9"');
    s += ln('M0 429 H900', '#9fdcea', 1.2, ' opacity=".5"');
    var i;
    for (i = 0; i < 12; i++) s += rect(30 + i * 74, 438 + (i % 3) * 7, 34, 2, 1, '#c9f2ff', ' opacity=".28"');
    return s;
  }

  /* ---- الزجاجي: crystal shards and soft light ---- */
  function glassScene() {
    var s = '<defs>' +
      '<linearGradient id="cgGlSky" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="0" stop-color="#04121b"/><stop offset=".55" stop-color="#0b2534"/>' +
        '<stop offset="1" stop-color="#123a4a"/></linearGradient>' +
      '<radialGradient id="cgGlGlow" cx=".5" cy=".5" r=".5">' +
        '<stop offset="0" stop-color="#bff2ff" stop-opacity=".55"/>' +
        '<stop offset="1" stop-color="#bff2ff" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="cgGlBeam" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="0" stop-color="#9fe8ff" stop-opacity=".28"/>' +
        '<stop offset="1" stop-color="#9fe8ff" stop-opacity="0"/></linearGradient>' +
      '</defs>';
    s += rect(0, 0, 900, 460, 0, 'url(#cgGlSky)');
    s += circ(210, 120, 190, 'url(#cgGlGlow)', ' opacity=".7"');
    s += circ(700, 300, 230, 'url(#cgGlGlow)', ' opacity=".45"');
    s += circ(470, 60, 150, 'url(#cgGlGlow)', ' opacity=".35"');
    /* light beams */
    s += '<g opacity=".5"><path d="M120 0 L210 0 L360 460 L230 460 Z" fill="url(#cgGlBeam)"/>' +
      '<path d="M560 0 L610 0 L700 460 L620 460 Z" fill="url(#cgGlBeam)" opacity=".6"/></g>';
    /* crystal shards */
    s += pth('M300 460 L352 236 L392 300 L430 460 Z', '#bfeaff', ' opacity=".1"');
    s += pth('M352 236 L392 300 L372 460 L340 460 Z', '#e8f9ff', ' opacity=".08"');
    s += ln('M352 236 L392 300 L430 460 M352 236 L340 460', '#cdf2ff', 1.6, ' opacity=".45"');
    s += pth('M610 460 L652 282 L700 330 L744 460 Z', '#bfeaff', ' opacity=".11"');
    s += ln('M652 282 L700 330 L744 460 M652 282 L620 460', '#cdf2ff', 1.6, ' opacity=".4"');
    s += pth('M60 460 L96 356 L132 400 L160 460 Z', '#bfeaff', ' opacity=".09"');
    s += ln('M96 356 L132 400 L160 460', '#cdf2ff', 1.4, ' opacity=".35"');
    s += pth('M760 460 L790 372 L826 410 L846 460 Z', '#bfeaff', ' opacity=".1"');
    s += ln('M790 372 L826 410 L846 460', '#cdf2ff', 1.4, ' opacity=".35"');
    /* floating panes */
    s += '<g opacity=".22" stroke="#d8f6ff" stroke-width="1.4" fill="none">' +
      '<rect x="180" y="150" width="120" height="86" rx="6" transform="rotate(-9 240 193)"/>' +
      '<rect x="600" y="110" width="96" height="70" rx="6" transform="rotate(7 648 145)"/>' +
      '</g>';
    /* sparkles */
    var sp = [[240, 96, 9], [470, 190, 7], [660, 74, 6], [780, 210, 8], [130, 300, 6], [520, 330, 7]];
    var i, x, y, r;
    for (i = 0; i < sp.length; i++) {
      x = sp[i][0]; y = sp[i][1]; r = sp[i][2];
      s += pth('M' + x + ' ' + (y - r) + ' L' + (x + r * 0.3) + ' ' + y + ' L' + x + ' ' + (y + r) +
        ' L' + (x - r * 0.3) + ' ' + y + ' Z', '#e8fcff', ' opacity=".55"') +
        pth('M' + (x - r) + ' ' + y + ' L' + x + ' ' + (y - r * 0.3) + ' L' + (x + r) + ' ' + y +
        ' L' + x + ' ' + (y + r * 0.3) + ' Z', '#e8fcff', ' opacity=".45"');
    }
    /* the frosted floor */
    s += rect(0, 400, 900, 60, 0, '#0b2b3a', ' opacity=".55"');
    s += ln('M0 400 H900', '#bfeaff', 1.2, ' opacity=".3"');
    return s;
  }

  /* ======================================================= registration */
  var NAMES = {
    alex: { ar: 'إسكندرية', en: 'Alexandria' },
    cairo: { ar: 'القاهرة', en: 'Cairo' },
    giza: { ar: 'الجيزة', en: 'Giza' },
    glass: { ar: 'زجاجي بلوري', en: 'Crystal glass' }
  };
  var CITY = ['alex', 'cairo', 'giza', 'glass'];

  function isAr() {
    var l = 'ar';
    try { l = window.I18N ? I18N.getLang() : 'ar'; } catch (e) {}
    l = String(l);
    return l === 'eg' || l.indexOf('ar') === 0;
  }
  function pick(d) { return isAr() ? d.ar : d.en; }

  /* the four looks are part of the site, not shop items: mark them owned so
     progress.js never pulls them back to 'classic' on an old save */
  function ensureOwned() {
    try {
      var u = Store.get('unlocks');
      if (!u || typeof u !== 'object') u = {};
      var changed = false, i;
      for (i = 0; i < CITY.length; i++) if (!u[CITY[i]]) { u[CITY[i]] = true; changed = true; }
      if (changed) Store.set('unlocks', u);
    } catch (e) {}
  }

  /* readable names in the two theme grids, without touching i18n.js */
  function patchI18N() {
    if (!window.I18N || I18N.__cityPack) return;
    var orig = I18N.t;
    I18N.t = function (key, params) {
      var v = orig.call(I18N, key, params);
      if (v !== key) return v;
      var m = /^th\.(alex|cairo|giza|glass)$/.exec(key);
      if (!m) return v;
      if (m[1] === 'glass') return pick(NAMES.glass);
      return pick(NAMES[m[1]]);
    };
    I18N.__cityPack = true;
  }

  function hookApp() {
    if (!window.App) return false;
    var i;
    for (i = 0; i < CITY.length; i++) {
      if (App.boardThemes.indexOf(CITY[i]) < 0) App.boardThemes.push(CITY[i]);
      if (App.pieceThemes.indexOf(CITY[i]) < 0) App.pieceThemes.push(CITY[i]);
    }
    if (!App.__cityPack) {
      var innerApply = App.applyTheme;
      App.applyTheme = function () {
        ensureOwned();
        return innerApply.apply(App, arguments);
      };
      App.__cityPack = true;
    }
    return true;
  }

  /* --------------------------------------------------- the scene behind it */
  function mountScenes() {
    var deco = document.querySelector('.bg-deco');
    if (!deco) {
      deco = document.createElement('div');
      deco.className = 'bg-deco';
      deco.setAttribute('aria-hidden', 'true');
      document.body.insertBefore(deco, document.body.firstChild);
    }
    if (deco.querySelector('.city-scene')) return;
    var holder = document.createElement('div');
    holder.innerHTML =
      scene('cityAlex', alexScene()) + scene('cityCairo', cairoScene()) +
      scene('cityGiza', gizaScene()) + scene('cityGlass', glassScene());
    while (holder.firstChild) deco.appendChild(holder.firstChild);
  }

  /* --------------------------------------------------- settings: one card
     per city, and one tap sets the pieces, the ground and the scene */
  function miniBoard(k) {
    var cells = '', r, c;
    for (r = 0; r < 4; r++) for (c = 0; c < 4; c++) cells += '<i class="' + ((r + c) % 2 ? 'd' : 'l') + '"></i>';
    var set = [['K', 'w', 0, 0], ['R', 'b', 2, 1], ['P', 'w', 1, 2], ['N', 'b', 3, 3]];
    var pcs = set.map(function (pc) {
      return '<span class="pc pc-' + pc[1] + '" style="transform:translate(' + (pc[2] * 100) + '%,' + (pc[3] * 100) + '%)">' +
        '<svg viewBox="0 0 45 45" aria-hidden="true">' + ((window.PIECE_SVG && window.PIECE_SVG[pc[1] + pc[0]]) || '') + '</svg></span>';
    }).join('');
    return '<span class="cp-mini th-mini" data-board="' + k + '" data-pieces="' + k + '">' + cells + pcs + '</span>';
  }

  function injectSettings() {
    var page = document.querySelector('#view .page.settings');
    if (!page || page.querySelector('#cpRow')) return;
    var host = page.querySelector('.set-row[data-kind="board"]');
    if (!host || !host.parentNode) return;
    var cur = '';
    try { cur = Store.get('boardStyle') || ''; } catch (e) {}
    var row = document.createElement('div');
    row.className = 'set-row col cp-row';
    row.id = 'cpRow';
    row.innerHTML = '<div class="set-lab">' + pick({ ar: 'ثيمات المدن', en: 'City looks' }) + '</div>' +
      '<div class="cp-grid">' + CITY.map(function (k) {
        return '<button type="button" class="cp-card' + (cur === k ? ' on' : '') + '" data-city="' + k + '">' +
          miniBoard(k) + '<span class="cp-name">' + pick(NAMES[k]) + '</span></button>';
      }).join('') + '</div>' +
      '<div class="set-hint">' + pick({
        ar: 'كل ثيم بيغيّر القطع والأرض والخلفية مع بعض.',
        en: 'One tap changes the pieces, the ground and the scene together.'
      }) + '</div>';
    row.querySelectorAll('.cp-card').forEach(function (b) {
      b.addEventListener('click', function () {
        if (window.Sound) Sound.click();
        try { Store.patch({ boardStyle: b.dataset.city, pieceStyle: b.dataset.city }); } catch (e) {}
        if (window.App && App.applyTheme) App.applyTheme();
        if (window.App && App.render) App.render();
      });
    });
    host.parentNode.insertBefore(row, host);
  }

  var queued = false;
  function watchSettings() {
    if (!window.MutationObserver) return;
    new MutationObserver(function () {
      if (queued || document.getElementById('cpRow')) return;
      queued = true;
      var run = function () { queued = false; injectSettings(); };
      if (window.requestAnimationFrame) requestAnimationFrame(run); else setTimeout(run, 32);
    }).observe(document.body, { childList: true, subtree: true });
  }

  function applyLook(k) {
    if (CITY.indexOf(k) < 0) return;
    try { Store.patch({ boardStyle: k, pieceStyle: k }); } catch (e) {}
    if (window.App && App.applyTheme) App.applyTheme();
  }

  function boot() {
    ensureOwned();
    hookApp();
    mountScenes();
    injectSettings();
    watchSettings();
  }
  ensureOwned();
  hookApp();
  patchI18N();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  window.CITYPACKS = { looks: CITY, names: NAMES, apply: applyLook };
})();
