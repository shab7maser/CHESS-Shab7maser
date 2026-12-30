/* «تحليل بعد الماتش» — بعد ما الماتش يخلص، نافذة النتيجة بتاخد كارت صغير
   بيقول أحسن نقلة لعبتها وأوحش نقلة، من تحليل js/analysis.js نفسه اللي
   بيتحسب في الخلفية بعد كل ماتش (نفس الأرقام اللي في صفحة التحليل).
   ملف جديد بالكامل: بيلف Play.showResult بس، ومابيلمسش أي ملف تاني. */
(function () {
  'use strict';

  var POLL_MS = 700;
  var GIVE_UP_MS = 150000;          // التحليل بيسيب الماتش لحد دقيقتين ونص

  var KIND_AR = {
    excellent: 'نقلة ممتازة',
    good: 'نقلة كويسة',
    inaccuracy: 'نقلة مستعجلة',
    mistake: 'غلطة',
    blunder: 'غلطة كبيرة'
  };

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
  function click() { if (window.Sound && Sound.click) { try { Sound.click(); } catch (e) {} } }
  function go(hash) { if (window.App && App.go) App.go(hash); else location.hash = hash; }

  /* ---------- قراءة نقلات اللاعب من تحليل الماتش ---------- */
  function myMoves(rec) {
    if (!window.Analysis || !Analysis.data || !window.Chess) return null;
    var a = Analysis.data(rec);
    if (!a || !a.m || !a.m.length) return null;
    var moves = rec.moves || [];
    if (!moves.length) return null;
    var me = rec.playerColor === 'b' ? 'b' : 'w';
    var c = new Chess();
    if (rec.startFen) { try { c.load(rec.startFen); } catch (e) {} }
    var out = [];
    for (var i = 0; i < moves.length && i < a.m.length; i++) {
      var before = c.fen();
      var mv = null;
      try { mv = c.move({ from: moves[i][0], to: moves[i][1], promotion: moves[i][2] || 'q' }); } catch (e) { mv = null; }
      if (!mv) break;
      if (mv.color !== me) continue;
      var row = a.m[i];
      if (!row || !row.k) continue;
      out.push({
        ply: i, san: mv.san, num: Math.floor(i / 2) + 1, kind: row.k,
        drop: Math.max(0, Math.round(row.d || 0)), acc: row.a, best: row.bu || '',
        fenBefore: before
      });
    }
    return out.length ? out : null;
  }

  function bestOf(list) {
    var best = null;
    list.forEach(function (m) {
      if (!best) { best = m; return; }
      if (m.drop < best.drop) best = m;
      else if (m.drop === best.drop && m.acc > best.acc) best = m;
    });
    return best;
  }
  function worstOf(list) {
    var worst = null;
    list.forEach(function (m) {
      if (!worst || m.drop > worst.drop) worst = m;
    });
    return worst;
  }
  /* الحركة اللي المحرك كان شايفها أحسن في نفس الوضع، بصيغة SAN */
  function sanOfBest(m) {
    if (!m || !m.best || m.best.length < 4 || !window.Chess) return '';
    var c = new Chess();
    try { c.load(m.fenBefore); } catch (e) { return ''; }
    var mv = null;
    try {
      mv = c.move({ from: m.best.slice(0, 2), to: m.best.slice(2, 4), promotion: m.best.slice(4, 5) || 'q' });
    } catch (e) { mv = null; }
    return mv ? mv.san : '';
  }

  function moveLabel(m) { return m.num + '. ' + m.san; }

  /* ---------- الكارت ---------- */
  function cardHtml(data) {
    if (!data) {
      return '<section class="pm-card"><div class="pm-head">' +
        '<span class="pm-ico">◎</span><b>تحليل بعد الماتش</b></div>' +
        '<div class="pm-wait"><span class="pm-dot"></span>بشوف أحسن وأوحش نقلة في ماتشك…</div>' +
        '<div class="pm-note">بيتحسب على الجهاز، وبياخد ثواني على حسب طول الماتش.</div></section>';
    }
    if (data.short) {
      return '<section class="pm-card"><div class="pm-head">' +
        '<span class="pm-ico">◎</span><b>تحليل بعد الماتش</b></div>' +
        '<div class="pm-note">' + esc(data.short) + '</div></section>';
    }
    var best = data.best, worst = data.worst;
    var bestLine = best
      ? '<div class="pm-row is-best">' +
        '<span class="pm-tag">أحسن نقلة</span>' +
        '<b class="pm-move" dir="ltr">' + esc(moveLabel(best)) + '</b>' +
        '<span class="pm-say">' + esc(best.drop === 0 ? 'المحرك كان موافقك عليها تمامًا' : ('ضيّعت ' + best.drop + '% بس من فرصتك')) + '</span>' +
        '</div>'
      : '<div class="pm-row is-best"><span class="pm-tag">أحسن نقلة</span><span class="pm-say">مفيش نقلات كفاية تتحلل</span></div>';
    var worstLine = '';
    if (worst && worst.drop >= 5) {
      var alt = sanOfBest(worst);
      worstLine = '<div class="pm-row is-worst">' +
        '<span class="pm-tag">أوحش نقلة</span>' +
        '<b class="pm-move" dir="ltr">' + esc(moveLabel(worst)) + '</b>' +
        '<span class="pm-say">' + esc(KIND_AR[worst.kind] || 'غلطة') + ' — ضيّعت ' + worst.drop + '% من فرصتك' +
        (alt ? ' · الأفضل كان <b dir="ltr">' + esc(alt) + '</b>' : '') + '</span>' +
        '</div>';
    } else {
      worstLine = '<div class="pm-row is-worst is-clean">' +
        '<span class="pm-tag">أوحش نقلة</span>' +
        '<span class="pm-say">مفيش غلطة كبيرة في الماتش — لعب نضيف 👏</span>' +
        '</div>';
    }
    return '<section class="pm-card">' +
      '<div class="pm-head"><span class="pm-ico">◎</span><b>تحليل بعد الماتش</b>' +
      (data.acc != null ? '<span class="pm-acc">دقتك ' + data.acc + '%</span>' : '') + '</div>' +
      bestLine + worstLine +
      '<div class="pm-actions"><button type="button" class="btn ghost pm-open">افتح التحليل كامل</button></div>' +
      '</section>';
  }

  function dataOf(rec) {
    var list = null;
    try { list = myMoves(rec); } catch (e) { list = null; }
    if (!list) {
      /* التحليل لسه ماخلصش: لو الماتش متحلل وفيه مشكلة بنقولها، غير كده بنستنى */
      var a = window.Analysis && Analysis.data ? Analysis.data(rec) : null;
      if (a && !(rec.moves || []).length) return { short: 'الماتش ده مفيهوش نقلات تتحلل.' };
      return null;
    }
    var a2 = Analysis.data(rec) || {};
    var me = rec.playerColor === 'b' ? 'b' : 'w';
    return {
      best: bestOf(list),
      worst: worstOf(list),
      acc: a2.acc ? a2.acc[me] : null
    };
  }

  /* ---------- التركيب جوه النافذة اللي على الوش ----------
     بعد الماتش فيه أكتر من نافذة: نافذة النتيجة، وكمان «تقرير المباراة» اللي
     بيفتح لوحده بعدها بشوية. بنحط الكارت جوه اللي على الوش فعلًا. */
  function topOverlay() {
    var list = document.querySelectorAll('.overlay, .ml-overlay');
    return list.length ? list[list.length - 1] : null;
  }
  function hostOf(overlay) {
    if (!overlay) return null;
    var ml = overlay.querySelector('.ml-body');
    if (ml) return { el: ml, prepend: true };
    var body = overlay.querySelector('.modal-body');
    if (body) return { el: body, prepend: false };
    var sheet = overlay.querySelector('.ml-sheet, .modal');
    if (sheet) return { el: sheet, prepend: false };
    return null;
  }

  function attach(res) {
    if (!res || !res.recordId) return;
    var rec = window.History ? History.get(res.recordId) : null;
    if (!rec) return;

    var card = null;
    var tries = 0;

    function paint(data) {
      var fresh = h(cardHtml(data));
      if (card && card.parentNode) card.parentNode.replaceChild(fresh, card);
      card = fresh;
      var b = card.querySelector('.pm-open');
      if (b) b.addEventListener('click', function () { click(); go('#/analysis/' + res.recordId); });
    }

    /* لو نافذة تانية (تقرير المباراة) فتحت فوقنا، الكارت بينقل عليها */
    function sync() {
      if (!card || !card.parentNode) return;
      var top = topOverlay();
      var host = hostOf(top);
      if (!host || host.el.contains(card)) return;
      if (host.prepend && host.el.firstChild) host.el.insertBefore(card, host.el.firstChild);
      else host.el.appendChild(card);
    }

    function start() {
      var started = Date.now();
      var done = false;
      function stop() { done = true; }
      var mover = setInterval(sync, 500);
      setTimeout(function () { clearInterval(mover); }, 20000);
      function poll() {
        if (done) { clearInterval(mover); return; }
        sync();
        if (!card || !document.body.contains(card)) { stop(); return; }
        var recNow = window.History ? History.get(res.recordId) : null;
        if (!recNow) { stop(); return; }
        var data = null;
        try { data = dataOf(recNow); } catch (e) { data = null; }
        if (data) { paint(data); stop(); return; }
        if (Date.now() - started > GIVE_UP_MS) {
          paint({ short: 'التحليل لسه شغال في الخلفية. افتح صفحة التحليل بعد شوية وهتلاقي النقلات كلها.' });
          stop();
          return;
        }
        setTimeout(poll, POLL_MS);
      }
      /* لو الماتش متحلل خلاص، الكارت بيظهر على طول */
      var first = null;
      try { first = dataOf(rec); } catch (e) { first = null; }
      if (first) { paint(first); return; }
      setTimeout(poll, POLL_MS);
    }

    /* بنستنى شوية: تقرير المباراة بيفتح بعد ٦٢٠ مللي، وعايزين نلحق اللي على الوش */
    function place() {
      tries++;
      var host = hostOf(topOverlay());
      if (!host) {
        if (tries < 24) setTimeout(place, 250);
        return;
      }
      if (host.el.querySelector('.pm-card')) return;
      card = h(cardHtml(null));
      if (host.prepend && host.el.firstChild) host.el.insertBefore(card, host.el.firstChild);
      else host.el.appendChild(card);
      start();
    }

    setTimeout(place, 900);
  }

  /* ---------- التوصيل ---------- */
  var tries = 0;
  function wrap() {
    if (!window.Play || typeof Play.showResult !== 'function') return false;
    if (Play.__pmWrapped) return true;
    var orig = Play.showResult;
    Play.showResult = function (res, cfg, wrapEl) {
      var out = orig.apply(this, arguments);
      try { attach(res, cfg); } catch (e) { if (window.console) console.warn('postmatch', e); }
      return out;
    };
    Play.__pmWrapped = 1;
    return true;
  }
  function boot() {
    tries++;
    if (!wrap() && tries < 40) setTimeout(boot, 250);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  setTimeout(boot, 300);

  window.PostMatch = { data: function (id) {
    var rec = window.History ? History.get(id) : null;
    return rec ? dataOf(rec) : null;
  } };
})();
