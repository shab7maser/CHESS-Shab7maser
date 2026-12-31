/* Site logos — eleven vector marks for the brand.
   Every mark is inline SVG built from the site's own accent colours, so it is
   sharp at any size, needs no network, and follows the light/dark theme. */
(function () {
  'use strict';

  var seq = 0;

  /* the order here is the order of the picker in settings */
  var LIST = [
    { id: 'default', ar: 'الافتراضي', en: 'Default' },
    { id: 'knight', ar: 'حصان', en: 'Knight' },
    { id: 'crown', ar: 'تاج', en: 'Crown' },
    { id: 'shin', ar: 'حرف ش', en: 'Shin' },
    { id: 'board', ar: 'رقعة', en: 'Board' },
    { id: 'monogram', ar: 'مونوجرام', en: 'Monogram' },
    { id: 'pawn', ar: 'قطعة', en: 'Piece' },
    { id: 'shield', ar: 'درع', en: 'Shield' },
    { id: 'ring', ar: 'دايرة', en: 'Ring' },
    { id: 'word', ar: 'شطرنج', en: 'Wordmark' },
    { id: 'mini', ar: 'موبايل', en: 'Mini' },
    { id: 'star', ar: 'نجمة', en: 'Star' },
    { id: 'tower', ar: 'برج', en: 'Tower' },
    { id: 'hex', ar: 'سُدَاسي', en: 'Hex' },
    { id: 'arrow', ar: 'سهم طالع', en: 'Rising arrow' },
    { id: 'drop', ar: 'قطرة', en: 'Drop' }
  ];

  var IDS = LIST.map(function (l) { return l.id; });

  /* ---------- colour ---------- */
  function hexToRgb(h) {
    h = String(h || '').trim().replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var n = parseInt(h, 16);
    if (!isFinite(n) || h.length !== 6) return null;
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function mix(a, b, k) {
    var A = hexToRgb(a), B = hexToRgb(b);
    if (!A || !B) return a;
    return '#' + A.map(function (v, i) {
      return ('0' + Math.round(v + (B[i] - v) * k).toString(16)).slice(-2);
    }).join('');
  }
  function cssVar(name, fallback) {
    try {
      var v = getComputedStyle(document.documentElement).getPropertyValue(name);
      v = (v || '').trim();
      if (v && hexToRgb(v)) return v;
    } catch (e) {}
    return fallback;
  }

  /* the palette follows the site's current theme (all the site themes, not only dark/light) */
  function pal() {
    var accent = cssVar('--accent', '#34d399');
    var accent2 = cssVar('--accent-2', '#38bdf8');
    var ink = cssVar('--accent-ink', '#04211a');
    var bg = cssVar('--bg', '#0b0f14');
    var dark = hexToRgb(bg) ? (hexToRgb(bg)[0] + hexToRgb(bg)[1] + hexToRgb(bg)[2] < 330) : true;
    return {
      c1: mix(accent, '#ffffff', 0.34),
      c2: accent,
      c3: accent2,
      ink: ink,
      bg: bg,
      dark: dark,
      soft: dark ? 'rgba(255,255,255,.16)' : 'rgba(15,35,45,.18)',
      shade: dark ? 'rgba(0,0,0,.45)' : 'rgba(20,45,55,.22)'
    };
  }

  function defs(p, u) {
    return '<defs>' +
      '<linearGradient id="lg' + u + '" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="' + p.c1 + '"/>' +
      '<stop offset=".55" stop-color="' + p.c2 + '"/>' +
      '<stop offset="1" stop-color="' + p.c3 + '"/>' +
      '</linearGradient>' +
      '<linearGradient id="lgv' + u + '" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="' + p.c1 + '"/>' +
      '<stop offset="1" stop-color="' + p.c3 + '"/>' +
      '</linearGradient>' +
      '<filter id="bl' + u + '" x="-40%" y="-60%" width="180%" height="240%">' +
      '<feGaussianBlur stdDeviation="3.2"/></filter>' +
      '</defs>';
  }

  /* the knight silhouette used by more than one mark (drawn in a 45x45 box) */
  var KNIGHT_A = 'M22 10c10.5 1 16.5 8 16 29H15c0-9 10-6.5 8-21';
  var KNIGHT_B = 'M24 18c.38 2.91-5.55 7.37-8 9-3 2-2.82 4.34-5 4-1.042-.94 1.41-3.04 0-3-1 0 .19 1.23-1 2-1 0-4.003 1-4-4 0-2 6-12 6-12s1.89-1.9 2-3.5c-.73-.994-.5-2-.5-3 1-1 3 2.5 3 2.5h2s.78-1.992 2.5-3c1 0 1 3 1 3';

  var AR_FONT = "'Noto Naskh Arabic','Traditional Arabic','Segoe UI',Tahoma,system-ui,sans-serif";
  var UI_FONT = "system-ui,-apple-system,'Segoe UI',Tahoma,Arial,sans-serif";

  var DRAW = {
    /* 1 — the mark the site shipped with: knight in a soft gradient tile */
    'default': function (p, u) {
      return '<rect x="6" y="6" width="108" height="108" rx="28" fill="url(#lg' + u + ')" opacity=".16"/>' +
        '<rect x="6" y="6" width="108" height="108" rx="28" fill="none" stroke="url(#lg' + u + ')" stroke-width="2.5"/>' +
        '<g transform="translate(22,18) scale(1.9)">' +
        '<path d="' + KNIGHT_A + '" fill="url(#lg' + u + ')"/>' +
        '<path d="' + KNIGHT_B + '" fill="url(#lg' + u + ')"/>' +
        '<circle cx="13.2" cy="24.6" r=".62" fill="' + p.bg + '"/>' +
        '</g>';
    },

    /* 2 — bare minimal knight, no frame */
    'knight': function (p, u) {
      return '<g transform="translate(60,62) scale(1.1) translate(-60,-62)"><g transform="translate(9.4,2.4) scale(2.34)">' +
        '<path d="' + KNIGHT_A + '" fill="url(#lg' + u + ')"/>' +
        '<path d="' + KNIGHT_B + '" fill="url(#lg' + u + ')"/>' +
        '<circle cx="13.2" cy="24.6" r=".6" fill="' + p.bg + '"/>' +
        '</g>' +
        '<rect x="24" y="97" width="72" height="11" rx="5.5" fill="url(#lg' + u + ')"/></g>';
    },

    /* 3 — crown on a small board strip */
    'crown': function (p, u) {
      var cells = '';
      for (var r = 0; r < 2; r++) {
        for (var c = 0; c < 4; c++) {
          if ((r + c) % 2) continue;
          cells += '<rect x="' + (28 + c * 16) + '" y="' + (74 + r * 16) + '" width="16" height="16" fill="url(#lg' + u + ')"/>';
        }
      }
      return '<g transform="translate(60,62) scale(1.07) translate(-60,-62)">' +
        '<path d="M24 52 L31 19 L47 36 L60 12 L73 36 L89 19 L96 52 Z" fill="url(#lg' + u + ')" ' +
        'stroke="url(#lg' + u + ')" stroke-width="5" stroke-linejoin="round"/>' +
        '<rect x="22" y="55" width="76" height="10" rx="5" fill="url(#lg' + u + ')"/>' +
        '<rect x="28" y="74" width="64" height="32" rx="4" fill="url(#lg' + u + ')" opacity=".16"/>' +
        cells + '</g>';
    },

    /* 4 — the Arabic letter ش in a gradient tile */
    'shin': function (p, u) {
      return '<rect x="7" y="7" width="106" height="106" rx="30" fill="url(#lg' + u + ')"/>' +
        '<text x="61" y="61" text-anchor="middle" dominant-baseline="middle" font-family="' + AR_FONT + '" ' +
        'font-size="67" font-weight="700" fill="' + p.ink + '">ش</text>';
    },

    /* 5 — a board drawn as clean geometry */
    'board': function (p, u) {
      var cells = '';
      for (var r = 0; r < 3; r++) {
        for (var c = 0; c < 3; c++) {
          cells += '<rect x="' + (25 + c * 24) + '" y="' + (25 + r * 24) + '" width="21" height="21" rx="5" fill="url(#lg' + u + ')"' +
            ((r + c) % 2 ? ' opacity=".18"' : '') + '/>';
        }
      }
      return '<rect x="12" y="12" width="96" height="96" rx="24" fill="none" stroke="url(#lg' + u + ')" stroke-width="5"/>' + cells;
    },

    /* 6 — S7 monogram, drawn with strokes so it needs no font */
    'monogram': function (p, u) {
      return '<g fill="none" stroke="url(#lg' + u + ')" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" transform="translate(60,60) scale(1.2) translate(-60,-60)">' +
        '<path d="M54 38C50 29 32 29 32 41c0 12 24 9 24 22 0 12-18 13-24 5"/>' +
        '<path d="M64 32h30L70 86"/>' +
        '</g>';
    },

    /* 7 — one piece with a soft shadow under it */
    'pawn': function (p, u) {
      return '<g transform="translate(60,66) scale(1.3) translate(-60,-66)">' +
        '<ellipse cx="60" cy="103" rx="27" ry="6" fill="' + p.shade + '" filter="url(#bl' + u + ')"/>' +
        '<circle cx="60" cy="36" r="15" fill="url(#lgv' + u + ')"/>' +
        '<path d="M50 53c0 10-5 18-8 25h36c-3-7-8-15-8-25z" fill="url(#lgv' + u + ')"/>' +
        '<rect x="36" y="80" width="48" height="13" rx="5" fill="url(#lgv' + u + ')"/></g>';
    },

    /* 8 — shield with a crown inside */
    'shield': function (p, u) {
      return '<path d="M60 11 L97 25v33c0 24-16 39-37 49C39 97 23 82 23 58V25z" fill="url(#lg' + u + ')" opacity=".16"/>' +
        '<path d="M60 11 L97 25v33c0 24-16 39-37 49C39 97 23 82 23 58V25z" fill="none" stroke="url(#lg' + u + ')" stroke-width="5" stroke-linejoin="round"/>' +
        '<path d="M41 64 L44 38 L52 48 L60 34 L68 48 L76 38 L79 64 Z" fill="url(#lg' + u + ')" stroke="url(#lg' + u + ')" stroke-width="3" stroke-linejoin="round"/>' +
        '<rect x="40" y="66" width="40" height="9" rx="4.5" fill="url(#lg' + u + ')"/>';
    },

    /* 9 — a round seal: the knight cut out of a solid coin */
    'ring': function (p, u) {
      return '<circle cx="60" cy="60" r="49" fill="url(#lg' + u + ')"/>' +
        '<circle cx="60" cy="60" r="42" fill="none" stroke="' + p.bg + '" stroke-width="2" opacity=".45"/>' +
        '<g transform="translate(34,30) scale(1.22)" fill="' + p.bg + '">' +
        '<path d="' + KNIGHT_A + '"/>' +
        '<path d="' + KNIGHT_B + '"/>' +
        '</g>';
    },

    /* 10 — the word شطرنج with a flourish under it */
    'word': function (p, u) {
      return '<text x="60" y="57" text-anchor="middle" dominant-baseline="middle" font-family="' + AR_FONT + '" ' +
        'font-size="44" font-weight="700" fill="url(#lg' + u + ')">شطرنج</text>' +
        '<path d="M20 84c16 10 64 10 80 0" fill="none" stroke="url(#lg' + u + ')" stroke-width="5.5" stroke-linecap="round"/>';
    },

    /* 11 — the simplest one: a tile and four squares, readable at 16px */
    'mini': function (p, u) {
      return '<rect x="7" y="7" width="106" height="106" rx="30" fill="url(#lg' + u + ')"/>' +
        '<rect x="34" y="34" width="24" height="24" rx="6" fill="' + p.ink + '"/>' +
        '<rect x="62" y="34" width="24" height="24" rx="6" fill="' + p.ink + '" opacity=".42"/>' +
        '<rect x="34" y="62" width="24" height="24" rx="6" fill="' + p.ink + '" opacity=".42"/>' +
        '<rect x="62" y="62" width="24" height="24" rx="6" fill="' + p.ink + '"/>';
    },

    /* 12 — eight point star, cut from the gradient */
    'star': function (p, u) {
      var pts = '', i;
      for (i = 0; i < 16; i++) {
        var ang = (Math.PI / 8) * i - Math.PI / 2;
        var rad = (i % 2 === 0) ? 44 : 19;
        pts += (60 + Math.cos(ang) * rad).toFixed(1) + ',' + (60 + Math.sin(ang) * rad).toFixed(1) + ' ';
      }
      return '<polygon points="' + pts.trim() + '" fill="url(#lg' + u + ')" stroke="url(#lgv' + u + ')" stroke-width="2" stroke-linejoin="round"/>' +
        '<circle cx="60" cy="60" r="12" fill="' + p.bg + '" opacity=".55"/>';
    },

    /* 13 — a rook tower standing on a board line */
    'tower': function (p, u) {
      return '<path d="M40 30 h9 v8 h8 v-8 h6 v8 h8 v-8 h9 v22 l-7 8 v30 h-26 v-30 l-7-8 Z" fill="url(#lg' + u + ')"/>' +
        '<rect x="28" y="90" width="64" height="8" rx="4" fill="url(#lg' + u + ')" opacity=".55"/>' +
        '<rect x="28" y="102" width="64" height="4" rx="2" fill="url(#lg' + u + ')" opacity=".28"/>';
    },

    /* 14 — hexagon frame with the knight inside */
    'hex': function (p, u) {
      var pts = '', i;
      for (i = 0; i < 6; i++) {
        var ang = (Math.PI / 3) * i - Math.PI / 6;
        pts += (60 + Math.cos(ang) * 50).toFixed(1) + ',' + (60 + Math.sin(ang) * 50).toFixed(1) + ' ';
      }
      return '<polygon points="' + pts.trim() + '" fill="url(#lg' + u + ')" opacity=".14"/>' +
        '<polygon points="' + pts.trim() + '" fill="none" stroke="url(#lg' + u + ')" stroke-width="3" stroke-linejoin="round"/>' +
        '<g transform="translate(37,34) scale(1.02)">' +
        '<path d="' + KNIGHT_A + '" fill="url(#lg' + u + ')"/>' +
        '<path d="' + KNIGHT_B + '" fill="url(#lg' + u + ')"/>' +
        '<circle cx="13.2" cy="24.6" r=".62" fill="' + p.bg + '"/></g>';
    },

    /* 15 — an arrow climbing out of a bar chart */
    'arrow': function (p, u) {
      return '<rect x="24" y="76" width="16" height="24" rx="3" fill="url(#lg' + u + ')" opacity=".45"/>' +
        '<rect x="46" y="64" width="16" height="36" rx="3" fill="url(#lg' + u + ')" opacity=".68"/>' +
        '<rect x="68" y="50" width="16" height="50" rx="3" fill="url(#lg' + u + ')"/>' +
        '<path d="M78 20 l22 22 h-13 v18 h-18 V42 H56 Z" fill="url(#lgv' + u + ')"/>';
    },

    /* 16 — a drop with a shine */
    'drop': function (p, u) {
      return '<path d="M60 14 q30 34 30 52 a30 30 0 0 1-60 0 q0-18 30-52 Z" fill="url(#lg' + u + ')"/>' +
        '<ellipse cx="49" cy="66" rx="7" ry="12" fill="#ffffff" opacity=".35" transform="rotate(-18 49 66)"/>';
    }
  };

  function build(id, size, palette) {
    var p = palette || pal();
    var u = ++seq;
    var body = (DRAW[id] || DRAW['default'])(p, u);
    var s = size || 96;
    return '<svg class="logo logo-' + (DRAW[id] ? id : 'default') + '" xmlns="http://www.w3.org/2000/svg" ' +
      'viewBox="0 0 120 120" width="' + s + '" height="' + s + '" aria-hidden="true" focusable="false">' +
      defs(p, u) + body + '</svg>';
  }

  function name(id) {
    var lang = (window.I18N && I18N.getLang ? I18N.getLang() : 'ar') || 'ar';
    for (var i = 0; i < LIST.length; i++) {
      if (LIST[i].id === id) return lang.indexOf('ar') === 0 ? LIST[i].ar : LIST[i].en;
    }
    return LIST[0][lang.indexOf('ar') === 0 ? 'ar' : 'en'];
  }

  window.Logos = {
    list: LIST,
    ids: function () { return IDS.slice(); },
    has: function (id) { return IDS.indexOf(id) > -1; },
    name: name,
    svg: build,
    /* standalone file for the tab icon: no page CSS, colours baked in */
    dataUri: function (id, size) {
      return 'data:image/svg+xml,' + encodeURIComponent(build(id, size || 64));
    }

  };
})();
