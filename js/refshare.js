/* ============================================================================
   «شارك الموقع» — كود لكل واحد + QR + لينك + XP للدعوات.

   كل واحد بيدخل الموقع بيبقى له كود خاص بيه (٦ حروف) محفوظ على جهازه.
   لما يشاركه، اللينك بيبقى فيه ?ref=الكود، واللي يفتح اللينك بكوده:
     • بيتحسب لصاحب الكود عند خدمة العدّ (abacus) — عدّاد لكل كود.
     • الاتنين بياخدوا XP: اللي جاب +٥٠ لكل واحد جديد، واللي دخل +٢٠.
   الـXP بيدخل في شجرة المهارات (فرع «دعوات») وبيفتح بيه اللي مقفول.

   الملف مستقل: مابيلمسش أي ملف تاني. بيضيف زر في الشريط العلوي وبيقرا
   localStorage لوحده. لو خدمة العدّ مش متاحة، الصفحة بتشتغل عادي والعدّ
   بيتأجل للمرة الجاية.
   ========================================================================== */
(function () {
  'use strict';

  /* ---------------------------------------------------------------- إعدادات */
  var SITE = 'https://shab7maser.github.io/CHESS-Shab7maser/';
  var API = 'https://abacus.jasoncameron.dev';
  var NS = 'shab7maser-chess';
  var KEY = 'shab7maser_ref_v1';
  var XP_INVITER = 50;   // لصاحب الكود عن كل واحد جديد
  var XP_JOINER = 20;    // لللي دخل بكود
  var ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

  /* ---------------------------------------------------------------- أدوات */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function toast(msg) { if (window.App && App.toast) App.toast(msg); }
  function click() { if (window.Sound) { try { Sound.click(); } catch (e) {} } }
  function isAr() {
    try { return String(window.I18N && I18N.getLang ? I18N.getLang() : 'ar').indexOf('ar') === 0; }
    catch (e) { return true; }
  }
  function T(ar, en) { return isAr() ? ar : en; }

  /* ---------------------------------------------------------------- الحالة */
  var S = { code: '', credited: 0, joined: '', referredBy: '' };

  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      var o = raw ? JSON.parse(raw) : null;
      if (o && typeof o === 'object') {
        S.code = String(o.code || '');
        S.credited = Math.max(0, Number(o.credited) || 0);
        S.joined = String(o.joined || '');
        S.referredBy = String(o.referredBy || '');
      }
    } catch (e) {}
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {}
  }
  seenLoad();

  function randomCode() {
    var out = '';
    for (var i = 0; i < 6; i++) out += ALPHABET.charAt(Math.floor(Math.random() * ALPHABET.length));
    return out;
  }
  function validCode(c) { return /^[A-Z2-9]{6}$/.test(String(c || '')); }

  function ensureCode() {
    if (!validCode(S.code)) {
      S.code = randomCode();
      save();
    }
    return S.code;
  }

  function link(code) { return SITE + '?ref=' + encodeURIComponent(code || ensureCode()); }

  /* ---------------------------------------------------------------- العدّ */
  function api(path, zeroOn404) {
    if (!window.fetch) return Promise.resolve(null);
    return fetch(API + path, { method: 'GET', mode: 'cors', cache: 'no-store' })
      .then(function (r) {
        if (r.status === 404 && zeroOn404) return { value: 0 };
        return r.ok ? r.json() : null;
      })
      .then(function (j) { return j && typeof j.value === 'number' ? j.value : null; })
      .catch(function () { return null; });
  }
  /* كود لسه محدش ضغطه مالوش سجل عند العدّاد، وطلبه بيرجع 404 وبيطبع خطأ
     كونسول — فبنسأل محليًا الأول وبنبعت الطلب بس للكود اللي عليه ضغطات */
  var SEEN = {};
  function seenLoad() {
    try { SEEN = JSON.parse(localStorage.getItem(KEY + '_seen') || '{}') || {}; } catch (e) { SEEN = {}; }
  }
  function seenSave() {
    try { localStorage.setItem(KEY + '_seen', JSON.stringify(SEEN)); } catch (e) {}
  }
  function hit(code) {
    return api('/hit/' + NS + '/' + encodeURIComponent(code)).then(function (n) {
      if (n != null) { SEEN[code] = 1; seenSave(); }
      return n;
    });
  }
  function count(code) {
    if (!SEEN[code]) return Promise.resolve(0);
    return api('/get/' + NS + '/' + encodeURIComponent(code), true);
  }

  /* ---------------------------------------------------------------- XP */
  function award(branch, amount, key, label) {
    try {
      if (window.XPTree && XPTree.add) return XPTree.add(branch, amount, key, label);
    } catch (e) {}
    return 0;
  }

  /* اللي دخل بكود صاحبك: +٢٠ مرة واحدة على الجهاز ده */
  function creditJoiner(ref) {
    if (!validCode(ref) || ref === ensureCode()) return;
    if (S.joined) return;
    S.joined = ref;
    S.referredBy = ref;
    save();
    hit(ref).then(function (n) {
      if (n == null) return;
      /* بنسجّل العدد اللي وصل له صاحب الكود عشان يتحسب له هو كمان */
    });
    award('invites', XP_JOINER, 'refjoin-' + ref, T('دخلت بكود صاحبك', 'Joined with a friend\'s code'));
  }

  /* صاحب الكود: +٥٠ عن كل واحد جديد دخل بكوده */
  function syncInviter() {
    var mine = ensureCode();
    return count(mine).then(function (n) {
      if (n == null) return 0;
      if (n <= S.credited) return 0;
      var delta = n - S.credited;
      S.credited = n;
      save();
      var gained = award('invites', delta * XP_INVITER, 'refcount-' + n,
        delta === 1 ? T('صاحب جديد دخل بكودك', 'A new friend joined with your code')
                    : T(delta + ' دخلوا بكودك', delta + ' friends joined with your code'));
      if (gained && window.App && App.toast) toast(T('+' + gained + ' XP من الدعوات', '+' + gained + ' XP from invites'));
      refreshBadge();
      return delta;
    });
  }

  /* ---------------------------------------------------------------- QR */
  /* مُولّد QR صغير (بايت مود، مستوى M، إصدارات ١–١٢) — من غير أي مكتبة */
  var QRLite = (function () {
    var EC_M = [
      [[1,16,10]],[[1,28,16]],[[1,44,26]],[[2,32,18]],[[2,43,24]],[[4,27,16]],
      [[4,31,18]],[[2,38,22],[2,39,22]],[[3,36,22],[2,37,22]],[[4,43,26],[1,44,26]],
      [[1,50,30],[4,51,30]],[[6,36,22],[2,37,22]]
    ];
    var ALIGN = [[],[6,18],[6,22],[6,26],[6,30],[6,34],[6,22,38],[6,24,42],[6,26,46],[6,28,50],[6,30,54],[6,32,58]];
    function dataCapacity(v) { var b = EC_M[v-1], n = 0; for (var i = 0; i < b.length; i++) n += b[i][0] * b[i][1]; return n; }
    function countBits(v) { return v < 10 ? 8 : 16; }
    function utf8(str) {
      var o = [], s = String(str);
      for (var i = 0; i < s.length; i++) {
        var c = s.charCodeAt(i);
        if (c < 0x80) o.push(c);
        else if (c < 0x800) o.push(0xc0 | (c >> 6), 0x80 | (c & 63));
        else if (c >= 0xd800 && c < 0xdc00) {
          var c2 = s.charCodeAt(++i), cp = 0x10000 + ((c - 0xd800) << 10) + (c2 - 0xdc00);
          o.push(0xf0 | (cp >> 18), 0x80 | ((cp >> 12) & 63), 0x80 | ((cp >> 6) & 63), 0x80 | (cp & 63));
        } else o.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
      }
      return o;
    }
    function pickVersion(len) { for (var v = 1; v <= 12; v++) { var cap = dataCapacity(v) - (v < 10 ? 2 : 3); if (len <= cap) return v; } return 0; }
    var EXP = new Array(512), LOG = new Array(256);
    (function () { var x = 1; for (var i = 0; i < 255; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x & 0x100) x ^= 0x11d; } for (i = 255; i < 512; i++) EXP[i] = EXP[i - 255]; })();
    function gmul(a, b) { return (a === 0 || b === 0) ? 0 : EXP[LOG[a] + LOG[b]]; }
    function rsGen(n) { var g = [1]; for (var i = 0; i < n; i++) { var ng = new Array(g.length + 1); for (var k = 0; k < ng.length; k++) ng[k] = 0; for (var j = 0; j < g.length; j++) { ng[j] ^= g[j]; ng[j + 1] ^= gmul(g[j], EXP[i]); } g = ng; } return g; }
    function rsEnc(data, ec) { var gen = rsGen(ec), res = data.slice(); for (var i = 0; i < ec; i++) res.push(0); for (i = 0; i < data.length; i++) { var f = res[i]; if (!f) continue; for (var j = 0; j < gen.length; j++) res[i + j] ^= gmul(gen[j], f); } return res.slice(data.length); }
    function codewords(bytes, v) {
      var cap = dataCapacity(v), bits = [];
      function push(val, n) { for (var i = n - 1; i >= 0; i--) bits.push((val >> i) & 1); }
      push(4, 4); push(bytes.length, countBits(v));
      for (var i = 0; i < bytes.length; i++) push(bytes[i], 8);
      var total = cap * 8, term = Math.min(4, total - bits.length);
      for (i = 0; i < term; i++) bits.push(0);
      while (bits.length % 8) bits.push(0);
      var w = [];
      for (i = 0; i < bits.length; i += 8) { var b = 0; for (var j = 0; j < 8; j++) b = (b << 1) | bits[i + j]; w.push(b); }
      var pad = [0xec, 0x11], k = 0; while (w.length < cap) w.push(pad[k++ % 2]);
      return w;
    }
    function interleave(words, v) {
      var blocks = EC_M[v - 1], db = [], eb = [], pos = 0;
      for (var i = 0; i < blocks.length; i++) for (var b = 0; b < blocks[i][0]; b++) {
        var d = words.slice(pos, pos + blocks[i][1]); pos += blocks[i][1];
        db.push(d); eb.push(rsEnc(d, blocks[i][2]));
      }
      var md = 0, me = 0;
      db.forEach(function (d) { if (d.length > md) md = d.length; });
      eb.forEach(function (e) { if (e.length > me) me = e.length; });
      var out = [];
      for (var c = 0; c < md; c++) db.forEach(function (d) { if (c < d.length) out.push(d[c]); });
      for (c = 0; c < me; c++) eb.forEach(function (e) { if (c < e.length) out.push(e[c]); });
      return out;
    }
    var MASKS = [
      function (r, c) { return (r + c) % 2 === 0; },
      function (r, c) { return r % 2 === 0; },
      function (r, c) { return c % 3 === 0; },
      function (r, c) { return (r + c) % 3 === 0; },
      function (r, c) { return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0; },
      function (r, c) { return ((r * c) % 2 + (r * c) % 3) === 0; },
      function (r, c) { return (((r * c) % 2 + (r * c) % 3) % 2) === 0; },
      function (r, c) { return (((r + c) % 2 + (r * c) % 3) % 2) === 0; }
    ];
    function bchFormat(data) { var d = data << 10; for (var i = 14; i >= 10; i--) if ((d >> i) & 1) d ^= 0x537 << (i - 10); return ((data << 10) | d) ^ 0x5412; }
    function versionBits(v) { var d = v << 12; for (var i = 17; i >= 12; i--) if ((d >> i) & 1) d ^= 0x1f25 << (i - 12); return (v << 12) | d; }
    function build(v) {
      var size = v * 4 + 17, m = [], res = [];
      for (var r = 0; r < size; r++) { m.push(new Array(size)); res.push(new Array(size)); for (var c = 0; c < size; c++) { m[r][c] = 0; res[r][c] = 0; } }
      function finder(row, col) {
        for (var r = -1; r <= 7; r++) for (var c = -1; c <= 7; c++) {
          var rr = row + r, cc = col + c;
          if (rr < 0 || cc < 0 || rr >= size || cc >= size) continue;
          var on = (r >= 0 && r <= 6 && (c === 0 || c === 6)) || (c >= 0 && c <= 6 && (r === 0 || r === 6)) || (r >= 2 && r <= 4 && c >= 2 && c <= 4);
          m[rr][cc] = on ? 1 : 0; res[rr][cc] = 1;
        }
      }
      finder(0, 0); finder(0, size - 7); finder(size - 7, 0);
      for (var i = 8; i < size - 8; i++) { var val = (i % 2 === 0) ? 1 : 0; m[6][i] = val; res[6][i] = 1; m[i][6] = val; res[i][6] = 1; }
      var pts = ALIGN[v - 1];
      for (var a = 0; a < pts.length; a++) for (var b2 = 0; b2 < pts.length; b2++) {
        var r0 = pts[a], c0 = pts[b2];
        if ((r0 === 6 && c0 === 6) || (r0 === 6 && c0 === size - 7) || (r0 === size - 7 && c0 === 6)) continue;
        for (var rr2 = -2; rr2 <= 2; rr2++) for (var cc2 = -2; cc2 <= 2; cc2++) {
          var on2 = Math.max(Math.abs(rr2), Math.abs(cc2)) !== 1;
          m[r0 + rr2][c0 + cc2] = on2 ? 1 : 0; res[r0 + rr2][c0 + cc2] = 1;
        }
      }
      for (i = 0; i <= 8; i++) { if (i !== 6) { res[8][i] = 1; res[i][8] = 1; } }
      for (i = 0; i < 8; i++) { res[8][size - 1 - i] = 1; res[size - 1 - i][8] = 1; }
      res[size - 8][8] = 1;
      if (v >= 7) for (i = 0; i < 18; i++) { var aa = Math.floor(i / 3), bb = i % 3; res[size - 11 + bb][aa] = 1; res[aa][size - 11 + bb] = 1; }
      return { size: size, m: m, res: res };
    }
    function placeData(m, res, cw) {
      var size = m.length, bit = 0, total = cw.length * 8, up = true;
      for (var col = size - 1; col > 0; col -= 2) {
        if (col === 6) col--;
        for (var i = 0; i < size; i++) {
          var row = up ? size - 1 - i : i;
          for (var k = 0; k < 2; k++) {
            var c = col - k;
            if (res[row][c]) continue;
            var b = 0;
            if (bit < total) { b = (cw[bit >> 3] >> (7 - (bit & 7))) & 1; bit++; }
            m[row][c] = b;
          }
        }
        up = !up;
      }
    }
    function applyMask(m, res, mask) {
      var size = m.length, fn = MASKS[mask];
      for (var r = 0; r < size; r++) for (var c = 0; c < size; c++) if (!res[r][c] && fn(r, c)) m[r][c] ^= 1;
    }
    function writeFormat(m, mask) {
      var bits = bchFormat((0 << 3) | mask), size = m.length, i;
      function bit(k) { return (bits >> k) & 1; }
      for (i = 0; i < 6; i++) m[i][8] = bit(i);
      m[7][8] = bit(6); m[8][8] = bit(7); m[8][7] = bit(8);
      for (i = 9; i <= 14; i++) m[8][14 - i] = bit(i);
      for (i = 0; i <= 7; i++) m[8][size - 1 - i] = bit(i);
      for (i = 8; i <= 14; i++) m[size - 15 + i][8] = bit(i);
      m[size - 8][8] = 1;
    }
    function writeVersion(m, v) {
      if (v < 7) return;
      var bits = versionBits(v), size = m.length;
      for (var i = 0; i < 18; i++) {
        var bit = (bits >> i) & 1, a = Math.floor(i / 3), b = i % 3;
        m[size - 11 + b][a] = bit; m[a][size - 11 + b] = bit;
      }
    }
    function penalty(m) {
      var size = m.length, score = 0, r, c, i;
      for (r = 0; r < size; r++) { var run = 1; for (c = 1; c < size; c++) { if (m[r][c] === m[r][c - 1]) run++; else { if (run >= 5) score += 3 + (run - 5); run = 1; } } if (run >= 5) score += 3 + (run - 5); }
      for (c = 0; c < size; c++) { var run2 = 1; for (r = 1; r < size; r++) { if (m[r][c] === m[r - 1][c]) run2++; else { if (run2 >= 5) score += 3 + (run2 - 5); run2 = 1; } } if (run2 >= 5) score += 3 + (run2 - 5); }
      for (r = 0; r < size - 1; r++) for (c = 0; c < size - 1; c++) { var v = m[r][c]; if (v === m[r][c + 1] && v === m[r + 1][c] && v === m[r + 1][c + 1]) score += 3; }
      var p1 = [1, 0, 1, 1, 1, 0, 1, 0, 0, 0, 0], p2 = [0, 0, 0, 0, 1, 0, 1, 1, 1, 0, 1];
      function cnt(get) {
        var hit = 0;
        for (var s = 0; s + 11 <= size; s++) {
          var a = true, b = true;
          for (var j = 0; j < 11; j++) { var val = get(s + j); if (val !== p1[j]) a = false; if (val !== p2[j]) b = false; if (!a && !b) break; }
          if (a) hit++; if (b) hit++;
        }
        return hit;
      }
      for (r = 0; r < size; r++) score += 40 * cnt(function (c2) { return m[r][c2]; });
      for (c = 0; c < size; c++) score += 40 * cnt(function (r2) { return m[r2][c]; });
      var dark = 0;
      for (r = 0; r < size; r++) for (c = 0; c < size; c++) if (m[r][c]) dark++;
      score += Math.floor(Math.abs(dark * 100 / (size * size) - 50) / 5) * 10;
      return score;
    }
    function encode(text) {
      var bytes = utf8(text), v = pickVersion(bytes.length);
      if (!v) return null;
      var cw = interleave(codewords(bytes, v), v), best = null;
      for (var mask = 0; mask < 8; mask++) {
        var g = build(v);
        placeData(g.m, g.res, cw);
        applyMask(g.m, g.res, mask);
        writeFormat(g.m, mask);
        writeVersion(g.m, v);
        var p = penalty(g.m);
        if (!best || p < best.p) best = { p: p, m: g.m };
      }
      return { version: v, size: best.m.length, modules: best.m };
    }
    return { encode: encode };
  })();

  /* بيرسم الـQR على canvas بالمقاس اللي يتحدد */
  function drawQR(canvas, text, dark, light) {
    var q = QRLite.encode(text);
    if (!q || !canvas) return false;
    var quiet = 4, n = q.size + quiet * 2;
    var px = Math.max(120, Math.floor(canvas.clientWidth || 220));
    var cell = Math.max(2, Math.floor(px / n));
    var side = cell * n;
    var dpr = window.devicePixelRatio || 1;
    canvas.width = side * dpr;
    canvas.height = side * dpr;
    canvas.style.width = side + 'px';
    canvas.style.height = side + 'px';
    var ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = light || '#ffffff';
    ctx.fillRect(0, 0, side, side);
    ctx.fillStyle = dark || '#0b1118';
    for (var r = 0; r < q.size; r++) {
      for (var c = 0; c < q.size; c++) {
        if (q.modules[r][c]) ctx.fillRect((c + quiet) * cell, (r + quiet) * cell, cell, cell);
      }
    }
    return true;
  }

  /* ---------------------------------------------------------------- النسخ */
  function copyText(text, okMsg) {
    function fallback() {
      try {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.top = '-1000px';
        document.body.appendChild(ta);
        ta.select();
        var ok = document.execCommand && document.execCommand('copy');
        document.body.removeChild(ta);
        toast(ok ? okMsg : T('انسخه بإيدك: ' + text, 'Copy it yourself: ' + text));
      } catch (e) { toast(T('انسخه بإيدك: ' + text, 'Copy it yourself: ' + text)); }
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { toast(okMsg); }, fallback);
    else fallback();
  }

  /* ---------------------------------------------------------------- النافذة */
  var ICONS = {
    wa: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.9 9.9 0 0 0 4.79 1.22h.01c5.46 0 9.91-4.45 9.91-9.91S17.5 2 12.04 2m0 18.15a8.2 8.2 0 0 1-4.19-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.19 8.19 0 0 1-1.26-4.38c0-4.54 3.7-8.23 8.24-8.23a8.23 8.23 0 0 1 0 16.47m4.52-6.16c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.13-.16.24-.64.8-.79.97-.14.16-.29.18-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.01-.38.11-.5.11-.11.25-.29.37-.43.12-.15.16-.25.25-.41.08-.17.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.4-.42-.56-.42-.14 0-.31-.02-.47-.02-.16 0-.43.06-.66.31-.23.25-.87.85-.87 2.07s.89 2.4 1.02 2.57c.12.16 1.76 2.69 4.27 3.77.6.26 1.06.41 1.42.53.6.19 1.14.16 1.57.1.48-.07 1.47-.6 1.68-1.18.21-.58.21-1.08.15-1.18-.06-.11-.23-.17-.48-.29"/></svg>',
    tg: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M21.9 4.3 18.7 19.4c-.24 1.07-.87 1.33-1.76.83l-4.87-3.59-2.35 2.26c-.26.26-.48.48-.98.48l.35-4.96 9.03-8.16c.39-.35-.09-.55-.61-.2L6.35 12.9 1.5 11.4c-1.05-.33-1.07-1.05.22-1.55L20.5 2.7c.87-.32 1.63.2 1.4 1.6"/></svg>',
    fb: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06C2 17.08 5.66 21.24 10.44 22v-7.03H7.9v-2.91h2.54V9.85c0-2.52 1.49-3.91 3.77-3.91 1.09 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.78-1.63 1.57v1.89h2.78l-.45 2.91h-2.33V22C18.34 21.24 22 17.08 22 12.06"/></svg>',
    share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 10.7 15.4 6.3M8.6 13.3l6.8 4.4"/></svg>',
    copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="12" height="12" rx="2.5"/><path d="M15 5.5A2.5 2.5 0 0 0 12.5 3H5.5A2.5 2.5 0 0 0 3 5.5v7A2.5 2.5 0 0 0 5.5 15"/></svg>',
    qr: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.6"/><rect x="14" y="3" width="7" height="7" rx="1.6"/><rect x="3" y="14" width="7" height="7" rx="1.6"/><path d="M14 14h3v3h-3zM20 14v.01M14 20v.01M20 20v.01M17.5 20v.01M20 17.5v.01"/></svg>'
  };

  function modal(html) {
    if (window.App && App.modal) {
      var ov = App.modal({ title: T('شارك الموقع', 'Share the site'), html: html, actions: [{ label: T('قفل', 'Close'), kind: 'ghost' }] });
      if (ov) ov.classList.add('ref-overlay');
      return ov;
    }
    var d = document.createElement('div');
    d.className = 'overlay ref-overlay';
    d.innerHTML = '<div class="modal ref-modal"><div class="modal-head"><h3>' + T('شارك الموقع', 'Share the site') + '</h3></div>' +
      '<div class="modal-body">' + html + '</div></div>';
    document.body.appendChild(d);
    return d;
  }

  function panelHtml() {
    var code = ensureCode();
    var url = link(code);
    return '<div class="ref-wrap">' +
      '<p class="ref-lead">' + T('كودك، واللينك، والـQR — ابعتهم لأي حد، وهو يدخل بيهم على طول.', 'Your code, link and QR. Send them to anyone and they land straight on the site.') + '</p>' +
      '<div class="ref-code-row">' +
        '<div class="ref-code"><span class="ref-code-label">' + T('كودك', 'Your code') + '</span><b id="refCode">' + esc(code) + '</b></div>' +
        '<button type="button" class="ref-btn ghost" id="refCopyCode">' + ICONS.copy + '<span>' + T('انسخ الكود', 'Copy code') + '</span></button>' +
      '</div>' +
      '<div class="ref-qr-box"><canvas id="refQr" class="ref-qr" aria-label="QR"></canvas>' +
        '<button type="button" class="ref-qr-dl" id="refQrDl">' + T('نزّل الـQR صورة', 'Save the QR') + '</button></div>' +
      '<div class="ref-link-row">' +
        '<div class="ref-link" id="refLink" title="' + esc(url) + '">' + esc(url) + '</div>' +
        '<button type="button" class="ref-btn" id="refCopyLink">' + ICONS.copy + '<span>' + T('انسخ اللينك', 'Copy link') + '</span></button>' +
      '</div>' +
      '<div class="ref-apps">' +
        '<a class="ref-app wa" id="refWa" target="_blank" rel="noopener">' + ICONS.wa + '<span>واتساب</span></a>' +
        '<a class="ref-app tg" id="refTg" target="_blank" rel="noopener">' + ICONS.tg + '<span>تليجرام</span></a>' +
        '<a class="ref-app fb" id="refFb" target="_blank" rel="noopener">' + ICONS.fb + '<span>فيسبوك</span></a>' +
        '<button type="button" class="ref-app sh" id="refNative">' + ICONS.share + '<span>' + T('كل التطبيقات', 'All apps') + '</span></button>' +
      '</div>' +
      '<p class="ref-note" id="refStats">' + T('عدد اللي دخلوا بكودك:', 'People who joined with your code:') + ' <b id="refJoins">—</b> · ' +
        T('كل واحد جديد =', 'each new friend =') + ' <b>+' + XP_INVITER + ' XP</b></p>' +
      '<p class="ref-hint">' + T('اللي يفتح لينكك بياخد +' + XP_JOINER + ' XP، وانت بتاخد +' + XP_INVITER + '. الـXP بيفتح بيه الثيمات والقطع المقفولة.', 'Whoever opens your link gets +' + XP_JOINER + ' XP, and you get +' + XP_INVITER + '. XP unlocks the locked looks.') + '</p>' +
      '</div>';
  }

  function openPanel() {
    var ov = modal(panelHtml());
    if (!ov) return;
    var code = ensureCode(), url = link(code);
    var qr = ov.querySelector('#refQr');
    if (qr) drawQR(qr, url);
    var stats = ov.querySelector('#refJoins');
    if (stats) {
      stats.textContent = '…';
      count(code).then(function (n) {
        if (!stats) return;
        stats.textContent = n == null ? T('مش متاح دلوقتي', 'unavailable') : String(n);
      });
    }
    function on(id, fn) {
      var el = ov.querySelector(id);
      if (el) el.addEventListener('click', function (e) { click(); fn(e); });
    }
    on('#refCopyCode', function () { copyText(code, T('الكود اتنسخ', 'Code copied')); });
    on('#refCopyLink', function () { copyText(url, T('اللينك اتنسخ', 'Link copied')); });
    var lk = ov.querySelector('#refLink');
    if (lk) lk.addEventListener('click', function () { click(); copyText(url, T('اللينك اتنسخ', 'Link copied')); });
    on('#refQrDl', function () {
      var cv = ov.querySelector('#refQr');
      if (!cv || !cv.toBlob) { toast(T('مش عارف أنزّل الصورة', 'Could not save the image')); return; }
      cv.toBlob(function (blob) {
        if (!blob) return;
        var a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'shab7maser-qr-' + code + '.png';
        document.body.appendChild(a); a.click(); document.body.removeChild(a);
        setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
        toast(T('الـQR اتنزّل', 'QR saved'));
      }, 'image/png');
    });
    var wa = ov.querySelector('#refWa'), tg = ov.querySelector('#refTg'), fb = ov.querySelector('#refFb');
    var msg = T('شطرنج Shab7maser — العب واتعلم، وادخل من كودي ' + code, 'Chess with Shab7maser — come play, my code is ' + code);
    if (wa) wa.href = 'https://wa.me/?text=' + encodeURIComponent(msg + '\n' + url);
    if (tg) tg.href = 'https://t.me/share/url?url=' + encodeURIComponent(url) + '&text=' + encodeURIComponent(msg);
    if (fb) fb.href = 'https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(url);
    on('#refNative', function () {
      if (navigator.share) {
        navigator.share({ title: 'شطرنج Shab7maser', text: msg, url: url }).catch(function () {});
      } else {
        copyText(url, T('اللينك اتنسخ — الزقه في إنستجرام', 'Link copied — paste it in Instagram'));
      }
    });
  }

  /* ---------------------------------------------------------------- الزر */
  function addButton() {
    var bar = document.querySelector('.topbar-inner');
    if (!bar || document.getElementById('refShareBtn')) return;
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'icon-btn ref-top-btn';
    b.id = 'refShareBtn';
    b.title = T('شارك الموقع', 'Share the site');
    b.setAttribute('aria-label', T('شارك الموقع', 'Share the site'));
    b.innerHTML = ICONS.share;
    b.addEventListener('click', function () { click(); openPanel(); });
    var fs = document.getElementById('fsToggle');
    if (fs && fs.parentNode === bar) bar.insertBefore(b, fs);
    else bar.appendChild(b);
  }

  /* شارة صغيرة بعدد اللي دخلوا بكودك */
  function refreshBadge() {
    var b = document.getElementById('refShareBtn');
    if (!b) return;
    var n = S.credited;
    var old = b.querySelector('.ref-badge');
    if (old) old.parentNode.removeChild(old);
    if (!n) return;
    var s = document.createElement('i');
    s.className = 'ref-badge';
    s.textContent = n > 99 ? '99+' : String(n);
    b.appendChild(s);
  }

  /* ---------------------------------------------------------------- البدء */
  function readRef() {
    try {
      var m = /[?&]ref=([A-Za-z0-9]+)/.exec(location.search || '');
      return m ? m[1].toUpperCase() : '';
    } catch (e) { return ''; }
  }

  function boot() {
    load();
    ensureCode();
    var ref = readRef();
    if (ref) creditJoiner(ref);
    addButton();
    refreshBadge();
    syncInviter();
    setTimeout(function () { addButton(); refreshBadge(); }, 600);
    setTimeout(function () { addButton(); refreshBadge(); }, 2000);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  window.addEventListener('load', function () { setTimeout(boot, 300); });

  window.RefShare = {
    code: function () { return ensureCode(); },
    link: link,
    open: openPanel,
    qr: function (text) { return QRLite.encode(text); },
    sync: syncInviter,
    state: function () { return S; }
  };
})();
