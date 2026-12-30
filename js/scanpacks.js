/* ============================================================================
   «من الصورة للرقعة + تحديات» — حزمة إضافية لموقع شطرنج Shab7maser (v60).
   ----------------------------------------------------------------------------
   تلاتة في حزمة واحدة:
   ١) من الصورة للرقعة — تختار صورة ورقعة من جهازك، والموقع يقص المربعات
      ويحاول يستخرج الوضع (FEN): كشف كادر الرقعة + تصنيف القطع بقوالب
      رسومات الموقع نفسها (مش تخمين ذكاء اصطناعي)، وبعدها رقعة تعديل كاملة
      (سحب، مسح مربع، اختيار قطعة) — التصحيح بإيدك هو الضمان مش الخوارزمية.
   ٢) تحدي الوقت — أكبر عدد ألغاز في ٣/٥/١٠ دقايق، الغلط −١٠ ثواني،
      أعلى نتيجة محفوظة لكل مدة + ستريك.
   ٣) بطولة الباتش — دوري أسبوعي محلي بالأسامي (بدون حسابات)، جدول مباريات،
      النتايج بإيدك، ترتيب نهائي، ومشاركة كصورة/نص.

   كل حاجة محليّة ١٠٠٪: مفيش نت، مفيش مكتبات جديدة، مفيش خدمات خارجية.
   ملفات الحزمة: js/scanpacks.js و css/scanpacks.css بس.
   الربط بالموقع كله بلَفّ وقت التشغيل: Extras.owns / Extras.render /
   App.renderHome / App.renderShell — ومفيش أي تعديل على ملفات اللعب.
   ========================================================================= */
