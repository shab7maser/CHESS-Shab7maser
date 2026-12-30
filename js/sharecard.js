/* «كارت النتيجة» — كارت صورة مربّع بيتعمل على canvas من مباراة خلصت: اسم
   الموقع، اسمين اللاعبين، النتيجة، التاريخ، عدد النقلات، وصورة صغيرة للوضع
   النهائي. فيه زر ينزّل الكارت PNG وزر ينسخ النتيجة كنص.
   الملف مستقل: بيقرا سجل المباريات من window.Store، وبيلف Play.showResult
   وقت التشغيل عشان يزوّد زر — من غير ما يلمس js/play.js أو أي ملف تاني. */
(function () {
  'use strict';

  var SIZE = 1080;   // مقاس الصورة النهائية (مربعة، جاهزة للمشاركة)
  var PAD = 64;

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function h(html) {
    var d = document.createElement('div');
    d.innerHTML = html.trim();
    return d.firstElementChild;
  }
  function click() { if (window.Sound) { try { window.Sound.click(); } catch (e) {} } }
  function toast(msg) { if (window.App && App.toast) App.toast(msg); }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function num(n) { return String(Math.round(n || 0)); }
  function words(n) {
    n = Math.round(n || 0);
    if (n === 1) return 'نقلة واحدة';
    if (n === 2) return 'نقلتين';
    if (n >= 3 && n <= 10) return num(n) + ' نقلات';
    return num(n) + ' نقلة';
  }

  /* ألوان الكارت: ثيم غامق دايمًا — الصورة بتتشارك بره الموقع، فمش بتتبع ثيم الصفحة */
  var C = {
    bg1: '#0d141c', bg2: '#070b10',
    panel: '#141d28', line: 'rgba(255,255,255,.11)',
    text: '#e8eef5', muted: '#93a3b3',
    accent: '#34d399', accent2: '#38bdf8', accentInk: '#04211a',
    win: '#34d399', loss: '#f87171', draw: '#b3c1cf',
    light: '#eeeed2', dark: '#769656'
  };
  var FONT = '"Noto Sans Arabic","Noto Kufi Arabic","Segoe UI",Tahoma,system-ui,-apple-system,Arial,sans-serif';
  function font(px, weight) { return (weight || 400) + ' ' + px + 'px ' + FONT; }

  /* ---------------- بيانات المباراة ---------------- */
  var REASONS = {
    checkmate: 'كش مات', resign: 'استسلام', timeout: 'الوقت خلص',
    stalemate: 'ردب (تعادل)', repetition: 'تكرار الأوضاع',
    insufficient: 'قطع مش كفاية', fifty: 'قاعدة الخمسين نقلة',
    goal: 'الهدف ما اتحققش'
  };

  function recById(id) {
    if (!id) return null;
    try { return (window.History && History.get) ? History.get(id) : null; } catch (e) { return null; }
  }

  function myName(rec) {
    var n = rec && rec.playerName ? String(rec.playerName).trim() : '';
    if (n) return n;
    try {
      var s = window.Store ? Store.get('playerName') : '';
      if (s && String(s).trim()) return String(s).trim();
    } catch (e) {}
    return 'أنت';
  }

  function oppName(rec) {
    if (!rec) return 'الخصم';
    if (rec.mode === 'online') return String(rec.opponentName || '').trim() || PHRASE('صاحبك');
    if (rec.mode === 'local') return 'صاحبك';
    if (rec.mode === 'stage') return 'المرحلة ' + (rec.stageId || 1);
    if (rec.mode === 'imported') {
      var w = String(rec.whiteName || '').trim() || PHRASE('الأبيض');
      var b = String(rec.blackName || '').trim() || PHRASE('الأسود');
      return rec.playerColor === 'b' ? w : b;
    }
    try {
      if (window.I18N) return I18N.t('bot.' + (rec.level || 3) + '.name');
    } catch (e) {}
    return 'البوت';
  }

  /* نتيجة المباراة كما تظهر على الكارت */
  function resultInfo(rec) {
    var unknown = !!(rec.imported && !rec.me);      // ملف مستورد من غير اسمه
    var open = rec.pgnResult === '*';                // الملف مفيهوش نتيجة
    var key = 'draw';
    try { if (window.History && History.resultKey) key = History.resultKey(rec.outcome); } catch (e) {}
    var big = 'تعادل', tone = 'draw', reason = REASONS[rec.reason] || '';
    if (unknown) {
      big = rec.pgnResult ? (rec.pgnResult === '1/2-1/2' ? '½–½' : rec.pgnResult) : '—';
      tone = 'draw';
      reason = 'نتيجة الملف المستورد';
    } else if (open) {
      big = '—'; tone = 'draw'; reason = '';
    } else if (key === 'win') { big = 'كسبت'; tone = 'win'; }
    else if (key === 'lose') { big = 'خسرت'; tone = 'loss'; }
    return { big: big, tone: tone, reason: reason, key: key };
  }

  function dateText(rec) {
    var d = new Date(rec && rec.ts ? rec.ts : Date.now());
    if (isNaN(d.getTime())) return '';
    return pad2(d.getDate()) + '/' + pad2(d.getMonth() + 1) + '/' + d.getFullYear();
  }

  /* الوضع النهائي: بنعيد لعب النقلات من بداية المباراة (السجل بيحفظ النقلات بس) */
  function finalFen(rec) {
    if (!window.Chess || !rec || !Array.isArray(rec.moves) || !rec.moves.length) return '';
    var c;
    try { c = new Chess(); if (rec.startFen) c.load(rec.startFen); } catch (e) { return ''; }
    for (var i = 0; i < rec.moves.length; i++) {
      var m = rec.moves[i];
      if (!m || !m[0] || !m[1]) break;
      try {
        if (!c.move({ from: m[0], to: m[1], promotion: m[2] || 'q' })) break;
      } catch (e) { break; }
    }
    try { return c.fen(); } catch (e) { return ''; }
  }

  function buildData(rec) {
    var res = resultInfo(rec);
    var plies = rec && Array.isArray(rec.moves) ? rec.moves.length : 0;
    /* ملف مستورد من غير اسمه: مفيش «أنا» في المباراة، فالاسمين هما الأبيض والأسود */
    var unknown = !!(rec.imported && !rec.me);
    var me = unknown ? (String(rec.whiteName || '').trim() || PHRASE('الأبيض')) : myName(rec);
    var opp = unknown ? (String(rec.blackName || '').trim() || PHRASE('الأسود')) : oppName(rec);
    return {
      id: rec.id || '',
      unknown: unknown,
      me: me,
      opp: opp,
      result: res.big,
      tone: res.tone,
      reason: res.reason,
      date: dateText(rec),
      plies: plies,
      moves: Math.ceil(plies / 2),
      fen: finalFen(rec),
      flip: rec.playerColor === 'b',
      mode: rec.mode || ''
    };
  }

  /* ---------------- ملخص نصّي ---------------- */
  function summaryText(d) {
    var lines = [
      'شطرنج Shab7maser',
      d.me + ' ضد ' + d.opp,
      'النتيجة: ' + d.result + (d.reason ? ' — ' + d.reason : ''),
      'عدد النقلات: ' + num(d.moves)
    ];
    if (d.date) lines.push(d.date);
    return lines.join('\n');
  }

  /* ---------------- صورة الرقعة (SVG جاهز من رسومات الموقع) ---------------- */
  function spriteInner() {
    var sp = document.getElementById('pzSprite');
    return sp ? (sp.innerHTML || '') : '';
  }

  function boardSvg(fen, flip, px) {
    var board = String(fen || '').split(' ')[0];
    var rows = board ? board.split('/') : [];
    if (rows.length !== 8) return '';
    var sq = px / 8;
    var out = ['<svg xmlns="http://www.w3.org/2000/svg" width="' + px + '" height="' + px +
      '" viewBox="0 0 ' + px + ' ' + px + '"><defs>' + spriteInner() + '</defs>'];
    var r, f;
    for (r = 0; r < 8; r++) {
      for (f = 0; f < 8; f++) {
        var x = (flip ? 7 - f : f) * sq, y = (flip ? 7 - r : r) * sq;
        var light = (r + f) % 2 === 0;
        out.push('<rect x="' + x + '" y="' + y + '" width="' + sq + '" height="' + sq +
          '" fill="' + (light ? C.light : C.dark) + '"/>');
      }
    }
    for (r = 0; r < 8; r++) {
      var row = rows[r], file = 0;
      for (var i = 0; i < row.length; i++) {
        var ch = row[i];
        if (ch >= '1' && ch <= '8') { file += +ch; continue; }
        var key = (ch === ch.toUpperCase() ? 'w' : 'b') + ch.toUpperCase();
        var fx = flip ? 7 - file : file, fy = flip ? 7 - r : r;
        out.push('<use href="#pz-classic-' + key + '" transform="translate(' +
          (fx * sq).toFixed(2) + ',' + (fy * sq).toFixed(2) + ') scale(' + (sq / 45).toFixed(4) + ')"/>');
        file++;
      }
    }
    out.push('</svg>');
    return out.join('');
  }

  function svgImage(svg) {
    return new Promise(function (resolve, reject) {
      var img = new Image();
      img.onload = function () { resolve(img); };
      img.onerror = function () { reject(new Error('svg image')); };
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    });
  }

  /* ---------------- رسم الكارت ---------------- */
  function roundRect(ctx, x, y, w, hh, r) {
    var rr = Math.min(r, w / 2, hh / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + hh, rr);
    ctx.arcTo(x + w, y + hh, x, y + hh, rr);
    ctx.arcTo(x, y + hh, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }

  function fit(ctx, text, max, px, weight) {
    var size = px;
    while (size > 12) {
      ctx.font = font(size, weight);
      if (ctx.measureText(text).width <= max) break;
      size -= 2;
    }
    return size;
  }

  function toneColor(tone) {
    return tone === 'win' ? C.win : tone === 'loss' ? C.loss : C.draw;
  }

  function drawBackground(ctx) {
    var g = ctx.createLinearGradient(0, 0, SIZE, SIZE);
    g.addColorStop(0, C.bg1);
    g.addColorStop(1, C.bg2);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, SIZE, SIZE);

    // هالة خفيفة ورا اسم الموقع، ووهج تاني تحت
    var rg = ctx.createRadialGradient(SIZE * 0.78, SIZE * 0.12, 10, SIZE * 0.78, SIZE * 0.12, SIZE * 0.62);
    rg.addColorStop(0, 'rgba(52,211,153,.20)');
    rg.addColorStop(1, 'rgba(52,211,153,0)');
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, SIZE, SIZE);

    var rg2 = ctx.createRadialGradient(SIZE * 0.2, SIZE * 0.9, 10, SIZE * 0.2, SIZE * 0.9, SIZE * 0.5);
    rg2.addColorStop(0, 'rgba(56,189,248,.10)');
    rg2.addColorStop(1, 'rgba(56,189,248,0)');
    ctx.fillStyle = rg2;
    ctx.fillRect(0, 0, SIZE, SIZE);
  }

  function drawHeader(ctx, d) {
    var box = 92, x = SIZE - PAD - box, y = PAD;

    var g = ctx.createLinearGradient(x, y, x + box, y + box);
    g.addColorStop(0, C.accent);
    g.addColorStop(1, '#0f9d6e');
    ctx.fillStyle = g;
    roundRect(ctx, x, y, box, box, 24);
    ctx.fill();

    ctx.fillStyle = C.accentInk;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.direction = 'ltr';
    ctx.font = font(58, 700);
    ctx.fillText('♞', x + box / 2, y + box / 2 + 2);

    ctx.textAlign = 'right';
    ctx.textBaseline = 'alphabetic';
    ctx.direction = 'rtl';
    ctx.fillStyle = C.text;
    ctx.font = font(52, 800);
    ctx.fillText('شطرنج', x - 22, y + 50);

    ctx.direction = 'ltr';
    ctx.fillStyle = C.muted;
    ctx.font = font(25, 600);
    ctx.fillText('Shab7maser', x - 22, y + 86);

    // التاريخ على الشمال
    if (d.date) {
      ctx.textAlign = 'left';
      ctx.direction = 'rtl';
      ctx.fillStyle = C.muted;
      ctx.font = font(27, 600);
      ctx.fillText(d.date, PAD, y + 44);
      ctx.font = font(22, 500);
      ctx.fillStyle = 'rgba(147,163,179,.7)';
      ctx.fillText('تاريخ المباراة', PAD, y + 78);
    }
  }

  function drawResult(ctx, d) {
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.direction = 'rtl';
    ctx.fillStyle = toneColor(d.tone);
    var size = fit(ctx, d.result, SIZE - PAD * 2, 112, 800);
    ctx.font = font(size, 800);
    ctx.fillText(d.result, SIZE / 2, 268);

    if (d.reason) {
      ctx.fillStyle = C.muted;
      ctx.font = font(34, 500);
      ctx.fillText(d.reason, SIZE / 2, 348);
    }
  }

  function pill(ctx, text, cx, cy, px, weight, fill, color, border) {
    ctx.font = font(px, weight);
    var w = ctx.measureText(text).width + 56;
    var hh = 76;
    var x = cx - w / 2, y = cy - hh / 2;
    ctx.fillStyle = fill;
    roundRect(ctx, x, y, w, hh, 22);
    ctx.fill();
    if (border) { ctx.strokeStyle = border; ctx.lineWidth = 2; ctx.stroke(); }
    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.direction = 'rtl';
    ctx.fillText(text, cx, cy + 2);
    return w;
  }

  function drawNames(ctx, d) {
    var cy = 452;
    ctx.font = font(38, 700);
    var wMe = ctx.measureText(d.me).width + 56;
    ctx.font = font(36, 600);
    var wOpp = ctx.measureText(d.opp).width + 56;
    ctx.font = font(26, 600);
    var wVs = ctx.measureText('ضد').width + 34;
    var total = wMe + wOpp + wVs + 24;

    // من غير ما تعدّي عرض الكارت
    var shrink = 1;
    if (total > SIZE - PAD * 2) shrink = (SIZE - PAD * 2) / total;

    var rightEdge = SIZE / 2 + total / 2;
    var meCx = rightEdge - wMe / 2;
    var vsCx = rightEdge - wMe - 12 - wVs / 2;
    var oppCx = rightEdge - wMe - wVs - 24 - wOpp / 2;

    if (shrink < 1) {
      ctx.save();
      ctx.translate(SIZE / 2, cy);
      ctx.scale(shrink, 1);
      ctx.translate(-SIZE / 2, -cy);
    }
    if (d.unknown) pill(ctx, d.me, meCx, cy, 38, 700, 'rgba(255,255,255,.05)', C.text, C.line);
    else pill(ctx, d.me, meCx, cy, 38, 700, 'rgba(52,211,153,.12)', C.text, 'rgba(52,211,153,.42)');
    pill(ctx, d.opp, oppCx, cy, 36, 600, 'rgba(255,255,255,.05)', C.muted, C.line);
    ctx.fillStyle = 'rgba(147,163,179,.85)';
    ctx.font = font(26, 600);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.direction = 'rtl';
    ctx.fillText('ضد', vsCx, cy + 1);
    if (shrink < 1) ctx.restore();
  }

  function drawBoard(ctx, img, flip) {
    var side = 380, x = (SIZE - side) / 2, y = 528;
    ctx.save();
    roundRect(ctx, x - 6, y - 6, side + 12, side + 12, 20);
    ctx.fillStyle = 'rgba(255,255,255,.06)';
    ctx.fill();
    ctx.strokeStyle = C.line;
    ctx.lineWidth = 2;
    ctx.stroke();
    roundRect(ctx, x, y, side, side, 14);
    ctx.clip();
    ctx.drawImage(img, x, y, side, side);
    ctx.restore();
    return y + side;
  }

  function drawFooter(ctx, d) {
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.direction = 'rtl';
    ctx.fillStyle = C.text;
    ctx.font = font(32, 700);
    ctx.fillText(d.moves ? ('المباراة خلصت بعد ' + words(d.moves)) : 'المباراة من غير نقلات محفوظة', SIZE / 2, 966);

    ctx.fillStyle = 'rgba(147,163,179,.75)';
    ctx.font = font(24, 500);
    ctx.fillText('اتلعبت على شطرنج Shab7maser', SIZE / 2, 1014);
  }

  /* بيرسم الكارت كله ويرجّع Promise خلص بعد ما صورة الرقعة تحمّل */
  function drawCard(canvas, d) {
    var ctx = canvas.getContext('2d');
    canvas.width = SIZE;
    canvas.height = SIZE;
    ctx.clearRect(0, 0, SIZE, SIZE);

    // الزوايا مدوّرة: اللي براها شفاف
    ctx.save();
    roundRect(ctx, 0, 0, SIZE, SIZE, 44);
    ctx.clip();
    drawBackground(ctx);
    ctx.restore();

    ctx.save();
    roundRect(ctx, 0, 0, SIZE, SIZE, 44);
    ctx.clip();
    drawHeader(ctx, d);
    drawResult(ctx, d);
    drawNames(ctx, d);
    ctx.restore();

    var svg = d.fen ? boardSvg(d.fen, d.flip, 760) : '';
    if (!svg) {
      drawNoBoard(ctx);
      drawFooter(ctx, d);
      return Promise.resolve(canvas);
    }
    return svgImage(svg).then(function (img) {
      drawBoard(ctx, img, d.flip);
      drawFooter(ctx, d);
      return canvas;
    }).catch(function () {
      // لو صورة الرقعة فشلت: بنرسم حروف الشطرنج بدلها بدل ما الكارت يبقى فاضي
      drawGlyphBoard(ctx, d.fen, d.flip);
      drawFooter(ctx, d);
      return canvas;
    });
  }

  /* مباراة من غير نقلات محفوظة: دايرة هادية مكان الرقعة بدل ما الكارت يبقى فاضي */
  function drawNoBoard(ctx) {
    var cx = SIZE / 2, cy = 528 + 190, r = 186;
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,.03)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.09)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = 'rgba(232,238,245,.13)';
    ctx.font = font(210, 700);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.direction = 'ltr';
    ctx.fillText('♞', cx, cy + 10);
    ctx.restore();
  }

  var GLYPH = { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' };

  function drawGlyphBoard(ctx, fen, flip) {
    var rows = String(fen || '').split(' ')[0].split('/');
    if (rows.length !== 8) return;
    var side = 380, ox = (SIZE - side) / 2, oy = 528, sq = side / 8;
    var rr, ff;
    ctx.save();
    roundRect(ctx, ox, oy, side, side, 14);
    ctx.clip();
    for (rr = 0; rr < 8; rr++) {
      for (ff = 0; ff < 8; ff++) {
        ctx.fillStyle = ((rr + ff) % 2 === 0) ? C.light : C.dark;
        ctx.fillRect(ox + ff * sq, oy + rr * sq, sq, sq);
      }
    }
    ctx.restore();
    for (var r = 0; r < 8; r++) {
      var row = rows[r], file = 0;
      for (var i = 0; i < row.length; i++) {
        var ch = row[i];
        if (ch >= '1' && ch <= '8') { file += +ch; continue; }
        var x = (flip ? 7 - file : file), y = (flip ? 7 - r : r);
        ctx.fillStyle = ch === ch.toUpperCase() ? '#fff' : '#1b2430';
        ctx.font = font(Math.round(sq * 0.78), 700);
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.direction = 'ltr';
        ctx.fillText(GLYPH[ch.toLowerCase()] || '', ox + x * sq + sq / 2, oy + y * sq + sq / 2 + 2);
        file++;
      }
    }
  }

  /* ---------------- نزّل / انسخ ---------------- */
  function fileName(d) {
    var stamp = (d.date || '').replace(/\//g, '-');
    return 'shab7maser-card' + (stamp ? '-' + stamp : '') + '.png';
  }

  function downloadCard(canvas, d) {
    if (!canvas || !canvas.toBlob) { toast('مش عارف أعمل الصورة على المتصفح ده.'); return; }
    try {
      canvas.toBlob(function (blob) {
        if (!blob) { toast('مش عارف أعمل الصورة. جرّب تاني.'); return; }
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url;
        a.download = fileName(d);
        document.body.appendChild(a);
        a.click();
        if (a.parentNode) a.parentNode.removeChild(a);
        setTimeout(function () { URL.revokeObjectURL(url); }, 5000);
        toast('الكارت اتنزّل');
      }, 'image/png');
    } catch (e) {
      toast('مش عارف أعمل الصورة. جرّب تاني.');
    }
  }

  function copyCard(d) {
    var text = summaryText(d);
    function done() { toast('النتيجة اتنسخت'); }
    function manual() {
      try {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.top = '-1000px';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        var ok = document.execCommand && document.execCommand('copy');
        document.body.removeChild(ta);
        if (ok) done(); else toast('مش عارف أنسخ لوحده — النص تحت جاهز.');
        return ok;
      } catch (e) { toast('مش عارف أنسخ لوحده — النص تحت جاهز.'); return false; }
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, manual);
    } else manual();
  }

  /* ---------------- نافذة الكارت ---------------- */
  function openCard(recordId) {
    var rec = recById(recordId);
    if (!rec) { toast('مش لاقي المباراة دي في السجل.'); return; }
    var d = buildData(rec);

    var overlay = App.modal({
      title: 'كارت النتيجة',
      html:
        '<div class="sc-wrap">' +
        '  <div class="sc-frame">' +
        '    <canvas id="scCanvas" width="1080" height="1080" aria-label="كارت نتيجة المباراة"></canvas>' +
        '    <span class="sc-loading" id="scLoading">بيجهّز الكارت…</span>' +
        '  </div>' +
        '  <div class="sc-actions">' +
        '    <button type="button" class="btn primary" id="scDl" disabled>نزّل الكارت</button>' +
        '    <button type="button" class="btn ghost" id="scCopy">انسخ النتيجة كنص</button>' +
        '  </div>' +
        '  <p class="sc-hint">صورة مربعة 1080×1080 جاهزة للواتساب والانستجرام. الكارت بيتعمل على جهازك، ومفيش حاجة بتتبعت منه.</p>' +
        '</div>',
      actions: [{ label: 'قفل', kind: 'ghost' }]
    });
    if (!overlay) return;
    overlay.classList.add('sc-overlay');
    var modal = overlay.querySelector('.modal');
    if (modal) modal.classList.add('sc-modal');

    var canvas = overlay.querySelector('#scCanvas');
    var loading = overlay.querySelector('#scLoading');
    var dl = overlay.querySelector('#scDl');
    var copy = overlay.querySelector('#scCopy');

    dl.addEventListener('click', function () { click(); downloadCard(canvas, d); });
    copy.addEventListener('click', function () { click(); copyCard(d); });

    drawCard(canvas, d).then(function () {
      if (loading) loading.hidden = true;
      dl.disabled = false;
    }).catch(function (e) {
      if (window.console) console.error('sharecard', e);
      if (loading) loading.textContent = 'مش عارف أرسم الكارت. جرّب تحديث الصفحة.';
    });
  }

  /* ---------------- زر في السجل ---------------- */
  function augmentHistory() {
    var items = document.querySelectorAll('#histList .hist-item');
    for (var i = 0; i < items.length; i++) {
      (function (item) {
        if (item.querySelector('[data-sc-btn]')) return;
        var row = item.querySelector('[data-id]');
        var id = row ? row.getAttribute('data-id') : '';
        if (!id) return;
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'btn ghost sc-hist-btn';
        b.setAttribute('data-sc-btn', '1');
        b.textContent = 'كارت';
        b.title = 'كارت النتيجة';
        b.addEventListener('click', function (e) {
          if (e && e.stopPropagation) e.stopPropagation();
          click();
          openCard(id);
        });
        /* زر PGN وزر الكارت فوق بعض في عمود ضيق، عشان سطر السجل يفضل واسع */
        var pgn = item.querySelector('#pgn-' + id) || item.querySelector('.btn.ghost');
        if (pgn) {
          var col = document.createElement('div');
          col.className = 'sc-hist-col';
          item.insertBefore(col, pgn);
          col.appendChild(pgn);
          col.appendChild(b);
        } else {
          item.appendChild(b);
        }
      })(items[i]);
    }
  }

  /* ---------------- زر في شاشة نهاية المباراة ---------------- */
  function addResultButton(res) {
    if (!res || !res.recordId) return;
    var overlays = document.querySelectorAll('.overlay');
    var ov = overlays.length ? overlays[overlays.length - 1] : null;
    if (!ov) return;
    var acts = ov.querySelector('.modal-actions');
    if (!acts || acts.querySelector('[data-sc-result]')) return;
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn ghost';
    b.setAttribute('data-sc-result', '1');
    b.textContent = 'كارت النتيجة';
    b.addEventListener('click', function () { click(); openCard(res.recordId); });
    acts.appendChild(b);
  }

  /* بنلف Play.showResult وقت التشغيل: js/play.js مش بيتلمس */
  function hookResult() {
    if (!window.Play || typeof Play.showResult !== 'function' || Play.showResult.__scWrapped) return;
    var orig = Play.showResult;
    Play.showResult = function (res, cfg) {
      var out = orig.apply(Play, arguments);
      try { addResultButton(res); } catch (e) { if (window.console) console.error('sharecard', e); }
      return out;
    };
    Play.showResult.__scWrapped = 1;
  }

  /* الراوتر في app.js ميعرفش الصفحة دي — بنلف App.render عشان نضيف زر السجل */
  function hookRender() {
    if (!window.App || !App.render || App.render.__scWrapped) return;
    var orig = App.render;
    App.render = function () {
      var out = orig.apply(App, arguments);
      try {
        if ((location.hash || '').indexOf('#/history') === 0) augmentHistory();
      } catch (e) { if (window.console) console.error('sharecard', e); }
      return out;
    };
    App.render.__scWrapped = 1;
  }

  var ShareCard = {
    open: openCard,
    data: function (id) { var r = recById(id); return r ? buildData(r) : null; },
    text: function (id) { var r = recById(id); return r ? summaryText(buildData(r)) : ''; },
    draw: drawCard,
    summaryText: summaryText
  };
  window.ShareCard = ShareCard;

  function boot() {
    hookResult();
    hookRender();
    if ((location.hash || '').indexOf('#/history') === 0) {
      try { augmentHistory(); } catch (e) {}
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  window.addEventListener('hashchange', function () { hookResult(); hookRender(); });
  setTimeout(boot, 300);
})();
