/* ============================================================================
   MEMEPACK (v66) — ميمز الأحداث: صورة SVG + صوت، كله جوّا الموقع.

   كل ميم = رسمة SVG مرسومة بالسطور دي (مفيش ولا صورة ولا ملف من النت) + صوت
   بيتولّد بالـWebAudio. الرسمة والصوت بيطلعوا مع بعض في لحظة الحدث، وبعد
   ثانية ونص بيختفوا لوحدهم.

   الملفات: js/memepack.js و css/memepack.css بس. index.html زوّد سطرين
   (لينك الـCSS + سكربت)، وsw.js زوّد سطرين في PRECACHE. أي ربط مع الموقع
   بيحصل وقت التشغيل بـwrapping، فمفيش ملف تاني اتعدّل.

   الأحداث: غلطة فادحة، نقلة رائعة، كش مات، فوز، خسارة، تعادل، سلسلة
   انتصارات، أول فوز بعد خسارات.

   الاختيار في الإعدادات بيتحفظ في نفس مفتاح الموقع (shab7maser_chess_v1)
   تحت اسم memeLang: 'off' | 'ar' | 'en' | 'both'، والافتراضي 'off'.
   ============================================================================ */
(function () {
  'use strict';

  var KEY = 'memeLang';
  var HOLD_MS = 1500;          // الميم بيفضل على الشاشة ثانية ونص
  var OUT_MS = 300;            // وقت الخروج (متطابق مع css/memepack.css)
  var MAX_QUEUE = 2;           // أقصى ميمين مستنيين ورا بعض
  var BLUNDER_LOSS = 2;        // خسارة مادة كفاية لغلطة فادحة (نقطة=بيدق)
  var BRILLIANT_GAIN = 2;      // كسب مادة كفاية لنقلة رائعة
  var MAX_PER_GAME = 2;        // أقصى ميم غلطة وأقصى ميم نقلة رائعة في المباراة

  function storeGet(k, d) { try { return window.Store ? Store.get(k) : d; } catch (e) { return d; } }
  function storeSet(k, v) { try { if (window.Store) Store.set(k, v); } catch (e) {} }

  /* ------------------------------------------------------------------ *
   *  الاختيار: عربي بس / إنجليزي بس / الاتنين / مقفول                    *
   * ------------------------------------------------------------------ */

  var MODES = { off: 1, ar: 1, en: 1, both: 1 };

  function mode() {
    var v = storeGet(KEY, 'off');
    return MODES[v] ? v : 'off';
  }

  function setMode(v) {
    if (!MODES[v]) v = 'off';
    storeSet(KEY, v);
    return v;
  }

  /* لغة واجهة الموقع: اللهجة الأول زي js/audio.js */
  function uiLang() {
    var d = null, l = null;
    try { d = Store.get('dialect'); l = Store.get('lang'); } catch (e) {}
    if (d && /^(ar|eg|fl|sd)$/.test(d)) return d;
    if (!l && window.I18N && I18N.getLang) { try { l = I18N.getLang(); } catch (e) {} }
    return l || 'ar';
  }

  function isAr() {
    var l = String(uiLang());
    return l === 'eg' || l === 'fl' || l === 'sd' || /^ar/.test(l);
  }

  var LBL = {
    ar: {
      title: 'الميمز',
      row: 'ميمز الأحداث',
      hint: 'الميمز بتظهر على الأحداث الكبيرة، وبتقدر تقفلها خالص.',
      mAr: 'عربي بس', mEn: 'إنجليزي بس', mBoth: 'الاتنين مع بعض', mOff: 'مقفول خالص',
      test: 'جرّب', testBtn: 'شوف ميم',
      testHint: 'الزرار ده بيعرض ميم تجربة على الشاشة، والصوت بيمشي على إعدادات الصوت.'
    },
    en: {
      title: 'Memes',
      row: 'Event memes',
      hint: 'Memes show up on the big moments, and you can switch them off completely.',
      mAr: 'Arabic only', mEn: 'English only', mBoth: 'Both together', mOff: 'Off',
      test: 'Try it', testBtn: 'Show a meme',
      testHint: 'This button shows a test meme on the screen; its sound follows your sound settings.'
    }
  };

  function L(k) {
    var set = isAr() ? LBL.ar : LBL.en;
    return set[k] != null ? set[k] : LBL.en[k];
  }

  /* ------------------------------------------------------------------ *
   *  الكتالوج: ٨ أحداث × لغتين، وكل ميم ليه رسمة وعبارة وصوت              *
   * ------------------------------------------------------------------ */

  var MEMES = {
    blunder: {
      art: 'blunder',
      ar: { text: 'غلطة فادحة!', fs: 21, dir: 'rtl', tag: 'هههه', skin: '#ffd7b5', bg1: '#7c2d12', bg2: '#1c1917', alt: 'وش مصدوم وقطعة شطرنج مكسورة' },
      en: { text: 'BIG BLUNDER!', fs: 18, dir: 'ltr', tag: 'LOL', skin: '#f3c99a', bg1: '#7f1d1d', bg2: '#111827', alt: 'shocked face and a broken chess piece' }
    },
    brilliant: {
      art: 'brilliant',
      ar: { text: 'نقلة رائعة!', fs: 21, dir: 'rtl', tag: 'جامد', skin: '#ffd7b5', bg1: '#0e7490', bg2: '#082f49', alt: 'وش عينه نجوم وحواليها لمعان' },
      en: { text: 'BRILLIANT!', fs: 19, dir: 'ltr', tag: 'WOW', skin: '#f3c99a', bg1: '#6d28d9', bg2: '#1e1b4b', alt: 'star-eyed face with sparkles' }
    },
    mate: {
      art: 'mate',
      ar: { text: 'كش مات!', fs: 23, dir: 'rtl', tag: 'خلص', skin: '#e8e8f0', bg1: '#b45309', bg2: '#1c1917', alt: 'ملك شطرنج واقع وعليه تاج' },
      en: { text: 'CHECKMATE!', fs: 18, dir: 'ltr', tag: 'GG', skin: '#e8e8f0', bg1: '#9a3412', bg2: '#0c0a09', alt: 'a falling chess king with a crown' }
    },
    win: {
      art: 'win',
      ar: { text: 'كسبت!', fs: 24, dir: 'rtl', tag: 'برافو', skin: '#ffd7b5', bg1: '#047857', bg2: '#052e2b', alt: 'وش مبسوط وجانبه كأس' },
      en: { text: 'YOU WIN!', fs: 20, dir: 'ltr', tag: 'GG', skin: '#f3c99a', bg1: '#15803d', bg2: '#052e16', alt: 'happy face next to a trophy' }
    },
    loss: {
      art: 'loss',
      ar: { text: 'خسارة…', fs: 23, dir: 'rtl', tag: 'أوه', skin: '#e9d5bd', bg1: '#334155', bg2: '#0f172a', alt: 'وش زعلان ودموع' },
      en: { text: 'YOU LOSE…', fs: 18, dir: 'ltr', tag: 'OUCH', skin: '#e9d5bd', bg1: '#3f3f46', bg2: '#18181b', alt: 'sad face with a tear' }
    },
    draw: {
      art: 'draw',
      ar: { text: 'تعادل', fs: 24, dir: 'rtl', tag: 'ولا حد', skin: '#ffd7b5', bg1: '#4b5563', bg2: '#111827', alt: 'وش محايد بيهز كتفه' },
      en: { text: 'DRAW', fs: 23, dir: 'ltr', tag: 'MEH', skin: '#f3c99a', bg1: '#52525b', bg2: '#18181b', alt: 'neutral face shrugging' }
    },
    streak: {
      art: 'streak',
      ar: { text: 'سلسلة انتصارات!', fs: 17, dir: 'rtl', tag: 'نار', skin: '#ffd7b5', bg1: '#c2410c', bg2: '#1c1917', alt: 'وش متحمس ورا لهب وتيجان' },
      en: { text: 'WIN STREAK!', fs: 17, dir: 'ltr', tag: 'FIRE', skin: '#f3c99a', bg1: '#ea580c', bg2: '#1c1917', alt: 'pumped face with flames and crowns' }
    },
    comeback: {
      art: 'comeback',
      ar: { text: 'رجعت تاني!', fs: 20, dir: 'rtl', tag: 'أهو', skin: '#ffd7b5', bg1: '#0f766e', bg2: '#042f2e', alt: 'وش عازمه وسهم طالع لفوق' },
      en: { text: 'BACK IN IT!', fs: 18, dir: 'ltr', tag: 'YES', skin: '#f3c99a', bg1: '#0e7490', bg2: '#082f49', alt: 'determined face with an arrow going up' }
    }
  };

  /* ------------------------------------------------------------------ *
   *  الرسم: أدوات صغيرة، وبعدها رسمة كل حدث                             *
   * ------------------------------------------------------------------ */

  function eyesX(cx, cy, s, col) {
    return '<path d="M' + (cx - s) + ' ' + (cy - s) + ' l' + (2 * s) + ' ' + (2 * s) +
      ' M' + (cx + s) + ' ' + (cy - s) + ' l' + (-2 * s) + ' ' + (2 * s) + '" stroke="' + col +
      '" stroke-width="4.4" stroke-linecap="round" fill="none"/>';
  }

  function eyesStar(cx, cy, r, col) {
    var out = '', i, a;
    for (i = 0; i < 2; i++) {
      var x = i ? cx + 15 : cx - 15;
      out += '<path d="M' + x + ' ' + (cy - r) + ' l' + (r * 0.28) + ' ' + (r * 0.72) + ' l' + (r * 0.72) + ' ' + (r * 0.28) +
        ' l' + (-r * 0.72) + ' ' + (r * 0.28) + ' l' + (-r * 0.28) + ' ' + (r * 0.72) + ' l' + (-r * 0.28) + ' ' + (-r * 0.72) +
        ' l' + (-r * 0.72) + ' ' + (-r * 0.28) + ' l' + (r * 0.72) + ' ' + (-r * 0.28) + 'z" fill="' + col + '"/>';
    }
    return out;
  }

  function eyesOpen(cx, cy, col) {
    return '<circle cx="' + (cx - 15) + '" cy="' + cy + '" r="8" fill="#fff"/>' +
      '<circle cx="' + (cx + 15) + '" cy="' + cy + '" r="8" fill="#fff"/>' +
      '<circle cx="' + (cx - 14) + '" cy="' + (cy + 1) + '" r="3.6" fill="' + col + '"/>' +
      '<circle cx="' + (cx + 16) + '" cy="' + (cy + 1) + '" r="3.6" fill="' + col + '"/>';
  }

  function sparkle(x, y, r, col) {
    return '<path d="M' + x + ' ' + (y - r) + ' L' + (x + r * 0.34) + ' ' + (y - r * 0.34) + ' L' + (x + r) + ' ' + y +
      ' L' + (x + r * 0.34) + ' ' + (y + r * 0.34) + ' L' + x + ' ' + (y + r) + ' L' + (x - r * 0.34) + ' ' + (y + r * 0.34) +
      ' L' + (x - r) + ' ' + y + ' L' + (x - r * 0.34) + ' ' + (y - r * 0.34) + 'z" fill="' + col + '"/>';
  }

  function crown(x, y, w, col, ink) {
    var h = w * 0.6;
    return '<path d="M' + x + ' ' + (y + h) + ' L' + x + ' ' + y + ' L' + (x + w * 0.25) + ' ' + (y + h * 0.45) +
      ' L' + (x + w * 0.5) + ' ' + y + ' L' + (x + w * 0.75) + ' ' + (y + h * 0.45) + ' L' + (x + w) + ' ' + y +
      ' L' + (x + w) + ' ' + (y + h) + 'z" fill="' + col + '" stroke="' + (ink || 'rgba(0,0,0,.35)') + '" stroke-width="1.4" stroke-linejoin="round"/>';
  }

  function flame(x, y, s, c1, c2) {
    return '<path d="M' + x + ' ' + y + ' c' + (-s * 0.9) + ' ' + (-s * 0.2) + ' ' + (-s * 0.5) + ' ' + (-s * 1.1) + ' ' + (s * 0.15) + ' ' + (-s * 1.5) +
      ' c' + (s * 0.1) + ' ' + (s * 0.45) + ' ' + (s * 0.75) + ' ' + (s * 0.7) + ' ' + (s * 0.6) + ' ' + (s * 1.35) +
      ' c' + (-s * 0.1) + ' ' + (s * 0.35) + ' ' + (-s * 0.9) + ' ' + (s * 0.4) + ' ' + (-s * 0.75) + ' ' + (-s * 0.15) + 'z" fill="' + c1 + '"/>' +
      '<path d="M' + x + ' ' + (y - s * 0.15) + ' c' + (-s * 0.3) + ' ' + (s * 0.25) + ' ' + (-s * 0.15) + ' ' + (s * 0.6) + ' ' + (s * 0.2) + ' ' + (s * 0.6) +
      ' c' + (s * 0.3) + ' 0 ' + (s * 0.45) + ' ' + (-s * 0.3) + ' ' + (s * 0.1) + ' ' + (-s * 0.6) + 'z" fill="' + c2 + '"/>';
  }

  /* خلفية الرسمة: نجوم صغيرة ثابتة، بتدي إحساس الستيكر */
  function bgDots(col) {
    var pts = [[26, 26], [190, 30], [40, 118], [184, 116], [110, 18], [64, 14], [152, 12]];
    var out = '', i;
    for (i = 0; i < pts.length; i++) {
      out += '<circle cx="' + pts[i][0] + '" cy="' + pts[i][1] + '" r="' + (i % 2 ? 2.2 : 3) + '" fill="' + col + '" opacity="' + (i % 2 ? 0.5 : 0.32) + '"/>';
    }
    return out;
  }

  function faceBase(skin) {
    return '<circle cx="110" cy="70" r="40" fill="' + skin + '" stroke="rgba(0,0,0,.28)" stroke-width="2"/>';
  }

  var ART = {
    /* غلطة فادحة: وش مصدوم، عينين مقفولين X، فم مفتوح، نقطة عرق، وقطعة مكسورة */
    blunder: function (m) {
      var rays = '', i, a;
      for (i = 0; i < 8; i++) {
        a = (Math.PI * 2 / 8) * i + 0.39;
        rays += '<line x1="' + (110 + Math.cos(a) * 45).toFixed(1) + '" y1="' + (70 + Math.sin(a) * 45).toFixed(1) +
          '" x2="' + (110 + Math.cos(a) * 55).toFixed(1) + '" y2="' + (70 + Math.sin(a) * 55).toFixed(1) +
          '" stroke="#fca5a5" stroke-width="3" stroke-linecap="round" opacity=".75"/>';
      }
      return rays + faceBase(m.skin) +
        eyesX(95, 62, 7, '#2b2118') + eyesX(125, 62, 7, '#2b2118') +
        '<ellipse cx="110" cy="93" rx="13" ry="10" fill="#43241a"/>' +
        '<ellipse cx="110" cy="98" rx="7" ry="4" fill="#ef7b7b"/>' +
        '<path d="M154 40 c7 10 8 13 0 17 c-8 -4 -7 -7 0 -17z" fill="#7fd3ff" stroke="#38bdf8" stroke-width="1.2"/>' +
        '<g transform="translate(18 84) rotate(-14)">' +
        '<circle cx="18" cy="8" r="9" fill="#e2e8f0" stroke="#94a3b8" stroke-width="1.6"/>' +
        '<path d="M12 17 h12 l3 14 h-18z" fill="#e2e8f0" stroke="#94a3b8" stroke-width="1.6"/>' +
        '<path d="M8 32 h20 v5 h-20z" fill="#e2e8f0" stroke="#94a3b8" stroke-width="1.6"/>' +
        '<path d="M16 4 l4 6 l-5 3 l6 5" stroke="#ef4444" stroke-width="1.8" fill="none" stroke-linecap="round"/>' +
        '</g>';
    },

    /* نقلة رائعة: عينين نجوم، لمعان حوالي الوش، وابتسامة كبيرة */
    brilliant: function (m) {
      return faceBase(m.skin) +
        eyesStar(110, 60, 9, '#ffd54a') +
        '<path d="M88 88 q22 20 44 0" stroke="#2b2118" stroke-width="4.4" fill="none" stroke-linecap="round"/>' +
        '<path d="M84 86 q4 4 0 8" stroke="#2b2118" stroke-width="2.4" fill="none"/>' +
        '<path d="M136 86 q-4 4 0 8" stroke="#2b2118" stroke-width="2.4" fill="none"/>' +
        sparkle(40, 30, 11, '#a5f3fc') + sparkle(180, 34, 9, '#fde68a') +
        sparkle(30, 96, 8, '#fde68a') + sparkle(190, 96, 10, '#a5f3fc') +
        '<g transform="translate(158 104)"><path d="M12 0 l10 12 l-10 12 l-10 -12z" fill="#22d3ee" stroke="#0e7490" stroke-width="1.4"/></g>';
    },

    /* كش مات: ملك مايل، تاج ذهبي، وعينين مقفولين */
    mate: function (m) {
      return '<g transform="rotate(-11 110 84)">' +
        '<rect x="88" y="46" width="44" height="10" rx="4" fill="#f59e0b"/>' +
        crown(86, 30, 48, '#fbbf24', '#b45309') +
        '<path d="M92 56 h36 l6 44 h-48z" fill="' + m.skin + '" stroke="rgba(0,0,0,.3)" stroke-width="2"/>' +
        '<rect x="82" y="100" width="56" height="9" rx="4" fill="#cbd5e1"/>' +
        '<circle cx="110" cy="76" r="16" fill="rgba(255,255,255,.55)"/>' +
        eyesX(104, 74, 4.6, '#1f2937') + eyesX(116, 74, 4.6, '#1f2937') +
        '<path d="M104 86 q6 -5 12 0" stroke="#1f2937" stroke-width="2.6" fill="none" stroke-linecap="round"/>' +
        '</g>' +
        sparkle(38, 40, 10, '#fde68a') + sparkle(184, 46, 9, '#fde68a') +
        '<path d="M30 104 q10 -12 22 -2" stroke="#f59e0b" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8"/>';
    },

    /* فوز: وش مبسوط وكأس */
    win: function (m) {
      return faceBase(m.skin) +
        '<path d="M88 60 q7 -8 14 0" stroke="#2b2118" stroke-width="3.4" fill="none" stroke-linecap="round"/>' +
        '<path d="M118 60 q7 -8 14 0" stroke="#2b2118" stroke-width="3.4" fill="none" stroke-linecap="round"/>' +
        '<path d="M86 82 q24 26 48 0" stroke="#2b2118" stroke-width="4.6" fill="none" stroke-linecap="round"/>' +
        '<circle cx="80" cy="84" r="6" fill="#fb7185" opacity=".45"/>' +
        '<circle cx="140" cy="84" r="6" fill="#fb7185" opacity=".45"/>' +
        '<g transform="translate(160 62)">' +
        '<path d="M0 0 h30 v10 a15 15 0 0 1 -30 0z" fill="#fbbf24" stroke="#b45309" stroke-width="1.6"/>' +
        '<path d="M0 2 a7 7 0 0 0 0 12 M30 2 a7 7 0 0 1 0 12" fill="none" stroke="#b45309" stroke-width="2"/>' +
        '<rect x="12" y="26" width="6" height="8" fill="#b45309"/>' +
        '<rect x="5" y="34" width="20" height="5" rx="2" fill="#b45309"/>' +
        '</g>' + sparkle(40, 34, 9, '#bbf7d0');
    },

    /* خسارة: وش زعلان ودمعة */
    loss: function (m) {
      return faceBase(m.skin) +
        '<path d="M88 62 q7 6 14 0" stroke="#2b2118" stroke-width="3.2" fill="none" stroke-linecap="round"/>' +
        '<path d="M118 62 q7 6 14 0" stroke="#2b2118" stroke-width="3.2" fill="none" stroke-linecap="round"/>' +
        '<path d="M92 94 q18 -14 36 0" stroke="#2b2118" stroke-width="4.2" fill="none" stroke-linecap="round"/>' +
        '<path d="M96 66 c4 8 5 12 0 15 c-5 -3 -4 -7 0 -15z" fill="#7fd3ff" stroke="#38bdf8" stroke-width="1.1"/>' +
        '<path d="M150 44 c5 8 6 10 0 13 c-6 -3 -5 -5 0 -13z" fill="#7fd3ff" stroke="#38bdf8" stroke-width="1.1"/>' +
        '<path d="M34 34 l4 10 M28 52 l4 10 M42 60 l4 10" stroke="#93c5fd" stroke-width="2.4" stroke-linecap="round" opacity=".7"/>' +
        '<path d="M176 30 l4 10 M170 48 l4 10" stroke="#93c5fd" stroke-width="2.4" stroke-linecap="round" opacity=".7"/>';
    },

    /* تعادل: وش محايد بيهز كتفه */
    draw: function (m) {
      return faceBase(m.skin) +
        eyesOpen(110, 62, '#2b2118') +
        '<path d="M94 92 h32" stroke="#2b2118" stroke-width="4.2" stroke-linecap="round"/>' +
        '<g transform="translate(150 96)"><circle cx="16" cy="16" r="16" fill="rgba(255,255,255,.14)" stroke="rgba(255,255,255,.45)" stroke-width="1.8"/>' +
        '<path d="M8 11 h16 M8 21 h16" stroke="#e5e7eb" stroke-width="3" stroke-linecap="round"/></g>';
    },

    /* سلسلة انتصارات: لهب ورا الوش وتلات تيجان */
    streak: function (m) {
      return '<g transform="translate(52 96) scale(1.9)">' +
        '<path d="M0 0 C-9 -2 -5 -11 1.5 -15 C2.5 -10.5 7.5 -8 6 -1.5 C5 2 -4 3 -3 -1 Z" fill="#f97316"/>' +
        '<path d="M0 -1 C-4 1 -3 4 1 4 C4 4 4 1 1.5 -2 Z" fill="#fde68a"/></g>' +
        '<g transform="translate(160 96) scale(1.9)">' +
        '<path d="M0 0 C-9 -2 -5 -11 1.5 -15 C2.5 -10.5 7.5 -8 6 -1.5 C5 2 -4 3 -3 -1 Z" fill="#f97316"/>' +
        '<path d="M0 -1 C-4 1 -3 4 1 4 C4 4 4 1 1.5 -2 Z" fill="#fde68a"/></g>' +
        faceBase(m.skin) +
        '<path d="M86 52 l14 6" stroke="#2b2118" stroke-width="3.4" stroke-linecap="round"/>' +
        '<path d="M134 52 l-14 6" stroke="#2b2118" stroke-width="3.4" stroke-linecap="round"/>' +
        eyesOpen(110, 66, '#2b2118') +
        '<path d="M92 88 q18 16 36 0" stroke="#2b2118" stroke-width="4.2" fill="none" stroke-linecap="round"/>' +
        crown(84, 8, 22, '#fbbf24', '#b45309') + crown(150, 16, 19, '#fbbf24', '#b45309');
    },

    /* رجعت تاني: وش عازمه وسهم طالع لفوق */
    comeback: function (m) {
      return faceBase(m.skin) +
        '<path d="M86 54 l16 5" stroke="#2b2118" stroke-width="3.4" stroke-linecap="round"/>' +
        '<path d="M134 54 l-16 5" stroke="#2b2118" stroke-width="3.4" stroke-linecap="round"/>' +
        eyesOpen(110, 66, '#2b2118') +
        '<path d="M94 90 q16 12 32 0" stroke="#2b2118" stroke-width="4" fill="none" stroke-linecap="round"/>' +
        '<g transform="translate(158 30)">' +
        '<path d="M14 0 L28 18 L20 18 L20 44 L8 44 L8 18 L0 18z" fill="#34d399" stroke="#047857" stroke-width="1.6" stroke-linejoin="round"/>' +
        '</g>' +
        '<g transform="translate(26 88) scale(1.5)">' +
        '<path d="M0 0 C-9 -2 -5 -11 1.5 -15 C2.5 -10.5 7.5 -8 6 -1.5 C5 2 -4 3 -3 -1 Z" fill="#fbbf24"/>' +
        '</g>' +
        '<path d="M40 34 q10 -12 22 -4" stroke="#6ee7b7" stroke-width="2.6" fill="none" stroke-linecap="round" opacity=".8"/>';
    }
  };

  function xmlEsc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  /* ميم كامل: خلفية متدرجة + الرسمة + شريط العبارة + ستيكر صغير في الركن */
  function svgFor(ev, lang) {
    var spec = MEMES[ev];
    var m = spec[lang];
    var uid = 'mpk-' + ev + '-' + lang;
    var ty = 134 + 25 + Math.round(m.fs * 0.34);
    return '<svg viewBox="0 0 220 190" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + xmlEsc(m.alt) + '">' +
      '<defs><linearGradient id="' + uid + '" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="' + m.bg1 + '"/><stop offset="1" stop-color="' + m.bg2 + '"/></linearGradient></defs>' +
      '<rect width="220" height="190" rx="16" fill="url(#' + uid + ')"/>' +
      bgDots('#ffffff') +
      ART[spec.art](m) +
      '<rect x="8" y="134" width="204" height="50" rx="14" fill="rgba(8,12,16,.66)"/>' +
      '<text class="mpk-txt" x="110" y="' + ty + '" text-anchor="middle" direction="' + m.dir + '" font-size="' + m.fs +
      '" fill="#ffffff">' + xmlEsc(m.text) + '</text>' +
      '</svg>';
  }

  /* ------------------------------------------------------------------ *
   *  الصوت: WebAudio بس، مفيش ملف صوت، وبيحترم مفتاح الصوت والمكتوم      *
   * ------------------------------------------------------------------ */

  var AC = window.AudioContext || window.webkitAudioContext;
  var actx = null;
  var bus = null;
  var unlocked = false;

  function ensureCtx() {
    if (!AC) return null;
    if (!actx) {
      try { actx = new AC(); } catch (e) { return null; }
      bus = actx.createGain();
      bus.gain.value = 1;
      bus.connect(actx.destination);
    }
    if (actx.state === 'suspended') {
      try { var p = actx.resume(); if (p && p.catch) p.catch(function () {}); } catch (e) {}
    }
    return actx;
  }

  /* الصوت بيتحكم فيه زرار الصوت الرئيسي والمكتوم في js/audio.js */
  function audioAllowed() {
    try {
      if (window.Sound) {
        if (Sound.isMuted && Sound.isMuted()) return false;
        if (Sound.on && !Sound.on()) return false;
      }
    } catch (e) {}
    return true;
  }

  function level() {
    var a = storeGet('audio', null);
    var v = (a && typeof a.sfxVol === 'number') ? a.sfxVol : 0.6;
    if (!isFinite(v)) v = 0.6;
    return v < 0 ? 0 : (v > 1 ? 1 : v);
  }

  function t0() { return actx ? actx.currentTime : 0; }

  function tone(freq, dur, type, gain, at, glide) {
    if (!actx) return;
    var t = at == null ? t0() : at;
    var o = actx.createOscillator();
    var g = actx.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(Math.max(20, freq), t);
    if (glide) o.frequency.exponentialRampToValueAtTime(Math.max(20, glide), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), t + Math.min(0.012, dur * 0.3));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    g.connect(bus);
    o.start(t);
    o.stop(t + dur + 0.02);
    o.onended = function () { try { o.disconnect(); g.disconnect(); } catch (e) {} };
  }

  function noiseHit(dur, freq, q, gain, type, at) {
    if (!actx) return;
    var t = at == null ? t0() : at;
    var len = Math.max(1, Math.floor(actx.sampleRate * dur));
    var buf = actx.createBuffer(1, len, actx.sampleRate);
    var d = buf.getChannelData(0), i;
    for (i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    var src = actx.createBufferSource();
    src.buffer = buf;
    var f = actx.createBiquadFilter();
    f.type = type || 'bandpass';
    f.frequency.value = Math.max(60, Math.min(12000, freq));
    f.Q.value = q == null ? 1 : q;
    var g = actx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), t + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f); f.connect(g); g.connect(bus);
    src.start(t);
    src.stop(t + dur + 0.02);
    src.onended = function () { try { src.disconnect(); f.disconnect(); g.disconnect(); } catch (e) {} };
  }

  function bell(freq, at, dur, gain) {
    tone(freq, dur, 'sine', gain, at);
    tone(freq * 2.76, dur * 0.55, 'sine', gain * 0.3, at);
  }

  var SOUND = {
    /* غلطة فادحة: نغمة هابطة + طرقة تحت */
    blunder: function (k) {
      var t = t0();
      tone(300 * k, 0.5, 'sawtooth', 0.10, t, 110 * k);
      noiseHit(0.1, 420, 0.8, 0.07, 'lowpass', t + 0.44);
      tone(88 * k, 0.28, 'sine', 0.13, t + 0.44, 62 * k);
    },
    /* نقلة رائعة: أربع جرسات طالعة + لمعان */
    brilliant: function (k) {
      var t = t0(), notes = [880, 1108.7, 1318.5, 1760], i;
      for (i = 0; i < notes.length; i++) bell(notes[i] * k, t + i * 0.065, 0.3, 0.075);
      noiseHit(0.3, 6200, 1.6, 0.03, 'highpass', t + 0.02);
    },
    /* كش مات: ضربة تحت، هبوط، وجرسة فوق */
    mate: function (k) {
      var t = t0();
      tone(72 * k, 0.5, 'sine', 0.18, t, 44 * k);
      noiseHit(0.22, 240, 0.7, 0.12, 'lowpass', t);
      tone(420 * k, 0.22, 'square', 0.055, t + 0.06, 150 * k);
      bell(1046 * k, t + 0.34, 0.45, 0.09);
    },
    /* فوز: أربع نغمات طالعة */
    win: function (k) {
      var t = t0(), notes = [523.3, 659.3, 784, 1046.5], i;
      for (i = 0; i < notes.length; i++) tone(notes[i] * k, 0.3, 'triangle', 0.1, t + i * 0.08);
      noiseHit(0.26, 5200, 1.5, 0.025, 'highpass', t + 0.1);
    },
    /* خسارة: نغمتين هابطتين بهدوء */
    loss: function (k) {
      var t = t0();
      tone(392 * k, 0.34, 'sine', 0.1, t, 330 * k);
      tone(294 * k, 0.5, 'sine', 0.1, t + 0.3, 220 * k);
    },
    /* تعادل: نغمتين زي بعض، مفيش فرحة ومفيش زعل */
    draw: function (k) {
      var t = t0();
      tone(330 * k, 0.2, 'triangle', 0.08, t);
      tone(330 * k, 0.26, 'triangle', 0.08, t + 0.22);
    },
    /* سلسلة انتصارات: جري سريع طالع + كيك */
    streak: function (k) {
      var t = t0(), notes = [523.3, 659.3, 784, 1046.5, 1318.5], i;
      tone(96, 0.16, 'sine', 0.14, t, 60);
      for (i = 0; i < notes.length; i++) tone(notes[i] * k, 0.14, 'square', 0.05, t + 0.05 + i * 0.055);
      noiseHit(0.4, 3000, 1.1, 0.05, 'bandpass', t + 0.1);
    },
    /* رجعت تاني: كيك + تلات نغمات طالعة */
    comeback: function (k) {
      var t = t0();
      tone(110, 0.18, 'sine', 0.14, t, 70);
      bell(659.3 * k, t + 0.04, 0.3, 0.08);
      bell(784 * k, t + 0.13, 0.3, 0.08);
      bell(987.8 * k, t + 0.22, 0.4, 0.09);
    }
  };

  /* الإنجليزي بيتنقل نغمة فوق، فكل ميم ليه صوته الخاص */
  function playSound(ev, lang) {
    if (!audioAllowed()) return false;
    if (!ensureCtx()) return false;
    var fn = SOUND[ev];
    if (!fn) return false;
    var g = level();
    if (g <= 0.001) return false;
    try { bus.gain.setValueAtTime(g, t0()); } catch (e) {}
    try { fn(lang === 'en' ? 1.122 : 1); sounded++; } catch (e) {}
    return true;
  }

  /* ------------------------------------------------------------------ *
   *  الطبقة: ميم صغير في ركن الشاشة، مش بيغطي الرقعة ومش بياخد لمس       *
   * ------------------------------------------------------------------ */

  var layer = null;
  var current = null;
  var busy = false;
  var queue = [];
  var lastAt = {};
  var holdTimer = null;
  var goneTimer = null;

  function ensureLayer() {
    if (layer && layer.parentNode) return layer;
    layer = document.createElement('div');
    layer.className = 'mpk-layer';
    layer.setAttribute('aria-hidden', 'true');
    document.body.appendChild(layer);
    return layer;
  }

  function boardBox() {
    var b = document.getElementById('boardHost') || document.querySelector('.board-wrap') || document.querySelector('.board-grid');
    if (!b) return null;
    var r = b.getBoundingClientRect();
    if (!r || r.width < 40 || r.height < 40) return null;
    return { x: r.left, y: r.top, w: r.width, h: r.height };
  }

  function overlapArea(a, b) {
    var x = Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x));
    var y = Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
    return x * y;
  }

  /* بيختار الركن اللي بيتقاطع أقل حاجة مع الرقعة، ولو مفيش ركن فاضي
     بياخد أقل تقاطع (والطبقة pointer-events:none فمبتعطّلش اللعب أبدًا) */
  function place(el) {
    var vw = window.innerWidth || 360;
    var vh = window.innerHeight || 640;
    var pad = 10;
    var w = el.offsetWidth || 168;
    var h = el.offsetHeight || 190;
    var top = pad;
    var tb = document.querySelector('.topbar');
    if (tb) {
      var rt = tb.getBoundingClientRect();
      if (rt && rt.height) top = Math.max(pad, Math.round(rt.bottom + 8));
    }
    var box = boardBox();
    var cands = [
      { x: pad, y: vh - h - pad },
      { x: vw - w - pad, y: vh - h - pad },
      { x: pad, y: top },
      { x: vw - w - pad, y: top }
    ];
    var best = cands[0], bestOver = Infinity, i;
    for (i = 0; i < cands.length; i++) {
      var c = cands[i];
      if (c.x < pad) c.x = pad;
      if (c.y < pad) c.y = pad;
      if (c.x + w > vw - pad) c.x = Math.max(pad, vw - w - pad);
      var over = box ? overlapArea({ x: c.x, y: c.y, w: w, h: h }, box) : 0;
      if (over < bestOver) { bestOver = over; best = c; }
    }
    el.style.left = Math.round(best.x) + 'px';
    el.style.top = Math.round(best.y) + 'px';
  }

  function build(item) {
    var el = document.createElement('div');
    var both = item.langs.length > 1;
    el.className = 'mpk-card' + (both ? ' mpk-both' : '');
    el.dataset.ev = item.ev;
    if (both) {
      el.innerHTML = '<div class="mpk-pair">' + svgFor(item.ev, 'ar') + svgFor(item.ev, 'en') + '</div>';
    } else {
      var lang = item.langs[0];
      var tag = MEMES[item.ev][lang].tag || '';
      el.innerHTML = svgFor(item.ev, lang) +
        (tag ? '<span class="mpk-tagbox" dir="' + MEMES[item.ev][lang].dir + '">' + xmlEsc(tag) + '</span>' : '');
    }
    return el;
  }

  function pump() {
    if (busy || !queue.length) return;
    var item = queue.shift();
    busy = true;
    var el = null;
    try { el = build(item); } catch (e) { busy = false; return; }
    ensureLayer().appendChild(el);
    shown++;
    current = el;
    place(el);
    /* frame واحد قبل كلاس الدخول، عشان الأنيميشن يشتغل من أول مرة */
    requestAnimationFrame(function () { el.classList.add('mpk-in'); });
    playSound(item.ev, item.langs[0]);
    holdTimer = setTimeout(function () {
      el.classList.add('mpk-out');
    }, HOLD_MS - OUT_MS);
    goneTimer = setTimeout(function () {
      try { if (el.parentNode) el.parentNode.removeChild(el); } catch (e) {}
      if (current === el) current = null;
      busy = false;
      pump();
    }, HOLD_MS);
  }

  function fire(ev, opts) {
    opts = opts || {};
    if (!MEMES[ev]) return false;
    if (!opts.force && mode() === 'off') return false;
    if (!opts.force && document.hidden) return false;
    var langs;
    if (opts.lang) langs = [opts.lang];
    else if (opts.force) langs = [isAr() ? 'ar' : 'en'];
    else langs = mode() === 'both' ? ['ar', 'en'] : [mode()];
    var key = ev + '|' + langs.join(',');
    var t = Date.now();
    if (!opts.force && lastAt[key] && t - lastAt[key] < 600) return false;
    lastAt[key] = t;
    queue.push({ ev: ev, langs: langs });
    if (queue.length > MAX_QUEUE) queue.splice(0, queue.length - MAX_QUEUE);
    pump();
    return true;
  }

  function clearLayer() {
    if (holdTimer) { clearTimeout(holdTimer); holdTimer = null; }
    if (goneTimer) { clearTimeout(goneTimer); goneTimer = null; }
    queue = [];
    busy = false;
    if (layer && layer.parentNode) {
      while (layer.firstChild) layer.removeChild(layer.firstChild);
    }
    current = null;
  }

  window.addEventListener('resize', function () {
    if (current) { try { place(current); } catch (e) {} }
  }, { passive: true });

  /* ------------------------------------------------------------------ *
   *  قراءة اللعب: غلطة فادحة ونقلة رائعة من غير محرك ولا تحليل تقيل      *
   * ------------------------------------------------------------------ */

  var VAL = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };

  function Chess() { return window.Chess; }

  function posFor(fen, color) {
    var p = String(fen).split(' ');
    if (p[1] !== color) p[1] = color;
    p[3] = '-';
    return p.join(' ');
  }

  function leastAttacker(ch, sq, color) {
    var at;
    try { at = ch.attackers(sq, color) || []; } catch (e) { return null; }
    var best = null, bv = 99, i, p, v;
    for (i = 0; i < at.length; i++) {
      p = ch.get(at[i]);
      if (!p) continue;
      v = VAL[p.type] || 0;
      if (v < bv) { bv = v; best = at[i]; }
    }
    return best;
  }

  /* SEE مبسّط: قيمة القطعة اللي بتتاكل ناقص أحسن رد، لحد ٦ أدوار */
  function seeGain(ch, sq, color, depth) {
    var target = ch.get(sq);
    if (!target) return 0;
    var from = leastAttacker(ch, sq, color);
    if (!from) return 0;
    var c2, mv = null;
    try { c2 = new (Chess())(ch.fen()); } catch (e) { return 0; }
    try { mv = c2.move({ from: from, to: sq, promotion: 'q' }); } catch (e) { return 0; }
    if (!mv) return 0;
    var gained = VAL[target.type] || 0;
    if (depth > 6) return gained;
    var back = seeGain(c2, sq, color === 'w' ? 'b' : 'w', depth + 1);
    return Math.max(0, gained - back);
  }

  /* أكبر مكسب مادة ممكن للون ده في الوضع ده */
  function maxGain(fen, color) {
    var ch;
    try { ch = new (Chess())(posFor(fen, color)); } catch (e) { return 0; }
    var caps;
    try { caps = ch.moves({ verbose: true }).filter(function (m) { return !!m.captured; }); } catch (e) { return 0; }
    var best = 0, i, g;
    for (i = 0; i < caps.length; i++) {
      g = seeGain(ch, caps[i].to, color, 0);
      if (g > best) best = g;
    }
    return best;
  }

  /* المكسب من النقلة نفسها (لو كانت أكل) */
  function seeOfMove(beforeFen, mv, me) {
    var ch;
    try { ch = new (Chess())(posFor(beforeFen, me)); } catch (e) { return 0; }
    return seeGain(ch, mv.to, me, 0);
  }

  /* شوكة: القطعة اللي اتحركت بتهدد قطعتين على الأقل أغلى منها أو زيها */
  function createsFork(afterFen, mv, me) {
    var ch;
    try { ch = new (Chess())(afterFen); } catch (e) { return false; }
    var p = ch.get(mv.to);
    if (!p) return false;
    var pv = VAL[p.type] || 0;
    if (!pv) return false;
    var board, r, c, cell, v, at, attacked = [];
    try { board = ch.board(); } catch (e) { return false; }
    for (r = 0; r < 8; r++) {
      for (c = 0; c < 8; c++) {
        cell = board[r][c];
        if (!cell || cell.color === me) continue;
        v = VAL[cell.type] || 0;
        if (v < 3) continue;
        try { at = ch.attackers(cell.square, me) || []; } catch (e) { at = []; }
        if (at.indexOf(mv.to) >= 0) attacked.push(v);
      }
    }
    if (attacked.length < 2) return false;
    return pv <= Math.min.apply(null, attacked);
  }

  function analyse(g, mv, beforeFen, afterFen, me) {
    if (!Chess()) return;
    if (g.over) return;
    if (mode() === 'off') return;
    var opp = me === 'w' ? 'b' : 'w';
    var st = g.__mpk || (g.__mpk = { b: 0, c: 0 });

    /* غلطة فادحة: الخصم بقى بياخد مادة كان ملهاش قبل النقلة */
    if (st.b < MAX_PER_GAME && maxGain(afterFen, opp) >= BLUNDER_LOSS && maxGain(beforeFen, opp) < BLUNDER_LOSS) {
      st.b++;
      fire('blunder');
      return;
    }
    /* نقلة رائعة: أكل نضيف، أو شوكة حقيقية */
    if (st.c < MAX_PER_GAME) {
      if ((mv.captured && seeOfMove(beforeFen, mv, me) >= BRILLIANT_GAIN) || createsFork(afterFen, mv, me)) {
        st.c++;
        fire('brilliant');
      }
    }
  }

  function afterMove(g, beforeFen, byBot) {
    if (byBot || !g || !g.chess || !Chess()) return;
    var hist;
    try { hist = g.chess.history({ verbose: true }); } catch (e) { return; }
    if (!hist.length) return;
    var mv = hist[hist.length - 1];
    if (!mv) return;
    if (g.mode !== 'local' && mv.color !== g.playerColor) return;
    var afterFen;
    try { afterFen = g.chess.fen(); } catch (e) { return; }
    setTimeout(function () {
      try { analyse(g, mv, beforeFen, afterFen, mv.color); } catch (e) {}
    }, 0);
  }

  /* ------------------------------------------------------------------ *
   *  سلسلة الانتصارات وأول فوز بعد خسارات                               *
   * ------------------------------------------------------------------ */

  function bumpResult(kind) {
    var s = storeGet('memeStats', null);
    if (!s || typeof s !== 'object') s = {};
    var streak = +s.streak || 0;
    var lossRun = +s.lossRun || 0;
    var prevLossRun = lossRun;
    if (kind === 'win') { streak += 1; lossRun = 0; }
    else if (kind === 'loss') { streak = 0; lossRun += 1; }
    else { streak = 0; lossRun = 0; }
    storeSet('memeStats', { streak: streak, lossRun: lossRun, best: Math.max(+s.best || 0, streak) });
    return { streak: streak, prevLossRun: prevLossRun };
  }

  function streakMilestone(n) {
    return n === 3 || n === 5 || n === 7 || (n > 7 && n % 5 === 0);
  }

  var COMEBACK_AFTER = 3;   // أول فوز بعد ٣ خسارات ورا بعض

  function resultMemes(res, cfg) {
    if (!res || res.__mpkSeen) return;
    res.__mpkSeen = true;
    if (res.onboardFirst || (cfg && cfg.onboardFirst)) return;
    var local = !!(cfg && cfg.mode === 'local');
    var win = res.outcome === 'win' || res.outcome === 'white';
    var loss = res.outcome === 'loss' || res.outcome === 'black';
    var info = null;
    if (!local) info = bumpResult(win ? 'win' : (loss ? 'loss' : 'draw'));

    if (res.reason === 'checkmate') {
      if (local || win) fire('mate');
      else fire('loss');
    } else if (win) fire('win');
    else if (loss) fire('loss');
    else fire('draw');

    if (info && win) {
      if (streakMilestone(info.streak)) fire('streak');
      if (info.prevLossRun >= COMEBACK_AFTER) fire('comeback');
    }
  }

  /* ------------------------------------------------------------------ *
   *  قسم الإعدادات: أربع اختيارات + السطر الصغير                        *
   * ------------------------------------------------------------------ */

  var MODE_KEYS = [['ar', 'mAr'], ['en', 'mEn'], ['both', 'mBoth'], ['off', 'mOff']];

  function sectionHtml() {
    var cur = mode();
    return '<div class="set-group mpk-group" id="memeGroup">' +
      '<div class="mpk-head">' +
        '<div class="mpk-title">' + L('title') + '</div>' +
        '<span class="mpk-state" id="mpkState"></span>' +
      '</div>' +
      '<div class="set-row col">' +
        '<div class="set-lab">' + L('row') + '</div>' +
        '<div class="chip-row mpk-chips" id="mpkRow">' +
          MODE_KEYS.map(function (k) {
            return '<button type="button" class="chip' + (cur === k[0] ? ' on' : '') + '" data-mpk="' + k[0] + '">' + L(k[1]) + '</button>';
          }).join('') +
        '</div>' +
        '<div class="set-hint">' + L('hint') + '</div>' +
      '</div>' +
      '<div class="set-row"><div class="set-lab">' + L('test') + '</div>' +
        '<button type="button" class="btn small" id="mpkTest">' + L('testBtn') + '</button>' +
      '</div>' +
      '</div>';
  }

  function stateText() {
    var cur = mode();
    var k = 'mOff';
    for (var i = 0; i < MODE_KEYS.length; i++) if (MODE_KEYS[i][0] === cur) k = MODE_KEYS[i][1];
    return L(k);
  }

  function refreshSection() {
    var box = document.getElementById('memeGroup');
    if (!box) return;
    var st = document.getElementById('mpkState');
    if (st) st.textContent = stateText();
    var cur = mode();
    var chips = box.querySelectorAll('#mpkRow .chip');
    for (var i = 0; i < chips.length; i++) chips[i].classList.toggle('on', chips[i].dataset.mpk === cur);
  }

  function bindSection() {
    var box = document.getElementById('memeGroup');
    if (!box || box.dataset.bound === '1') return;
    box.dataset.bound = '1';
    var chips = box.querySelectorAll('#mpkRow .chip');
    for (var i = 0; i < chips.length; i++) {
      chips[i].addEventListener('click', function () {
        setMode(this.dataset.mpk);
        try { if (window.Sound && Sound.click) Sound.click(); } catch (e) {}
        refreshSection();
      });
    }
    var test = box.querySelector('#mpkTest');
    if (test) {
      test.addEventListener('click', function () {
        var list = Object.keys(MEMES);
        var ev = list[Math.floor(Math.random() * list.length)];
        fire(ev, { force: true });
      });
    }
  }

  function mountSection() {
    var page = document.querySelector('#view .page.settings');
    if (!page) return;
    if (document.getElementById('memeGroup')) { bindSection(); refreshSection(); return; }
    var host = document.getElementById('audioGroup') || page.querySelector('.set-group');
    var box = document.createElement('div');
    box.innerHTML = sectionHtml();
    var node = box.firstChild;
    if (!node) return;
    if (host && host.parentNode) host.parentNode.insertBefore(node, host.nextSibling);
    else page.appendChild(node);
    bindSection();
    refreshSection();
  }

  /* ------------------------------------------------------------------ *
   *  الربط: الإعدادات + نقلات اللعب + نتيجة المباراة                    *
   * ------------------------------------------------------------------ */

  function hookSettings() {
    if (!window.App || typeof App.renderSettings !== 'function' || App.__mpkSettings) return;
    var orig = App.renderSettings;
    App.renderSettings = function () {
      var out = orig.apply(App, arguments);
      try { mountSection(); } catch (e) {}
      return out;
    };
    App.__mpkSettings = true;
  }

  function hookGame() {
    if (!window.Game || !Game.prototype || Game.__mpkGame) return;
    var dm = Game.prototype.doMove;
    Game.prototype.doMove = function (from, to, promotion, byBot) {
      var before = null;
      try { before = this.chess ? this.chess.fen() : null; } catch (e) {}
      var out = dm.apply(this, arguments);
      try { if (before) afterMove(this, before, byBot); } catch (e) {}
      return out;
    };
    Game.__mpkGame = true;
  }

  function hookResult() {
    if (!window.Play || typeof Play.showResult !== 'function' || Play.__mpkShow) return;
    var orig = Play.showResult;
    Play.showResult = function (res, cfg) {
      var out = orig.apply(Play, arguments);
      try {
        setTimeout(function () { try { resultMemes(res, cfg); } catch (e) {} }, 220);
      } catch (e) {}
      return out;
    };
    Play.__mpkShow = true;
  }

  var shown = 0;
  var sounded = 0;

  function boot() {
    hookSettings();
    hookGame();
    hookResult();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { try { boot(); } catch (e) {} });
  } else {
    try { boot(); } catch (e) {}
  }
  /* الملف بيتحمّل بعد كل ملفات الموقع، فالمحاولة التانية شبكة أمان */
  setTimeout(function () { try { boot(); } catch (e) {} }, 0);

  window.MemePack = {
    events: Object.keys(MEMES),
    mode: mode,
    setMode: setMode,
    fire: fire,
    preview: function (ev) { return fire(ev || 'win', { force: true }); },
    sound: function (ev, lang) { return playSound(ev || 'win', lang || 'ar'); },
    svg: function (ev, lang) { return MEMES[ev] ? svgFor(ev, lang === 'en' ? 'en' : 'ar') : ''; },
    clear: clearLayer,
    stats: function () {
      return { mode: mode(), busy: busy, queued: queue.length, shown: shown, sounded: sounded };
    }
  };
})();