(function () {
  'use strict';

  var FILES = 'abcdefgh';
  var KEY = 'shab7maser_scanpacks_v1';   /* مفتاح خاص بالحزمة — مش بنلمس مفتاح الموقع */
  var STANDARD = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

  /* ---------------- أدوات صغيرة ---------------- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function h(html) {
    var d = document.createElement('div');
    d.innerHTML = String(html).trim();
    return d.firstElementChild;
  }
  function view() { return document.getElementById('view'); }
  function go(hash) { if (window.App) window.App.go(hash); }
  function toast(m, ms) { if (window.App && App.toast) { try { App.toast(m, ms); } catch (e) {} } }
  function click() { if (window.Sound && Sound.click) { try { Sound.click(); } catch (e) {} } }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function num(n) { return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; }); }
  function routeName() {
    return (location.hash || '#/home').replace(/^#\/?/, '').split('/')[0];
  }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function ymd(d) { return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }

  /* ---------------- التخزين (مفتاح الحزمة بس) ---------------- */
  function blank() {
    return {
      rush: { best: { 3: 0, 5: 0, 10: 0 }, bestStreak: 0, runs: 0, last: null },
      league: { players: [], matches: [], week: '', history: [] },
      scan: { lastFen: '', tries: 0, plays: 0 }
    };
  }
  var state = null;

  function loadState() {
    if (state) return state;
    var d = blank();
    try {
      var raw = window.localStorage.getItem(KEY);
      if (raw) {
        var p = JSON.parse(raw);
        if (p && typeof p === 'object') {
          if (p.rush && typeof p.rush === 'object') {
            d.rush.best = p.rush.best && typeof p.rush.best === 'object' ? p.rush.best : d.rush.best;
            d.rush.bestStreak = +p.rush.bestStreak || 0;
            d.rush.runs = +p.rush.runs || 0;
            d.rush.last = p.rush.last || null;
          }
          if (p.league && typeof p.league === 'object') {
            d.league.players = Array.isArray(p.league.players) ? p.league.players.filter(function (x) { return typeof x === 'string'; }) : [];
            d.league.matches = Array.isArray(p.league.matches) ? p.league.matches : [];
            d.league.week = typeof p.league.week === 'string' ? p.league.week : '';
            d.league.history = Array.isArray(p.league.history) ? p.league.history : [];
          }
          if (p.scan && typeof p.scan === 'object') {
            d.scan.lastFen = typeof p.scan.lastFen === 'string' ? p.scan.lastFen : '';
            d.scan.tries = +p.scan.tries || 0;
            d.scan.plays = +p.scan.plays || 0;
          }
        }
      }
    } catch (e) { /* وضع التصفح الخاص أو بيانات بايظة: نبدأ من الأول */ }
    state = d;
    return state;
  }
  function saveState() {
    if (!state) return;
    try { window.localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
  }
  function S() { return loadState(); }

  /* ---------------- رسم القطع (نفس رسومات الموقع) ---------------- */
  var GLYPH = { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' };
  function pieceSvg(ch) {
    if (!ch) return '';
    var key = (ch === ch.toUpperCase() ? 'w' : 'b') + ch.toUpperCase();
    var body = window.PIECE_SVG ? window.PIECE_SVG[key] : '';
    if (body) return '<svg viewBox="0 0 45 45" aria-hidden="true">' + body + '</svg>';
    var white = ch === ch.toUpperCase();
    return '<span class="sp-glyph" style="font-size:min(7vw,26px);line-height:1;color:' +
      (white ? '#fff' : '#1b2430') + '">' + (GLYPH[ch.toLowerCase()] || '') + '</span>';
  }

  /* ---------------- قوالب القطع (راستر من SVG الموقع) ---------------- */
  /* بنحوّل رسومات القطع لمصفوفة صور مرة واحدة، وبعدين نقارن كل مربع
     من الصورة بالقوالب دي (شكل الحبر ١٦×١٦، مقارنة تشابه). ده تصنيف
     "قالب/لون" بسيط ومحلي بالكامل — من غير أي شبكة عصبية أو نت. */
  var TPL_SIZE = 64, TPL_N = 16, TPL_KEYS = ['wK', 'wQ', 'wR', 'wB', 'wN', 'wP', 'bK', 'bQ', 'bR', 'bB', 'bN', 'bP'];
  var TPL = null, TPL_WAIT = null;

  function normVec(v) {
    var n = v.length, mean = 0, i;
    for (i = 0; i < n; i++) mean += v[i];
    mean /= n;
    var s = 0;
    for (i = 0; i < n; i++) { v[i] -= mean; s += v[i] * v[i]; }
    s = Math.sqrt(s) || 1;
    for (i = 0; i < n; i++) v[i] /= s;
    return v;
  }

  var MSG = 32;   /* دقة عيّنة المربع (٣٢×٣٢) */

  /* تنضيف الحبر: بنشيل النقط المعزولة والشرايط الرقيقة اللي بتيجي من
     حرف المربع أو قطعة المربع اللي جنبه، وبنسيب جسم القطعة. */
  function cleanMask(mask, W) {
    var out = new Float32Array(mask.length);
    var H = W;
    for (var y = 0; y < H; y++) {
      for (var x = 0; x < W; x++) {
        if (!mask[y * W + x]) continue;
        var n = 0;
        for (var dy = -1; dy <= 1; dy++) {
          for (var dx = -1; dx <= 1; dx++) {
            var yy = y + dy, xx = x + dx;
            if (yy < 0 || yy >= H || xx < 0 || xx >= W) continue;
            if (mask[yy * W + xx]) n++;
          }
        }
        if (n >= 4) out[y * W + x] = 1;
      }
    }
    return out;
  }

  /* وصف شكل القطعة: بنقصّ حبر القطعة على حدوده، وبعدين نعيد توزيعه على
     ١٦×١٦ + نسبة الطول والعرض والامتلاء. القصّ على الحدود بيخلي المقارنة
     ما تتأثرش بمكان القطعة أو حجم الصورة. */
  function shapeFeature(mask, W) {
    var H = W, x0 = W, x1 = -1, y0 = H, y1 = -1, x, y;
    for (y = 0; y < H; y++) {
      for (x = 0; x < W; x++) {
        if (mask[y * W + x] > 0.18) {
          if (x < x0) x0 = x;
          if (x > x1) x1 = x;
          if (y < y0) y0 = y;
          if (y > y1) y1 = y;
        }
      }
    }
    var f = new Float32Array(TPL_N * TPL_N + 3);
    if (x1 < x0 || y1 < y0) return normVec(f);
    var bw = x1 - x0 + 1, bh = y1 - y0 + 1;
    var sum = 0;
    for (y = 0; y < TPL_N; y++) {
      for (x = 0; x < TPL_N; x++) {
        var ax = x0 + x * bw / TPL_N, bx = x0 + (x + 1) * bw / TPL_N;
        var ay = y0 + y * bh / TPL_N, by = y0 + (y + 1) * bh / TPL_N;
        var acc = 0, cnt = 0;
        var ya = Math.floor(ay), yb = Math.max(ya + 1, Math.ceil(by));
        var xa = Math.floor(ax), xb = Math.max(xa + 1, Math.ceil(bx));
        for (var yy = ya; yy < yb; yy++) {
          for (var xx = xa; xx < xb; xx++) {
            if (yy < 0 || yy >= H || xx < 0 || xx >= W) continue;
            acc += mask[yy * W + xx];
            cnt++;
          }
        }
        f[y * TPL_N + x] = cnt ? acc / cnt : 0;
        sum += f[y * TPL_N + x];
      }
    }
    f[TPL_N * TPL_N] = (bw / W) * 2.4;
    f[TPL_N * TPL_N + 1] = (bh / H) * 2.4;
    f[TPL_N * TPL_N + 2] = (sum / Math.max(1, bw * bh)) * 2.4;
    return normVec(f);
  }

  function buildTemplates() {
    if (TPL) return Promise.resolve(TPL);
    if (TPL_WAIT) return TPL_WAIT;
    TPL_WAIT = new Promise(function (resolve) {
      var sprite = document.getElementById('pzSprite');
      if (!sprite || !window.Image) { resolve(null); return; }
      var S = TPL_SIZE, n = TPL_KEYS.length;
      var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + (S * n) + '" height="' + S +
        '" viewBox="0 0 ' + (45 * n) + ' 45"><defs>' + sprite.innerHTML + '</defs>' +
        TPL_KEYS.map(function (k, i) {
          return '<use href="#pz-classic-' + k + '" transform="translate(' + (45 * i) + ',0)"/>';
        }).join('') + '</svg>';
      var img = new Image();
      img.onload = function () {
        try {
          var strip = document.createElement('canvas');
          strip.width = S * n; strip.height = S;
          var ctx = strip.getContext('2d');
          ctx.drawImage(img, 0, 0, strip.width, strip.height);
          var tiles = {};
          /* تلات نسخ من كل قالب بنوافذ مختلفة الحجم: لو كادر الرقعة طلع
             أكبر أو أصغر شوية، القطعة هتتقري صح برضه (تحصين ضد فرق المقاس) */
          var INSETS = [0.03, 0.10, 0.17];
          TPL_KEYS.forEach(function (k, i) {
            var d = ctx.getImageData(i * S, 0, S, S).data;
            var variants = [];
            INSETS.forEach(function (ins) {
              var mask = new Float32Array(MSG * MSG);
              var inset = S * ins, span = S - 2 * inset;
              for (var my = 0; my < MSG; my++) {
                for (var mx = 0; mx < MSG; mx++) {
                  var px = Math.round(inset + (mx + 0.5) * span / MSG);
                  var py = Math.round(inset + (my + 0.5) * span / MSG);
                  mask[my * MSG + mx] = d[(py * S + px) * 4 + 3] > 40 ? 1 : 0;
                }
              }
              variants.push(shapeFeature(mask, MSG));
            });
            tiles[k] = variants;
          });
          TPL = { tiles: tiles, strip: strip, size: S };
          resolve(TPL);
        } catch (e) { resolve(null); }
      };
      img.onerror = function () { resolve(null); };
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    });
    return TPL_WAIT;
  }

  function dot(a, b) {
    var s = 0;
    for (var i = 0; i < a.length; i++) s += a[i] * b[i];
    return s;
  }

  /* ---------------- الرقعة (عنصر الحزمة) ---------------- */
  /* رقعة ٦٤ مربع بتشتغل باللمس والسحب، وبتعرض علامات (مختار، نقلات،
     مربع مشكوك فيه، كش...). كل استخدامات الحزمة بتبني عليها. */
  function Board(host, opts) {
    this.host = host;
    this.opts = opts || {};
    this.flip = !!this.opts.flip;
    this.map = {};            /* sq -> 'K'..'p' */
    this.sel = null;
    this.targets = [];
    this.marks = {};          /* sq -> 'ok' | 'bad' | 'low' | 'check' */
    this.last = null;
    this.readonly = !!this.opts.readonly;
    this.cells = {};
    this.dragFrom = null;
    this.build();
  }

  Board.prototype.build = function () {
    var self = this;
    this.host.classList.add('sp-board');
    this.host.setAttribute('dir', 'ltr');
    this.host.innerHTML = '';
    this.cells = {};
    var order = [];
    for (var r = 0; r < 8; r++) {
      for (var f = 0; f < 8; f++) order.push({ f: f, r: r, sq: FILES[f] + (8 - r) });
    }
    if (this.flip) order.reverse();
    order.forEach(function (o) {
      var d = document.createElement('div');
      d.className = 'sp-sq ' + (((o.f + o.r) % 2 === 1) ? 'is-light' : 'is-dark');
      d.setAttribute('data-sq', o.sq);
      self.host.appendChild(d);
      self.cells[o.sq] = d;
    });
    if (!this._wired) {
      this._wired = true;
      this.host.addEventListener('pointerdown', function (e) {
        var cell = e.target && e.target.closest ? e.target.closest('[data-sq]') : null;
        if (!cell) return;
        self.down(cell.getAttribute('data-sq'));
      });
      this.host.addEventListener('pointerup', function (e) {
        var cell = e.target && e.target.closest ? e.target.closest('[data-sq]') : null;
        self.up(cell ? cell.getAttribute('data-sq') : null);
      });
      this.host.addEventListener('pointerleave', function () { self.dragFrom = null; });
    }
    this.draw();
  };

  Board.prototype.setFlip = function (v) {
    this.flip = !!v;
    this.build();
  };

  Board.prototype.setPosition = function (map) {
    this.map = {};
    for (var k in map) if (Object.prototype.hasOwnProperty.call(map, k) && map[k]) this.map[k] = map[k];
    this.draw();
  };

  Board.prototype.pieceAt = function (sq) { return this.map[sq] || ''; };

  Board.prototype.setSel = function (sq, targets) {
    this.sel = sq || null;
    this.targets = targets || [];
    this.draw();
  };

  Board.prototype.clearMarks = function () { this.marks = {}; this.draw(); };

  Board.prototype.setMarks = function (obj) { this.marks = obj || {}; this.draw(); };

  Board.prototype.draw = function () {
    for (var sq in this.cells) {
      if (!Object.prototype.hasOwnProperty.call(this.cells, sq)) continue;
      var el = this.cells[sq];
      var cls = 'sp-sq ' + (((FILES.indexOf(sq[0]) + (8 - +sq[1])) % 2 === 1) ? 'is-light' : 'is-dark');
      if (this.sel === sq) cls += ' is-sel';
      if (this.targets.indexOf(sq) >= 0) cls += this.map[sq] ? ' is-capture' : ' is-target';
      if (this.last && (this.last[0] === sq || this.last[1] === sq)) cls += ' is-last';
      var mk = this.marks[sq];
      if (mk) cls += ' is-' + mk;
      el.className = cls;
      var ch = this.map[sq] || '';
      var html = ch ? pieceSvg(ch) : '';
      if (mk === 'low' && !ch) html = '';
      el.innerHTML = html;
    }
  };

  Board.prototype.down = function (sq) {
    if (this.readonly) return;
    var self = this;
    if (this.opts.onDown && this.opts.onDown(sq, this) === false) return;
    /* وضع القطعة من اللوحة (شاشة التصحيح): الضغط بيحط القطعة المختارة */
    if (this.opts.onPaint) {
      if (this.opts.onPaint(sq, this) === true) return;
    }
    /* دوسة تانية على نفس المربع = إلغاء الاختيار */
    if (this.sel === sq && !this.dragFrom) {
      this.sel = null; this.targets = []; this.draw(); return;
    }
    if (this.sel && sq !== this.sel) {
      if (this.targets.length === 0 || this.targets.indexOf(sq) >= 0) {
        this.move(this.sel, sq);
        return;
      }
    }
    if (this.map[sq]) {
      this.dragFrom = sq;
      this.sel = sq;
      this.targets = this.opts.moves ? this.opts.moves(sq, this) : [];
      click();
      this.draw();
      return;
    }
    if (this.sel) { this.sel = null; this.targets = []; this.draw(); }
    this.dragFrom = null;
    if (this.opts.onEmpty) this.opts.onEmpty(sq, this);
    if (this.opts.onUpdate) this.opts.onUpdate(this);
  };

  Board.prototype.up = function (sq) {
    var from = this.dragFrom;
    this.dragFrom = null;
    if (!from || !sq || sq === from) return;
    if (this.targets.length && this.targets.indexOf(sq) < 0) return;
    this.move(from, sq);
  };

  Board.prototype.move = function (from, to) {
    this.sel = null;
    this.targets = [];
    if (this.opts.onMove) this.opts.onMove(from, to, this);
    this.draw();
  };

  /* ---------------- فكّ صورة الرقعة ---------------- */
  /* بنشتغل على نسخة مصغّرة (لحد ١٢٠٠px) عشان السرعة، والكادر بيتقاس عليها
     بنسبة مئوية فمش بيتأثر بالحجم المعروض. */
  var WORK_MAX = 1200;

  function workCanvas(img) {
    var w = img.naturalWidth || img.width, hh = img.naturalHeight || img.height;
    var k = Math.min(1, WORK_MAX / Math.max(w, hh));
    var c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(w * k));
    c.height = Math.max(1, Math.round(hh * k));
    var ctx = c.getContext('2d');
    ctx.drawImage(img, 0, 0, c.width, c.height);
    return c;
  }

  function lumOf(data, n) {
    var L = new Float32Array(n);
    for (var i = 0, j = 0; i < n; i++, j += 4) {
      L[i] = 0.299 * data[j] + 0.587 * data[j + 1] + 0.114 * data[j + 2];
    }
    return L;
  }

  function integral(src, w, hh) {
    var W = w + 1;
    var I = new Float64Array(W * (hh + 1));
    for (var y = 0; y < hh; y++) {
      var run = 0;
      for (var x = 0; x < w; x++) {
        run += src[y * w + x];
        I[(y + 1) * W + (x + 1)] = I[y * W + (x + 1)] + run;
      }
    }
    return { I: I, W: W, w: w, h: hh };
  }

  function rsum(II, x0, y0, x1, y1) {
    var W = II.W;
    x0 = clamp(x0 | 0, 0, II.w); x1 = clamp(x1 | 0, 0, II.w);
    y0 = clamp(y0 | 0, 0, II.h); y1 = clamp(y1 | 0, 0, II.h);
    if (x1 <= x0 || y1 <= y0) return 0;
    return II.I[y1 * W + x1] - II.I[y0 * W + x1] - II.I[y1 * W + x0] + II.I[y0 * W + x0];
  }

  /* كشف كادر الرقعة: بندوّر على مربّع فيه "تناوب مربّعات" واضح — بنقيس
     الفرق بين متوسط إضاءة المربعات الفاتحة والغامقة، وبنعاقب الكادر اللي
     المربعات بتاعته مش متساوية (اللي بيحصل لما الكادر يزح)، وبنكافئ الكادر
     اللي حروفه الأربعة على حرف حقيقي في الصورة (حرف الرقعة نفسه). */
  var SC = { G: null, LI: null, w: 0, hh: 0 };

  function rectScore(x0, y0, side) {
    var w = SC.w, hh = SC.hh;
    x0 = Math.round(x0); y0 = Math.round(y0); side = Math.round(side);
    if (side < 32) return -1;
    if (x0 < 0 || y0 < 0 || x0 + side > w - 1 || y0 + side > hh - 1) return -1;
    var cell = side / 8;
    var t = Math.max(1, Math.round(cell * 0.07));
    var tot = 0, cnt = 0, k, lx, ly;
    for (k = 1; k <= 7; k++) {
      lx = Math.round(x0 + k * cell);
      tot += rsum(SC.G, lx - t, y0, lx + t + 1, y0 + side);
      cnt += 2 * t + 1;
      ly = Math.round(y0 + k * cell);
      tot += rsum(SC.G, x0, ly - t, x0 + side, ly + t + 1);
      cnt += 2 * t + 1;
    }
    var lineAvg = tot / Math.max(1, cnt * side);
    /* حروف الكادر الأربعة */
    var bsum = 0;
    bsum += rsum(SC.G, x0 - t, y0, x0 + t + 1, y0 + side);
    bsum += rsum(SC.G, x0 + side - t, y0, x0 + side + t + 1, y0 + side);
    bsum += rsum(SC.G, x0, y0 - t, x0 + side, y0 + t + 1);
    bsum += rsum(SC.G, x0, y0 + side - t, x0 + side, y0 + side + t + 1);
    var borderAvg = bsum / Math.max(1, 4 * (2 * t + 1) * side);
    /* متوسط إضاءة كل مربع كامل (جوّه ٦٪ من الحرف) */
    var e0 = 0, n0 = 0, e1 = 0, n1 = 0, q0 = 0, q1 = 0;
    for (var r = 0; r < 8; r++) {
      for (var f = 0; f < 8; f++) {
        var ax = Math.round(x0 + f * cell + cell * 0.06), bx = Math.round(x0 + (f + 1) * cell - cell * 0.06);
        var ay = Math.round(y0 + r * cell + cell * 0.06), by = Math.round(y0 + (r + 1) * cell - cell * 0.06);
        var area = Math.max(1, (bx - ax) * (by - ay));
        var m = rsum(SC.LI, ax, ay, bx, by) / area;
        if ((r + f) % 2 === 0) { e0 += m; q0 += m * m; n0++; }
        else { e1 += m; q1 += m * m; n1++; }
      }
    }
    n0 = Math.max(1, n0); n1 = Math.max(1, n1);
    var m0 = e0 / n0, m1 = e1 / n1;
    var parity = Math.abs(m0 - m1);
    var v0 = Math.max(0, q0 / n0 - m0 * m0), v1 = Math.max(0, q1 / n1 - m1 * m1);
    var within = Math.sqrt((v0 + v1) / 2);
    /* مسافة مركز الكادر من مركز الصورة (وزن خفيف جدًا: الرقعة عادةً في النص) */
    var cw = Math.abs((x0 + side / 2) - w / 2) / w, ch = Math.abs((y0 + side / 2) - hh / 2) / hh;
    var off = Math.sqrt(cw * cw + ch * ch);
    return parity - within * 0.85 + lineAvg * 0.30 + borderAvg * 0.60 - off * 8;
  }

  function detectRect(L, w, hh) {
    var g = new Float32Array(w * hh);
    for (var y = 1; y < hh - 1; y++) {
      for (var x = 1; x < w - 1; x++) {
        var i = y * w + x;
        g[i] = Math.abs(L[i + 1] - L[i - 1]) + Math.abs(L[i + w] - L[i - w]);
      }
    }
    SC.raw = g;
    SC.G = integral(g, w, hh);
    SC.LI = integral(L, w, hh);
    SC.w = w; SC.hh = hh;
    var minSide = Math.min(w, hh);

    var best = null;
    var lo = minSide * 0.30, hi = minSide * 0.999;
    var steps = 15, gx = 10, gy = 10, si, xi, yi;
    for (si = 0; si < steps; si++) {
      var side = lo + (hi - lo) * si / (steps - 1);
      for (xi = 0; xi <= gx; xi++) {
        for (yi = 0; yi <= gy; yi++) {
          var x0 = (w - side) * xi / gx;
          var y0 = (hh - side) * yi / gy;
          var sc = rectScore(x0, y0, side);
          if (sc > (best ? best.score : -1e9)) best = { score: sc, x: x0, y: y0, side: side };
        }
      }
    }
    if (!best) return { x: 0, y: 0, side: minSide, conf: 0 };
    /* تحسين محلي: بنقرب خطوة خطوة لحد ما مفيش تحسّن */
    var step = Math.max(2, best.side * 0.03);
    for (var pass = 0; pass < 6; pass++) {
      var moved = false;
      for (var dx = -2; dx <= 2; dx++) {
        for (var dy = -2; dy <= 2; dy++) {
          for (var ds = -2; ds <= 2; ds++) {
            if (!dx && !dy && !ds) continue;
            var nx = best.x + dx * step, ny = best.y + dy * step, ns = best.side + ds * step;
            var s2 = rectScore(nx, ny, ns);
            if (s2 > best.score) { best = { score: s2, x: nx, y: ny, side: ns }; moved = true; }
          }
        }
      }
      step = Math.max(0.6, step / 2);
      if (!moved && step <= 1) break;
    }
    return {
      x: best.x, y: best.y, side: best.side,
      conf: clamp((best.score - 6) / 30, 0, 1)
    };
  }

  /* تقييم كادر رباعي (مش لازم يكون متعامد): نفس فكرة التناوب — الفرق بين
     متوسط الفاتح والغامق ناقص تشتت المربعات. */
  function quadScore(q, L, g, w, hh) {
    var cs = [q.tl, q.tr, q.br, q.bl], i;
    for (i = 0; i < 4; i++) {
      if (cs[i].x < 1 || cs[i].y < 1 || cs[i].x > w - 2 || cs[i].y > hh - 2) return -1e9;
    }
    /* قوة الحرف: بنقيس التدرّج على محيط الكادر نفسه (ده اللي بيثبّته على
       حرف الرقعة الحقيقي بدل ما يزح لجوّه) */
    var bsum = 0, bcnt = 0;
    for (i = 0; i < 4; i++) {
      var a = cs[i], b = cs[(i + 1) % 4];
      for (var t = 0; t <= 16; t++) {
        var xx = clamp(Math.round(a.x + (b.x - a.x) * t / 16), 0, w - 1);
        var yy = clamp(Math.round(a.y + (b.y - a.y) * t / 16), 0, hh - 1);
        bsum += g[yy * w + xx];
        bcnt++;
      }
    }
    var borderAvg = bcnt ? bsum / bcnt : 0;
    var e0 = 0, n0 = 0, e1 = 0, n1 = 0, q0 = 0, q1 = 0;
    for (var r = 0; r < 8; r++) {
      for (var f = 0; f < 8; f++) {
        var sum = 0, cnt = 0;
        for (var si = 0; si < 3; si++) {
          for (var sj = 0; sj < 3; sj++) {
            var u = (f + 0.22 + 0.56 * si / 2) / 8;
            var v = (r + 0.22 + 0.56 * sj / 2) / 8;
            var pt = quadAt(q, u, v);
            var x = clamp(Math.round(pt.x), 0, w - 1);
            var y = clamp(Math.round(pt.y), 0, hh - 1);
            sum += L[y * w + x];
            cnt++;
          }
        }
        var m = sum / cnt;
        if ((r + f) % 2 === 0) { e0 += m; q0 += m * m; n0++; }
        else { e1 += m; q1 += m * m; n1++; }
      }
    }
    n0 = Math.max(1, n0); n1 = Math.max(1, n1);
    var m0 = e0 / n0, m1 = e1 / n1;
    var parity = Math.abs(m0 - m1);
    var v0 = Math.max(0, q0 / n0 - m0 * m0), v1 = Math.max(0, q1 / n1 - m1 * m1);
    var within = Math.sqrt((v0 + v1) / 2);
    return parity - within * 0.85 + borderAvg * 0.55;
  }

  /* تحسين كل ركن لوحده: ده اللي بيخلّي الكادر يلحق الرقعة لو الصورة مايلة
     أو متصوّرة بميل بسيط. */
  function refineQuad(q, L, g, w, hh) {
    var names = ['tl', 'tr', 'br', 'bl'];
    var best = quadScore(q, L, g, w, hh);
    var side = Math.sqrt(Math.abs((q.tr.x - q.tl.x) * (q.bl.y - q.tl.y)) + 1);
    var step = Math.max(2, side * 0.02);
    /* حد أقصى لإزاحة أي ركن: ٩٪ من طول الضلع — كفاية للميل، ومن غير ما
       الكادر يهرب لجوّه الرقعة */
    var maxShift = side * 0.09;
    var origin = {};
    names.forEach(function (n) { origin[n] = { x: q[n].x, y: q[n].y }; });
    for (var pass = 0; pass < 3; pass++) {
      var moved = false;
      for (var ci = 0; ci < 4; ci++) {
        var name = names[ci];
        for (var dx = -2; dx <= 2; dx++) {
          for (var dy = -2; dy <= 2; dy++) {
            if (!dx && !dy) continue;
            var old = q[name];
            var nx = old.x + dx * step, ny = old.y + dy * step;
            if (Math.abs(nx - origin[name].x) > maxShift || Math.abs(ny - origin[name].y) > maxShift) continue;
            q[name] = { x: nx, y: ny };
            var sc = quadScore(q, L, g, w, hh);
            if (sc > best) { best = sc; moved = true; }
            else q[name] = old;
          }
        }
      }
      step = Math.max(0.8, step / 2);
      if (!moved) break;
    }
    return best;
  }

  /* لفّ الكادر حوالين مركزه — بيلحق الرقعة لو الصورة متصوّرة بميل */
  function rotateQuad(q, deg) {
    var cx = (q.tl.x + q.tr.x + q.br.x + q.bl.x) / 4;
    var cy = (q.tl.y + q.tr.y + q.br.y + q.bl.y) / 4;
    var a = deg * Math.PI / 180, cos = Math.cos(a), sin = Math.sin(a);
    var out = {};
    ['tl', 'tr', 'br', 'bl'].forEach(function (n) {
      var dx = q[n].x - cx, dy = q[n].y - cy;
      out[n] = { x: cx + dx * cos - dy * sin, y: cy + dx * sin + dy * cos };
    });
    return out;
  }

  function copyQuad(q) {
    return { tl: { x: q.tl.x, y: q.tl.y }, tr: { x: q.tr.x, y: q.tr.y }, br: { x: q.br.x, y: q.br.y }, bl: { x: q.bl.x, y: q.bl.y } };
  }

  function quadFromRect(r) {
    var x = r.x, y = r.y, s = r.side;
    return {
      tl: { x: x, y: y }, tr: { x: x + s, y: y },
      br: { x: x + s, y: y + s }, bl: { x: x, y: y + s }
    };
  }

  function quadAt(q, u, v) {
    var tx = (1 - u) * q.tl.x + u * q.tr.x, ty = (1 - u) * q.tl.y + u * q.tr.y;
    var bx = (1 - u) * q.bl.x + u * q.br.x, by = (1 - u) * q.bl.y + u * q.br.y;
    return { x: (1 - v) * tx + v * bx, y: (1 - v) * ty + v * by };
  }

  /* استخراج ٦٤ مربع: بناخد شبكة ٣٢×٣٢ عيّنة جوّه كل مربع، بنقدّر لون أرضية
     المربع (المود = أكبر مساحة)، والحبر = العيّنات اللي لونها بعيد عن الأرضية.
     لون القطعة من الربع الأعلى (p75) بتاع حبرها، ونوعها بمقارنة شكلها بقوالب
     قطع الموقع. */
  function extract(work, quad) {
    var w = work.w, hh = work.h, d = work.data;
    var cells = {}, i, j, r, f;
    var G2 = MSG * MSG;
    for (r = 0; r < 8; r++) {
      for (f = 0; f < 8; f++) {
        var lums = new Float32Array(G2);
        var n = 0;
        for (i = 0; i < MSG; i++) {
          for (j = 0; j < MSG; j++) {
            var u = (f + 0.10 + 0.80 * (i / (MSG - 1))) / 8;
            var v = (r + 0.10 + 0.80 * (j / (MSG - 1))) / 8;
            var pt = quadAt(quad, u, v);
            var x = clamp(Math.round(pt.x), 0, w - 1);
            var y = clamp(Math.round(pt.y), 0, hh - 1);
            var o = (y * w + x) * 4;
            lums[n] = 0.299 * d[o] + 0.587 * d[o + 1] + 0.114 * d[o + 2];
            n++;
          }
        }
        var hist = new Uint16Array(32);
        for (i = 0; i < n; i++) hist[clamp((lums[i] / 8) | 0, 0, 31)]++;
        var bi = 0;
        for (i = 1; i < 32; i++) if (hist[i] > hist[bi]) bi = i;
        var sum = 0, cnt = 0;
        for (i = 0; i < n; i++) {
          if (Math.abs((lums[i] / 8) - bi) <= 1) { sum += lums[i]; cnt++; }
        }
        var bg = cnt ? sum / cnt : bi * 8 + 4;
        cells[FILES[f] + (8 - r)] = { bg: bg, lums: lums, n: n };
      }
    }
    var tot = 0, k2 = 0;
    for (var sq in cells) { tot += cells[sq].bg; k2++; }
    var boardLum = k2 ? tot / k2 : 140;
    var colorThr = boardLum > 168 ? 152 : (boardLum > 122 ? 128 : 108);

    var out = { pos: {}, low: {}, count: 0, lowCount: 0, boardLum: boardLum };
    for (var sq2 in cells) {
      if (!Object.prototype.hasOwnProperty.call(cells, sq2)) continue;
      var c = cells[sq2];
      var mask = new Float32Array(G2);
      var ink = 0, isum = 0, inkLums = [];
      for (i = 0; i < c.n; i++) {
        if (Math.abs(c.lums[i] - c.bg) > 15) {
          /* العيّنات متخزّنة بترتيب (عمود، صف) — بنكتبها (صف، عمود) */
          mask[(i % MSG) * MSG + Math.floor(i / MSG)] = 1;
          ink++;
          isum += c.lums[i];
          inkLums.push(c.lums[i]);
        }
      }
      var occ = ink / c.n;
      if (occ < 0.07 || ink < 25) continue;
      mask = cleanMask(mask, MSG);
      inkLums.sort(function (a, b) { return a - b; });
      var p75 = inkLums[Math.floor(inkLums.length * 0.75)] || 0;
      var p50 = inkLums[Math.floor(inkLums.length * 0.5)] || 0;
      var color = p75 >= colorThr ? 'w' : 'b';
      var type = null, conf = 0;
      if (TPL) {
        var v = shapeFeature(mask, MSG);
        var bestK = null, bestS = -9, second = -9;
        for (var ti = 0; ti < TPL_KEYS.length; ti++) {
          var kk = TPL_KEYS[ti];
          if (kk.charAt(0) !== color) continue;
          var sc2 = -9;
          for (var vi = 0; vi < TPL.tiles[kk].length; vi++) {
            var vv = dot(v, TPL.tiles[kk][vi]);
            if (vv > sc2) sc2 = vv;
          }
          if (sc2 > bestS) { second = bestS; bestS = sc2; bestK = kk; }
          else if (sc2 > second) second = sc2;
        }
        type = bestK ? bestK.charAt(1).toLowerCase() : null;
        conf = clamp((bestS - 0.35) / 0.35, 0, 1) * clamp((bestS - second) / 0.06 + 0.35, 0, 1);
      }
      var ch = type ? (color === 'w' ? type.toUpperCase() : type) : (color === 'w' ? 'P' : 'p');
      out.pos[sq2] = ch;
      out.count++;
      if (!type || conf < 0.45) { out.low[sq2] = 1; out.lowCount++; }
    }
    return out;
  }

  /* ---------------- FEN <-> خريطة مربعات ---------------- */
  function mapFromFen(fen) {
    var map = {};
    var rows = String(fen || '').split(' ')[0].split('/');
    if (rows.length !== 8) return map;
    for (var r = 0; r < 8; r++) {
      var f = 0;
      for (var i = 0; i < rows[r].length; i++) {
        var ch = rows[r][i];
        if (ch >= '1' && ch <= '8') { f += +ch; continue; }
        if (f < 8) map[FILES[f] + (8 - r)] = ch;
        f++;
      }
    }
    return map;
  }

  function fenFromMap(map, side, castle) {
    var out = [];
    for (var r = 8; r >= 1; r--) {
      var empty = 0, row = '';
      for (var f = 0; f < 8; f++) {
        var ch = map[FILES[f] + r] || '';
        if (!ch) { empty++; continue; }
        if (empty) { row += empty; empty = 0; }
        row += ch;
      }
      if (empty) row += empty;
      out.push(row || '8');
    }
    var c = (castle.K ? 'K' : '') + (castle.Q ? 'Q' : '') + (castle.k ? 'k' : '') + (castle.q ? 'q' : '');
    return out.join('/') + ' ' + (side === 'b' ? 'b' : 'w') + ' ' + (c || '-') + ' - 0 1';
  }

  /* فحص الوضع: بنستخدم chess.js بتاع الموقع، وبنضيف شرطين مش بيتحققوا منه:
     مفيش بيادق على الصفوف الطرفية (هو بيفحصها)، والخصم مش في كش وهو مش دوره */
  function checkPosition(map, side, castle) {
    var fen = fenFromMap(map, side, castle);
    var wk = 0, bk = 0, sq, pawnEdge = null;
    for (sq in map) {
      if (!Object.prototype.hasOwnProperty.call(map, sq)) continue;
      var ch = map[sq];
      if (ch === 'K') wk++;
      if (ch === 'k') bk++;
      if ((ch === 'P' || ch === 'p') && (sq[1] === '1' || sq[1] === '8')) pawnEdge = sq;
    }
    if (wk !== 1 || bk !== 1) {
      return { ok: false, fen: fen, msg: 'لازم ملك أبيض واحد وملك أسود واحد (عندك ' + num(wk) + ' و' + num(bk) + ').' };
    }
    if (pawnEdge) return { ok: false, fen: fen, msg: 'مفيش بيدق على الصف الأخير (' + pawnEdge + ').' };
    if (!window.Chess) return { ok: true, fen: fen, msg: '' };
    var c;
    try { c = new window.Chess(fen); } catch (e) {
      return { ok: false, fen: fen, msg: 'الوضع مش قانوني: ' + (e && e.message ? e.message : 'FEN غلط') };
    }
    /* الخصم في كش؟ (لو الوضع سليم يبقى اللي مش دوره ما ينفعش يكون في كش) */
    var other = side === 'w' ? 'b' : 'w';
    var swapped = fenFromMap(map, other, castle);
    try {
      var c2 = new window.Chess(swapped);
      if (c2.inCheck()) {
        return { ok: false, fen: fen, msg: 'الوضع مش قانوني: ' + (side === 'w' ? 'الأبيض' : 'الأسود') + ' بيلعب والخصم في كش.' };
      }
    } catch (e) {}
    if (c.isGameOver()) {
      return { ok: false, fen: fen, msg: 'الوضع ده خلص بالفعل (كش مات أو تعادل) — عدّل المربعات.' };
    }
    return { ok: true, fen: fen, msg: '' };
  }

  /* ======================================================================
     ١) من الصورة للرقعة
     ==================================================================== */
  var scan = {
    canvas: null, data: null, w: 0, hh: 0,
    quad: null, conf: 0, imgUrl: '',
    map: {}, side: 'w', castle: { K: false, Q: false, k: false, q: false },
    palette: null, board: null, el: {},
    dirty: false, low: {}, count: 0, lowCount: 0, busy: false
  };
  var PAL = ['K', 'Q', 'R', 'B', 'N', 'P', 'k', 'q', 'r', 'b', 'n', 'p'];
  var PAL_NAME = { K: 'ملك أبيض', Q: 'وزير أبيض', R: 'رخ أبيض', B: 'فيل أبيض', N: 'حصان أبيض', P: 'بيدق أبيض',
    k: 'ملك أسود', q: 'وزير أسود', r: 'رخ أسود', b: 'فيل أسود', n: 'حصان أسود', p: 'بيدق أسود' };

  function sampleFens() {
    var list = [STANDARD];
    if (window.PUZZLES) {
      ['mate1', 'mate2', 'mate3'].forEach(function (sec) {
        var arr = window.PUZZLES[sec] || [];
        for (var i = 0; i < arr.length; i += 7) if (arr[i] && arr[i][0]) list.push(arr[i][0]);
      });
    }
    return list;
  }

  /* صورة ورقعة تجريبية: بنرسمها من رسومات القطع بتاعة الموقع نفسها،
     عشان تقدر تجرّب الحزمة من غير ما يكون معاك صورة. */
  function makeSample(fen) {
    return buildTemplates().then(function (tpl) {
      var cell = 56, pad = 14, S = cell * 8 + pad * 2;
      var c = document.createElement('canvas');
      c.width = S; c.height = S;
      var ctx = c.getContext('2d');
      ctx.fillStyle = '#6d4f34';
      ctx.fillRect(0, 0, S, S);
      for (var r = 0; r < 8; r++) {
        for (var f = 0; f < 8; f++) {
          ctx.fillStyle = ((r + f) % 2 === 0) ? '#ead9b8' : '#a97a56';
          ctx.fillRect(pad + f * cell, pad + r * cell, cell, cell);
        }
      }
      var map = mapFromFen(fen);
      if (tpl && tpl.strip) {
        for (var sq in map) {
          if (!Object.prototype.hasOwnProperty.call(map, sq)) continue;
          var ch = map[sq];
          var key = (ch === ch.toUpperCase() ? 'w' : 'b') + ch.toUpperCase();
          var idx = TPL_KEYS.indexOf(key);
          if (idx < 0) continue;
          var f2 = FILES.indexOf(sq[0]), r2 = 8 - (+sq[1]);
          ctx.drawImage(tpl.strip, idx * TPL_SIZE, 0, TPL_SIZE, TPL_SIZE,
            pad + f2 * cell + cell * 0.03, pad + r2 * cell + cell * 0.03, cell * 0.94, cell * 0.94);
        }
      }
      return c.toDataURL('image/png');
    });
  }

  function acceptImage(img) {
    var c = workCanvas(img);
    var ctx = c.getContext('2d');
    var data;
    try { data = ctx.getImageData(0, 0, c.width, c.height); } catch (e) {
      toast('الصورة دي مش بتتقري (ممكن تكون من رابط خارجي).');
      return;
    }
    scan.canvas = c;
    scan.data = data.data;
    scan.w = c.width;
    scan.hh = c.height;
    scan.imgUrl = c.toDataURL('image/png');
    var L = lumOf(scan.data, scan.w * scan.hh);
    var rect = detectRect(L, scan.w, scan.hh);
    var q1 = quadFromRect(rect);
    /* كادر تاني: بنجرّب لفّات صغيرة حوالين المركز (صورة متصوّرة بميل)،
       وبعدها بنزحزح كل ركن لوحده — ده اللي بيلحق الرقعة المايلة. */
    var q2 = copyQuad(q1);
    var bestS = quadScore(q1, L, SC.raw, scan.w, scan.hh), ang, qq;
    for (ang = -8; ang <= 8; ang += 1) {
      if (!ang) continue;
      qq = rotateQuad(q1, ang);
      var scq = quadScore(qq, L, SC.raw, scan.w, scan.hh);
      if (scq > bestS) { bestS = scq; q2 = qq; }
    }
    var qs = refineQuad(q2, L, SC.raw, scan.w, scan.hh);
    scan.conf = Math.max(rect.conf, clamp((qs - 6) / 30, 0, 1));
    scan.quad = q1;
    scan.altQuad = q2;
    scan.dirty = false;
    return buildTemplates().then(function () {
      runExtract();
      paintStage();
    });
  }

  function runExtract() {
    if (!scan.canvas || !scan.quad) return;
    var work = { data: scan.data, w: scan.w, h: scan.hh };
    var res = extract(work, scan.quad);
    /* لو كادر الأركان المتحركة طلع أنضف (مربعات أقل مشكوك فيها) نستخدمه */
    if (scan.altQuad && scan.altQuad !== scan.quad) {
      var alt = extract(work, scan.altQuad);
      var qa = alt.count - alt.lowCount * 2, qb = res.count - res.lowCount * 2;
      if (qa > qb) { res = alt; scan.quad = scan.altQuad; }
    }
    scan.map = res.pos;
    scan.low = res.low;
    scan.count = res.count;
    scan.lowCount = res.lowCount;
    scan.dirty = false;
    S().scan.tries++;
    saveState();
    syncEditor();
  }

  function noteScan(msg, kind) {
    var el = scan.el.note;
    if (!el) return;
    el.className = 'sp-note' + (kind ? ' is-' + kind : '');
    el.innerHTML = msg || '';
  }

  function paintStage() {
    var host = scan.el.stage;
    if (!host) return;
    if (!scan.imgUrl) {
      host.innerHTML =
        '<div class="sc-drop" id="scDrop">' +
        '  <div class="sc-drop-icon">🖼️</div>' +
        '  <div class="sc-drop-text">اختار صورة ورقعة من جهازك، أو اسحبها وارميها هنا</div>' +
        '  <div class="sp-row" style="justify-content:center">' +
        '    <button type="button" class="sp-btn is-primary" id="scPick2">اختار صورة</button>' +
        '    <button type="button" class="sp-btn is-ghost" id="scSample2">صورة تجريبية</button>' +
        '  </div>' +
        '</div>';
      var drop = host.querySelector('#scDrop');
      ['dragenter', 'dragover'].forEach(function (ev) {
        drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.add('is-over'); });
      });
      ['dragleave', 'drop'].forEach(function (ev) {
        drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.remove('is-over'); });
      });
      drop.addEventListener('drop', function (e) {
        var f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
        if (f) loadFile(f);
      });
      host.querySelector('#scPick2').addEventListener('click', function () { click(); scan.el.file.click(); });
      host.querySelector('#scSample2').addEventListener('click', function () { click(); useSample(); });
      return;
    }
    var q = scan.quad;
    var pts = [[q.tl.x, q.tl.y], [q.tr.x, q.tr.y], [q.br.x, q.br.y], [q.bl.x, q.bl.y]]
      .map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ');
    host.innerHTML =
      '<div class="sc-frame" id="scFrame">' +
      '  <img id="scImg" alt="صورة الرقعة" src="' + scan.imgUrl + '">' +
      '  <div class="sc-quad">' +
      '    <svg class="sc-quad-lines" viewBox="0 0 ' + scan.w + ' ' + scan.hh + '" preserveAspectRatio="none">' +
      '      <polygon points="' + pts + '" fill="rgba(52,211,153,.10)" stroke="#34d399" stroke-width="2"></polygon>' +
      '    </svg>' +
      '    <div class="sc-handle" data-c="tl"></div><div class="sc-handle" data-c="tr"></div>' +
      '    <div class="sc-handle" data-c="br"></div><div class="sc-handle" data-c="bl"></div>' +
      '  </div>' +
      '</div>';
    paintQuad();
    var frame = host.querySelector('#scFrame');
    frame.querySelectorAll('.sc-handle').forEach(function (hd) {
      hd.addEventListener('pointerdown', function (e) {
        e.preventDefault();
        dragCorner(hd.getAttribute('data-c'), frame, e);
      });
    });
  }

  function paintQuad() {
    var frame = scan.el.stage.querySelector('#scFrame');
    if (!frame || !scan.quad) return;
    var q = scan.quad;
    var pos = { tl: q.tl, tr: q.tr, br: q.br, bl: q.bl };
    frame.querySelectorAll('.sc-handle').forEach(function (hd) {
      var p = pos[hd.getAttribute('data-c')];
      hd.style.left = (p.x / scan.w * 100) + '%';
      hd.style.top = (p.y / scan.hh * 100) + '%';
    });
    var poly = frame.querySelector('polygon');
    if (poly) {
      poly.setAttribute('points', [q.tl, q.tr, q.br, q.bl].map(function (p) {
        return p.x.toFixed(1) + ',' + p.y.toFixed(1);
      }).join(' '));
    }
  }

  function dragCorner(which, frame, downEv) {
    var rect = frame.getBoundingClientRect();
    function move(ev) {
      var x = clamp((ev.clientX - rect.left) / Math.max(1, rect.width) * scan.w, 0, scan.w);
      var y = clamp((ev.clientY - rect.top) / Math.max(1, rect.height) * scan.hh, 0, scan.hh);
      scan.quad[which] = { x: x, y: y };
      paintQuad();
    }
    function up() {
      document.removeEventListener('pointermove', move);
      document.removeEventListener('pointerup', up);
      document.removeEventListener('pointercancel', up);
      if (!scan.dirty) {
        runExtract();
        paintStage();
        noteScan('الكادر اتظبط، والوضع اتقرا تاني. لو فيه مربع غلط صحّحه بإيدك.', 'ok');
      } else {
        noteScan('الكادر اتغيّر. دوس «اقرا الوضع تاني» لو عايز تقرا من الصورة من جديد — خد بالك إن ده بيمسح تعديلاتك اليدوية.', 'warn');
      }
      var re = scan.el.re;
      if (re) re.hidden = false;
    }
    document.addEventListener('pointermove', move);
    document.addEventListener('pointerup', up);
    document.addEventListener('pointercancel', up);
    if (downEv && downEv.preventDefault) downEv.preventDefault();
  }

  function loadFile(file) {
    if (!file) return;
    if (!/^image\//.test(file.type || '')) { toast('ده مش ملف صورة.'); return; }
    var reader = new FileReader();
    reader.onload = function () {
      var img = new Image();
      img.onload = function () {
        noteScan('بقرا الصورة…');
        acceptImage(img).then(function () {
          afterExtractNote();
        }).catch(function () { noteScan('حصلت مشكلة وأنا بقرا الصورة.', 'bad'); });
      };
      img.onerror = function () { noteScan('الصورة مش بتفتح — جرّب صورة تانية.', 'bad'); };
      img.src = reader.result;
    };
    reader.onerror = function () { noteScan('مش عارف أقرا الملف ده.', 'bad'); };
    reader.readAsDataURL(file);
  }

  function useSample() {
    noteScan('بجهّز صورة تجريبية…');
    var list = sampleFens();
    var fen = list[Math.floor(Math.random() * list.length)] || STANDARD;
    scan.sampleFen = fen;
    window.ScanPacks.sampleFen = fen;
    makeSample(fen).then(function (url) {
      var img = new Image();
      img.onload = function () {
        acceptImage(img).then(function () { afterExtractNote(); });
      };
      img.src = url;
    });
  }

  function afterExtractNote() {
    var conf = Math.round(scan.conf * 100);
    var c = scan.el.conf;
    if (c) {
      c.hidden = false;
      c.textContent = 'ثقة الكادر ' + num(conf) + '٪';
      c.className = 'sp-chip' + (scan.conf < 0.45 ? ' is-warn' : '');
    }
    if (!scan.count) {
      noteScan('مش لاقي قطع واضحة في الصورة. ظبّط المربعات الأربعة بإيدك على أركان الرقعة، أو املأ الوضع يدويًا من الرقعة اللي تحت.', 'warn');
    } else {
      noteScan('قريت ' + num(scan.count) + ' قطعة' +
        (scan.lowCount ? '، و' + num(scan.lowCount) + ' مربع مش متأكد منهم (عليهم علامة ?)' : '') +
        '. راجعهم على الرقعة وصحّح أي غلط بإيدك — التصحيح اليدوي هو الضمان.', scan.lowCount ? 'warn' : 'ok');
    }
    var re = scan.el.re;
    if (re) re.hidden = false;
  }

  /* ---------------- شاشة التصحيح ---------------- */
  function syncEditor() {
    if (!scan.board) return;
    scan.board.setPosition(scan.map);
    var marks = {};
    for (var sq in scan.low) if (Object.prototype.hasOwnProperty.call(scan.low, sq) && scan.map[sq]) marks[sq] = 'low';
    scan.board.setMarks(marks);
    var chk = checkPosition(scan.map, scan.side, scan.castle);
    var fenEl = scan.el.fen;
    if (fenEl) fenEl.textContent = chk.fen;
    var cnt = scan.el.count;
    if (cnt) {
      cnt.textContent = num(scan.count) + ' قطعة';
      cnt.className = 'sp-chip' + (chk.ok ? '' : ' is-warn');
    }
    if (!Object.keys(scan.map).length) {
      noteScan('الرقعة فاضية — دوس «وضع البداية» أو اقرا صورة الأول.', '');
    } else if (!chk.ok) noteScan(chk.msg, 'warn');
    else if (scan.el.note && /مش قانوني|لازم ملك|مفيش بيدق|خلص بالفعل/.test(scan.el.note.textContent || '')) {
      noteScan('الوضع بقى سليم — تقدر تلعب أو تحلل.', 'ok');
    }
    var play = scan.el.play, an = scan.el.an2;
    if (play) play.disabled = !chk.ok;
    if (an) an.disabled = !chk.ok;
    S().scan.lastFen = chk.fen;
    saveState();
  }

  function buildPalette(host) {
    var html = PAL.map(function (p) {
      return '<button type="button" class="sc-pal-item" data-p="' + p + '" title="' + esc(PAL_NAME[p]) + '" aria-label="' + esc(PAL_NAME[p]) + '">' +
        pieceSvg(p) + '</button>';
    }).join('') +
      '<button type="button" class="sc-pal-item" data-p="-" title="مسح مربع" aria-label="مسح مربع"><span class="sc-pal-erase">⌫</span></button>';
    host.innerHTML = html;
    host.querySelectorAll('[data-p]').forEach(function (b) {
      b.addEventListener('click', function () {
        click();
        var p = b.getAttribute('data-p');
        scan.palette = scan.palette === p ? null : p;
        host.querySelectorAll('[data-p]').forEach(function (x) { x.classList.toggle('on', x.getAttribute('data-p') === scan.palette); });
        if (scan.palette) toast(scan.palette === '-' ? 'دوس على المربع اللي عايز تمسحه' : 'دوس على المربع اللي عايز تحط فيه ' + PAL_NAME[scan.palette]);
      });
    });
  }

  function renderScan() {
    var wrap = h('<div class="page sp-page sc-page">' +
      '<div class="sp-head">' +
      '  <h1 class="sp-title">من الصورة للرقعة</h1>' +
      '  <p class="sp-sub">اختار صورة ورقعة، والموقع يقصّ المربعات ويحاول يقرا الوضع. القراءة من صورة حقيقية مش مضمونة ١٠٠٪ — عشان كده الرقعة اللي تحت للتصحيح بإيدك، وهي الضمان.</p>' +
      '</div>' +
      '<div class="sc-grid">' +
      '  <section class="sp-card">' +
      '    <div class="sp-card-head">' +
      '      <h2 class="sp-card-title">١. الصورة</h2>' +
      '      <span class="sp-chip" id="scConf" hidden></span>' +
      '    </div>' +
      '    <div id="scStage"></div>' +
      '    <div class="sp-row" style="margin-top:10px">' +
      '      <button type="button" class="sp-btn" id="scPick">اختار صورة</button>' +
      '      <button type="button" class="sp-btn is-ghost" id="scSample">صورة تجريبية</button>' +
      '      <button type="button" class="sp-btn is-ghost" id="scRe" hidden>اقرا الوضع تاني</button>' +
      '    </div>' +
      '    <input type="file" id="scFile" class="sc-file" accept="image/*">' +
      '    <p class="sp-note" id="scNote">المربعات الأربعة الخضراء هي كادر الرقعة — اسحبها وظبّطها على أركان الرقعة لو مش مظبوطة.</p>' +
      '    <div class="sp-disclaimer">التصنيف بيقارن شكل كل قطعة بقوالب رسومات الموقع نفسها (شكل + لون)، مش نموذج ذكاء اصطناعي. صور الورق الحقيقية بقطع مختلفة أو إضاءة وحشة بتطلع فيها أخطاء — صحّحها من الرقعة.</div>' +
      '  </section>' +
      '  <section class="sp-card">' +
      '    <div class="sp-card-head">' +
      '      <h2 class="sp-card-title">٢. الوضع — صحّح بإيدك</h2>' +
      '      <span class="sp-chip" id="scCount"></span>' +
      '    </div>' +
      '    <div id="scBoardHost"></div>' +
      '    <div class="sc-palette" id="scPal"></div>' +
      '    <div class="sp-row" style="margin-top:10px">' +
      '      <span class="sc-label">الدور:</span>' +
      '      <div class="sc-seg" id="scTurn"><button type="button" data-s="w" class="on">الأبيض</button><button type="button" data-s="b">الأسود</button></div>' +
      '      <button type="button" class="sp-btn is-ghost" id="scFlip" style="min-height:34px;padding:6px 10px;font-size:12px">قلب الرقعة</button>' +
      '    </div>' +
      '    <div class="sp-row" style="margin-top:8px">' +
      '      <span class="sc-label">التبييت:</span>' +
      '      <div class="sc-castle" id="scCastle">' +
      '        <button type="button" data-c="K">K</button><button type="button" data-c="Q">Q</button>' +
      '        <button type="button" data-c="k">k</button><button type="button" data-c="q">q</button>' +
      '      </div>' +
      '    </div>' +
      '    <div class="sp-fen" id="scFen" style="margin-top:10px"></div>' +
      '    <div class="sp-row" style="margin-top:10px">' +
      '      <span class="sc-label">المستوى:</span>' +
      '      <div class="sc-seg" id="scLevel">' +
      [1, 2, 3, 4, 5, 6].map(function (n) { return '<button type="button" data-l="' + n + '">' + num(n) + '</button>'; }).join('') +
      '      </div>' +
      '    </div>' +
      '    <div class="sp-row" style="margin-top:10px">' +
      '      <button type="button" class="sp-btn is-primary sp-grow" id="scPlay">العب من الوضع ده</button>' +
      '      <button type="button" class="sp-btn" id="scAn2">حلّل</button>' +
      '    </div>' +
      '    <div class="sp-row" style="margin-top:8px">' +
      '      <button type="button" class="sp-btn is-ghost" id="scCopy">انسخ FEN</button>' +
      '      <button type="button" class="sp-btn is-ghost" id="scStart">وضع البداية</button>' +
      '      <button type="button" class="sp-btn is-ghost" id="scClear">فضّي الرقعة</button>' +
      '    </div>' +
      '    <div class="sc-an" id="scAn" hidden></div>' +
      '  </section>' +
      '</div>' +
      '</div>');
    view().appendChild(wrap);

    scan.el = {
      stage: wrap.querySelector('#scStage'),
      note: wrap.querySelector('#scNote'),
      conf: wrap.querySelector('#scConf'),
      count: wrap.querySelector('#scCount'),
      fen: wrap.querySelector('#scFen'),
      play: wrap.querySelector('#scPlay'),
      an2: wrap.querySelector('#scAn2'),
      an: wrap.querySelector('#scAn'),
      re: wrap.querySelector('#scRe'),
      file: wrap.querySelector('#scFile')
    };

    wrap.querySelector('#scPick').addEventListener('click', function () { click(); scan.el.file.click(); });
    scan.el.file.addEventListener('change', function () {
      var f = scan.el.file.files && scan.el.file.files[0];
      if (f) loadFile(f);
      scan.el.file.value = '';
    });
    wrap.querySelector('#scSample').addEventListener('click', function () { click(); useSample(); });
    scan.el.re.addEventListener('click', function () {
      click();
      if (!scan.canvas) { toast('مفيش صورة'); return; }
      runExtract();
      paintStage();
      afterExtractNote();
    });

    /* الرقعة */
    var boardHost = wrap.querySelector('#scBoardHost');
    scan.board = new Board(boardHost, {
      moves: function () { return []; },
      onPaint: function (sq) {
        if (!scan.palette) return false;
        if (scan.palette === '-') delete scan.map[sq];
        else scan.map[sq] = scan.palette;
        delete scan.low[sq];
        scan.dirty = true;
        syncEditor();
        return true;
      },
      onMove: function (from, to) {
        var ch = scan.map[from];
        if (!ch) return;
        delete scan.map[from];
        scan.map[to] = ch;
        delete scan.low[from];
        delete scan.low[to];
        scan.dirty = true;
        syncEditor();
      }
    });
    buildPalette(wrap.querySelector('#scPal'));

    /* الدور */
    var turnBtns = wrap.querySelectorAll('#scTurn [data-s]');
    turnBtns.forEach(function (b) {
      b.addEventListener('click', function () {
        click();
        scan.side = b.getAttribute('data-s');
        turnBtns.forEach(function (x) { x.classList.toggle('on', x === b); });
        syncEditor();
      });
    });
    turnBtns.forEach(function (x) { x.classList.toggle('on', x.getAttribute('data-s') === scan.side); });

    /* التبييت */
    var castBtns = wrap.querySelectorAll('#scCastle [data-c]');
    castBtns.forEach(function (b) {
      b.addEventListener('click', function () {
        click();
        var k = b.getAttribute('data-c');
        scan.castle[k] = !scan.castle[k];
        b.classList.toggle('on', !!scan.castle[k]);
        syncEditor();
      });
      b.classList.toggle('on', !!scan.castle[b.getAttribute('data-c')]);
    });

    /* المستوى */
    var level = Store.get('botLevel') || 3;
    var lvBtns = wrap.querySelectorAll('#scLevel [data-l]');
    lvBtns.forEach(function (b) {
      b.addEventListener('click', function () {
        click();
        level = +b.getAttribute('data-l');
        Store.patch({ botLevel: level });
        lvBtns.forEach(function (x) { x.classList.toggle('on', x === b); });
      });
      b.classList.toggle('on', +b.getAttribute('data-l') === level);
    });

    wrap.querySelector('#scFlip').addEventListener('click', function () {
      click();
      scan.board.setFlip(!scan.board.flip);
    });
    wrap.querySelector('#scCopy').addEventListener('click', function () {
      click();
      copyText(wrap.querySelector('#scFen').textContent || '');
    });
    wrap.querySelector('#scStart').addEventListener('click', function () {
      click();
      scan.map = mapFromFen(STANDARD);
      scan.low = {}; scan.count = 32; scan.lowCount = 0; scan.dirty = true;
      syncEditor();
    });
    wrap.querySelector('#scClear').addEventListener('click', function () {
      click();
      scan.map = {}; scan.low = {}; scan.count = 0; scan.lowCount = 0; scan.dirty = true;
      syncEditor();
    });
    wrap.querySelector('#scPlay').addEventListener('click', function () { click(); playFromScan(level); });
    wrap.querySelector('#scAn2').addEventListener('click', function () { click(); analyzeScan(); });

    if (scan.canvas) {
      if (!Object.keys(scan.map).length && S().scan.lastFen) {
        try {
          var m = mapFromFen(S().scan.lastFen);
          if (Object.keys(m).length) { scan.map = m; scan.count = Object.keys(m).length; }
        } catch (e) {}
      }
      paintStage();
      afterExtractNote();
    } else {
      paintStage();
    }
    syncEditor();
  }

  function copyText(text) {
    if (!text) return;
    function ok() { toast('اتنسخ'); }
    function manual() {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); ok(); } catch (e) { toast('مش عارف أنسخ — علّم النص وانسخه بإيدك'); }
      document.body.removeChild(ta);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(ok).catch(manual);
    } else manual();
  }

  function playFromScan(level) {
    var chk = checkPosition(scan.map, scan.side, scan.castle);
    if (!chk.ok) { noteScan(chk.msg, 'bad'); toast(chk.msg); return; }
    if (!window.Play || !window.App) { toast('اللعب مش متاح دلوقتي'); return; }
    var lv = +level || 3;
    window.Play.pending = {
      mode: 'open',
      level: lv,
      playerColor: scan.side,
      startFen: chk.fen,
      goal: 'win',
      goalValue: 0,
      clock: null,
      takebacks: (window.Engine && Engine.takebacksFor) ? Engine.takebacksFor(lv) : 3
    };
    S().scan.plays++;
    saveState();
    go('#/game/scan');
  }

  function evalText(cp, mate, sign) {
    if (mate != null && mate !== 0) {
      var m = mate * sign;
      return (m > 0 ? '+M' : '-M') + Math.abs(mate);
    }
    if (cp == null) return '—';
    var v = cp * sign / 100;
    return (v > 0 ? '+' : '') + v.toFixed(2);
  }

  function pvSan(fen, pv, max) {
    if (!window.Chess) return (pv || []).join(' ');
    var c, out = [];
    try { c = new window.Chess(fen); } catch (e) { return (pv || []).join(' '); }
    for (var i = 0; i < Math.min(pv.length, max || 8); i++) {
      var u = pv[i];
      var mv = null;
      try {
        mv = c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u.length > 4 ? u[4] : undefined });
      } catch (e) { mv = null; }
      if (!mv) break;
      out.push(mv.san);
    }
    return out.join(' ');
  }

  function analyzeScan() {
    var chk = checkPosition(scan.map, scan.side, scan.castle);
    if (!chk.ok) { noteScan(chk.msg, 'bad'); return; }
    if (!window.Engine) { toast('المحرك مش محمّل'); return; }
    var box = scan.el.an;
    box.hidden = false;
    box.innerHTML = '<div class="sp-note">المحرك بيفكر… (شغال على الجهاز، من غير نت)</div>';
    var sign = scan.side === 'w' ? 1 : -1;
    window.Engine.bestMove(chk.fen, { depth: 12, movetime: 1100, multipv: 3, skill: 20 }).then(function (res) {
      var rows = (res && res.lines && res.lines.length) ? res.lines.slice(0, 3) : [];
      if (!rows.length) {
        box.innerHTML = '<div class="sp-note is-warn">المحرك مالوش نقلة في الوضع ده.</div>';
        return;
      }
      var html = '<div class="sp-card-title" style="font-size:13px;margin-bottom:6px">رأي المحرك (من ناحية ' +
        (scan.side === 'w' ? 'الأبيض' : 'الأسود') + ')</div>';
      rows.forEach(function (row) {
        html += '<div class="sc-an-line">' +
          '<span class="sc-an-eval">' + esc(evalText(row.cp, row.mate, sign)) + '</span>' +
          '<span class="sc-an-moves" dir="ltr">' + esc(pvSan(chk.fen, row.pv, 8)) + '</span>' +
          '</div>';
      });
      box.innerHTML = html;
      var first = rows[0] && rows[0].pv && rows[0].pv[0];
      if (first) {
        var from = first.slice(0, 2), to = first.slice(2, 4);
        scan.board.last = [from, to];
        scan.board.draw();
        toast('أحسن نقلة: ' + pvSan(chk.fen, [first], 1));
      }
    }).catch(function () {
      box.innerHTML = '<div class="sp-note is-bad">المحرك مش راضي يشتغل دلوقتي. جرّب تاني.</div>';
    });
  }

  /* ======================================================================
     ٢) تحدي الوقت (Puzzle Rush)
     ==================================================================== */
  var rush = {
    live: false, minutes: 5, left: 0, score: 0, solved: 0, streak: 0, bestStreak: 0,
    pool: [], idx: 0, cur: null, game: null, board: null, ply: 0,
    timer: null, last: 0, locked: false, el: {}, done: false
  };
  var GOAL_NAME = { mate1: 'مات في نقلة', mate2: 'مات في نقلتين', mate3: 'مات في ٣ نقلات' };
  var PZ_WAIT = null;

  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  /* ألغاز الموقع (data/puzzles.js) بتتحمّل عند الطلب زي ما التدريب بيعمل —
     بنستخدم نفس التحميل بتاع الموقع، ولو مش موجود بنحمّله إحنا. */
  function ensurePuzzles() {
    if (window.PUZZLES) return Promise.resolve(true);
    if (window.Training && window.Training.load) {
      return window.Training.load().then(function () { return !!window.PUZZLES; }).catch(function () { return false; });
    }
    if (PZ_WAIT) return PZ_WAIT;
    PZ_WAIT = new Promise(function (resolve) {
      var sc = document.createElement('script');
      sc.src = 'data/puzzles.js';
      sc.onload = function () { resolve(!!window.PUZZLES); };
      sc.onerror = function () { resolve(false); };
      document.head.appendChild(sc);
    });
    return PZ_WAIT;
  }

  function rushPool() {
    var out = [];
    if (!window.PUZZLES) return out;
    [['mate1', 1], ['mate2', 2], ['mate3', 3]].forEach(function (pair) {
      var arr = (window.PUZZLES[pair[0]] || []).slice();
      shuffle(arr);
      arr.forEach(function (p) {
        if (!p || !p[0] || !p[1] || !p[1].length) return;
        if (!window.Chess) return;
        try { new window.Chess(p[0]); } catch (e) { return; }
        out.push({ fen: p[0], moves: p[1].slice(), pts: pair[1], sec: pair[0] });
      });
    });
    return out;
  }

  function fmtLeft(ms) {
    if (ms < 0) ms = 0;
    var s = Math.ceil(ms / 1000);
    return Math.floor(s / 60) + ':' + pad2(s % 60);
  }

  function rushPaint() {
    var e = rush.el;
    if (!e.time) return;
    e.time.textContent = fmtLeft(rush.left);
    e.score.textContent = num(rush.score);
    e.streak.textContent = num(rush.streak);
    var box = e.timeBox;
    if (box) {
      box.classList.toggle('is-live', rush.live);
      box.classList.toggle('is-hurry', rush.live && rush.left <= 15000);
    }
  }

  function rushMsg(text, kind) {
    var m = rush.el.msg;
    if (!m) return;
    m.className = 'rs-msg' + (kind ? ' is-' + kind : '');
    m.innerHTML = text || '';
  }

  function rushSide() {
    var side = rush.el.side;
    if (!side) return;
    var st = S();
    var best = st.rush.best[rush.minutes] || 0;
    if (rush.live) {
      side.innerHTML =
        '<div class="sp-card">' +
        '  <div class="sp-card-head"><h2 class="sp-card-title">اللغز الحالي</h2><span class="sp-chip" id="rsGoal"></span></div>' +
        '  <div class="sp-note" id="rsTip">النقلة الصح بتزوّد النتيجة، والغلط بيخصم ١٠ ثواني.</div>' +
        '  <div class="sp-row" style="margin-top:10px">' +
        '    <button type="button" class="sp-btn is-ghost sp-grow" id="rsQuit">أنهي الجولة</button>' +
        '  </div>' +
        '</div>' +
        '<div class="sp-card">' +
        '  <div class="rs-best">' +
        '    <span>أعلى نتيجة ليك في ' + num(rush.minutes) + ' دقايق: <b>' + num(best) + '</b></span>' +
        '    <span>أطول ستريك في الجولة: <b>' + num(rush.bestStreak) + '</b></span>' +
        '    <span>ألغاز اتحلت: <b>' + num(rush.solved) + '</b></span>' +
        '  </div>' +
        '</div>';
      var q = side.querySelector('#rsQuit');
      if (q) q.addEventListener('click', function () { click(); rushEnd(); });
      rushPaintGoal();
      return;
    }
    if (rush.done) {
      var rec = st.rush.best[rush.minutes] === rush.score && rush.score > 0;
      side.innerHTML =
        '<div class="sp-card">' +
        '  <div class="rs-result">' +
        '    <span class="rs-result-score">' + num(rush.score) + '</span>' +
        '    <span class="rs-result-lab">نتيجتك في ' + num(rush.minutes) + ' دقايق</span>' +
        (rec ? '<span class="rs-result-badge">رقم قياسي جديد 🎉</span>' : '') +
        '    <span class="sp-note">ألغاز اتحلت: ' + num(rush.solved) + ' — أطول ستريك: ' + num(rush.bestStreak) + '</span>' +
        '  </div>' +
        '  <div class="sp-row" style="margin-top:6px">' +
        '    <button type="button" class="sp-btn is-primary sp-grow" id="rsAgain">العب تاني</button>' +
        '    <button type="button" class="sp-btn is-ghost" id="rsChange">غيّر الوقت</button>' +
        '  </div>' +
        '</div>';
      side.querySelector('#rsAgain').addEventListener('click', function () { click(); rushStart(rush.minutes); });
      side.querySelector('#rsChange').addEventListener('click', function () { click(); rush.done = false; rushSide(); });
      return;
    }
    side.innerHTML =
      '<div class="sp-card">' +
      '  <div class="sp-card-head"><h2 class="sp-card-title">ابدأ الجولة</h2></div>' +
      '  <div class="rs-idle">' +
      '    <div class="rs-times" id="rsTimes">' +
      [3, 5, 10].map(function (m) {
        return '<button type="button" class="rs-time-btn' + (m === rush.minutes ? ' on' : '') + '" data-m="' + m + '">' + num(m) + ' دقايق</button>';
      }).join('') +
      '    </div>' +
      '    <button type="button" class="sp-btn is-primary is-big" id="rsStart">ابدأ التحدي</button>' +
      '    <div class="rs-best">' +
      '      <span>أعلى نتيجة — ٣ دقايق: <b>' + num(st.rush.best[3] || 0) + '</b></span>' +
      '      <span>أعلى نتيجة — ٥ دقايق: <b>' + num(st.rush.best[5] || 0) + '</b></span>' +
      '      <span>أعلى نتيجة — ١٠ دقايق: <b>' + num(st.rush.best[10] || 0) + '</b></span>' +
      '      <span>أطول ستريك: <b>' + num(st.rush.bestStreak || 0) + '</b></span>' +
      '    </div>' +
      '    <div class="sp-note">' + (window.PUZZLES ? num(rushPool().length) + ' لغز جاهز على الجهاز' : 'الألغاز بتتحمّل من الموقع عند أول تشغيل') + '</div>' +
      '    <ul class="rs-how">' +
      '      <li>كل لغز بيتحل في نقلة أو أكتر — العب النقلة الصح.</li>' +
      '      <li>مات في نقلة = نقطة، مات في نقلتين = ٢، مات في ٣ = ٣.</li>' +
      '      <li>الغلط بيخصم ١٠ ثواني وبيرجّع الستريك صفر.</li>' +
      '      <li>الوقت بيقف لوحد لو قفلت الصفحة أو خرجت منها.</li>' +
      '    </ul>' +
      '  </div>' +
      '</div>';
    side.querySelectorAll('#rsTimes [data-m]').forEach(function (b) {
      b.addEventListener('click', function () {
        click();
        rush.minutes = +b.getAttribute('data-m');
        side.querySelectorAll('#rsTimes [data-m]').forEach(function (x) { x.classList.toggle('on', x === b); });
        rushSide();
      });
    });
    side.querySelector('#rsStart').addEventListener('click', function () { click(); rushStart(rush.minutes); });
  }

  function rushPaintGoal() {
    var g = rush.el.side && rush.el.side.querySelector('#rsGoal');
    if (!g) return;
    if (!rush.cur) { g.textContent = '—'; return; }
    g.textContent = GOAL_NAME[rush.cur.sec] || PHRASE('لغز');
  }

  function rushStart(minutes) {
    if (!window.Chess) { toast('محرك الشطرنج مش محمّل'); return; }
    rush.minutes = minutes || 5;
    if (!window.PUZZLES) {
      rushMsg('بجهّز الألغاز…', 'note');
      ensurePuzzles().then(function (ok) {
        if (!ok) { rushMsg('ألغاز الموقع مش موجودة على الجهاز ده.', 'bad'); return; }
        rushStart(rush.minutes);
      });
      return;
    }
    rush.pool = rushPool();
    if (!rush.pool.length) { toast('مفيش ألغاز متاحة'); return; }
    rush.live = true; rush.done = false;
    rush.left = rush.minutes * 60000;
    rush.score = 0; rush.solved = 0; rush.streak = 0; rush.bestStreak = 0;
    rush.idx = 0; rush.locked = false; rush.ply = 0;
    rush.last = Date.now();
    if (rush.timer) clearInterval(rush.timer);
    rush.timer = setInterval(rushTick, 100);
    rushSide();
    rushPaint();
    rushMsg('يلا! أول لغز جاي…', 'note');
    rushNext();
  }

  function rushTick() {
    if (!rush.live) return;
    var now = Date.now();
    if (document.hidden) { rush.last = now; return; }
    rush.left -= (now - rush.last);
    rush.last = now;
    if (rush.left <= 0) { rush.left = 0; rushPaint(); rushEnd(); return; }
    rushPaint();
  }

  function rushNext() {
    if (!rush.live) return;
    if (rush.idx >= rush.pool.length) {
      var lastFen = rush.cur && rush.cur.fen;
      rush.pool = rushPool();
      if (rush.pool.length > 1 && rush.pool[0].fen === lastFen) rush.pool.push(rush.pool.shift());
      rush.idx = 0;
    }
    var p = rush.pool[rush.idx++];
    rush.cur = p;
    rush.ply = 0;
    rush.locked = false;
    try { rush.game = new window.Chess(p.fen); } catch (e) { rushNext(); return; }
    var flip = rush.game.turn() === 'b';
    if (rush.board) {
      rush.board.setFlip(flip);
      rush.board.last = null;
      rush.board.setPosition(mapFromFen(p.fen));
      rush.board.setMarks({});
    }
    rushPaintGoal();
    rushMsg('الدور: ' + (rush.game.turn() === 'w' ? 'الأبيض' : 'الأسود') + ' — ' + (GOAL_NAME[p.sec] || PHRASE('لغز')), 'note');
    rushPaint();
  }

  function rushWrong(from, to) {
    rush.left = Math.max(0, rush.left - 10000);
    rush.streak = 0;
    if (rush.board) {
      var marks = {};
      if (from) marks[from] = 'bad';
      if (to) marks[to] = 'bad';
      rush.board.setMarks(marks);
      var self = rush;
      setTimeout(function () {
        if (self.board && self.live) self.board.setMarks({});
      }, 500);
    }
    rushMsg('غلط! −١٠ ثواني. جرّب نقلة تانية.', 'bad');
    rushPaint();
    if (rush.left <= 0) rushEnd();
  }

  function rushMove(from, to) {
    if (!rush.live || rush.locked || !rush.cur || !rush.game) return;
    var want = rush.cur.moves[rush.ply];
    if (!want) return;
    if (want.slice(0, 2) !== from || want.slice(2, 4) !== to) { rushWrong(from, to); return; }
    var mv = null;
    try {
      mv = rush.game.move({ from: from, to: to, promotion: want.length > 4 ? want[4] : 'q' });
    } catch (e) { mv = null; }
    if (!mv) { rushWrong(from, to); return; }
    rush.ply++;
    rush.board.last = [from, to];
    rush.board.setPosition(mapFromFen(rush.game.fen()));
    if (rush.ply >= rush.cur.moves.length) { rushSolved(); return; }
    rush.locked = true;
    rushMsg('صح! كمّل…', 'ok');
    var self = rush;
    setTimeout(function () {
      if (!self.live || self.cur !== rush.cur) return;
      var reply = rush.cur.moves[rush.ply];
      try { rush.game.move({ from: reply.slice(0, 2), to: reply.slice(2, 4), promotion: reply.length > 4 ? reply[4] : 'q' }); } catch (e) {}
      rush.ply++;
      self.locked = false;
      if (rush.board) rush.board.setPosition(mapFromFen(rush.game.fen()));
      if (rush.ply >= rush.cur.moves.length) rushSolved();
      else rushMsg('الخصم رد — دورك', 'note');
    }, 380);
  }

  function rushSolved() {
    if (!rush.live) return;
    rush.score += rush.cur.pts;
    rush.solved++;
    rush.streak++;
    if (rush.streak > rush.bestStreak) rush.bestStreak = rush.streak;
    if (rush.board) rush.board.setMarks({});
    rushMsg('صح! +' + num(rush.cur.pts) + ' — ستريك ' + num(rush.streak), 'ok');
    rushPaint();
    var self = rush;
    setTimeout(function () { if (self.live) rushNext(); }, 320);
  }

  function rushEnd() {
    if (!rush.live) return;
    rush.live = false;
    rush.done = true;
    if (rush.timer) { clearInterval(rush.timer); rush.timer = null; }
    var st = S();
    var prev = st.rush.best[rush.minutes] || 0;
    if (rush.score > prev) st.rush.best[rush.minutes] = rush.score;
    if (rush.bestStreak > st.rush.bestStreak) st.rush.bestStreak = rush.bestStreak;
    st.rush.runs++;
    st.rush.last = { score: rush.score, minutes: rush.minutes, ts: Date.now(), streak: rush.bestStreak };
    saveState();
    rushPaint();
    rushMsg('خلص الوقت! نتيجتك ' + num(rush.score), 'note');
    rushSide();
    if (rush.score > prev && rush.score > 0) toast('رقم قياسي جديد: ' + num(rush.score), 3000);
  }

  function renderRush() {
    var wrap = h('<div class="page sp-page rs-page">' +
      '<div class="sp-head">' +
      '  <h1 class="sp-title">تحدي الوقت — Puzzle Rush</h1>' +
      '  <p class="sp-sub">أكبر عدد ألغاز تحلها قبل ما الوقت يخلص. الغلط بيخصم ١٠ ثواني، والنتيجة الأعلى بتتحفظ لكل مدة.</p>' +
      '</div>' +
      '<div class="rs-top">' +
      '  <div class="rs-stat" id="rsTimeBox"><span class="rs-stat-num" id="rsTime">0:00</span><span class="rs-stat-lab">الوقت</span></div>' +
      '  <div class="rs-stat"><span class="rs-stat-num" id="rsScore">٠</span><span class="rs-stat-lab">النتيجة</span></div>' +
      '  <div class="rs-stat"><span class="rs-stat-num" id="rsStreak">٠</span><span class="rs-stat-lab">ستريك</span></div>' +
      '</div>' +
      '<div class="rs-grid">' +
      '  <div>' +
      '    <div id="rsBoardHost"></div>' +
      '    <div class="rs-msg" id="rsMsg">دوس «ابدأ التحدي» عشان تبدأ.</div>' +
      '  </div>' +
      '  <aside class="rs-side" id="rsSide"></aside>' +
      '</div>' +
      '</div>');
    view().appendChild(wrap);
    rush.el = {
      time: wrap.querySelector('#rsTime'),
      timeBox: wrap.querySelector('#rsTimeBox'),
      score: wrap.querySelector('#rsScore'),
      streak: wrap.querySelector('#rsStreak'),
      msg: wrap.querySelector('#rsMsg'),
      side: wrap.querySelector('#rsSide')
    };
    rush.board = new Board(wrap.querySelector('#rsBoardHost'), {
      moves: function (sq) {
        if (!rush.live || rush.locked || !rush.game) return [];
        var out = [];
        try {
          rush.game.moves({ square: sq, verbose: true }).forEach(function (m) { out.push(m.to); });
        } catch (e) {}
        return out;
      },
      onMove: function (from, to) { rushMove(from, to); }
    });
    rush.board.setPosition(mapFromFen(STANDARD));
    if (rush.live) { rushSide(); rushPaint(); rushPaintGoal(); }
    else rushSide();
    rushPaint();
  }

  /* ======================================================================
     ٣) بطولة الباتش (دوري أسبوعي محلي)
     ==================================================================== */
  var league = { el: {}, card: null };

  function weekStartDate(d) {
    var x = new Date((d || new Date()).getTime());
    x.setHours(0, 0, 0, 0);
    var day = x.getDay();               /* ٠ = الأحد ... ٦ = السبت */
    var diff = (day + 1) % 7;           /* السبت = بداية الأسبوع عندنا */
    x.setDate(x.getDate() - diff);
    return x;
  }
  function weekKeyNow() { return ymd(weekStartDate()); }
  var MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  function weekLabel(key) {
    var parts = String(key || weekKeyNow()).split('-');
    var a = new Date(+parts[0], (+parts[1] || 1) - 1, +parts[2] || 1);
    var b = new Date(a.getTime());
    b.setDate(b.getDate() + 6);
    return num(a.getDate()) + ' ' + MONTHS[a.getMonth()] + ' – ' + num(b.getDate()) + ' ' + MONTHS[b.getMonth()];
  }

  function lgState() { return S().league; }

  function makeSchedule(players) {
    var arr = players.slice();
    if (arr.length % 2) arr.push(null);
    var n = arr.length, rounds = n - 1, half = n / 2, out = [];
    for (var r = 0; r < rounds; r++) {
      for (var i = 0; i < half; i++) {
        var a = arr[i], b = arr[n - 1 - i];
        if (a && b) {
          out.push({
            a: a, b: b, ra: '', rb: '',
            round: r + 1,
            /* الدور بيتناوب: مرة الأول أبيض ومرة العكس — بس هنا ملوش لازمة،
               سايبينه بسيط: نفس الترتيب في كل دور */
            id: r + ':' + i
          });
        }
      }
      arr.splice(1, 0, arr.pop());
    }
    return out;
  }

  function h2h(a, b, matches) {
    var s = 0;
    matches.forEach(function (m) {
      if (m.ra === '' || m.rb === '') return;
      if (m.a === a && m.b === b) s += (+m.ra) - (+m.rb);
      else if (m.a === b && m.b === a) s += (+m.rb) - (+m.ra);
    });
    return s;
  }

  function standings(players, matches) {
    var rows = {};
    players.forEach(function (p) { rows[p] = { name: p, p: 0, w: 0, d: 0, l: 0, pts: 0 }; });
    matches.forEach(function (m) {
      if (m.ra === '' || m.rb === '') return;
      var a = rows[m.a], b = rows[m.b];
      if (!a || !b) return;
      var sa = +m.ra, sb = +m.rb;
      a.p++; b.p++;
      a.pts += sa; b.pts += sb;
      if (sa > sb) { a.w++; b.l++; }
      else if (sa < sb) { b.w++; a.l++; }
      else { a.d++; b.d++; }
    });
    var list = Object.keys(rows).map(function (k) { return rows[k]; });
    list.sort(function (x, y) {
      if (y.pts !== x.pts) return y.pts - x.pts;
      var d = h2h(x.name, y.name, matches);
      if (d !== 0) return d > 0 ? -1 : 1;
      if (y.w !== x.w) return y.w - x.w;
      return x.name.localeCompare(y.name, 'ar');
    });
    return list;
  }

  function lgPlayed(matches) {
    var n = 0;
    matches.forEach(function (m) { if (m.ra !== '' && m.rb !== '') n++; });
    return n;
  }

  function ptsText(v) {
    if (v % 1 === 0) return num(v);
    return num(String(v).replace('.', '٫'));
  }

  function lgAddPlayer(name) {
    name = String(name || '').replace(/\s+/g, ' ').trim();
    if (!name) return;
    var st = lgState();
    if (st.players.length >= 12) { toast('الحد الأقصى ١٢ لاعب'); return; }
    for (var i = 0; i < st.players.length; i++) {
      if (st.players[i] === name) { toast('الاسم ده موجود'); return; }
    }
    st.players.push(name);
    if (!st.week) st.week = weekKeyNow();
    saveState();
    lgPaint();
  }

  function lgPaint() {
    var e = league.el;
    if (!e.setup) return;
    var st = lgState();
    var matches = st.matches || [];
    var players = st.players || [];

    /* تنبيه الأسبوع */
    if (e.weekNote) {
      if (matches.length && st.week && st.week !== weekKeyNow()) {
        e.weekNote.innerHTML =
          '<div class="sp-card" style="border-color:color-mix(in srgb,var(--gold) 45%,transparent)">' +
          '  <div class="sp-row">' +
          '    <span class="sp-chip is-warn">أسبوع جديد</span>' +
          '    <span class="sp-note" style="margin:0;flex:1 1 200px">الجدول اللي عندك من أسبوع ' + esc(weekLabel(st.week)) + '. تقدر تكمّله أو تبدأ أسبوع جديد (الترتيب القديم بيتحفظ في السجل).</span>' +
          '    <button type="button" class="sp-btn" id="lgNewWeek">ابدأ أسبوع جديد</button>' +
          '  </div>' +
          '</div>';
        var nb = e.weekNote.querySelector('#lgNewWeek');
        if (nb) nb.addEventListener('click', function () { click(); lgNewWeek(); });
      } else e.weekNote.innerHTML = '';
    }

    /* الأسامي */
    var chips = players.map(function (p) {
      return '<span class="lg-player"><span>' + esc(p) + '</span>' +
        '<button type="button" data-del="' + esc(p) + '" aria-label="شيل ' + esc(p) + '">×</button></span>';
    }).join('');
    e.setup.innerHTML =
      '<div class="sp-card-head"><h2 class="sp-card-title">اللاعبين</h2>' +
      '<span class="sp-card-note">' + num(players.length) + ' من ١٢</span></div>' +
      '<div class="sp-row">' +
      '  <input type="text" class="lg-input sp-grow" id="lgName" placeholder="اسم اللاعب" maxlength="22" autocomplete="off">' +
      '  <button type="button" class="sp-btn" id="lgAdd">ضيف</button>' +
      '</div>' +
      (players.length ? '<div class="lg-players">' + chips + '</div>' : '<div class="lg-empty">لسه مفيش أسامي — اكتب اسم صاحبك واضغط «ضيف».</div>') +
      '<div class="sp-row" style="margin-top:12px">' +
      '  <button type="button" class="sp-btn is-primary sp-grow" id="lgMake"' + (players.length < 2 ? ' disabled' : '') + '>' +
      (matches.length ? 'اعمل جدول جديد' : 'اعمل جدول المباريات') + '</button>' +
      (matches.length ? '<button type="button" class="sp-btn is-ghost" id="lgClear">مسح النتايج</button>' : '') +
      '</div>' +
      (players.length < 2 ? '<p class="sp-note">محتاج لاعبين على الأقل عشان يتعمل جدول.</p>' : '') +
      (matches.length ? '<p class="sp-note">الجدول فيه ' + num(matches.length) + ' مباراة في ' + num(maxRound(matches)) + ' دور. لو غيّرت الأسامي، اعمل جدول جديد.</p>' : '');

    var input = e.setup.querySelector('#lgName');
    e.setup.querySelector('#lgAdd').addEventListener('click', function () { click(); lgAddPlayer(input.value); });
    input.addEventListener('keydown', function (ev) {
      if (ev.key === 'Enter') { ev.preventDefault(); lgAddPlayer(input.value); }
    });
    e.setup.querySelectorAll('[data-del]').forEach(function (b) {
      b.addEventListener('click', function () {
        click();
        var name = b.getAttribute('data-del');
        var s2 = lgState();
        s2.players = s2.players.filter(function (x) { return x !== name; });
        s2.matches = (s2.matches || []).filter(function (m) { return m.a !== name && m.b !== name; });
        saveState();
        lgPaint();
      });
    });
    var mk = e.setup.querySelector('#lgMake');
    if (mk) mk.addEventListener('click', function () {
      click();
      var s3 = lgState();
      if (s3.matches && s3.matches.length) {
        App.modal({
          title: 'جدول جديد',
          html: '<p class="sp-note">الجدول الجديد بيمسح النتايج اللي مسجلتها في الجدول الحالي. نكمّل؟</p>',
          actions: [
            { label: 'لا', kind: 'ghost' },
            { label: 'اعمل جدول جديد', kind: 'primary', onClick: function () { lgRegenerate(); } }
          ]
        });
      } else lgRegenerate();
    });
    var cl = e.setup.querySelector('#lgClear');
    if (cl) cl.addEventListener('click', function () {
      click();
      App.modal({
        title: 'مسح النتايج',
        html: '<p class="sp-note">هتمسح كل النتايج المسجلة وتفضل الأسامي والجدول زي ما هو. نكمّل؟</p>',
        actions: [
          { label: 'لا', kind: 'ghost' },
          {
            label: 'امسح', kind: 'danger', onClick: function () {
              var s4 = lgState();
              s4.matches.forEach(function (m) { m.ra = ''; m.rb = ''; });
              saveState();
              lgPaint();
            }
          }
        ]
      });
    });

    /* جدول المباريات */
    if (!matches.length) {
      e.schedule.innerHTML = '<div class="sp-card-head"><h2 class="sp-card-title">جدول المباريات</h2></div>' +
        '<div class="lg-empty">مفيش جدول لسه. ضيف الأسامي ودوس «اعمل جدول المباريات».</div>';
    } else {
      var byRound = {};
      matches.forEach(function (m) { (byRound[m.round] = byRound[m.round] || []).push(m); });
      var html = '<div class="sp-card-head"><h2 class="sp-card-title">جدول المباريات</h2>' +
        '<span class="sp-card-note">' + num(lgPlayed(matches)) + ' / ' + num(matches.length) + ' اتلعبت</span></div>';
      Object.keys(byRound).sort(function (a, b) { return a - b; }).forEach(function (r) {
        html += '<div class="lg-round"><div class="lg-round-head">الدور ' + num(+r) + '</div>';
        byRound[r].forEach(function (m, i) {
          var idx = matches.indexOf(m);
          html += '<div class="lg-match">' +
            '<span class="lg-name is-a">' + esc(m.a) + '</span>' +
            '<span class="lg-score">' +
            '  <button type="button" data-i="' + idx + '" data-v="1-0" class="' + (m.ra === '1' && m.rb === '0' ? 'on' : '') + '">1-0</button>' +
            '  <button type="button" data-i="' + idx + '" data-v="0.5-0.5" class="' + (m.ra === '0.5' ? 'on' : '') + '">½</button>' +
            '  <button type="button" data-i="' + idx + '" data-v="0-1" class="' + (m.ra === '0' && m.rb === '1' ? 'on' : '') + '">0-1</button>' +
            '</span>' +
            '<span class="lg-name is-b">' + esc(m.b) + '</span>' +
            '</div>';
        });
        html += '</div>';
      });
      e.schedule.innerHTML = html;
      e.schedule.querySelectorAll('.lg-score [data-i]').forEach(function (b) {
        b.addEventListener('click', function () {
          click();
          var s5 = lgState();
          var m = s5.matches[+b.getAttribute('data-i')];
          if (!m) return;
          var v = b.getAttribute('data-v').split('-');
          if (m.ra === v[0] && m.rb === v[1]) { m.ra = ''; m.rb = ''; }
          else { m.ra = v[0]; m.rb = v[1]; }
          saveState();
          lgPaint();
        });
      });
    }

    /* الترتيب */
    var rows = standings(players, matches);
    var table = '<div class="sp-card-head"><h2 class="sp-card-title">الترتيب</h2>' +
      '<span class="sp-card-note">' + esc(weekLabel(st.week || weekKeyNow())) + '</span></div>';
    if (!rows.length) {
      table += '<div class="lg-empty">الترتيب بيظهر بعد ما تضيف لاعبين.</div>';
    } else {
      table += '<table class="lg-table"><thead><tr>' +
        '<th style="width:8%">#</th><th class="lg-who">اللاعب</th><th>لعب</th><th>ف</th><th>ت</th><th>خ</th><th>نقاط</th>' +
        '</tr></thead><tbody>';
      rows.forEach(function (row, i) {
        table += '<tr class="' + (i < 3 ? 'is-top' : '') + '">' +
          '<td>' + num(i + 1) + '</td>' +
          '<td class="lg-who">' + esc(row.name) + '</td>' +
          '<td>' + num(row.p) + '</td>' +
          '<td>' + num(row.w) + '</td>' +
          '<td>' + num(row.d) + '</td>' +
          '<td>' + num(row.l) + '</td>' +
          '<td class="lg-pts">' + ptsText(row.pts) + '</td>' +
          '</tr>';
      });
      table += '</tbody></table>';
      var total = matches.length, played = lgPlayed(matches);
      table += '<div class="lg-progress"><i style="width:' + (total ? Math.round(played / total * 100) : 0) + '%"></i></div>' +
        '<p class="sp-note">' + (total ? num(played) + ' من ' + num(total) + ' مباراة اتلعبت' : 'لسه مفيش مباريات في الجدول') + '</p>';
    }
    e.standings.innerHTML = table;

    /* المشاركة */
    e.share.innerHTML =
      '<div class="sp-card-head"><h2 class="sp-card-title">شارك البطولة</h2></div>' +
      '<div class="lg-share-preview"><canvas id="lgCanvas" width="1080" height="1350" aria-label="كارت ترتيب البطولة"></canvas></div>' +
      '<div class="sp-row" style="margin-top:10px">' +
      '  <button type="button" class="sp-btn sp-grow" id="lgDl">نزّل الصورة</button>' +
      '  <button type="button" class="sp-btn is-ghost" id="lgCopy">انسخ النص</button>' +
      '</div>' +
      '<p class="sp-note">الصورة والنص بيتعملوا على الجهاز — مفيش أي حاجة بتترفع على النت.</p>';
    var cv = e.share.querySelector('#lgCanvas');
    drawLeagueCard(cv);
    e.share.querySelector('#lgDl').addEventListener('click', function () { click(); lgDownload(cv); });
    e.share.querySelector('#lgCopy').addEventListener('click', function () { click(); copyText(lgSummaryText()); });
  }

  function maxRound(matches) {
    var m = 0;
    matches.forEach(function (x) { if (+x.round > m) m = +x.round; });
    return m || 1;
  }

  function lgRegenerate() {
    var st = lgState();
    if (st.players.length < 2) { toast('محتاج لاعبين على الأقل'); return; }
    st.matches = makeSchedule(st.players);
    st.week = weekKeyNow();
    saveState();
    lgPaint();
    toast('الجدول جاهز: ' + num(st.matches.length) + ' مباراة');
  }

  function lgNewWeek() {
    var st = lgState();
    if (st.matches && st.matches.length) {
      st.history.unshift({
        week: st.week || weekKeyNow(),
        players: st.players.slice(),
        matches: JSON.parse(JSON.stringify(st.matches)),
        top: standings(st.players, st.matches).slice(0, 3).map(function (r) {
          return { name: r.name, pts: r.pts };
        })
      });
      st.history = st.history.slice(0, 8);
    }
    st.matches = [];
    st.week = weekKeyNow();
    saveState();
    lgPaint();
    toast('أسبوع جديد — الأسامي فضلت، النتايج اتصفّرت');
  }

  function lgSummaryText() {
    var st = lgState();
    var rows = standings(st.players, st.matches || []);
    if (!rows.length) return 'بطولة الباتش — ' + weekLabel(st.week || weekKeyNow());
    var out = ['بطولة الباتش — أسبوع ' + weekLabel(st.week || weekKeyNow()), ''];
    rows.forEach(function (r, i) {
      out.push(num(i + 1) + '. ' + r.name + ' — ' + ptsText(r.pts) + ' نقطة (' + num(r.p) + ' مباراة)');
    });
    out.push('', 'شطرنج Shab7maser');
    return out.join('\n');
  }

  function fontPx(n, w) {
    return (w || 700) + ' ' + n + 'px system-ui, -apple-system, "Segoe UI", Tahoma, "Noto Sans Arabic", Arial, sans-serif';
  }

  function drawLeagueCard(canvas) {
    if (!canvas) return;
    var st = lgState();
    var rows = standings(st.players, st.matches || []);
    var W = canvas.width, H = canvas.height;
    var ctx = canvas.getContext('2d');
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, W, H);
    /* خلفية */
    var g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, '#101a24');
    g.addColorStop(1, '#0a1016');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#34d399';
    ctx.fillRect(0, 0, W, 14);

    ctx.direction = 'rtl';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'alphabetic';

    ctx.fillStyle = '#e8eef5';
    ctx.font = fontPx(62, 800);
    ctx.fillText('بطولة الباتش', W - 70, 130);

    ctx.fillStyle = '#90a0b0';
    ctx.font = fontPx(34, 500);
    ctx.fillText('أسبوع ' + weekLabel(st.week || weekKeyNow()), W - 70, 190);

    var played = lgPlayed(st.matches || []), total = (st.matches || []).length;
    ctx.font = fontPx(28, 500);
    ctx.fillStyle = '#90a0b0';
    ctx.fillText(num(played) + ' من ' + num(total) + ' مباراة', W - 70, 240);

    /* رأس الجدول */
    var colRank = W - 100, colName = W - 210, colP = 330, colPts = 170;
    ctx.fillStyle = 'rgba(255,255,255,.10)';
    ctx.fillRect(60, 285, W - 120, 2);
    ctx.fillStyle = '#90a0b0';
    ctx.font = fontPx(26, 700);
    ctx.textAlign = 'center';
    ctx.fillText('#', colRank, 335);
    ctx.textAlign = 'right';
    ctx.fillText('اللاعب', colName, 335);
    ctx.textAlign = 'center';
    ctx.fillText('لعب', colP, 335);
    ctx.fillText('نقاط', colPts, 335);

    var y = 400, rowH = Math.min(92, Math.floor(880 / Math.max(1, Math.min(rows.length, 12))));
    rows.slice(0, 12).forEach(function (r, i) {
      if (i % 2 === 0) {
        ctx.fillStyle = 'rgba(255,255,255,.035)';
        ctx.fillRect(50, y - rowH + 20, W - 100, rowH - 6);
      }
      if (i === 0) {
        ctx.fillStyle = '#fbbf24';
        ctx.font = fontPx(30, 800);
        ctx.textAlign = 'center';
        ctx.fillText('🥇', colRank, y + 6);
      } else if (i === 1) {
        ctx.fillStyle = '#cbd5e1';
        ctx.font = fontPx(30, 800);
        ctx.textAlign = 'center';
        ctx.fillText('🥈', colRank, y + 6);
      } else if (i === 2) {
        ctx.fillStyle = '#d8a071';
        ctx.font = fontPx(30, 800);
        ctx.textAlign = 'center';
        ctx.fillText('🥉', colRank, y + 6);
      } else {
        ctx.fillStyle = '#90a0b0';
        ctx.font = fontPx(30, 700);
        ctx.textAlign = 'center';
        ctx.fillText(num(i + 1), colRank, y + 6);
      }
      ctx.fillStyle = '#e8eef5';
      ctx.font = fontPx(Math.max(26, Math.min(36, Math.floor(rowH * 0.42))), 700);
      ctx.textAlign = 'right';
      var name = String(r.name);
      if (name.length > 16) name = name.slice(0, 15) + '…';
      ctx.fillText(name, colName, y + 6);
      ctx.fillStyle = '#90a0b0';
      ctx.font = fontPx(30, 500);
      ctx.textAlign = 'center';
      ctx.fillText(num(r.p), colP, y + 6);
      ctx.fillStyle = '#34d399';
      ctx.font = fontPx(34, 800);
      ctx.fillText(ptsText(r.pts), colPts, y + 6);
      y += rowH;
    });

    ctx.fillStyle = 'rgba(255,255,255,.10)';
    ctx.fillRect(60, H - 130, W - 120, 2);
    ctx.fillStyle = '#90a0b0';
    ctx.font = fontPx(26, 500);
    ctx.textAlign = 'center';
    ctx.fillText('اتلعبت على شطرنج Shab7maser', W / 2, H - 70);
    return canvas;
  }

  function lgDownload(canvas) {
    if (!canvas || !canvas.toBlob) { toast('مش عارف أعمل الصورة على المتصفح ده'); return; }
    try {
      canvas.toBlob(function (blob) {
        if (!blob) { toast('مش عارف أعمل الصورة'); return; }
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url;
        a.download = 'shab7maser-league-' + (lgState().week || weekKeyNow()) + '.png';
        document.body.appendChild(a);
        a.click();
        if (a.parentNode) a.parentNode.removeChild(a);
        setTimeout(function () { URL.revokeObjectURL(url); }, 5000);
        toast('الصورة اتنزّلت');
      }, 'image/png');
    } catch (e) { toast('مش عارف أعمل الصورة'); }
  }

  function renderLeague() {
    var st = lgState();
    if (!st.week) { st.week = weekKeyNow(); saveState(); }
    var wrap = h('<div class="page sp-page lg-page">' +
      '<div class="sp-head">' +
      '  <h1 class="sp-title">بطولة الباتش</h1>' +
      '  <p class="sp-sub">دوري أسبوعي بين أصحابك على نفس الجهاز: اكتب الأسامي، الموقع يعمل جدول المباريات، تسجّل النتايج بإيدك، والترتيب بيتحسب لوحده — وتقدر تنزّل الترتيب صورة أو تنسخه نص.</p>' +
      '</div>' +
      '<div id="lgWeekNote"></div>' +
      '<div class="lg-grid">' +
      '  <div>' +
      '    <section class="sp-card" id="lgSetup"></section>' +
      '    <section class="sp-card" id="lgSchedule"></section>' +
      '  </div>' +
      '  <div>' +
      '    <section class="sp-card" id="lgStandings"></section>' +
      '    <section class="sp-card" id="lgShare"></section>' +
      '  </div>' +
      '</div>' +
      '</div>');
    view().appendChild(wrap);
    league.el = {
      setup: wrap.querySelector('#lgSetup'),
      schedule: wrap.querySelector('#lgSchedule'),
      standings: wrap.querySelector('#lgStandings'),
      share: wrap.querySelector('#lgShare'),
      weekNote: wrap.querySelector('#lgWeekNote')
    };
    lgPaint();
  }

  /* ======================================================================
     الهَب (صفحة تجمع التلاتة) + التوصيل بالموقع
     ==================================================================== */
  function hubCards() {
    return [
      { g: '🖼️', t: 'من الصورة للرقعة', d: 'اختار صورة ورقعة، والموقع يستخرج الوضع على رقعة تقدر تصححها بإيدك، وبعدها تلعب أو تحلل.', h: '#/scan' },
      { g: '⏱️', t: 'تحدي الوقت', d: 'أكبر عدد ألغاز في ٣ أو ٥ أو ١٠ دقايق. الغلط −١٠ ثواني، وأعلى نتيجة وستريك محفوظين.', h: '#/puzzlerush' },
      { g: '🏆', t: 'بطولة الباتش', d: 'دوري أسبوعي بين أصحابك بالأسامي، جدول مباريات، نتايج بإيدك، ترتيب نهائي ومشاركة كصورة.', h: '#/league' }
    ];
  }

  function renderHub() {
    var wrap = h('<div class="page sp-page">' +
      '<div class="sp-head">' +
      '  <h1 class="sp-title">حزمة جديدة</h1>' +
      '  <p class="sp-sub">تلات حاجات زيادة على الموقع، كلها شغالة على جهازك من غير نت.</p>' +
      '</div>' +
      '<div class="sp-hub">' +
      hubCards().map(function (c) {
        return '<button type="button" class="sp-hub-card" data-go="' + c.h + '">' +
          '<span class="sp-hub-glyph">' + c.g + '</span>' +
          '<span class="sp-hub-body">' +
          '  <span class="sp-hub-title">' + esc(c.t) + '</span>' +
          '  <span class="sp-hub-desc">' + esc(c.d) + '</span>' +
          '</span></button>';
      }).join('') +
      '</div>' +
      '<div class="sp-disclaimer">الحزمة ملفين بس (js/scanpacks.js و css/scanpacks.css) وبتتربط بالموقع بلَفّ وقت التشغيل، فمفيش أي حاجة في اللعب أو المراحل أو الأونلاين اتلمست.</div>' +
      '</div>');
    view().appendChild(wrap);
    wrap.querySelectorAll('[data-go]').forEach(function (b) {
      b.addEventListener('click', function () { click(); go(b.getAttribute('data-go')); });
    });
  }

  function injectNav() {
    var nav = document.getElementById('mainNav');
    if (!nav || nav.querySelector('[data-sp-nav]')) return;
    var b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('data-sp-nav', '1');
    b.textContent = 'جديد';
    b.addEventListener('click', function () { click(); go('#/packs'); });
    nav.appendChild(b);
  }
  function syncNav() {
    var b = document.querySelector('[data-sp-nav]');
    if (!b) return;
    var n = routeName();
    b.classList.toggle('active', n === 'packs' || n === 'scan' || n === 'puzzlerush' || n === 'league');
  }

  function injectHomeCard() {
    var page = document.querySelector('#view .page.home');
    if (!page || page.querySelector('[data-sp-home]')) return;
    var sec = h('<section class="modes" data-sp-home="1"></section>');
    hubCards().forEach(function (c) {
      var card = h('<button type="button" class="mode-card" data-go="' + c.h + '">' +
        '<span class="mode-glyph">' + c.g + '</span>' +
        '<span class="mode-title">' + esc(c.t) + '</span>' +
        '<span class="mode-desc">' + esc(c.d) + '</span></button>');
      card.addEventListener('click', function () { click(); go(c.h); });
      sec.appendChild(card);
    });
    var modes = page.querySelectorAll('.modes');
    var last = modes.length ? modes[modes.length - 1] : null;
    if (last && last.parentNode === page) last.parentNode.insertBefore(sec, last.nextSibling);
    else page.appendChild(sec);
  }

  function hookExtras() {
    var E = window.Extras;
    if (!E || E.__spHooked) return;
    E.__spHooked = true;
    var owns0 = E.owns, render0 = E.render;
    E.owns = function (name) {
      if (name === 'scan' || name === 'puzzlerush' || name === 'league' || name === 'packs') return true;
      return owns0 ? owns0.apply(E, arguments) : false;
    };
    E.render = function (name, parts) {
      if (name === 'scan') { renderScan(); return; }
      if (name === 'puzzlerush') { renderRush(); return; }
      if (name === 'league') { renderLeague(); return; }
      if (name === 'packs') { renderHub(); return; }
      return render0.apply(E, arguments);
    };
  }

  function hookRender() {
    if (!window.App || window.App.__spHooked) return;
    window.App.__spHooked = true;
    var r0 = window.App.render;
    window.App.render = function () {
      var name = routeName();
      if (rush.live && name !== 'puzzlerush') { try { rushEnd(); } catch (e) {} }
      var out = r0.apply(window.App, arguments);
      try {
        injectNav(); syncNav();
        if (!name || name === 'home') injectHomeCard();
      } catch (e) {}
      return out;
    };
    var h0 = window.App.renderHome;
    if (h0) {
      window.App.renderHome = function () {
        var out = h0.apply(window.App, arguments);
        try { injectHomeCard(); } catch (e) {}
        return out;
      };
    }
  }

  function boot() {
    if (!window.PUZZLES) { try { ensurePuzzles().then(function () { if (routeName() === 'puzzlerush') rushSide(); }); } catch (e) {} }
    hookExtras();
    hookRender();
    try { injectNav(); syncNav(); } catch (e) {}
    var name = routeName();
    if (name === 'scan' || name === 'puzzlerush' || name === 'league' || name === 'packs') {
      /* أول تحميل مباشر على مسار الحزمة: App.render اتنفذ قبل التوصيل */
      try { window.App.render(); } catch (e) {}
    } else if (!name || name === 'home') {
      try { injectHomeCard(); } catch (e) {}
    }
  }

  /* واجهة للتست والتصحيح من بره */
  window.ScanPacks = {
    owns: function (n) { return n === 'scan' || n === 'puzzlerush' || n === 'league' || n === 'packs'; },
    state: function () { return loadState(); },
    scan: scan,
    rush: rush,
    league: function () { return lgState(); },
    makeSample: makeSample,
    extractFen: function () {
      var chk = checkPosition(scan.map, scan.side, scan.castle);
      return chk;
    },
    debugScore: function (x, y, s) { return rectScore(x, y, s); },
    debugTpl: function () {
      if (!TPL) return null;
      var out = {};
      TPL_KEYS.forEach(function (k) {
        out[k] = {};
        TPL_KEYS.forEach(function (k2) { out[k][k2] = +dot(TPL.tiles[k][1], TPL.tiles[k2][1]).toFixed(2); });
      });
      return out;
    },
    setMap: function (map) { scan.map = map || {}; scan.count = Object.keys(scan.map).length; scan.dirty = true; syncEditor(); },
    startRush: function (m) { rushStart(m || 3); },
    rushMove: function (f, t) { rushMove(f, t); },
    endRush: function () { rushEnd(); },
    addPlayer: lgAddPlayer,
    regenerate: lgRegenerate,
    standings: function () { return standings(lgState().players, lgState().matches); }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  document.addEventListener('DOMContentLoaded', function () { try { injectNav(); syncNav(); } catch (e) {} });
  window.addEventListener('hashchange', function () { try { injectNav(); syncNav(); } catch (e) {} });
  setTimeout(function () { try { hookExtras(); hookRender(); injectNav(); syncNav(); } catch (e) {} }, 300);
})();
