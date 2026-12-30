/* ============================================================================
   JOB PACKS (v45) — تسع «ثيمات مهن» كاملة: القطع + أرض الرقعة + خلفية المشهد.
   الفكرة: كل ثيم بيغيّر الشكل نفسه مش اللون — سيلويت مختلف لكل قطعة، وأرض
   جسم حقيقي (بلاط / أسفلت / خشب / رمل / مخمل)، وخلفية مشهد كامل ورا الصفحة.
   كل حاجة SVG وCSS مكتوبة بإيدنا جوه الملفين دول: مفيش صور ولا خطوط ولا نت.

   الملف بيحط جروبه في سبريت pieces.js (نفس الـ id اللي الـ <use> بيدوّر عليه)،
   وبيسجّل الأسماء في App.boardThemes و App.pieceThemes، وبيرسم المشاهد جوه
   .bg-deco. مابيلمسش أي ملف تاني غير السطور المسموح بيها في index.html وsw.js
   وسطور الأسماء في مصفوفة STYLES في js/pieces.js.
   ============================================================================ */
(function () {
  'use strict';

  var THEMES = ['jobdoc', 'jobteach', 'jobfire', 'jobmed', 'jobpolice',
                'jobpilot', 'jobdive', 'jobsail', 'joblove'];
  var KEYS = ['wK', 'wQ', 'wR', 'wB', 'wN', 'wP', 'bK', 'bQ', 'bR', 'bB', 'bN', 'bP'];

  var LABELS = {
    jobdoc:    { ar: 'دكاترة',   en: 'Doctors' },
    jobteach:  { ar: 'مدرسين',   en: 'Teachers' },
    jobfire:   { ar: 'مطافي',    en: 'Firefighters' },
    jobmed:    { ar: 'إسعاف',    en: 'Paramedics' },
    jobpolice: { ar: 'شرطة',     en: 'Police' },
    jobpilot:  { ar: 'طيارين',   en: 'Pilots' },
    jobdive:   { ar: 'غواصين',   en: 'Divers' },
    jobsail:   { ar: 'بحارة',    en: 'Sailors' },
    joblove:   { ar: 'مرتبطين',  en: 'Together' }
  };

  /* ------------------------------------------------------------------ svg */
  function A(d, f, s, w, op) {
    return '<path d="' + d + '" fill="' + (f || 'none') + '"' +
      (s ? ' stroke="' + s + '" stroke-width="' + (w == null ? 1 : w) +
        '" stroke-linejoin="round" stroke-linecap="round"' : '') +
      (op ? ' opacity="' + op + '"' : '') + '/>';
  }
  function RC(x, y, w, h, r, f, s, sw) {
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (r || 0) +
      '" fill="' + (f || 'none') + '"' + (s ? ' stroke="' + s + '" stroke-width="' + (sw == null ? 1 : sw) + '"' : '') + '/>';
  }
  function CI(cx, cy, r, f, s, sw) {
    return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + (f || 'none') + '"' +
      (s ? ' stroke="' + s + '" stroke-width="' + (sw == null ? 1 : sw) + '"' : '') + '/>';
  }
  function EL(cx, cy, rx, ry, f, s, sw, rot) {
    return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="' + (f || 'none') + '"' +
      (s ? ' stroke="' + s + '" stroke-width="' + (sw == null ? 1 : sw) + '"' : '') +
      (rot ? ' transform="rotate(' + rot + ' ' + cx + ' ' + cy + ')"' : '') + '/>';
  }
  function LN(x1, y1, x2, y2, s, w) {
    return A('M' + x1 + ' ' + y1 + 'L' + x2 + ' ' + y2, null, s, w == null ? 1 : w);
  }
  function G(tf, inner) { return '<g transform="' + tf + '">' + inner + '</g>'; }

  /* a plinth under every piece so the set sits on the square the same way */
  function base(c, w) {
    var k = w || 8.6;
    return EL(22.5, 39.9, k, 1.9, c.m2, c.ink, 0.85) + EL(22.5, 38.9, k - 1.2, 1.5, c.m, c.ink, 0.7);
  }

  /* the standing figure every job set is built from: coat, arms, head, hat,
     prop.  Each theme only supplies the parts that make it that job. */
  function armsDown(c) {
    return A('M16.4 26.4 C13.9 28.9 13.9 33.8 15.7 36.6 L18.8 35.4 C17.4 32.2 17.6 29 19 26.9 Z', c.m, c.ink, 0.85) +
           A('M28.6 26.4 C31.1 28.9 31.1 33.8 29.3 36.6 L26.2 35.4 C27.6 32.2 27.4 29 26 26.9 Z', c.m, c.ink, 0.85);
  }
  function head(c, y, r) { return CI(22.5, y, r || 4.9, c.skin, c.ink, 0.95); }
  function face(c, y) {
    var yy = y || 19.4;
    return CI(20.6, yy - 0.3, 0.62, c.ink) + CI(24.4, yy - 0.3, 0.62, c.ink) +
           A('M21.2 ' + (yy + 2.2) + ' C22 ' + (yy + 2.9) + ' 23 ' + (yy + 2.9) + ' 23.8 ' + (yy + 2.2), null, c.ink, 0.6);
  }
  function figure(c, o) {
    o = o || {};
    var s = base(c, o.bw);
    if (o.back) s += o.back(c);
    if (o.legs) s += o.legs(c);
    s += A(o.body || 'M16.2 37.6 C16.2 29.4 18.2 25 22.5 25 C26.8 25 28.8 29.4 28.8 37.6 Z', c.m, c.ink, 0.95);
    if (o.arms !== false) s += (o.arms || armsDown)(c);
    s += head(c, o.hy || 19.4, o.hr);
    if (o.face !== false) s += face(c, o.hy || 19.4);
    if (o.hair) s += o.hair(c);
    if (o.hat) s += o.hat(c);
    if (o.prop) s += o.prop(c);
    return s;
  }

  /* --------------------------------------------------------------- palettes */
  var PAL = {
    jobdoc: {
      w: { m: '#fbfdff', m2: '#dbe8f2', tr: '#8bb2ca', ac: '#1f7fa8', ac2: '#d93a3a', ink: '#22404f', met: '#adc0cd', skin: '#f0c8a0', hair: '#3a2b22' },
      b: { m: '#2f4f63', m2: '#1c3140', tr: '#6f9ab0', ac: '#4fc0e0', ac2: '#ff8a8a', ink: '#0a1a22', met: '#93a9b8', skin: '#b9825a', hair: '#140f0b' }
    },
    jobteach: {
      w: { m: '#fdfaf2', m2: '#e4d9c0', tr: '#8a6a3a', ac: '#2f6f4f', ac2: '#c85a2e', ink: '#3a2e20', met: '#bcb4a3', skin: '#f0c8a0', hair: '#2e2418' },
      b: { m: '#3d3831', m2: '#262220', tr: '#a08a5e', ac: '#5ba079', ac2: '#e08a5a', ink: '#100d0a', met: '#8e8779', skin: '#b9825a', hair: '#0c0906' }
    },
    jobfire: {
      w: { m: '#f2e3c2', m2: '#cbb089', tr: '#ffd23f', ac: '#e2542a', ac2: '#f7f7f2', ink: '#2b2318', met: '#a9b0b6', skin: '#f0c8a0', hair: '#2b1d12' },
      b: { m: '#35322d', m2: '#211f1c', tr: '#f5c93a', ac: '#ff8a45', ac2: '#e8e8e0', ink: '#0a0908', met: '#8f979e', skin: '#b9825a', hair: '#0c0906' }
    },
    jobmed: {
      w: { m: '#f7fbff', m2: '#d3e3ef', tr: '#2f8fbf', ac: '#d93a3a', ac2: '#ffd23f', ink: '#1f3a4a', met: '#a8bccb', skin: '#f0c8a0', hair: '#2e2418' },
      b: { m: '#27394a', m2: '#16222d', tr: '#5b90b5', ac: '#ff7a7a', ac2: '#ffd23f', ink: '#080f16', met: '#8fa6b5', skin: '#b9825a', hair: '#0c0906' }
    },
    jobpolice: {
      w: { m: '#eef4fb', m2: '#c6d6e6', tr: '#1f3f7a', ac: '#e8b13a', ac2: '#3f7fd0', ink: '#1a2740', met: '#bcc7d2', skin: '#f0c8a0', hair: '#2a2018' },
      b: { m: '#23304a', m2: '#141d2c', tr: '#7f9dc4', ac: '#f0c25a', ac2: '#5a9ae8', ink: '#070c14', met: '#8fa0b5', skin: '#b9825a', hair: '#0c0906' }
    },
    jobpilot: {
      w: { m: '#f4f9ff', m2: '#ccdcea', tr: '#1d3557', ac: '#d4a13c', ac2: '#2f8fbf', ink: '#1a2b40', met: '#b9c6d2', skin: '#f0c8a0', hair: '#2a2018' },
      b: { m: '#22304a', m2: '#131c2a', tr: '#86a3c6', ac: '#e8c15e', ac2: '#5ab0d8', ink: '#060b12', met: '#8fa0b5', skin: '#b9825a', hair: '#0c0906' }
    },
    jobdive: {
      w: { m: '#e8f4f8', m2: '#b6d4e0', tr: '#2f8fbf', ac: '#ff9f43', ac2: '#f7f7f2', ink: '#16323f', met: '#a8bccb', skin: '#f0c8a0', hair: '#2e2418' },
      b: { m: '#1f2d35', m2: '#121b21', tr: '#4a8aa0', ac: '#ff8f3a', ac2: '#dfeff5', ink: '#050c10', met: '#8fa6b5', skin: '#b9825a', hair: '#0c0906' }
    },
    jobsail: {
      w: { m: '#fbfcff', m2: '#d1dfee', tr: '#1f3f7a', ac: '#c33a3a', ac2: '#d9b25a', ink: '#1a2740', met: '#bcc7d2', skin: '#f0c8a0', hair: '#2a2018' },
      b: { m: '#26334a', m2: '#151e2c', tr: '#7f9dc4', ac: '#e06a6a', ac2: '#e8c46a', ink: '#070c14', met: '#8fa0b5', skin: '#b9825a', hair: '#0c0906' }
    },
    joblove: {
      w: { m: '#fffafb', m2: '#efd8de', tr: '#d98fa5', ac: '#c9405f', ac2: '#e0b85e', ink: '#4a2630', met: '#e8c15e', skin: '#f2cba6', hair: '#3a2418' },
      b: { m: '#2b2028', m2: '#1a1319', tr: '#d98fa5', ac: '#d1506d', ac2: '#e8c15e', ink: '#0d080b', met: '#e8c15e', skin: '#b9825a', hair: '#0c0906' }
    }
  };

  /* ==========================================================================
     the nine sets.  Every piece is a different silhouette from the classic
     set and from the other eight: a figure in that job's clothes, or the
     object that job is known by.  Same 45x45 box as the rest of the site.
     ========================================================================== */
  var SETS = {};

  /* ---------------------------------------------------------- 1) دكاترة */
  SETS.jobdoc = {
    /* doctor bust in a surgical cap */
    P: function (c) {
      return base(c, 7.2) +
        A('M16 37.8 C16.4 30.2 18.2 26.6 22.5 26.6 C26.8 26.6 28.6 30.2 29 37.8 Z', c.m, c.ink, 0.95) +
        A('M19.6 26.9 L22.5 30.6 L25.4 26.9', null, c.ink, 0.7) +
        A('M18.7 27.8 C18.5 32 21 33.6 22.5 34.4 C24 33.6 26.5 32 26.3 27.8', null, c.ac, 0.9) +
        CI(22.5, 34.6, 1.2, c.met, c.ink, 0.5) +
        head(c, 20.6, 4.7) + face(c, 20.6) +
        A('M18 19.9 C18 14.9 20 12.9 22.5 12.9 C25 12.9 27 14.9 27 19.9 Z', c.m, c.ink, 0.9) +
        A('M18.3 18.5 C20.6 19.7 24.4 19.7 26.7 18.5', null, c.ink, 0.55) +
        A('M22.5 14.7 v3.2 M20.9 16.3 h3.2', null, c.ac2, 1.05);
    },
    /* instrument trolley with a tray, drawers and two wheels */
    N: function (c) {
      return CI(15.6, 37.2, 2.5, c.m2, c.ink, 0.85) + CI(15.6, 37.2, 0.9, c.met, c.ink, 0.4) +
        CI(29.4, 37.2, 2.5, c.m2, c.ink, 0.85) + CI(29.4, 37.2, 0.9, c.met, c.ink, 0.4) +
        RC(14.6, 32.6, 2, 3.2, 0.6, c.met, c.ink, 0.7) + RC(28.4, 32.6, 2, 3.2, 0.6, c.met, c.ink, 0.7) +
        RC(12.4, 21.2, 20.2, 12.2, 1.6, c.m, c.ink, 0.95) +
        LN(12.6, 26.4, 32.4, 26.4, c.ink, 0.7) + LN(12.6, 30.8, 32.4, 30.8, c.ink, 0.7) +
        RC(20.6, 23.7, 3.8, 1.1, 0.5, c.met, c.ink, 0.45) +
        RC(20.6, 28.1, 3.8, 1.1, 0.5, c.met, c.ink, 0.45) +
        RC(20.6, 32.4, 3.8, 1.1, 0.5, c.met, c.ink, 0.45) +
        RC(11.4, 18.4, 22.2, 3, 1, c.met, c.ink, 0.85) +
        RC(13.6, 13.4, 3.4, 5, 0.9, c.m, c.ink, 0.6) + RC(13.9, 12.3, 2.8, 1.3, 0.45, c.ac, c.ink, 0.45) +
        LN(19.6, 17.8, 19.6, 12.6, c.met, 1.1) + LN(19.6, 12.6, 19.6, 11.2, c.met, 0.55) +
        RC(23.8, 13.6, 4.6, 4.6, 1, c.m2, c.ink, 0.6) +
        A('M26.1 14.6 v2.6 M24.8 15.9 h2.6', null, c.ac2, 0.9) +
        A('M33 22.4 C35.9 22.4 35.9 27 33 27', null, c.met, 1.2);
    },
    /* an X-ray film: ribs and spine on a dark plate */
    B: function (c) {
      var i, ribs = '';
      for (i = 0; i < 4; i++) {
        ribs += A('M17.6 ' + (17.4 + i * 3.4) + ' C13.6 ' + (19 + i * 3.4) + ' 12.4 ' + (23 + i * 3.4) + ' 15 ' + (24.6 + i * 3.4), null, c.m, 1.5, 0.95) +
                A('M27.4 ' + (17.4 + i * 3.4) + ' C31.4 ' + (19 + i * 3.4) + ' 32.6 ' + (23 + i * 3.4) + ' 30 ' + (24.6 + i * 3.4), null, c.m, 1.5, 0.95);
      }
      return base(c, 7.6) +
        RC(9.6, 7.4, 25.8, 30.4, 2, c.m2, c.ink, 0.95) +
        RC(11.6, 9.4, 21.8, 26.4, 1.2, null, c.tr, 0.6, 0.6) +
        A('M22.5 13.4 L22.5 31', null, c.m, 2.2, 0.95) +
        ribs +
        A('M22.5 31 L22.5 34.4', null, c.m, 1.6, 0.9) +
        A('M19.4 11.4 L25.6 11.4', null, c.ac, 1.6) +
        A('M13.6 32.6 L31.4 32.6', null, c.tr, 0.7, 0.7);
    },
    /* an IV drip stand: pole, bag, tube, wheeled feet */
    R: function (c) {
      return base(c, 7.8) +
        LN(22.5, 9, 22.5, 37.4, c.met, 1.7) +
        A('M22.5 9.2 C22.5 6.4 25.7 6.4 25.7 8.9', null, c.met, 1.4) +
        A('M17.4 11 C17.4 9 18.4 8.2 20 8.2 L29.2 8.2 C30.8 8.2 31.8 9 31.8 11 L31.8 20.6 C31.8 23 29.8 24 27.8 24 L21.4 24 C19.4 24 17.4 23 17.4 20.6 Z', c.m, c.ink, 0.9) +
        A('M18.2 15.6 L31 15.6 L31 20.4 C31 22.2 29.4 23.2 27.8 23.2 L21.4 23.2 C19.8 23.2 18.2 22.2 18.2 20.4 Z', c.ac, null, null, 0.75) +
        LN(20.6, 8.4, 20.6, 10.6, c.met, 0.8) + LN(28.6, 8.4, 28.6, 10.6, c.met, 0.8) +
        A('M24.2 10.8 v3.2 M22.6 12.4 h3.2', null, c.ac2, 1) +
        A('M24.6 24 C24.6 29.2 19.4 28.8 19.4 34.6', null, c.ac, 0.9) +
        CI(19.4, 31.2, 1.2, c.met, c.ink, 0.5);
    },
    /* the nurse: cap with a cross, clipboard in front */
    Q: function (c) {
      return figure(c, {
        bw: 8.2,
        body: 'M15.6 37.8 C15.6 30 17.6 25.2 22.5 25.2 C27.4 25.2 29.4 30 29.4 37.8 Z',
        hair: function (c) {
          return A('M17.5 19.8 C17.5 13.6 20 11.7 22.5 11.7 C25 11.7 27.5 13.6 27.5 19.8 C26.2 16.4 24.6 15.3 22.5 15.3 C20.4 15.3 18.8 16.4 17.5 19.8 Z', c.hair, c.ink, 0.6);
        },
        arms: function (c) {
          return A('M16.4 26.6 C14 29.2 14.1 33.8 15.9 36.6 L18.9 35.2 C17.5 32 17.6 29 19 27.1 Z', c.m, c.ink, 0.85) +
            A('M28.6 26.8 C31 28.4 31.4 30.6 30.6 32.6 L27.6 32 C28.2 30.4 28.1 28.8 27.4 27.2 Z', c.m, c.ink, 0.85);
        },
        hy: 19.7,
        hat: function (c) {
          return RC(18.2, 9.4, 8.6, 3.8, 1.3, c.m, c.ink, 0.85) +
            A('M22.5 10.2 v2.2 M21.4 11.3 h2.2', null, c.ac2, 0.9);
        },
        prop: function (c) {
          return RC(24.6, 26.4, 8.4, 10.2, 1.1, c.m2, c.ink, 0.85) +
            RC(27.4, 25.4, 3, 1.9, 0.6, c.met, c.ink, 0.55) +
            LN(26.4, 30.4, 31.2, 30.4, c.ink, 0.5) + LN(26.4, 32.8, 31.2, 32.8, c.ink, 0.5) +
            LN(26.4, 35, 29.6, 35, c.ink, 0.5);
        }
      });
    },
    /* the senior doctor: head mirror, long coat, clipboard held up */
    K: function (c) {
      return figure(c, {
        bw: 8.8,
        body: 'M15.2 37.8 C15.2 29 17.4 22.8 22.5 22.8 C27.6 22.8 29.8 29 29.8 37.8 Z',
        hair: function (c) {
          return A('M17.4 16.4 C17.4 10.4 19.8 8.4 22.5 8.4 C25.2 8.4 27.6 10.4 27.6 16.4 C26.4 12.8 24.6 11.8 22.5 11.8 C20.4 11.8 18.6 12.8 17.4 16.4 Z', c.hair, c.ink, 0.6);
        },
        hy: 16.2,
        hr: 5,
        arms: function (c) {
          return A('M15.8 24.4 C13.4 27.4 13.6 32.6 15.4 35.8 L18.6 34.4 C17 31 17.1 27.4 18.6 25.2 Z', c.m, c.ink, 0.85) +
            A('M28.4 24 C31.4 22 32 18.4 30.2 15.6 L27.2 17.6 C28.4 19.6 28.2 22 26.6 23.6 Z', c.m, c.ink, 0.85) +
            CI(29, 17, 1.5, c.skin, c.ink, 0.6);
        },
        hat: function (c) {
          return CI(22.5, 13, 2.5, c.met, c.ink, 0.85) + CI(22.5, 13, 1, c.ac2, c.ink, 0.45) +
            A('M17.9 14.8 C19.5 16.6 25.5 16.6 27.1 14.8', null, c.ink, 0.7);
        },
        prop: function (c) {
          return A('M19.4 23.6 L22.5 28.4 L25.6 23.6', null, c.ink, 0.75) +
            A('M21.4 23.4 L22.5 25.4 L23.6 23.4 L22.5 27.6 Z', c.m2, c.ink, 0.5) +
            A('M18.2 23.8 C17.8 29.2 20.8 31.2 22.5 32.2 C24.2 31.2 27.2 29.2 26.8 23.8', null, c.ac, 0.9) +
            CI(22.5, 32.6, 1.2, c.met, c.ink, 0.5) +
            RC(27.6, 9.2, 7, 8.4, 1, c.m2, c.ink, 0.85) +
            LN(29.4, 11.6, 32.8, 11.6, c.ink, 0.5) + LN(29.4, 13.8, 32.8, 13.8, c.ink, 0.5);
        }
      });
    }
  };

  /* ---------------------------------------------------------- 2) مدرسين */
  SETS.jobteach = {
    /* a pupil in a school shirt with a book held to the chest */
    P: function (c) {
      return base(c, 7.2) +
        A('M16.2 37.8 C16.4 30.4 18.2 27 22.5 27 C26.8 27 28.6 30.4 28.8 37.8 Z', c.m, c.ink, 0.95) +
        A('M19.8 27.2 L22.5 30.6 L25.2 27.2', null, c.ink, 0.7) +
        head(c, 21, 4.7) + face(c, 21) +
        A('M17.9 20.4 C17.9 15.2 20 13.2 22.5 13.2 C25 13.2 27.1 15.2 27.1 20.4 C26 17 24.6 16 22.5 16 C20.4 16 19 17 17.9 20.4 Z', c.hair, c.ink, 0.65) +
        RC(17.4, 30.4, 10.2, 6, 0.9, c.ac, c.ink, 0.9) +
        LN(22.5, 30.6, 22.5, 36.2, c.ink, 0.5) +
        LN(18.6, 32.4, 21.4, 32.4, c.ac2, 0.45) + LN(18.6, 34.2, 21.4, 34.2, c.ac2, 0.45);
    },
    /* a ruler crossed with a pencil */
    N: function (c) {
      var ticks = '', i;
      for (i = 0; i < 7; i++) ticks += LN(10.6 + i * 4.2, 20.4, 10.6 + i * 4.2, 22.6, c.ink, 0.45);
      return base(c, 7) +
        G('rotate(-42 22.5 23)', RC(6.6, 20, 31.8, 5.6, 1, c.m, c.ink, 0.9) + ticks) +
        G('rotate(42 22.5 23)',
          RC(8.6, 21.4, 19.4, 4.8, 0.7, c.ac, c.ink, 0.9) +
          RC(5.8, 21.4, 3, 4.8, 0.6, c.ac2, c.ink, 0.8) +
          A('M28 21.4 L34.8 23.8 L28 26.2 Z', c.m2, c.ink, 0.85) +
          A('M32.4 22.9 L34.8 23.8 L32.4 24.7 Z', c.ink, null));
    },
    /* an open book */
    B: function (c) {
      var i, lines = '';
      for (i = 0; i < 4; i++) {
        lines += LN(12.4, 20.4 + i * 3.2, 20.4, 20.4 + i * 3.2, c.ink, 0.4) +
                 LN(24.6, 20.4 + i * 3.2, 32.6, 20.4 + i * 3.2, c.ink, 0.4);
      }
      return base(c, 8.2) +
        A('M22.5 35 C17.8 30.2 12.6 29.4 8 30.6 L8 13.8 C12.6 12.4 17.8 13.4 22.5 17.8 Z', c.m, c.ink, 0.95) +
        A('M22.5 35 C27.2 30.2 32.4 29.4 37 30.6 L37 13.8 C32.4 12.4 27.2 13.4 22.5 17.8 Z', c.m, c.ink, 0.95) +
        LN(22.5, 17.8, 22.5, 35, c.ink, 0.85) + lines;
    },
    /* the blackboard on its legs */
    R: function (c) {
      return base(c, 8.6) +
        LN(14, 34.6, 11.4, 39.4, c.met, 1.5) + LN(31, 34.6, 33.6, 39.4, c.met, 1.5) +
        RC(7.2, 10.2, 30.6, 23.4, 1.4, c.ac, c.ink, 0.95) +
        RC(9, 12, 27, 19.8, 0.6, null, c.m2, 0.9) +
        LN(12, 17, 24.6, 17, c.ac2, 0.85) + LN(12, 20.4, 30.6, 20.4, c.ac2, 0.85) +
        LN(12, 23.8, 20.4, 23.8, c.ac2, 0.85) + LN(12, 27.2, 27, 27.2, c.ac2, 0.85) +
        RC(8.6, 33.4, 27.8, 2.2, 0.8, c.m2, c.ink, 0.8) +
        RC(10.6, 32.2, 4.4, 1.4, 0.6, c.ac2, c.ink, 0.45);
    },
    /* the teacher: bun, pointer, blouse */
    Q: function (c) {
      return figure(c, {
        bw: 8.2,
        body: 'M15.8 37.8 C15.8 30.2 17.8 25.6 22.5 25.6 C27.2 25.6 29.2 30.2 29.2 37.8 Z',
        hair: function (c) {
          return A('M17.6 19.6 C17.6 13.4 20 11.6 22.5 11.6 C25 11.6 27.4 13.4 27.4 19.6 C26.2 16.2 24.6 15.2 22.5 15.2 C20.4 15.2 18.8 16.2 17.6 19.6 Z', c.hair, c.ink, 0.65) +
            CI(22.5, 9.4, 2.6, c.hair, c.ink, 0.65);
        },
        arms: function (c) {
          return A('M16.4 26.8 C14 29.4 14.1 33.8 15.9 36.6 L18.9 35.2 C17.5 32 17.6 29.2 19 27.2 Z', c.m, c.ink, 0.85) +
            A('M28.4 27 C30.6 25.6 31.4 23.6 31 21.8 L27.8 22.6 C27.9 24.2 27.4 25.6 26.2 26.6 Z', c.m, c.ink, 0.85) +
            LN(29.4, 22.4, 35, 11.4, c.ac2, 1.3) + CI(29.2, 22.2, 1.5, c.skin, c.ink, 0.6);
        },
        hy: 19.6,
        prop: function (c) {
          return A('M19.6 25.8 L22.5 29.8 L25.4 25.8', null, c.tr, 1.1);
        }
      });
    },
    /* the teacher in a suit: tie, glasses, pointer up */
    K: function (c) {
      return figure(c, {
        bw: 8.8,
        body: 'M15.4 37.8 C15.4 29 17.6 23 22.5 23 C27.4 23 29.6 29 29.6 37.8 Z',
        hair: function (c) {
          return A('M17.4 16 C17.4 10.2 19.8 8.2 22.5 8.2 C25.2 8.2 27.6 10.2 27.6 16 C26.4 12.6 24.6 11.6 22.5 11.6 C20.4 11.6 18.6 12.6 17.4 16 Z', c.hair, c.ink, 0.6);
        },
        hy: 16,
        hr: 5,
        arms: function (c) {
          return A('M15.8 24.4 C13.4 27.4 13.6 32.6 15.4 35.8 L18.6 34.4 C17 31 17.1 27.4 18.6 25.2 Z', c.m, c.ink, 0.85) +
            A('M28.4 24.4 C31.2 22.8 32.2 20.2 31.2 17.8 L27.8 19.4 C28.6 21.2 28.2 22.8 26.8 23.8 Z', c.m, c.ink, 0.85) +
            CI(30.4, 19, 1.5, c.skin, c.ink, 0.6) +
            LN(31, 18, 34.6, 8.8, c.ac2, 1.3);
        },
        prop: function (c) {
          return A('M19.2 23.6 L22.5 29.4 L25.8 23.6', null, c.ink, 0.75) +
            A('M21.4 23.4 L22.5 25.2 L23.6 23.4 L24.2 28.2 L22.5 31.6 L20.8 28.2 Z', c.ac, c.ink, 0.55) +
            CI(20.2, 16, 1.9, null, c.ink, 0.65) + CI(24.8, 16, 1.9, null, c.ink, 0.65) +
            LN(22.1, 16, 22.9, 16, c.ink, 0.6);
        }
      });
    }
  };

  /* ------------------------------------------------------------ 3) مطافي */
  SETS.jobfire = {
    /* firefighter bust: yellow helmet, reflective band */
    P: function (c) {
      return base(c, 7.2) +
        A('M15.8 37.8 C16 30.2 18 26.4 22.5 26.4 C27 26.4 29 30.2 29.2 37.8 Z', c.m, c.ink, 0.95) +
        A('M16.2 33.4 C19.2 32.2 25.8 32.2 28.8 33.4', null, c.tr, 1.5) +
        head(c, 20.6, 4.6) + face(c, 20.6) +
        A('M16.4 20 C16.4 13.4 19 11 22.5 11 C26 11 28.6 13.4 28.6 20 Z', c.tr, c.ink, 0.9) +
        A('M14.2 20 C16.6 21.6 28.4 21.6 30.8 20', null, c.ink, 1.5) +
        RC(20.6, 13.4, 3.8, 4.2, 0.9, c.ac, c.ink, 0.6);
    },
    /* the ladder */
    N: function (c) {
      var i, rungs = '';
      for (i = 0; i < 8; i++) rungs += LN(13.4, 10 + i * 3.9, 31.6, 10 + i * 3.9, c.met, 1.5);
      return base(c, 7.4) +
        G('rotate(14 22.5 24)',
          RC(11.6, 5.4, 2.6, 35.4, 1.2, c.m, c.ink, 0.85) +
          RC(30.8, 5.4, 2.6, 35.4, 1.2, c.m, c.ink, 0.85) + rungs);
    },
    /* the coiled hose with its nozzle */
    B: function (c) {
      return base(c, 7.4) +
        CI(20.6, 25, 11, null, c.ink, 4.4) + CI(20.6, 25, 11, null, c.m, 3.2) +
        CI(20.6, 25, 5.6, null, c.ink, 4.4) + CI(20.6, 25, 5.6, null, c.m, 3.2) +
        CI(20.6, 25, 1.2, c.met, c.ink, 0.5) +
        G('rotate(-32 30 16)',
          RC(27.4, 12.4, 9.6, 4.6, 1, c.met, c.ink, 0.9) +
          RC(35.4, 12.9, 3, 3.6, 0.8, c.ac, c.ink, 0.7)) +
        CI(9.6, 15.4, 1.5, null, c.ac2, 0.9) + CI(7, 10.6, 1.1, null, c.ac2, 0.8);
    },
    /* the hydrant */
    R: function (c) {
      return base(c, 8.4) +
        RC(13.6, 33, 17.8, 4.6, 1, c.m2, c.ink, 0.9) +
        RC(16, 17, 13, 17.4, 2.4, c.m, c.ink, 0.95) +
        A('M16 17 C16 11.6 19 9 22.5 9 C26 9 29 11.6 29 17 Z', c.m, c.ink, 0.95) +
        RC(20.4, 6, 4.2, 3.2, 0.9, c.met, c.ink, 0.8) +
        RC(11.4, 20.6, 4.8, 5.4, 1.1, c.met, c.ink, 0.85) +
        RC(28.8, 20.6, 4.8, 5.4, 1.1, c.met, c.ink, 0.85) +
        CI(22.5, 24.6, 3.4, c.met, c.ink, 0.85) + CI(22.5, 24.6, 1.2, c.ac, c.ink, 0.5) +
        LN(18.4, 30.6, 26.6, 30.6, c.ink, 0.7);
    },
    /* firefighter with the axe */
    Q: function (c) {
      return figure(c, {
        bw: 8.2,
        body: 'M15.6 37.8 C15.6 30 17.6 25.4 22.5 25.4 C27.4 25.4 29.4 30 29.4 37.8 Z',
        arms: function (c) {
          return A('M16.4 26.8 C14 29.4 14.1 33.8 15.9 36.6 L18.9 35.2 C17.5 32 17.6 29.2 19 27.2 Z', c.m, c.ink, 0.85) +
            A('M28.6 27 C31.2 27.6 32.6 29.6 32.4 31.8 L29 31.4 C28.9 29.8 28.2 28.2 27.2 27.2 Z', c.m, c.ink, 0.85) +
            LN(30.6, 30.6, 33.6, 12.4, c.ac2, 1.7) +
            A('M31.4 11.4 L37 13.8 L34.4 18 L29.6 15.4 Z', c.met, c.ink, 0.85);
        },
        hy: 19.6,
        hat: function (c) {
          return A('M16.4 19.2 C16.4 12.8 19 10.4 22.5 10.4 C26 10.4 28.6 12.8 28.6 19.2 Z', c.tr, c.ink, 0.9) +
            A('M14.4 19.2 C16.8 20.8 28.2 20.8 30.6 19.2', null, c.ink, 1.4);
        },
        prop: function (c) {
          return A('M16.4 32.6 C19.2 31.4 25.8 31.4 28.6 32.6', null, c.tr, 1.5);
        }
      });
    },
    /* the chief: crest on the helmet, megaphone up */
    K: function (c) {
      return figure(c, {
        bw: 8.8,
        body: 'M15.2 37.8 C15.2 29.2 17.4 23.4 22.5 23.4 C27.6 23.4 29.8 29.2 29.8 37.8 Z',
        arms: function (c) {
          return A('M15.8 24.6 C13.4 27.6 13.6 32.6 15.4 35.8 L18.6 34.4 C17 31 17.1 27.6 18.6 25.4 Z', c.m, c.ink, 0.85) +
            A('M28.6 24.4 C31.2 23.2 32.2 21 31.6 18.8 L28.2 19.8 C28.8 21.6 28.2 23 26.8 23.8 Z', c.m, c.ink, 0.85) +
            A('M29.4 15.4 L37.6 11.4 L37.6 22.4 L29.4 18.6 Z', c.ac, c.ink, 0.9) +
            RC(27.6, 16, 2.2, 3, 0.8, c.met, c.ink, 0.6) +
            LN(30.6, 15, 36.4, 12.6, c.ac2, 0.8);
        },
        hy: 16.2,
        hr: 5,
        hat: function (c) {
          return A('M16.2 15.8 C16.2 9.4 19 7 22.5 7 C26 7 28.8 9.4 28.8 15.8 Z', c.tr, c.ink, 0.9) +
            A('M14 15.8 C16.6 17.6 28.4 17.6 31 15.8', null, c.ink, 1.5) +
            A('M22.5 7.4 L22.5 3.6 M21 5.4 h3', null, c.ac, 1.1);
        },
        prop: function (c) {
          return A('M16.6 30.6 C19.4 29.4 25.6 29.4 28.4 30.6', null, c.tr, 1.5) +
            A('M19.4 23.8 L22.5 29 L25.6 23.8', null, c.ink, 0.7);
        }
      });
    }
  };

  /* ------------------------------------------------------------ 4) إسعاف */
  SETS.jobmed = {
    /* paramedic bust with a cap and a cross */
    P: function (c) {
      return base(c, 7.2) +
        A('M16 37.8 C16.2 30.2 18.2 26.6 22.5 26.6 C26.8 26.6 28.8 30.2 29 37.8 Z', c.m, c.ink, 0.95) +
        A('M19.4 27 L22.5 30.8 L25.6 27', null, c.ink, 0.7) +
        A('M18.4 28 C18.2 32 21 33.4 22.5 34.2', null, c.ac, 0.9) +
        head(c, 20.6, 4.6) + face(c, 20.6) +
        A('M18 19.8 C18 14.4 20 12.4 22.5 12.4 C25 12.4 27 14.4 27 19.8 Z', c.m, c.ink, 0.9) +
        A('M17.8 19.8 C19.6 20.8 25.4 20.8 27.2 19.8', null, c.ink, 0.8) +
        A('M22.5 13.8 v3 M21 15.3 h3', null, c.ac, 1.1);
    },
    /* the stretcher: platform, legs, wheels */
    N: function (c) {
      return base(c, 7) +
        RC(5.4, 19.4, 34.4, 4.4, 1.2, c.m, c.ink, 0.95) +
        RC(7.4, 16.6, 30.4, 3, 1.2, c.ac2, c.ink, 0.85) +
        RC(8, 14.2, 6.4, 2.6, 1.1, c.m2, c.ink, 0.7) +
        A('M19.6 19.8 v3.6 M25.4 19.8 v3.6', null, c.ink, 0.7) +
        LN(11, 23.8, 9.2, 33.4, c.met, 1.6) + LN(34, 23.8, 35.8, 33.4, c.met, 1.6) +
        LN(11.4, 27.4, 33.6, 27.4, c.met, 1.3) +
        CI(9.2, 34.6, 2.6, c.m2, c.ink, 0.9) + CI(35.8, 34.6, 2.6, c.m2, c.ink, 0.9) +
        CI(9.2, 34.6, 0.9, c.met, c.ink, 0.4) + CI(35.8, 34.6, 0.9, c.met, c.ink, 0.4) +
        A('M21 21.4 v2.6 M19.7 22.7 h2.6', null, c.ac, 1.1);
    },
    /* the medical bag */
    B: function (c) {
      return base(c, 8.4) +
        A('M17.6 18.6 C17.6 12.6 27.4 12.6 27.4 18.6', null, c.met, 2.2) +
        RC(9.6, 18.2, 25.8, 19.4, 2.6, c.m, c.ink, 0.95) +
        A('M9.8 25.6 L35.2 25.6', null, c.ink, 0.8) +
        A('M22.5 21 v10 M18.6 26 h7.8', null, c.ac, 2.6) +
        RC(19.6, 27.4, 5.8, 2.6, 0.9, c.met, c.ink, 0.7) +
        RC(11.4, 21, 3, 6, 0.8, c.tr, c.ink, 0.5) + RC(30.6, 21, 3, 6, 0.8, c.tr, c.ink, 0.5);
    },
    /* the ambulance, seen from the front */
    R: function (c) {
      return base(c, 8.6) +
        RC(7, 11.4, 31, 26.4, 2.6, c.m, c.ink, 0.95) +
        RC(10, 14.6, 25, 8.4, 1.6, c.tr, c.ink, 0.85) +
        A('M11.4 15.6 L20 21.8', null, c.m2, 1.2, 0.7) +
        RC(9.6, 8.2, 6.4, 3.4, 1.2, c.ac, c.ink, 0.8) +
        RC(28.6, 8.2, 6.4, 3.4, 1.2, c.ac2, c.ink, 0.8) +
        RC(9.6, 25, 25.8, 2.4, 0.8, c.m2, c.ink, 0.6) +
        A('M22.5 27.6 v7 M18.8 31 h7.4', null, c.ac, 2.4) +
        RC(6.4, 35.4, 32.2, 3.2, 1, c.met, c.ink, 0.85) +
        CI(12.6, 39.4, 3, c.m2, c.ink, 0.9) + CI(32.4, 39.4, 3, c.m2, c.ink, 0.9);
    },
    /* paramedic with the bag in hand */
    Q: function (c) {
      return figure(c, {
        bw: 8.2,
        body: 'M15.8 37.8 C15.8 30 17.8 25.4 22.5 25.4 C27.2 25.4 29.2 30 29.2 37.8 Z',
        arms: function (c) {
          return A('M16.4 26.8 C14 29.4 14.1 33.8 15.9 36.6 L18.9 35.2 C17.5 32 17.6 29.2 19 27.2 Z', c.m, c.ink, 0.85) +
            A('M28.6 26.8 C31 28.4 31.6 31 30.8 33 L27.6 32.4 C28.2 30.8 28 29.2 27.2 27.6 Z', c.m, c.ink, 0.85);
        },
        hy: 19.6,
        hat: function (c) {
          return A('M18 19 C18 13.6 20 11.6 22.5 11.6 C25 11.6 27 13.6 27 19 Z', c.m, c.ink, 0.9) +
            A('M17.6 19 C19.4 20 25.6 20 27.4 19', null, c.ink, 0.8) +
            A('M22.5 13 v2.8 M21.2 14.4 h2.6', null, c.ac, 1);
        },
        prop: function (c) {
          return RC(27, 31.4, 8.4, 6.4, 1.4, c.m2, c.ink, 0.85) +
            A('M29.6 31.6 C29.6 29.4 32.8 29.4 32.8 31.6', null, c.met, 1.4) +
            A('M31.2 33 v3 M29.7 34.5 h3', null, c.ac, 1.2);
        }
      });
    },
    /* the paramedic with the defibrillator paddle up */
    K: function (c) {
      return figure(c, {
        bw: 8.8,
        body: 'M15.4 37.8 C15.4 29.4 17.6 23.6 22.5 23.6 C27.4 23.6 29.6 29.4 29.6 37.8 Z',
        arms: function (c) {
          return A('M15.8 24.8 C13.4 27.8 13.6 32.6 15.4 35.8 L18.6 34.4 C17 31 17.1 27.8 18.6 25.6 Z', c.m, c.ink, 0.85) +
            A('M28.4 24.6 C31.2 23 32.2 20.2 31.2 17.6 L27.8 19.2 C28.6 21 28.2 22.8 26.8 23.8 Z', c.m, c.ink, 0.85) +
            RC(28.4, 10.6, 6.4, 7.4, 1.6, c.met, c.ink, 0.9) +
            RC(29.8, 12.4, 3.6, 2.2, 0.7, c.ac, c.ink, 0.6) +
            A('M29.4 18 C27.6 20 27.4 22.4 28.4 24.6', null, c.ac, 1.2);
        },
        hy: 16.2,
        hr: 5,
        hat: function (c) {
          return A('M17.8 15.6 C17.8 10 19.8 8 22.5 8 C25.2 8 27.2 10 27.2 15.6 Z', c.m, c.ink, 0.9) +
            A('M17.2 15.6 C19.2 16.8 25.8 16.8 27.8 15.6', null, c.ink, 0.85) +
            A('M22.5 9.4 v3.4 M20.9 11.1 h3.2', null, c.ac, 1.2);
        },
        prop: function (c) {
          return A('M19.4 23.8 L22.5 29.2 L25.6 23.8', null, c.ink, 0.75) +
            A('M16.6 31 C19.4 29.8 25.6 29.8 28.4 31', null, c.tr, 1.6);
        }
      });
    }
  };

  /* ------------------------------------------------------------ 5) شرطة */
  SETS.jobpolice = {
    /* officer bust with the peaked cap and badge */
    P: function (c) {
      return base(c, 7.2) +
        A('M16 37.8 C16.2 30.2 18.2 26.6 22.5 26.6 C26.8 26.6 28.8 30.2 29 37.8 Z', c.m, c.ink, 0.95) +
        A('M19.4 27 L22.5 31 L25.6 27', null, c.ink, 0.7) +
        A('M22.5 28.4 L24 30 L22.5 32.2 L21 30 Z', c.ac, c.ink, 0.5) +
        head(c, 20.4, 4.6) + face(c, 20.4) +
        A('M17.6 19.4 C17.6 13.8 19.6 12.2 22.5 12.2 C25.4 12.2 27.4 13.8 27.4 19.4 Z', c.tr, c.ink, 0.9) +
        A('M15.6 19.4 C18.2 20.8 26.8 20.8 29.4 19.4', null, c.ink, 1.5) +
        A('M22.5 14 v2.6', null, c.ac, 1.1);
    },
    /* the police dog: pointed ears, vest, four legs, tail up */
    N: function (c) {
      return base(c, 8.4) +
        A('M11.6 21.6 C7.6 19.8 6 15.4 8.4 12.4', null, c.m, 2.6) +
        A('M10.6 24.4 C10.6 20 14.4 17.6 20.4 17.6 L29.4 17.6 C31.6 17.6 32.8 19.2 32.8 21.4 L32.8 26.4 C32.8 29.2 30.6 30.8 27.4 30.8 L16.4 30.8 C12.6 30.8 10.6 28.4 10.6 24.4 Z', c.m, c.ink, 0.95) +
        RC(26.6, 29.4, 3.6, 9, 1, c.m2, c.ink, 0.85) + RC(21, 29.4, 3.6, 9, 1, c.m2, c.ink, 0.85) +
        RC(16.4, 29.4, 3.6, 9, 1, c.m2, c.ink, 0.85) + RC(11.8, 29.4, 3.6, 9, 1, c.m2, c.ink, 0.85) +
        EL(28.4, 38.6, 2.4, 1.1, c.m2, c.ink, 0.7) + EL(22.8, 38.6, 2.4, 1.1, c.m2, c.ink, 0.7) +
        EL(18.2, 38.6, 2.4, 1.1, c.m2, c.ink, 0.7) + EL(13.6, 38.6, 2.4, 1.1, c.m2, c.ink, 0.7) +
        A('M28.4 20.6 C29.6 16.6 32.6 13.4 36.4 13.4 C39.6 13.4 41.4 15.6 41.4 18.4 C41.4 21.4 38.6 22.8 35.6 22.8 L30 22.8 Z', c.m, c.ink, 0.95) +
        A('M36.6 17.4 L41.8 18.6 L36.6 20.2 Z', c.m2, c.ink, 0.8) +
        A('M30.6 15.4 L29.4 9.4 L33.6 12 Z', c.m, c.ink, 0.85) +
        A('M35.4 13.6 L35.6 7.6 L38.8 11.6 Z', c.m, c.ink, 0.85) +
        CI(36.8, 16.6, 0.85, c.ink) +
        A('M29.8 20.4 C30.8 22 30.6 23.8 29.6 25.2', null, c.ac, 1.7) +
        A('M15.4 20.4 L25.4 20.4', null, c.ac, 1.5) + A('M15.4 23.6 L25.4 23.6', null, c.ac, 1.1);
    },
    /* the shield with a star */
    B: function (c) {
      return base(c, 7.6) +
        A('M22.5 8.4 L35 12.4 C35 24.6 30.6 32.4 22.5 36.6 C14.4 32.4 10 24.6 10 12.4 Z', c.m, c.ink, 0.95) +
        A('M22.5 11.6 L32 14.8 C32 24.4 28.6 30.6 22.5 33.8 C16.4 30.6 13 24.4 13 14.8 Z', null, c.tr, 0.9) +
        A('M22.5 15.6 L24.4 20.6 L29.6 20.8 L25.6 24.2 L26.9 29.2 L22.5 26.4 L18.1 29.2 L19.4 24.2 L15.4 20.8 L20.6 20.6 Z', c.ac, c.ink, 0.6);
    },
    /* the station house */
    R: function (c) {
      return base(c, 8.6) +
        RC(9, 17, 27, 21.6, 1.4, c.m, c.ink, 0.95) +
        A('M6.6 17 L22.5 8.6 L38.4 17 Z', c.m2, c.ink, 0.95) +
        RC(20.6, 11.4, 3.8, 3.4, 0.8, c.ac, c.ink, 0.7) +
        RC(19.4, 27, 6.4, 11.6, 1, c.tr, c.ink, 0.85) +
        RC(11.6, 21.4, 5.4, 5, 0.8, c.ac2, c.ink, 0.75) + RC(28, 21.4, 5.4, 5, 0.8, c.ac2, c.ink, 0.75) +
        LN(13.6, 21.4, 13.6, 26.4, c.ink, 0.5) + LN(30.6, 21.4, 30.6, 26.4, c.ink, 0.5) +
        RC(11.4, 30, 5.4, 5, 0.8, c.ac2, c.ink, 0.75) + RC(28.2, 30, 5.4, 5, 0.8, c.ac2, c.ink, 0.75) +
        RC(17.4, 5, 2, 4.4, 0.6, c.met, c.ink, 0.6) +
        A('M19.4 5 L24.4 6.6 L19.4 8.2 Z', c.ac, c.ink, 0.5);
    },
    /* the officer with the radio */
    Q: function (c) {
      return figure(c, {
        bw: 8.2,
        body: 'M15.8 37.8 C15.8 30 17.8 25.4 22.5 25.4 C27.2 25.4 29.2 30 29.2 37.8 Z',
        hair: function (c) {
          return A('M17.6 19.8 C17.6 14 20 12.2 22.5 12.2 C25 12.2 27.4 14 27.4 19.8 C26.2 16.6 24.6 15.6 22.5 15.6 C20.4 15.6 18.8 16.6 17.6 19.8 Z', c.hair, c.ink, 0.6);
        },
        arms: function (c) {
          return A('M16.4 26.8 C14 29.4 14.1 33.8 15.9 36.6 L18.9 35.2 C17.5 32 17.6 29.2 19 27.2 Z', c.m, c.ink, 0.85) +
            A('M28.4 27 C30.6 27.8 31.6 29.6 31.2 31.6 L27.8 31.2 C28.1 29.8 27.6 28.4 26.6 27.4 Z', c.m, c.ink, 0.85);
        },
        hy: 19.8,
        hat: function (c) {
          return A('M17.8 19.2 C17.8 13.6 19.8 12 22.5 12 C25.2 12 27.2 13.6 27.2 19.2 Z', c.tr, c.ink, 0.9) +
            A('M15.8 19.2 C18.4 20.6 26.6 20.6 29.2 19.2', null, c.ink, 1.4) +
            A('M22.5 13.6 v2.4', null, c.ac, 1);
        },
        prop: function (c) {
          return RC(27.4, 26.6, 5, 9.4, 1.2, c.m2, c.ink, 0.85) +
            LN(30, 26.4, 30, 21.6, c.met, 1.2) +
            CI(30, 21, 1, c.met, c.ink, 0.45) +
            LN(28.6, 29.6, 31.4, 29.6, c.ink, 0.5) + LN(28.6, 31.4, 31.4, 31.4, c.ink, 0.5) +
            CI(30, 33.6, 1, c.ac, c.ink, 0.4) +
            A('M18.6 31 C21.4 30 25.6 30 28.4 31', null, c.ac, 1.6);
        }
      });
    },
    /* the officer with the baton up */
    K: function (c) {
      return figure(c, {
        bw: 8.8,
        body: 'M15.4 37.8 C15.4 29.2 17.6 23.4 22.5 23.4 C27.4 23.4 29.6 29.2 29.6 37.8 Z',
        arms: function (c) {
          return A('M15.8 24.6 C13.4 27.6 13.6 32.6 15.4 35.8 L18.6 34.4 C17 31 17.1 27.6 18.6 25.4 Z', c.m, c.ink, 0.85) +
            A('M28.4 24.4 C31.2 23.2 32.4 20.8 31.6 18.4 L28.2 19.6 C28.8 21.4 28.2 22.8 26.8 23.6 Z', c.m, c.ink, 0.85) +
            LN(30.4, 18.4, 34, 8.4, c.ink, 2) +
            LN(30.4, 18.4, 34, 8.4, c.ac2, 1.2) +
            CI(30.2, 19, 1.5, c.skin, c.ink, 0.6);
        },
        hy: 16.2,
        hr: 5,
        hat: function (c) {
          return A('M17.4 15.6 C17.4 10 19.6 8.2 22.5 8.2 C25.4 8.2 27.6 10 27.6 15.6 Z', c.tr, c.ink, 0.9) +
            A('M15.2 15.6 C18 17 27 17 29.8 15.6', null, c.ink, 1.5) +
            A('M22.5 9.8 v2.8', null, c.ac, 1.2) +
            A('M20.4 13.6 L22.5 12.2 L24.6 13.6', null, c.ac, 0.9);
        },
        prop: function (c) {
          return A('M19.4 23.8 L22.5 29 L25.6 23.8', null, c.ink, 0.75) +
            A('M22.5 25.4 L24.4 27.4 L22.5 30.2 L20.6 27.4 Z', c.ac, c.ink, 0.55) +
            A('M16.6 30.4 C19.4 29.2 25.6 29.2 28.4 30.4', null, c.ac, 1.6);
        }
      });
    }
  };

  /* ----------------------------------------------------------- 6) طيارين */
  SETS.jobpilot = {
    /* pilot bust: cap with a peak, dark glasses */
    P: function (c) {
      return base(c, 7.2) +
        A('M16 37.8 C16.2 30.2 18.2 26.6 22.5 26.6 C26.8 26.6 28.8 30.2 29 37.8 Z', c.m, c.ink, 0.95) +
        A('M19.4 27 L22.5 30.8 L25.6 27', null, c.ink, 0.7) +
        A('M22.5 27.4 L24 29.4 L22.5 31.8 L21 29.4 Z', c.tr, c.ink, 0.5) +
        RC(17, 27.6, 3.6, 1.8, 0.6, c.tr, c.ink, 0.5) + LN(17.6, 28.5, 20, 28.5, c.ac, 0.7) +
        head(c, 20.6, 4.6) +
        RC(18.4, 19.2, 8.2, 2.6, 1.1, c.ink, c.ink, 0.4) +
        A('M17.8 19.8 C17.8 14.2 19.8 12.4 22.5 12.4 C25.2 12.4 27.2 14.2 27.2 19.8 Z', c.tr, c.ink, 0.9) +
        A('M16 19.8 C18.6 21.2 26.4 21.2 29 19.8', null, c.ink, 1.5) +
        A('M22.5 13.8 v2.6', null, c.ac, 1.1);
    },
    /* the helicopter */
    N: function (c) {
      return base(c, 8) +
        LN(6.4, 10.4, 39, 10.4, c.met, 2.2) +
        CI(22.5, 10.4, 1.7, c.met, c.ink, 0.6) +
        LN(22.5, 10.4, 22.5, 14.4, c.met, 1.8) +
        A('M11.6 20.4 C11.6 16.4 15.2 14.4 20 14.4 C25.4 14.4 29.4 16.6 30 21 C30.4 24.8 27.8 26.8 23 26.8 L17 26.8 C13.2 26.8 11.6 24 11.6 20.4 Z', c.m, c.ink, 0.95) +
        A('M29.4 18.4 L38.6 16.2 L38.6 19.6 L29.6 21.8 Z', c.m, c.ink, 0.9) +
        LN(38.2, 11.4, 38.2, 24, c.met, 1.6) +
        A('M17 17.4 C19.8 15.8 24 15.8 26.6 18 L26 22 L17.6 22 Z', c.tr, c.ink, 0.8) +
        LN(12.6, 30.4, 31.4, 30.4, c.met, 1.8) +
        LN(16, 26.8, 15, 30.4, c.met, 1.4) + LN(26, 26.8, 27, 30.4, c.met, 1.4) +
        A('M21 24.4 v4.4 M18 26.6 h6', null, c.ac, 1.4);
    },
    /* the aeroplane, seen from above */
    B: function (c) {
      return base(c, 6.6) +
        A('M22.5 4.6 C24.8 4.6 25.8 8 25.8 13.6 L25.8 29.6 C25.8 35 24.8 38.6 22.5 38.6 C20.2 38.6 19.2 35 19.2 29.6 L19.2 13.6 C19.2 8 20.2 4.6 22.5 4.6 Z', c.m, c.ink, 0.95) +
        A('M6.6 27.6 L19.2 19.4 L19.2 24.6 L6.6 32.6 Z', c.m, c.ink, 0.9) +
        A('M38.4 27.6 L25.8 19.4 L25.8 24.6 L38.4 32.6 Z', c.m, c.ink, 0.9) +
        A('M14.4 36.4 L19.2 31.4 L19.2 35 L14.8 38.6 Z', c.m, c.ink, 0.85) +
        A('M30.6 36.4 L25.8 31.4 L25.8 35 L30.2 38.6 Z', c.m, c.ink, 0.85) +
        A('M22.5 6.6 C24 7.6 24.6 9.6 24.6 11.6 L20.4 11.6 C20.4 9.6 21 7.6 22.5 6.6 Z', c.tr, c.ink, 0.7) +
        LN(22.5, 13, 22.5, 19, c.tr, 0.7);
    },
    /* the control tower */
    R: function (c) {
      return base(c, 8.4) +
        A('M17.4 37.4 L19.6 17.6 L25.4 17.6 L27.6 37.4 Z', c.m, c.ink, 0.95) +
        A('M15.4 17.6 L29.6 17.6 L28.2 9 L16.8 9 Z', c.tr, c.ink, 0.9) +
        RC(14.6, 7.2, 15.8, 2.2, 0.8, c.m2, c.ink, 0.85) +
        LN(22.5, 7.2, 22.5, 3.6, c.met, 1.2) + CI(22.5, 2.8, 1.1, c.ac, c.ink, 0.45) +
        LN(18.4, 10.2, 18.4, 16.4, c.ink, 0.6) + LN(22.5, 10.2, 22.5, 16.4, c.ink, 0.6) + LN(26.6, 10.2, 26.6, 16.4, c.ink, 0.6) +
        RC(20.6, 27.6, 3.8, 9.8, 0.8, c.m2, c.ink, 0.8) +
        A('M19.6 22.4 L25.4 22.4', null, c.ac, 1.4);
    },
    /* the first officer: cap, hair, wings on the chest */
    Q: function (c) {
      return figure(c, {
        bw: 8.2,
        body: 'M15.8 37.8 C15.8 30 17.8 25.4 22.5 25.4 C27.2 25.4 29.2 30 29.2 37.8 Z',
        hair: function (c) {
          return A('M17.6 19.8 C17.6 14 20 12.2 22.5 12.2 C25 12.2 27.4 14 27.4 19.8 C26.2 16.6 24.6 15.6 22.5 15.6 C20.4 15.6 18.8 16.6 17.6 19.8 Z', c.hair, c.ink, 0.6);
        },
        arms: function (c) {
          return A('M16.4 26.8 C14 29.4 14.1 33.8 15.9 36.6 L18.9 35.2 C17.5 32 17.6 29.2 19 27.2 Z', c.m, c.ink, 0.85) +
            A('M28.6 26.8 C31 28.6 31.4 31.4 30.4 33.6 L27.2 32.8 C27.8 31 27.6 29.2 26.8 27.6 Z', c.m, c.ink, 0.85);
        },
        hy: 19.8,
        hat: function (c) {
          return A('M17.8 19.2 C17.8 13.8 19.8 12 22.5 12 C25.2 12 27.2 13.8 27.2 19.2 Z', c.tr, c.ink, 0.9) +
            A('M15.8 19.2 C18.4 20.6 26.6 20.6 29.2 19.2', null, c.ink, 1.4) +
            A('M22.5 13.6 v2.2', null, c.ac, 1);
        },
        prop: function (c) {
          return A('M19.6 25.8 L22.5 29.6 L25.4 25.8', null, c.ink, 0.7) +
            A('M20.4 31.4 L22.5 30.4 L24.6 31.4', null, c.ac, 1) +
            LN(18.4, 27.4, 20.4, 27.4, c.ac, 0.9) + LN(24.6, 27.4, 26.6, 27.4, c.ac, 0.9);
        }
      });
    },
    /* the captain: four stripes, wings, the flight plan in hand */
    K: function (c) {
      var stripes = '', i;
      for (i = 0; i < 4; i++) stripes += LN(29.4, 20.6 + i * 1.5, 33.4, 20.6 + i * 1.5, c.ac, 0.9);
      return figure(c, {
        bw: 8.8,
        body: 'M15.4 37.8 C15.4 29.2 17.6 23.4 22.5 23.4 C27.4 23.4 29.6 29.2 29.6 37.8 Z',
        hair: function (c) {
          return A('M17.4 16 C17.4 10.4 19.8 8.4 22.5 8.4 C25.2 8.4 27.6 10.4 27.6 16 C26.4 12.8 24.6 11.8 22.5 11.8 C20.4 11.8 18.6 12.8 17.4 16 Z', c.hair, c.ink, 0.6);
        },
        hy: 16.2,
        hr: 5,
        arms: function (c) {
          return A('M15.8 24.6 C13.4 27.6 13.6 32.6 15.4 35.8 L18.6 34.4 C17 31 17.1 27.6 18.6 25.4 Z', c.m, c.ink, 0.85) +
            A('M28.6 24.6 C31.4 24 32.8 21.8 32.4 19.4 L28.8 19.8 C29 21.4 28.4 22.8 27 23.6 Z', c.m, c.ink, 0.85) +
            RC(27.4, 9.4, 7.4, 9, 0.9, c.m2, c.ink, 0.85) +
            LN(29.2, 12, 32.8, 12, c.ink, 0.5) + LN(29.2, 14.4, 32.8, 14.4, c.ink, 0.5) +
            LN(29.2, 16.4, 31.6, 16.4, c.ink, 0.5) +
            CI(29, 19.4, 1.5, c.skin, c.ink, 0.6);
        },
        hat: function (c) {
          return A('M17.2 15.4 C17.2 9.8 19.6 8 22.5 8 C25.4 8 27.8 9.8 27.8 15.4 Z', c.tr, c.ink, 0.9) +
            A('M14.8 15.4 C17.8 17 27.2 17 30.2 15.4', null, c.ink, 1.5) +
            A('M19.4 11.4 L22.5 9.4 L25.6 11.4', null, c.ac, 1);
        },
        prop: function (c) {
          return A('M19.2 23.8 L22.5 29.4 L25.8 23.8', null, c.ink, 0.75) +
            A('M22.5 25.4 L24.2 27.4 L22.5 30.4 L20.8 27.4 Z', c.ac, c.ink, 0.55) +
            stripes;
        }
      });
    }
  };

  /* ----------------------------------------------------------- 7) غواصين */
  SETS.jobdive = {
    /* the pawn is the air: a stack of bubbles */
    P: function (c) {
      return base(c, 6.4) +
        CI(18.6, 32, 4.4, c.m, c.tr, 1.6) + CI(26.6, 27.4, 3.4, c.m, c.tr, 1.5) +
        CI(20.4, 21.4, 2.6, c.m, c.tr, 1.4) + CI(27.4, 15.4, 1.9, c.m, c.tr, 1.3) +
        CI(16.8, 12.4, 1.4, c.m, c.tr, 1.2) +
        A('M15.8 30.2 C16.6 29.2 17.8 29 18.8 29.4', null, c.ac2, 1) +
        A('M24.4 25.6 C25 24.9 25.9 24.7 26.6 25', null, c.ac2, 0.9) +
        A('M19.2 19.8 C19.6 19.2 20.2 19 20.8 19.2', null, c.ac2, 0.8) +
        CI(19.4, 20.6, 0.55, c.tr, null);
    },
    /* the turtle */
    N: function (c) {
      return base(c, 8.4) +
        A('M9.6 25 C9.6 18 15.6 13.6 22.5 13.6 C29.4 13.6 35.4 18 35.4 25 C35.4 29 32 31.4 22.5 31.4 C13 31.4 9.6 29 9.6 25 Z', c.m, c.ink, 0.95) +
        A('M22.5 13.6 L22.5 31.4 M15 15.4 L12.4 24 M30 15.4 L32.6 24 M11.4 25.6 L17 31 M33.6 25.6 L28 31', null, c.tr, 0.85, 0.85) +
        A('M34 21.4 C38.6 20.2 40.6 22.8 39.4 25.8 C38.4 28.4 35.4 29 33.4 27.4', c.m, c.ink, 0.9) +
        CI(37.4, 23.4, 0.75, c.ink) +
        A('M14 30.4 C11 32.4 9.4 35 10.6 37.2 C12.4 37.6 14.6 35.6 16 33', c.m2, c.ink, 0.85) +
        A('M31 30.4 C34 32.4 35.6 35 34.4 37.2 C32.6 37.6 30.4 35.6 29 33', c.m2, c.ink, 0.85) +
        A('M12.6 16.4 C10.6 14.4 8.6 14.6 8 16.6 C9 18.4 11 18.8 12.6 18', c.m2, c.ink, 0.85) +
        A('M13.4 27.4 C10.6 28.6 8.8 31 9.6 33 C11.4 33.4 13.4 31.4 14.4 29.4', c.m2, c.ink, 0.85);
    },
    /* the fish */
    B: function (c) {
      return base(c, 7) +
        A('M7.6 23.6 C11.6 15 21.6 12.2 28.6 17.2 C32.6 20.2 33.6 23.6 33.6 23.6 C33.6 23.6 32.6 27 28.6 30 C21.6 35 11.6 32.2 7.6 23.6 Z', c.m, c.ink, 0.95) +
        A('M32.6 23.6 L40 16.4 L38.2 23.6 L40 30.8 Z', c.m2, c.ink, 0.9) +
        A('M15.4 15.4 L21 9.4 L25 15 Z', c.m2, c.ink, 0.85) +
        A('M19 31 L23 36.4 L25.4 29.6 Z', c.m2, c.ink, 0.85) +
        CI(13.4, 20.6, 1.8, c.ac2, c.ink, 0.7) + CI(13.4, 20.6, 0.8, c.ink) +
        A('M11 25.6 C13.4 26.4 16 26.4 18.4 25.6', null, c.ink, 0.6) +
        A('M19 19 C21 22 21 25 19 28', null, c.tr, 0.8, 0.7) +
        A('M24 17.4 C26 21 26 26 24 29.6', null, c.tr, 0.8, 0.6);
    },
    /* the wreck: a broken hull with a snapped mast and coral */
    R: function (c) {
      return base(c, 8.6) +
        A('M7.6 33.4 C7.6 28.6 11.6 26.6 19.6 26.6 L33.6 26.6 C36 29.6 34 34.6 29.6 35.6 L12.4 35.6 C9.4 35.6 7.6 35 7.6 33.4 Z', c.m, c.ink, 0.95) +
        A('M17.6 26.6 L14.6 8.4 L17.8 7.6 L21.4 26.6 Z', c.m2, c.ink, 0.9) +
        A('M14.6 8.4 L12 5.4 M14.6 8.4 L17.4 4.6', null, c.m2, 1.6) +
        A('M20.6 26.6 C24 22 28 18.6 33.4 16.4', null, c.tr, 0.9, 0.8) +
        A('M21.6 24 C22 20.4 20.6 17 18 14.6', null, c.tr, 0.9, 0.8) +
        RC(24.4, 29.4, 4.4, 3.2, 1, c.m2, c.ink, 0.6) + RC(29.8, 29.4, 3.4, 3.2, 1, c.m2, c.ink, 0.6) +
        A('M8.6 35.6 C6.6 33.6 4.4 33.4 3.4 35 C4.4 37 6.6 37.4 8.6 36.6', c.ac, c.ink, 0.85) +
        A('M12.6 35.6 C12.6 32.6 10.6 30.6 8.6 30 C8.4 32.4 9.6 34.4 11.4 35.6', c.ac, c.ink, 0.8) +
        A('M33.6 35.6 C35.6 33.8 37.6 33.8 38.6 35.4 C37.8 37.2 35.6 37.6 33.8 36.8', c.ac, c.ink, 0.8);
    },
    /* the diver: mask, one tank, fins */
    Q: function (c) {
      return figure(c, {
        bw: 8,
        back: function (c) {
          return RC(13.4, 22.4, 5, 13.4, 2.4, c.ac, c.ink, 0.9) +
            A('M18.4 25 C20.4 25 20.6 27 19 27.4', null, c.met, 1.1) +
            RC(14.6, 20.8, 2.6, 2, 0.8, c.met, c.ink, 0.6);
        },
        body: 'M16.4 37.8 C16.4 30 18.2 25.6 22.5 25.6 C26.8 25.6 28.6 30 28.6 37.8 Z',
        arms: function (c) {
          return A('M16.6 26.8 C14.2 29.4 14.2 33.8 16 36.6 L19 35.2 C17.6 32 17.8 29.2 19.2 27.2 Z', c.m, c.ink, 0.85) +
            A('M28.4 26.8 C30.8 28.6 31.2 31.4 30.2 33.6 L27 32.8 C27.6 31 27.4 29.2 26.6 27.6 Z', c.m, c.ink, 0.85);
        },
        hy: 19.6,
        face: false,
        hat: function (c) {
          return RC(17.4, 16, 10.2, 6, 1.8, c.tr, c.ink, 0.95) +
            RC(18.8, 17.4, 7.4, 3.2, 1.2, c.ac2, c.ink, 0.5, 0.55) +
            A('M17.6 19 L14.4 19.6 M27.4 19 L30.4 19.6', null, c.ink, 1.1) +
            CI(22.5, 23.4, 1.5, c.met, c.ink, 0.6) +
            A('M23.8 23.8 C26.6 24.6 27.6 26.6 27 28.4', null, c.met, 1);
        },
        prop: function (c) {
          return A('M14.6 37.8 L9.4 38.4 L13 40.4 Z', c.m2, c.ink, 0.8) +
            A('M30.4 37.8 L35.6 38.4 L32 40.4 Z', c.m2, c.ink, 0.8);
        }
      });
    },
    /* the dive master: twin tanks and the torch */
    K: function (c) {
      return figure(c, {
        bw: 8.8,
        back: function (c) {
          return RC(12, 21.4, 4.8, 15, 2.3, c.ac, c.ink, 0.9) + RC(15.6, 20.4, 4.8, 16, 2.3, c.ac, c.ink, 0.9) +
            RC(13.2, 19.6, 2.4, 1.8, 0.7, c.met, c.ink, 0.55) + RC(16.8, 18.6, 2.4, 1.8, 0.7, c.met, c.ink, 0.55);
        },
        body: 'M15.4 37.8 C15.4 29 17.4 23.2 22.5 23.2 C27.6 23.2 29.6 29 29.6 37.8 Z',
        arms: function (c) {
          return A('M15.8 24.4 C13.4 27.4 13.6 32.6 15.4 35.8 L18.6 34.4 C17 31 17.1 27.4 18.6 25.2 Z', c.m, c.ink, 0.85) +
            A('M28.6 24.6 C31.2 23 32.2 20.2 31.2 17.8 L27.8 19.4 C28.6 21.2 28.2 22.8 26.8 23.8 Z', c.m, c.ink, 0.85) +
            RC(28.6, 12, 4, 4, 1.2, c.met, c.ink, 0.9) +
            A('M32.6 12.4 L37.6 10.2 L37.6 18 L32.6 15.8 Z', c.ac2, null, null, 0.45) +
            CI(28.4, 18.4, 1.5, c.skin, c.ink, 0.6);
        },
        hy: 16,
        hr: 5,
        face: false,
        hat: function (c) {
          return RC(16.8, 12.4, 11.4, 6.6, 2, c.tr, c.ink, 0.95) +
            RC(18.4, 14, 8.2, 3.4, 1.3, c.ac2, c.ink, 0.5, 0.55) +
            A('M17 15.6 L13.6 16.4 M28.2 15.6 L31.6 16.4', null, c.ink, 1.1) +
            CI(22.5, 20.4, 1.5, c.met, c.ink, 0.6) +
            A('M23.8 20.8 C26.8 21.6 28 23.8 27.4 25.8', null, c.met, 1);
        },
        prop: function (c) {
          return A('M15 37.8 L9 38.6 L13.4 40.6 Z', c.m2, c.ink, 0.8) +
            A('M30 37.8 L36 38.6 L31.6 40.6 Z', c.m2, c.ink, 0.8);
        }
      });
    }
  };

  /* ------------------------------------------------------------ 8) بحارة */
  SETS.jobsail = {
    /* the pawn is a rope knot: a loop over itself, two whipped ends */
    P: function (c) {
      var d = 'M13.4 30.4 C9.4 25 11.4 18 17 16.4 C22.6 14.8 27.4 18.6 26.6 23.4 C25.8 28.2 19.4 29.4 16.4 25.6 C13.6 22 16.2 17 21 17 C26.6 17 32 21.6 34.6 27.4';
      return base(c, 7) +
        A(d, null, c.ink, 5.8) + A(d, null, c.m, 4.2) +
        A('M13.6 30.6 C11.6 33.4 10.2 35.6 9.4 38', null, c.ink, 5.6) +
        A('M13.6 30.6 C11.6 33.4 10.2 35.6 9.4 38', null, c.m, 4) +
        A('M34.4 27.4 C36.4 29.6 37.8 31.6 38.6 34', null, c.ink, 5.6) +
        A('M34.4 27.4 C36.4 29.6 37.8 31.6 38.6 34', null, c.m, 4) +
        RC(7.4, 35.6, 3.6, 2.6, 0.8, c.tr, c.ink, 0.5) + RC(37, 31.6, 3.6, 2.6, 0.8, c.tr, c.ink, 0.5) +
        A('M21.4 20.4 L25.6 22.4', null, c.tr, 0.7);
    },
    /* the anchor */
    N: function (c) {
      return base(c, 8) +
        CI(22.5, 9.4, 2.8, null, c.met, 1.9) +
        LN(22.5, 12.2, 22.5, 29.4, c.met, 2.2) +
        LN(15, 16.4, 30, 16.4, c.met, 2) +
        A('M11.4 24.4 C11.4 32.6 16.4 37.6 22.5 37.6 C28.6 37.6 33.6 32.6 33.6 24.4', null, c.met, 2.2) +
        A('M8.8 21.4 L11.4 25.4 L14.8 22.8 Z', c.met, c.ink, 0.8) +
        A('M36.2 21.4 L33.6 25.4 L30.2 22.8 Z', c.met, c.ink, 0.8) +
        LN(18.4, 29.4, 26.6, 29.4, c.tr, 0.9);
    },
    /* the sailing ship */
    B: function (c) {
      return base(c, 8.4) +
        A('M8 29.6 L37 29.6 C36 35.4 31.6 38.4 22.5 38.4 C13.4 38.4 9 35.4 8 29.6 Z', c.m, c.ink, 0.95) +
        LN(16.4, 29.6, 16.4, 7.6, c.m2, 1.8) + LN(28.4, 29.6, 28.4, 12.4, c.m2, 1.6) +
        A('M17.4 9 C23.6 12 24.6 20 22.4 27.4 L17.4 27.4 Z', c.m, c.ink, 0.9) +
        A('M15.4 12 L15.4 26 L9.4 26 Z', c.m2, c.ink, 0.85) +
        A('M29.4 13.6 C34.6 16 35.4 22 33.4 27 L29.4 27 Z', c.m2, c.ink, 0.85) +
        A('M16.4 7.6 L22.6 9.4 L16.4 11.2 Z', c.ac, c.ink, 0.6) +
        LN(11, 33, 34, 33, c.tr, 0.9);
    },
    /* the mast: crow's nest, yard, rope ladder, pennant */
    R: function (c) {
      return base(c, 8) +
        RC(21.4, 3.4, 2.8, 31.4, 1.2, c.m2, c.ink, 0.9) +
        A('M22.5 4 L9.6 20.4 M22.5 4 L35.4 20.4', null, c.tr, 0.9, 0.75) +
        A('M22.5 4.2 L31.2 6.8 L22.5 9.4 Z', c.ac, c.ink, 0.6) +
        RC(15.8, 12.6, 13.4, 4.4, 1.3, c.m, c.ink, 0.9) +
        A('M17.6 17 L22.5 20.6 L27.4 17', null, c.m2, 1.2) +
        LN(17.4, 13.6, 17.4, 16.4, c.ink, 0.5) + LN(22.5, 13.6, 22.5, 16.4, c.ink, 0.5) + LN(27.6, 13.6, 27.6, 16.4, c.ink, 0.5) +
        RC(9.4, 20.4, 26.2, 2.4, 1, c.m2, c.ink, 0.85) +
        LN(19, 22.8, 19, 34, c.tr, 0.9) + LN(26, 22.8, 26, 34, c.tr, 0.9) +
        LN(19, 25.6, 26, 25.6, c.tr, 0.8) + LN(19, 28.4, 26, 28.4, c.tr, 0.8) + LN(19, 31.2, 26, 31.2, c.tr, 0.8) +
        RC(15.2, 33.6, 14.6, 4.8, 1.2, c.m, c.ink, 0.9) +
        LN(16.4, 36, 28.6, 36, c.tr, 0.8);
    },
    /* the sailor: cap, collar, rope coil */
    Q: function (c) {
      return figure(c, {
        bw: 8.2,
        body: 'M15.8 37.8 C15.8 30 17.8 25.4 22.5 25.4 C27.2 25.4 29.2 30 29.2 37.8 Z',
        hair: function (c) {
          return A('M17.6 19.8 C17.6 14 20 12.2 22.5 12.2 C25 12.2 27.4 14 27.4 19.8 C26.2 16.6 24.6 15.6 22.5 15.6 C20.4 15.6 18.8 16.6 17.6 19.8 Z', c.hair, c.ink, 0.6);
        },
        arms: function (c) {
          return A('M16.4 26.8 C14 29.4 14.1 33.8 15.9 36.6 L18.9 35.2 C17.5 32 17.6 29.2 19 27.2 Z', c.m, c.ink, 0.85) +
            A('M28.6 26.8 C31 28.4 31.6 31 30.8 33 L27.6 32.4 C28.2 30.8 28 29.2 27.2 27.6 Z', c.m, c.ink, 0.85);
        },
        hy: 19.8,
        hat: function (c) {
          return A('M18 19.4 C18 15.4 19.8 14.4 22.5 14.4 C25.2 14.4 27 15.4 27 19.4 Z', c.tr, c.ink, 0.9) +
            A('M17.4 19.4 C19.6 20.4 25.4 20.4 27.6 19.4', null, c.ink, 0.8);
        },
        prop: function (c) {
          return A('M19 25.6 L22.5 30 L26 25.6', null, c.tr, 1.2) +
            CI(26.6, 32, 4.4, null, c.ac2, 1.6) + CI(26.6, 32, 2, null, c.ac2, 1.4) +
            A('M22.2 32 C20 33.4 19 35 19.4 36.4', null, c.ac2, 1.4);
        }
      });
    },
    /* the captain: peaked cap and the telescope to the eye */
    K: function (c) {
      return figure(c, {
        bw: 8.8,
        body: 'M15.4 37.8 C15.4 29.2 17.6 23.4 22.5 23.4 C27.4 23.4 29.6 29.2 29.6 37.8 Z',
        hair: function (c) {
          return A('M17.4 16 C17.4 10.4 19.8 8.4 22.5 8.4 C25.2 8.4 27.6 10.4 27.6 16 C26.4 12.8 24.6 11.8 22.5 11.8 C20.4 11.8 18.6 12.8 17.4 16 Z', c.hair, c.ink, 0.6);
        },
        hy: 16.2,
        hr: 5,
        arms: function (c) {
          return A('M15.8 24.6 C13.4 27.6 13.6 32.6 15.4 35.8 L18.6 34.4 C17 31 17.1 27.6 18.6 25.4 Z', c.m, c.ink, 0.85) +
            A('M27.8 24 C30.6 23 31.8 20.8 31 18.6 L27.6 19.4 C28.2 21.2 27.8 22.6 26.6 23.4 Z', c.m, c.ink, 0.85);
        },
        hat: function (c) {
          return A('M17.2 15.6 C17.2 9.6 19.6 7.8 22.5 7.8 C25.4 7.8 27.8 9.6 27.8 15.6 Z', c.tr, c.ink, 0.9) +
            A('M14.6 15.6 C17.6 17.4 27.4 17.4 30.4 15.6', null, c.ink, 1.5) +
            A('M22.5 9 L22.5 12.4', null, c.ac, 1.1) +
            A('M19.4 13.4 L22.5 11.8 L25.6 13.4', null, c.ac, 0.9);
        },
        prop: function (c) {
          return G('rotate(-18 28 15.4)',
            RC(26.6, 12.6, 12.4, 5.6, 2, c.met, c.ink, 0.9) +
            RC(27.6, 13.6, 3.4, 3.6, 1, c.ac, c.ink, 0.6)) +
            A('M19.4 23.8 L22.5 29 L25.6 23.8', null, c.ink, 0.7) +
            A('M18.4 30.6 C20.4 29.8 24.6 29.8 26.6 30.6', null, c.ac2, 1.3);
        }
      });
    }
  };

  /* ---------------------------------------------------------- 9) مرتبطين */
  SETS.joblove = {
    /* the pawn is the ring box, ring standing up */
    P: function (c) {
      return base(c, 7.4) +
        A('M10.4 26 L34.6 26 L32.2 38.6 L12.8 38.6 Z', c.m, c.ink, 0.95) +
        A('M11 26 L13.2 18.4 L31.8 18.4 L34 26 Z', c.m2, c.ink, 0.9) +
        A('M12.6 25 L14 20 L31 20 L32.4 25 Z', c.ac, null, null, 0.45) +
        CI(22.5, 15.4, 4.6, null, c.met, 1.9) +
        A('M22.5 5.6 L26.4 9.6 L22.5 14.4 L18.6 9.6 Z', c.ac2, c.ink, 0.7) +
        A('M18.6 9.6 L26.4 9.6 M22.5 5.6 L22.5 14.4', null, c.ink, 0.45) +
        A('M22.5 30 v4.4 M20.6 32.2 h3.8', null, c.ac2, 1.2);
    },
    /* the bouquet */
    N: function (c) {
      return base(c, 7) +
        A('M16.4 24.4 L28.6 24.4 L24.6 39.4 L20.4 39.4 Z', c.m2, c.ink, 0.95) +
        A('M16.4 24.4 L22.5 31 L28.6 24.4', null, c.tr, 1) +
        A('M22.5 24.4 L22.5 12.6', null, c.ac, 1.2) +
        CI(22.5, 11, 3.6, c.ac, c.ink, 0.7) +
        CI(17.4, 13.4, 3.2, c.ac, c.ink, 0.7) + CI(27.6, 13.4, 3.2, c.ac, c.ink, 0.7) +
        CI(15.4, 18.4, 2.8, c.ac, c.ink, 0.65) + CI(29.6, 18.4, 2.8, c.ac, c.ink, 0.65) +
        CI(20, 17.4, 2.6, c.ac2, c.ink, 0.6) + CI(25, 17.4, 2.6, c.ac2, c.ink, 0.6) +
        CI(22.5, 11, 1.2, c.ac2, null) +
        A('M18.6 25.4 C20.4 26.6 24.6 26.6 26.4 25.4', null, c.ac2, 1.6) +
        A('M22.5 26.4 L18.6 29.4 M22.5 26.4 L26.4 29.4', null, c.ac2, 1.2);
    },
    /* the heart */
    B: function (c) {
      return base(c, 7.4) +
        A('M22.5 37.8 C8.6 27.8 8.6 16.4 14.6 13.4 C18.6 11.4 21.6 14.2 22.5 16.6 C23.4 14.2 26.4 11.4 30.4 13.4 C36.4 16.4 36.4 27.8 22.5 37.8 Z', c.m, c.ink, 0.95) +
        A('M14.8 20 C16.4 17.2 19.6 16.8 21.2 18.2', null, c.tr, 1.6) +
        A('M17.4 24.4 C19 22.6 21.2 22.4 22.4 23.2', null, c.tr, 1.1) +
        A('M29.6 12.4 L31.4 9 M32.4 15.4 L35.6 14.4 M28 9.4 L27.6 6.2', null, c.ac2, 1);
    },
    /* the kusha: the arch, the drape and the flowers */
    R: function (c) {
      var i, blooms = '';
      for (i = 0; i < 5; i++) blooms += CI(14.4 + i * 4.1, 12.4 - Math.sin(i / 4 * Math.PI) * 3.4, 2, c.ac, c.ink, 0.55);
      return base(c, 8.8) +
        RC(9.4, 15.4, 4.4, 23.4, 1.2, c.m2, c.ink, 0.9) +
        RC(31.2, 15.4, 4.4, 23.4, 1.2, c.m2, c.ink, 0.9) +
        A('M11.6 16 C11.6 4.4 33.4 4.4 33.4 16', null, c.ink, 6) +
        A('M11.6 16 C11.6 4.4 33.4 4.4 33.4 16', null, c.m, 4.2) +
        A('M13.4 16 C13.4 6.6 31.6 6.6 31.6 16', null, c.tr, 1, 0.8) +
        A('M14.6 15.4 C17.4 22.6 27.6 22.6 30.4 15.4', null, c.m2, 1.6, 0.9) +
        blooms +
        A('M22.5 6.6 L24.4 3.4 L26.4 6.6', null, c.ac2, 1.2) +
        RC(20.4, 33.4, 4.2, 5.4, 1, c.ac2, c.ink, 0.6);
    },
    /* the bride */
    Q: function (c) {
      return figure(c, {
        bw: 9.4,
        back: function (c) {
          return A('M17.4 20 C13 25.6 11.4 33 12.4 39.4 L32.6 39.4 C33.6 33 32 25.6 27.6 20 Z', c.m2, null, null, 0.55);
        },
        body: 'M19.4 24.6 C15.6 29.6 12.6 34.4 11.8 38.6 L33.2 38.6 C32.4 34.4 29.4 29.6 25.6 24.6 Z',
        arms: function (c) {
          return A('M17.6 26.4 C15.4 29.2 15.6 33 17.2 35.6 L20 34.2 C18.8 31.4 18.8 29.2 20 27.4 Z', c.m, c.ink, 0.85) +
            A('M27.4 26.4 C29.6 29.2 29.4 33 27.8 35.6 L25 34.2 C26.2 31.4 26.2 29.2 25 27.4 Z', c.m, c.ink, 0.85);
        },
        hy: 19.4,
        hair: function (c) {
          return A('M17.6 19.4 C17.6 13.4 20 11.6 22.5 11.6 C25 11.6 27.4 13.4 27.4 19.4 C26.2 16.2 24.6 15.2 22.5 15.2 C20.4 15.2 18.8 16.2 17.6 19.4 Z', c.hair, c.ink, 0.6);
        },
        hat: function (c) {
          return A('M19.4 11.6 L20.6 8 L22.5 10.6 L24.4 8 L25.6 11.6 Z', c.ac2, c.ink, 0.6) +
            A('M17.8 12.4 C19.8 11 25.2 11 27.2 12.4', null, c.ac2, 1);
        },
        prop: function (c) {
          return A('M18.6 24.8 L22.5 27.4 L26.4 24.8', null, c.tr, 1.2) +
            CI(22.5, 30.4, 4.4, c.ac, c.ink, 0.7) +
            CI(19.4, 28.6, 2.4, c.ac, c.ink, 0.6) + CI(25.6, 28.6, 2.4, c.ac, c.ink, 0.6) +
            CI(22.5, 33.4, 2.2, c.ac2, c.ink, 0.55) +
            LN(22.5, 34.4, 22.5, 37.6, c.ac2, 1.2);
        }
      });
    },
    /* the groom */
    K: function (c) {
      return figure(c, {
        bw: 8.8,
        legs: function (c) {
          return RC(17.4, 34, 4.6, 5.6, 1, c.m2, c.ink, 0.85) + RC(23, 34, 4.6, 5.6, 1, c.m2, c.ink, 0.85);
        },
        body: 'M15.4 36.4 C15.4 28.6 17.4 23 22.5 23 C27.6 23 29.6 28.6 29.6 36.4 Z',
        arms: function (c) {
          return A('M15.8 24.2 C13.4 27.4 13.6 32 15.4 35 L18.6 33.8 C17 30.6 17.1 27.2 18.6 25 Z', c.m, c.ink, 0.85) +
            A('M28.6 24.2 C31 27.4 30.8 32 29 35 L25.8 33.8 C27.4 30.6 27.3 27.2 25.8 25 Z', c.m, c.ink, 0.85);
        },
        hy: 16,
        hr: 5,
        hair: function (c) {
          return A('M17.4 15.8 C17.4 10 19.8 8 22.5 8 C25.2 8 27.6 10 27.6 15.8 C26.4 12.6 24.6 11.6 22.5 11.6 C20.4 11.6 18.6 12.6 17.4 15.8 Z', c.hair, c.ink, 0.6);
        },
        prop: function (c) {
          return A('M19.2 23.4 L22.5 28.4 L25.8 23.4', null, c.ink, 0.75) +
            A('M21.4 23.2 L22.5 25 L23.6 23.2 L22.5 27.6 Z', c.m2, c.ink, 0.6) +
            A('M20.4 24.6 L22.4 25.4 L20.4 26.2 Z', c.ac, c.ink, 0.5) +
            A('M24.6 24.6 L22.6 25.4 L24.6 26.2 Z', c.ac, c.ink, 0.5) +
            A('M15.8 30.6 L29.2 30.6', null, c.ink, 0.7) +
            CI(27.4, 22.4, 1.5, c.ac, c.ink, 0.55) + LN(27.4, 23.6, 27.4, 25.4, c.ac2, 0.9);
        }
      });
    }
  };

  /* ==========================================================================
     the sprite: pieces.js draws one <use> per style name, so each of the nine
     names needs twelve groups in the same 45x45 box.  White and black share
     the drawing and differ only in the palette, so both sides of a set are
     always the same shape (a set has to read as one set).
     ========================================================================== */
  function groups() {
    var out = '', i, j, t, set, col, c, k, letter;
    for (i = 0; i < THEMES.length; i++) {
      t = THEMES[i]; set = SETS[t];
      if (!set) continue;
      for (j = 0; j < KEYS.length; j++) {
        k = KEYS[j]; col = k.charAt(0); letter = k.charAt(1);
        c = PAL[t][col];
        out += '<g id="pz-' + t + '-' + k + '">' + (set[letter] ? set[letter](c) : '') + '</g>';
      }
    }
    return out;
  }

  function patchSprite() {
    var sprite = document.getElementById('pzSprite');
    if (!sprite) return false;
    var i, j, old;
    for (i = 0; i < THEMES.length; i++) {
      old = sprite.querySelectorAll('g[id^="pz-' + THEMES[i] + '-"]');
      for (j = old.length - 1; j >= 0; j--) old[j].parentNode.removeChild(old[j]);
    }
    var holder = document.createElement('div');
    holder.innerHTML = '<svg id="pzJobPacks" aria-hidden="true" focusable="false" ' +
      'style="position:absolute;width:0;height:0;overflow:hidden;pointer-events:none">' +
      groups() + '</svg>';
    document.body.insertBefore(holder.firstChild, document.body.firstChild);
    return true;
  }

  /* ==========================================================================
     the scenes behind the page — one full drawing per theme, drawn here so it
     stays sharp at any width and needs nothing from the network
     ========================================================================== */
  function sg(x, y, s, inner) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' + inner + '</g>'; }
  function sky(a, b) {
    return '<defs><linearGradient id="jpSky-' + a.replace('#', '') + b.replace('#', '') + '" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="' + a + '"/><stop offset="1" stop-color="' + b + '"/></linearGradient></defs>' +
      '<rect x="0" y="0" width="900" height="460" fill="url(#jpSky-' + a.replace('#', '') + b.replace('#', '') + ')" opacity=".55"/>';
  }
  function win(x, y, w, h, fill, op) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="2" fill="' + fill + '" opacity="' + (op || 0.5) + '"/>'; }

  var SCENES = {
    /* a hospital corridor: doors, a lit window, a trolley, an IV stand */
    jobdoc: function () {
      var s = sky('#dfeef8', '#a9cfe4');
      s += '<rect x="0" y="300" width="900" height="160" fill="#cfe3ef" opacity=".55"/>';
      s += '<path d="M0 300 H900" stroke="#8fb6cc" stroke-width="2" opacity=".7"/>';
      s += '<path d="M60 300 V120 H300 V300" fill="none" stroke="#8fb6cc" stroke-width="3" opacity=".55"/>';
      s += '<rect x="96" y="150" width="72" height="150" rx="6" fill="#bcd9ea" opacity=".6"/>';
      s += '<rect x="196" y="150" width="72" height="150" rx="6" fill="#bcd9ea" opacity=".6"/>';
      s += '<rect x="330" y="140" width="150" height="110" rx="8" fill="#eef7fd" opacity=".75"/>';
      s += '<path d="M405 140 V250 M330 195 H480" stroke="#8fb6cc" stroke-width="3" opacity=".6"/>';
      s += '<rect x="640" y="120" width="200" height="180" rx="10" fill="#dceaf4" opacity=".5"/>';
      s += '<path d="M740 170 v40 M720 190 h40" stroke="#4fa3c8" stroke-width="12" stroke-linecap="round" opacity=".75"/>';
      s += '<g opacity=".85"><rect x="520" y="248" width="150" height="14" rx="6" fill="#f6fafd" stroke="#7fa8c4" stroke-width="2"/>' +
        '<path d="M540 262 V300 M650 262 V300 M540 285 H650" stroke="#9fbccd" stroke-width="3"/>' +
        '<circle cx="540" cy="304" r="9" fill="none" stroke="#9fbccd" stroke-width="3"/><circle cx="650" cy="304" r="9" fill="none" stroke="#9fbccd" stroke-width="3"/></g>';
      s += '<g opacity=".8"><path d="M700 300 V170" stroke="#9fbccd" stroke-width="4"/>' +
        '<path d="M700 170 h16" stroke="#9fbccd" stroke-width="4"/><rect x="682" y="172" width="26" height="40" rx="8" fill="#eaf5fb" stroke="#7fa8c4" stroke-width="2"/>' +
        '<path d="M700 212 c0 26 -20 26 -20 60" fill="none" stroke="#4fa3c8" stroke-width="2.4"/></g>';
      s += '<rect x="0" y="418" width="900" height="42" fill="#b9d6e6" opacity=".45"/>';
      return s;
    },
    /* a classroom: board, desks, a window, a clock */
    jobteach: function () {
      var s = sky('#f6efdc', '#dcc9a2');
      var i, j, desk = '';
      for (i = 0; i < 3; i++) for (j = 0; j < 4; j++) {
        desk += '<g transform="translate(' + (110 + j * 190) + ' ' + (318 + i * 46) + ')" opacity=".8">' +
          '<rect x="0" y="0" width="120" height="14" rx="4" fill="#c9a06a" stroke="#8a6a3a" stroke-width="2"/>' +
          '<rect x="10" y="14" width="8" height="26" fill="#a8814f"/><rect x="102" y="14" width="8" height="26" fill="#a8814f"/></g>';
      }
      s += '<rect x="0" y="300" width="900" height="160" fill="#e3d2b0" opacity=".45"/>';
      s += '<path d="M0 300 H900" stroke="#a98a58" stroke-width="2" opacity=".5"/>';
      s += '<rect x="90" y="52" width="420" height="200" rx="8" fill="#2f6f4f" stroke="#7a5c32" stroke-width="10" opacity=".85"/>';
      s += '<g stroke="#e9f3ea" stroke-width="4" stroke-linecap="round" opacity=".7">' +
        '<path d="M130 100 H330"/><path d="M130 138 H420"/><path d="M130 176 H280"/><path d="M130 214 H380"/></g>';
      s += '<rect x="560" y="60" width="240" height="180" rx="8" fill="#eaf4fb" stroke="#a98a58" stroke-width="8" opacity=".8"/>';
      s += '<path d="M680 60 V240 M560 150 H800" stroke="#a98a58" stroke-width="4" opacity=".6"/>';
      s += '<circle cx="470" cy="300" r="22" fill="#f7f1e2" stroke="#8a6a3a" stroke-width="3" opacity=".8"/>' +
        '<path d="M470 288 V300 L478 306" stroke="#8a6a3a" stroke-width="3" fill="none" opacity=".8"/>';
      s += desk;
      return s;
    },
    /* a building on fire: flames, smoke, a ladder */
    jobfire: function () {
      var s = sky('#3a2320', '#7a3a24');
      s += '<rect x="0" y="320" width="900" height="140" fill="#2b2320" opacity=".6"/>';
      s += '<path d="M0 320 H900" stroke="#ffb15a" stroke-width="2" opacity=".35"/>';
      s += '<rect x="90" y="120" width="250" height="200" fill="#2e2622" opacity=".85"/>';
      s += win(120, 150, 44, 40, '#ffb15a', .55) + win(190, 150, 44, 40, '#ffd27a', .8) + win(260, 150, 44, 40, '#ffb15a', .4);
      s += win(120, 215, 44, 40, '#ff8a3c', .7) + win(190, 215, 44, 40, '#ffb15a', .5) + win(260, 215, 44, 40, '#ff6a2a', .75);
      s += '<g opacity=".85" fill="#ff7a2a">' +
        '<path d="M196 120 c-26-30 6-52 4-78 c30 22 44 44 40 78 z"/>' +
        '<path d="M258 122 c-18-22 4-38 4-56 c22 16 30 32 28 56 z" fill="#ffb15a"/>' +
        '<path d="M126 122 c-14-18 4-32 4-46 c18 14 24 28 22 46 z" fill="#ffd27a"/></g>';
      s += '<g opacity=".35" fill="#8d7f78">' +
        '<path d="M200 46 c-40-16 -10-46 22-46 c30 0 46 22 34 40 c-10 16 -36 20 -56 6 z"/>' +
        '<path d="M300 30 c-30-14 -4-34 18-34 c26 0 38 18 26 32 c-8 12 -28 14 -44 2 z"/></g>';
      s += '<g stroke="#f0d9a8" stroke-width="6" opacity=".7" fill="none"><path d="M420 330 L560 190"/><path d="M440 336 L580 196"/>' +
        '<path d="M444 300 h120 M456 274 h118 M470 246 h112 M486 220 h108"/></g>';
      s += '<rect x="400" y="330" width="200" height="40" rx="8" fill="#5a4a3c" opacity=".8"/>';
      s += '<circle cx="450" cy="378" r="16" fill="none" stroke="#c9b79a" stroke-width="6" opacity=".7"/>' +
        '<circle cx="552" cy="378" r="16" fill="none" stroke="#c9b79a" stroke-width="6" opacity=".7"/>';
      return s;
    },
    /* the street: a van, buildings, the road */
    jobmed: function () {
      var s = sky('#e8f2f8', '#b9d3e2');
      s += '<rect x="0" y="300" width="900" height="160" fill="#5c6670" opacity=".35"/>';
      s += '<rect x="0" y="300" width="900" height="160" fill="#8c949c" opacity=".25"/>';
      var i;
      for (i = 0; i < 6; i++) s += '<rect x="' + (40 + i * 150) + '" y="' + (170 + (i % 3) * 24) + '" width="120" height="' + (130 - (i % 3) * 24) + '" fill="#9fb4c4" opacity=".4"/>';
      s += '<rect x="0" y="392" width="900" height="8" fill="#f0e6c8" opacity=".6"/>';
      s += '<g opacity=".9"><rect x="330" y="250" width="250" height="110" rx="14" fill="#f7fbff" stroke="#7fa8c4" stroke-width="4"/>' +
        '<rect x="352" y="272" width="90" height="54" rx="8" fill="#bfd8e8" stroke="#7fa8c4" stroke-width="3"/>' +
        '<rect x="462" y="272" width="90" height="54" rx="8" fill="#bfd8e8" stroke="#7fa8c4" stroke-width="3"/>' +
        '<path d="M490 316 v34 M473 333 h34" stroke="#d93a3a" stroke-width="10" stroke-linecap="round"/>' +
        '<rect x="392" y="238" width="34" height="14" rx="5" fill="#d93a3a"/><rect x="484" y="238" width="34" height="14" rx="5" fill="#3f7fd0"/>' +
        '<circle cx="378" cy="364" r="20" fill="#3a4650" stroke="#22303a" stroke-width="4"/>' +
        '<circle cx="532" cy="364" r="20" fill="#3a4650" stroke="#22303a" stroke-width="4"/></g>';
      s += '<path d="M60 300 V180 h150 v120" fill="none" stroke="#8aa4b6" stroke-width="4" opacity=".5"/>' +
        '<path d="M700 300 V150 h140 v150" fill="none" stroke="#8aa4b6" stroke-width="4" opacity=".5"/>';
      s += '<g opacity=".55" stroke="#7d8b96" stroke-width="6" fill="none"><path d="M690 300 V190"/><path d="M690 190 h40"/><circle cx="734" cy="196" r="9" fill="#f7f1d0" stroke="none"/></g>';
      return s;
    },
    /* the city at night with the lights going */
    jobpolice: function () {
      var s = sky('#141d33', '#0a1020');
      var i, b;
      for (i = 0; i < 9; i++) {
        b = 60 + i * 95;
        var h = 130 + ((i * 47) % 120);
        s += '<rect x="' + b + '" y="' + (330 - h) + '" width="76" height="' + h + '" fill="#1b2740" opacity=".95"/>';
        var r, c;
        for (r = 0; r < Math.floor(h / 34); r++) for (c = 0; c < 3; c++) {
          if ((i + r + c) % 3) s += '<rect x="' + (b + 10 + c * 20) + '" y="' + (330 - h + 16 + r * 32) + '" width="12" height="14" rx="2" fill="#ffd98a" opacity="' + (0.25 + ((i + r) % 4) * 0.15) + '"/>';
        }
      }
      s += '<rect x="0" y="330" width="900" height="130" fill="#0d1424" opacity=".9"/>';
      s += '<path d="M0 396 H900" stroke="#e8eef8" stroke-width="5" stroke-dasharray="44 40" opacity=".35"/>';
      s += '<g opacity=".9"><rect x="330" y="286" width="220" height="66" rx="12" fill="#e8eef8" stroke="#1f2b45" stroke-width="3"/>' +
        '<rect x="352" y="298" width="80" height="40" rx="6" fill="#9fb6d4"/><rect x="448" y="298" width="80" height="40" rx="6" fill="#9fb6d4"/>' +
        '<rect x="392" y="270" width="44" height="14" rx="5" fill="#e04a4a"/><rect x="444" y="270" width="44" height="14" rx="5" fill="#4a7fe0"/></g>';
      s += '<circle cx="392" cy="270" r="52" fill="#e04a4a" opacity=".18"/><circle cx="488" cy="270" r="52" fill="#4a7fe0" opacity=".18"/>';
      s += '<circle cx="770" cy="70" r="34" fill="#e8eef8" opacity=".18"/>';
      return s;
    },
    /* the airport: tower, runway, a plane on the way up */
    jobpilot: function () {
      var s = sky('#cfe6f6', '#8fbfe0');
      s += '<g fill="#ffffff" opacity=".55"><ellipse cx="180" cy="96" rx="70" ry="26"/><ellipse cx="230" cy="86" rx="48" ry="22"/>' +
        '<ellipse cx="640" cy="70" rx="86" ry="28"/><ellipse cx="700" cy="58" rx="52" ry="22"/></g>';
      s += '<rect x="0" y="330" width="900" height="130" fill="#7d8894" opacity=".45"/>';
      s += '<path d="M0 330 H900" stroke="#eef4f8" stroke-width="3" opacity=".5"/>';
      s += '<g stroke="#f4f8fb" stroke-width="6" opacity=".55"><path d="M120 400 h70"/><path d="M240 400 h70"/><path d="M360 400 h70"/><path d="M480 400 h70"/><path d="M600 400 h70"/><path d="M720 400 h70"/></g>';
      s += '<g opacity=".9"><path d="M690 330 L706 200 H800 L816 330 Z" fill="#dbe7f2" stroke="#7f97ab" stroke-width="3"/>' +
        '<rect x="694" y="176" width="120" height="30" rx="6" fill="#a9cbe4" stroke="#7f97ab" stroke-width="3"/>' +
        '<rect x="700" y="164" width="108" height="14" rx="5" fill="#c8d8e6" stroke="#7f97ab" stroke-width="2"/>' +
        '<path d="M754 164 V132" stroke="#7f97ab" stroke-width="3"/><circle cx="754" cy="128" r="5" fill="#e8b13a"/></g>';
      s += '<g opacity=".85" fill="#f7fbff" stroke="#7f97ab" stroke-width="3"><path d="M300 176 c22 0 30 12 30 26 v30 h-60 v-30 c0-14 8-26 30-26 z"/>' +
        '<path d="M270 196 L206 214 v12 l64-14 z"/><path d="M330 196 L394 214 v12 l-64-14 z"/></g>';
      s += '<path d="M120 300 c60-14 120 8 180-4" stroke="#ffffff" stroke-width="8" fill="none" opacity=".35"/>';
      return s;
    },
    /* the deep: light shafts, fish, coral, bubbles */
    jobdive: function () {
      var s = sky('#0f4a63', '#052a3c');
      var i;
      for (i = 0; i < 5; i++) {
        s += '<path d="M' + (120 + i * 170) + ' 0 L' + (60 + i * 170) + ' 460 L' + (170 + i * 170) + ' 460 Z" fill="#9fe4f5" opacity=".07"/>';
      }
      s += '<path d="M0 400 C140 372 260 404 400 388 C540 372 700 404 900 382 L900 460 L0 460 Z" fill="#0a3446" opacity=".9"/>';
      s += '<g fill="#0d4256" opacity=".85"><path d="M120 400 c-6-30 -26-44 -26-70 c22 6 32 26 34 44 c4-26 18-40 36-46 c-2 28 -14 48 -30 72 z"/>' +
        '<path d="M700 402 c-8-26 -30-38 -30-62 c24 4 34 22 36 40 c6-22 20-34 38-38 c-4 24 -18 42 -34 60 z"/></g>';
      s += '<g fill="#124d63" opacity=".7"><path d="M400 404 c0-18 14-30 30-30 c18 0 30 12 30 30 z"/></g>';
      s += '<g stroke="#7fd8f0" stroke-width="3" fill="none" opacity=".35"><circle cx="240" cy="120" r="9"/><circle cx="262" cy="92" r="6"/><circle cx="228" cy="76" r="4"/>' +
        '<circle cx="640" cy="150" r="10"/><circle cx="664" cy="120" r="6"/><circle cx="626" cy="106" r="4"/></g>';
      s += '<g fill="#2f9ec4" opacity=".55"><path d="M470 150 c26-14 62-8 74 10 c-14 18 -50 22 -74 8 z"/><path d="M544 158 l16-10 v20 z"/>' +
        '<path d="M300 220 c20-10 46-6 56 8 c-12 14 -38 16 -56 6 z"/><path d="M356 226 l12-8 v16 z"/></g>';
      return s;
    },
    /* the harbour: water, boats, the lighthouse */
    jobsail: function () {
      var s = sky('#e2f0f8', '#a8cfe4');
      s += '<circle cx="740" cy="92" r="46" fill="#f7e2a8" opacity=".7"/>';
      s += '<rect x="0" y="300" width="900" height="160" fill="#4f8fb0" opacity=".45"/>';
      s += '<g stroke="#eaf6fb" stroke-width="4" fill="none" opacity=".5"><path d="M40 330 q30-10 60 0 t60 0"/><path d="M300 360 q30-10 60 0 t60 0"/>' +
        '<path d="M600 340 q30-10 60 0 t60 0"/><path d="M150 400 q30-10 60 0 t60 0"/></g>';
      s += '<g opacity=".85"><path d="M180 300 h150 l-20 46 h-110 z" fill="#f4f8fb" stroke="#5c7f96" stroke-width="3"/>' +
        '<path d="M255 300 V150" stroke="#5c7f96" stroke-width="5"/>' +
        '<path d="M258 160 c56 20 60 70 44 104 h-46 z" fill="#fbfdff" stroke="#5c7f96" stroke-width="3"/>' +
        '<path d="M250 168 c-44 18 -46 62 -34 96 h34 z" fill="#eaf2f8" stroke="#5c7f96" stroke-width="3"/></g>';
      s += '<g opacity=".8"><path d="M560 330 h120 l-16 34 h-88 z" fill="#f4f8fb" stroke="#5c7f96" stroke-width="3"/>' +
        '<path d="M620 330 V220" stroke="#5c7f96" stroke-width="4"/><path d="M623 228 l40 44 h-40 z" fill="#fbfdff" stroke="#5c7f96" stroke-width="3"/></g>';
      s += '<g opacity=".9"><path d="M60 300 L92 190 H132 L164 300 Z" fill="#f4f8fb" stroke="#5c7f96" stroke-width="3"/>' +
        '<rect x="86" y="164" width="52" height="26" rx="6" fill="#a9d4e8" stroke="#5c7f96" stroke-width="3"/>' +
        '<path d="M100 164 V138 H124 V164" fill="none" stroke="#5c7f96" stroke-width="3"/></g>';
      s += '<g stroke="#5c7f96" stroke-width="3" fill="none" opacity=".6"><path d="M400 120 q14-12 28 0"/><path d="M436 104 q12-10 24 0"/></g>';
      return s;
    },
    /* hearts and soft lights */
    joblove: function () {
      var s = sky('#f6dfe6', '#c98fa6');
      var i, x, y, r;
      for (i = 0; i < 14; i++) {
        x = 40 + ((i * 137) % 820); y = 60 + ((i * 89) % 280); r = 14 + (i % 4) * 12;
        s += '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#fff3f7" opacity="' + (0.12 + (i % 3) * 0.07) + '"/>';
      }
      var hearts = '';
      for (i = 0; i < 6; i++) {
        x = 90 + i * 140; y = 120 + ((i * 53) % 140); r = 12 + (i % 3) * 7;
        hearts += '<g transform="translate(' + x + ' ' + y + ') scale(' + (r / 20) + ')" opacity="' + (0.2 + (i % 3) * 0.12) + '">' +
          '<path d="M0 12 C-26 -6 -26 -28 -12 -34 C-4 -38 0 -30 0 -26 C0 -30 4 -38 12 -34 C26 -28 26 -6 0 12 Z" fill="#d1506d"/></g>';
      }
      s += hearts;
      s += '<path d="M0 350 C150 320 300 366 450 342 C600 318 750 360 900 336 L900 460 L0 460 Z" fill="#b87c92" opacity=".35"/>';
      s += '<g stroke="#fff6f8" stroke-width="3" fill="none" opacity=".4"><path d="M60 420 q60-40 130-10 q70 30 130-6"/>' +
        '<path d="M420 430 q60-40 130-10 q70 30 130-6"/></g>';
      return s;
    }
  };

  function sceneSvg() {
    var s = '<svg class="job-scene" viewBox="0 0 900 460" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">';
    for (var i = 0; i < THEMES.length; i++) {
      var t = THEMES[i];
      s += '<g id="jobScene-' + t + '" class="js-scene">' + (SCENES[t] ? SCENES[t]() : '') + '</g>';
    }
    return s + '</svg>';
  }
  function mountScene() {
    var deco = document.querySelector('.bg-deco');
    if (!deco) {
      deco = document.createElement('div');
      deco.className = 'bg-deco';
      deco.setAttribute('aria-hidden', 'true');
      document.body.insertBefore(deco, document.body.firstChild);
    }
    if (deco.querySelector('.job-scene')) return;
    var holder = document.createElement('div');
    holder.innerHTML = sceneSvg();
    deco.appendChild(holder.firstChild);
  }

  /* ==========================================================================
     wiring: the nine names join the board list and the piece list, answer
     t('th.<name>') with their Arabic name, and a job look is ONE choice —
     picking it in either list moves the pieces, the ground and the scene
     together, so a job board never ends up under the classic pieces.
     ========================================================================== */
  function isJob(k) { return THEMES.indexOf(k) > -1; }
  function isAr() {
    var l = 'ar';
    try { l = window.I18N ? I18N.getLang() : 'ar'; } catch (e) {}
    l = String(l);
    return l === 'eg' || l.indexOf('ar') === 0;
  }
  function pick(d) { return isAr() ? d.ar : d.en; }

  function register() {
    var App = window.App;
    if (!App || !App.boardThemes || !App.pieceThemes) return false;
    for (var i = 0; i < THEMES.length; i++) {
      if (App.boardThemes.indexOf(THEMES[i]) < 0) App.boardThemes.push(THEMES[i]);
      if (App.pieceThemes.indexOf(THEMES[i]) < 0) App.pieceThemes.push(THEMES[i]);
    }
    return true;
  }

  function patchI18N() {
    if (!window.I18N || I18N.__jobPacks) return;
    var orig = I18N.t;
    I18N.t = function (key, params) {
      var v = orig.call(I18N, key, params);
      if (v !== key) return v;
      var m = /^th\.(job[a-z]+)$/.exec(key);
      return m && LABELS[m[1]] ? pick(LABELS[m[1]]) : v;
    };
    I18N.__jobPacks = true;
  }

  /* the nine looks are part of the site from now on, so an old player who
     already has a saved unlock list still gets them (the shop never asks) */
  function ensureOwned() {
    try {
      var u = Store.get('unlocks');
      if (!u || typeof u !== 'object') u = {};
      var changed = false;
      for (var i = 0; i < THEMES.length; i++) {
        if (!u[THEMES[i]]) { u[THEMES[i]] = true; changed = true; }
      }
      if (changed) Store.set('unlocks', u);
    } catch (e) {}
  }

  function hookTheme() {
    var App = window.App;
    if (!App || App.__jobTheme) return;
    var inner = App.applyTheme;
    App.applyTheme = function () {
      ensureOwned();
      try {
        var b = Store.get('boardStyle'), p = Store.get('pieceStyle');
        if (isJob(b) && p !== b) Store.set('pieceStyle', b);
        else if (isJob(p) && b !== p) Store.set('boardStyle', p);
      } catch (e) {}
      return inner.apply(App, arguments);
    };
    App.__jobTheme = true;
  }

  function sync(k) {
    if (!isJob(k)) return;
    try { Store.set('boardStyle', k); Store.set('pieceStyle', k); } catch (e) {}
    var root = document.documentElement;
    root.setAttribute('data-board', k);
    root.setAttribute('data-pieces', k);
    ['boardPreview', 'piecesPreview'].forEach(function (id) {
      var pv = document.getElementById(id);
      if (pv) { pv.setAttribute('data-board', k); pv.setAttribute('data-pieces', k); }
    });
    ['boardRow', 'piecesRow'].forEach(function (id) {
      var row = document.getElementById(id);
      if (!row) return;
      var opts = row.querySelectorAll('.th-opt');
      for (var i = 0; i < opts.length; i++) opts[i].classList.toggle('on', opts[i].getAttribute('data-k') === k);
    });
  }

  function watchPicks() {
    document.addEventListener('click', function (e) {
      var b = e.target && e.target.closest ? e.target.closest('.th-opt[data-k]') : null;
      if (b) sync(b.getAttribute('data-k'));
    }, true);
  }

  function boot() {
    ensureOwned();
    register();
    patchI18N();
    hookTheme();
    mountScene();
    if (window.App && App.applyTheme) App.applyTheme();
  }

  if (!patchSprite()) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', patchSprite);
    else window.setTimeout(patchSprite, 0);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  watchPicks();

  window.JOBPACKS = { themes: THEMES.slice(), labels: LABELS, palettes: PAL };
})();
