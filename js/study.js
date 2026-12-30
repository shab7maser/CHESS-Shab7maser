/* ============================================================================
   study.js — «المذاكرة»: تقدير تصنيفك (Elo) + فلاش كاردز للمصطلحات + قاموس مصطلحات.
   ملف جديد بالكامل: مابيلمسش أي ملف من ملفات الموقع. كل الربط بيتم وقت التشغيل
   بلفّ App.render (ومعاه App.renderHome) مع setTimeout retry لو window.App لسه
   مش موجود. النصوص عربي مصري جوه الملف. المفاتيح بتاعتنا لوحدها في localStorage
   (shab7maser_study_v1) عشان مفيش أي تعارض مع مفاتيح الموقع القديمة.
   ========================================================================== */
(function () {
  'use strict';

  var ROOT = 'study';
  var KEY = 'shab7maser_study_v1';

  var TABS = [
    { id: 'elo',   glyph: '◎', name: 'تقدير تصنيفك' },
    { id: 'cards', glyph: '▤', name: 'فلاش كاردز' },
    { id: 'dict',  glyph: '⌕', name: 'القاموس' }
  ];

  /* تقدير مستوى كل بوت بالتصنيف — البوتات في engine.js بتقوى مع الرقم */
  var LEVEL_RATING = { 1: 700, 2: 950, 3: 1200, 4: 1450, 5: 1700, 6: 2000 };
  var LEVEL_FALLBACK_NAME = { 1: 'بيبا', 2: 'سامي', 3: 'نادية', 4: 'فيكتور', 5: 'راشد', 6: 'زارا' };

  /* مصطلحات زيادة (اللي في data/glossary.js بنقراه ومابنعدلوش) */
  var EXTRA_CATS = [
    { id: 'rating', name: 'تقدير وتقييم' },
    { id: 'study',  name: 'مذاكرة' }
  ];
  var EXTRA_TERMS = [
    { ar: 'تقدير التصنيف (إيلو)', en: 'Elo estimate', cat: 'rating',
      def: 'رقم تقريبي لقوة لاعبك، بيتحسب من نتايجك ومن قوة اللي بتلعب ضده. التقدير هنا من مبارياتك على الموقع بس، ومش تصنيف رسمي.',
      ex: 'لو كسبت بوت مستواه ١٢٠٠ أكتر من مرة، تقديرك هيطلع قريب من ١٥٠٠.' },
    { ar: 'التصنيف الرسمي (فيد)', en: 'FIDE rating', cat: 'rating',
      def: 'رقم رسمي من الاتحاد الدولي للشطرنج، بيتحسب من مباريات مسجلة في بطولات معتمدة. مفيش علاقة مباشرة بينه وبين تقديرك هنا.',
      ex: 'لاعب تصنيفه الرسمي ١٨٠٠ بيبان أقوى بكتير من تقدير ١٨٠٠ محسوب من ٥ مباريات ضد البوت.' },
    { ar: 'دقة النقلات', en: 'Accuracy', cat: 'rating',
      def: 'نسبة مئوية بتقول قد إيه نقلاتك كانت قريبة من أحسن نقلة في كل دور. بتتحسب في صفحة التحليل لكل مباراة على حدة.',
      ex: 'دقة ٩٠٪ معناها إن أغلب نقلاتك كانت الأحسن أو قريبة منه.' },
    { ar: 'أداء المباراة', en: 'Performance rating', cat: 'rating',
      def: 'رقم بيوصف مستواك في مباراة واحدة بس: مستوى الخصم، ومعدّل لنتيجتك فيها. الفوز بيرفع الرقم، الخسارة بتنزّله.',
      ex: 'كسبت بوت ١٢٠٠؟ أداءك في المباراة دي حوالي ١٥٠٠.' },
    { ar: 'معدل الفوز', en: 'Win rate', cat: 'rating',
      def: 'نسبة المباريات اللي كسبتها من إجمالي اللي لعبتها. التعادل بيتحسب نص فوز في حساب التصنيف، ومش بيتحسب فوز هنا.',
      ex: '١٠ مباريات، ٤ فوز و٢ تعادل و٤ خسارة = معدل فوز ٤٠٪.' },
    { ar: 'مستوى البوت', en: 'Bot level', cat: 'rating',
      def: 'رقم من ١ لـ٦ بيحدد قوة البوت اللي بتلعب ضده. كل ما الرقم يعلى، البوت بيحسب أعمق وبيغلط أقل.',
      ex: 'المستوى ١ بيلعب عشوائي شوية، والمستوى ٦ بيحسب بنفس عمق شبه محترف.' },
    { ar: 'فلاش كارد', en: 'Flashcard', cat: 'study',
      def: 'بطاقة فيها المصطلح من قدام وشرحه من ورا. بتشوفها، تقول عارفها ولا لأ، واللي مش عارفه بيرجعلك تاني.',
      ex: 'بطاقة «التبييت»: قدام الاسم، ولما تقلبها تلاقي الشروط والشرح.' },
    { ar: 'التكرار المتباعد', en: 'Spaced repetition', cat: 'study',
      def: 'طريقة مراجعة بتعيد عليك الحاجة اللي بتنساها أكتر من اللي حفظتها، فالوقت بيتبني على الصعب بس.',
      ex: 'المصطلح اللي قلت عليه «مش عارف» بيرجعلك في نفس الجلسة، واللي عارفه بيغيب.' },
    { ar: 'مراجعة سريعة', en: 'Quick review', cat: 'study',
      def: 'لفة سريعة على البطاقات: تعرف/مش عارف، من غير ما توقف على كل مصطلح.',
      ex: '١٠ دقايق مراجعة سريعة قبل المباراة بتفكرك بالمصطلحات اللي بتتنسي.' },
    { ar: 'هدف تدريبي', en: 'Training goal', cat: 'study',
      def: 'حاجة واحدة محددة بتحاول تحسنها في الفترة الجاية، زي «أقلل الأخطاء الفادحة» أو «أتعلم افتتاح واحد كويس».',
      ex: 'هدف واضح بيخلي التقدير بتاعك يتحسن أسرع من اللعب العشوائي.' }
  ];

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
  function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }
  function num(n) { n = parseFloat(n); return isFinite(n) ? n : 0; }
  function ltr(s) { return '\u2066' + s + '\u2069'; }
  function click() { if (window.Sound && Sound.click) { try { Sound.click(); } catch (e) {} } }
  function toast(m) { if (window.App && App.toast) { try { App.toast(m); } catch (e) {} } }
  function go(hash) {
    if (window.App && App.go) App.go(hash);
    else location.hash = hash;
  }
  function view() { return document.getElementById('view'); }
  function routeName() { return (location.hash || '').replace(/^#\/?/, '').split('/')[0] || 'home'; }
  function routeTab() { return (location.hash || '').replace(/^#\/?/, '').split('/')[1] || ''; }
  function t(k, p) { return (window.I18N && I18N.t) ? I18N.t(k, p) : k; }
  function levelName(l) {
    var n = t('bot.' + l + '.name');
    return (n && n !== 'bot.' + l + '.name') ? n : (LEVEL_FALLBACK_NAME[l] || ('مستوى ' + l));
  }
  /* تطبيع عربي: نشيل التشكيل والتطويل ونوحّد الألف واله والياء */
  function norm(s) {
    return String(s == null ? '' : s).toLowerCase()
      .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
      .replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/[ىئ]/g, 'ي').replace(/ؤ/g, 'و')
      .replace(/[^\w\u0600-\u06FF]+/g, ' ')
      .replace(/\s+/g, ' ').trim();
  }

  /* ---------------- الحالة المحفوظة ---------------- */
  var S = { v: 1, tab: 'elo', cards: {}, flags: {}, seen: 0, known: 0 };
  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return;
      var d = JSON.parse(raw);
      if (!d || typeof d !== 'object') return;
      if (d.cards && typeof d.cards === 'object') S.cards = d.cards;
      if (d.flags && typeof d.flags === 'object') S.flags = d.flags;
      if (d.tab) S.tab = d.tab;
      S.seen = num(d.seen); S.known = num(d.known);
    } catch (e) {}
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {}
  }
  load();

  /* ---------------- المصطلحات ---------------- */
  function catList() {
    var G = window.GLOSSARY || {};
    var out = (G.cats || []).slice();
    EXTRA_CATS.forEach(function (c) {
      var hit = false;
      for (var i = 0; i < out.length; i++) if (out[i].id === c.id) hit = true;
      if (!hit) out.push(c);
    });
    return out;
  }
  function termList() {
    var G = window.GLOSSARY || {};
    var out = [], seen = {};
    function push(t) {
      if (!t || !t.ar) return;
      var id = String(t.en || t.ar).toLowerCase().replace(/[^a-z0-9\u0600-\u06FF]+/g, '-').replace(/^-|-$/g, '');
      if (!id) id = 't' + out.length;
      if (seen[id]) id = id + '-' + out.length;
      seen[id] = 1;
      out.push({ id: id, ar: String(t.ar), en: String(t.en || ''), cat: String(t.cat || 'basic'), def: String(t.def || ''), ex: String(t.ex || '') });
    }
    (G.terms || []).forEach(push);
    EXTRA_TERMS.forEach(push);
    return out;
  }
  function cardState(id) {
    var c = S.cards[id];
    if (!c || typeof c !== 'object') c = S.cards[id] = { b: 0, seen: 0, miss: 0, t: 0 };
    return c;
  }
  function knownCount(list) {
    var n = 0;
    for (var i = 0; i < list.length; i++) {
      var c = S.cards[list[i].id];
      if (c && num(c.b) >= 2) n++;
    }
    return n;
  }

  /* ========================================================================
     ١) تقدير تصنيفك
     ====================================================================== */
  function accOf(rec) {
    if (!rec || !rec.analysis || typeof rec.analysis.acc !== 'number') return null;
    var a = rec.analysis.acc;
    if (!isFinite(a) || a <= 0) return null;
    return clamp(a, 0, 100);
  }

  function botGames() {
    var out = [];
    var list = (window.History && History.all) ? History.all() : [];
    for (var i = 0; i < list.length; i++) {
      var rec = list[i];
      if (!rec || typeof rec !== 'object') continue;
      if (rec.mode !== 'open' && rec.mode !== 'stage') continue;
      var lvl = Math.round(num(rec.level)) || 3;
      if (!LEVEL_RATING[lvl]) continue;
      var sc = rec.outcome === 'win' ? 1 : (rec.outcome === 'draw' ? 0.5 : (rec.outcome === 'loss' ? 0 : null));
      if (sc === null) continue;
      out.push({ rec: rec, lvl: lvl, score: sc, ts: num(rec.ts) || 0, acc: accOf(rec), stage: rec.mode === 'stage' });
    }
    out.sort(function (a, b) { return b.ts - a.ts; });
    return out;
  }

  function eloEstimate() {
    var games = botGames();
    var n = games.length;
    var res = { n: n, rating: null, low: null, high: null, accAvg: null, accN: 0, byLevel: [], last: [], base: 0, adj: 0 };
    if (!n) return res;

    var now = Date.now(), wsum = 0, psum = 0, accSum = 0, accN = 0;
    var byLvl = {};
    for (var i = 0; i < n; i++) {
      var g = games[i];
      var opp = LEVEL_RATING[g.lvl];
      var perf = opp + (g.score - 0.5) * 600;
      var age = Math.max(0, (now - g.ts) / 86400000);
      var w = 1 / (1 + age / 90);
      if (g.stage) w *= 0.6;
      wsum += w; psum += perf * w;
      if (g.acc != null) { accSum += g.acc; accN++; }
      var b = byLvl[g.lvl] || (byLvl[g.lvl] = { lvl: g.lvl, n: 0, w: 0, d: 0, l: 0 });
      b.n++;
      if (g.score === 1) b.w++; else if (g.score === 0.5) b.d++; else b.l++;
    }
    var base = psum / (wsum || 1);
    var accAvg = accN ? accSum / accN : null;
    var adj = accAvg == null ? 0 : clamp((accAvg - 72) * 2.5, -160, 160);
    var rating = clamp(Math.round((base + adj) / 10) * 10, 400, 2600);
    var spread = Math.round(clamp(220 - n * 6, 60, 220) / 10) * 10;

    res.rating = rating;
    res.low = Math.max(400, rating - spread);
    res.high = Math.min(2600, rating + spread);
    res.accAvg = accAvg; res.accN = accN; res.base = Math.round(base); res.adj = Math.round(adj);
    var keys = Object.keys(byLvl);
    keys.sort(function (a, b) { return +a - +b; });
    res.byLevel = keys.map(function (k) { return byLvl[k]; });
    res.last = games.slice(0, 8);
    return res;
  }

  function confText(e) {
    if (!e.n) return 'لسه مفيش مباريات محفوظة';
    if (e.n < 5) return 'تقدير مبدئي جدًا — العب كام مباراة كمان';
    if (e.n < 15) return 'تقدير مبدئي';
    if (e.n < 40) return 'تقدير معقول';
    return 'تقدير قوي — عندك مباريات كفاية';
  }

  function eloHtml(e) {
    var big, band, note;
    if (!e.n) {
      big = '—';
      band = 'العب مباراة واحدة على الأقل ضد البوت عشان يطلعلك رقم';
      note = 'التقدير بيتبني من مبارياتك المحفوظة في «السجل» ضد مستويات البوت المختلفة.';
    } else {
      big = ltr(String(e.rating));
      band = 'بين ' + ltr(String(e.low)) + ' و' + ltr(String(e.high));
      note = confText(e);
    }

    var rows = e.byLevel.map(function (b) {
      var rate = Math.round((b.w + b.d * 0.5) / b.n * 100);
      return '<div class="st-bd-row">' +
        '<span class="st-bd-name"><b>' + esc(levelName(b.lvl)) + '</b><i>' + ltr(String(LEVEL_RATING[b.lvl])) + '</i></span>' +
        '<span data-l="مباريات">' + ltr(String(b.n)) + '</span>' +
        '<span class="st-w" data-l="فوز">' + ltr(String(b.w)) + '</span>' +
        '<span class="st-d" data-l="تعادل">' + ltr(String(b.d)) + '</span>' +
        '<span class="st-l" data-l="خسارة">' + ltr(String(b.l)) + '</span>' +
        '<span data-l="نقاطك">' + ltr(rate + '٪') + '</span>' +
        '</div>';
    }).join('');

    var form = e.last.map(function (g) {
      var cls = g.score === 1 ? 'win' : (g.score === 0.5 ? 'draw' : 'loss');
      var txt = g.score === 1 ? 'ك' : (g.score === 0.5 ? 'ت' : 'خ');
      return '<span class="st-form ' + cls + '" title="' + esc(levelName(g.lvl)) + '">' + txt + '</span>';
    }).join('');

    var accLine = e.accN
      ? 'متوسط دقتك في ' + ltr(String(e.accN)) + ' مباراة محللة: ' + ltr(Math.round(e.accAvg) + '٪') +
        ' (عدّلنا الرقم ' + ltr((e.adj >= 0 ? '+' : '−') + Math.abs(e.adj)) + ')'
      : 'لسه مفيش مباريات محللة، فالتقدير من النتايج بس. لو حللت مباراة من صفحة التحليل الرقم بيبقى أدق.';

    return '<section class="st-card st-elo">' +
        '<div class="st-elo-top">' +
          '<div class="st-elo-num"><b>' + big + '</b><span>تقدير إيلو</span></div>' +
          '<div class="st-elo-side">' +
            '<div class="st-elo-band">' + esc(band) + '</div>' +
            '<div class="st-elo-conf">' + esc(note) + '</div>' +
            (form ? '<div class="st-form-row">آخر مبارياتك: ' + form + '</div>' : '') +
          '</div>' +
        '</div>' +
        '<p class="st-elo-acc">' + esc(accLine) + '</p>' +
      '</section>' +
      (e.n ? '<section class="st-card">' +
        '<h3 class="st-h3">نتايجك ضد كل مستوى</h3>' +
        '<div class="st-bd">' +
          '<div class="st-bd-head"><span>البوت</span><span>مباريات</span><span>فوز</span><span>تعادل</span><span>خسارة</span><span>نقاطك</span></div>' +
          rows +
        '</div>' +
      '</section>' : '') +
      '<section class="st-card st-how">' +
        '<h3 class="st-h3">إزاي حسبنا الرقم ده؟</h3>' +
        '<ol class="st-steps">' +
          '<li>كل بوت عنده تقدير للمستوى: بيبا ~٧٠٠، سامي ~٩٥٠، نادية ~١٢٠٠، فيكتور ~١٤٥٠، راشد ~١٧٠٠، زارا ~٢٠٠٠.</li>' +
          '<li>كل مباراة ليها «أداء»: كسبت = مستوى البوت + ٣٠٠، تعادلت = نفس المستوى، خسرت = مستوى البوت − ٣٠٠.</li>' +
          '<li>المباريات الجديدة وزنها أكبر من القديمة، فمستواك الحالي هو اللي بيحكم مش مبارياتك من شهر.</li>' +
          '<li>لو في مباريات اتحللت، بنعدّل الرقم بمتوسط دقتك: دقة عالية ترفعه، ودقة واطية تنزّله.</li>' +
          '<li>الرقم النهائي هو متوسط الأداء ده مقرّب لأقرب ١٠، والمدى حوالي ±' + ltr(String(e.n ? Math.max(400, e.rating) - e.low : 100)) + ' بيوضح إنه تقدير مش رقم ثابت.</li>' +
        '</ol>' +
        '<p class="st-warn"><b>مهم:</b> ده تقدير من مبارياتك على الموقع بس — مش تصنيف رسمي زي فيد أو تشيس.كوم. ' +
        'لو مبارياتك قليلة أو كلها ضد نفس البوت، الفرق بينه وبين مستواك الحقيقي ممكن يكون كبير.</p>' +
      '</section>';
  }

  /* ========================================================================
     ٢) فلاش كاردز
     ====================================================================== */
  var sess = null;

  function startSession(onlyReview) {
    var list = termList();
    var pool = list.slice();
    if (onlyReview) pool = pool.filter(function (t) { var c = S.cards[t.id]; return !c || num(c.b) < 2; });
    /* اللي مش عارفه الأول، والباقي مخلوط */
    pool.sort(function (a, b) {
      var ca = S.cards[a.id] ? num(S.cards[a.id].b) : 0;
      var cb = S.cards[b.id] ? num(S.cards[b.id].b) : 0;
      return ca - cb;
    });
    var head = pool.filter(function (t) { var c = S.cards[t.id]; return !c || num(c.b) < 2; });
    var tail = pool.filter(function (t) { var c = S.cards[t.id]; return c && num(c.b) >= 2; });
    shuffle(tail);
    var queue = head.concat(tail).slice(0, 20).map(function (t) { return t.id; });
    sess = { queue: queue, i: 0, known: 0, again: 0, total: queue.length, reveal: false };
    return sess;
  }
  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function byId(id) {
    var list = termList();
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }

  function cardsHtml() {
    var list = termList();
    var known = knownCount(list);
    var pct = list.length ? Math.round(known / list.length * 100) : 0;
    return '<section class="st-card st-prog">' +
        '<div class="st-prog-row">' +
          '<div class="st-prog-num"><b>' + ltr(String(known)) + '</b><span>من ' + ltr(String(list.length)) + ' مصطلح عارفهم</span></div>' +
          '<div class="st-prog-bar"><i style="width:' + pct + '%"></i></div>' +
        '</div>' +
        '<div class="st-prog-actions">' +
          '<button class="st-btn primary" data-st="start">ابدأ مراجعة سريعة</button>' +
          '<button class="st-btn" data-st="review">راجع اللي مش عارفه بس</button>' +
          (known ? '<button class="st-btn ghost" data-st="reset">صفّر التقدم</button>' : '') +
        '</div>' +
      '</section>' +
      '<section class="st-card st-deck" id="stDeck"></section>';
  }

  function paintDeck() {
    var box = document.getElementById('stDeck');
    if (!box) return;
    if (!sess) {
      box.innerHTML = '<div class="st-empty">' +
        '<p><b>مراجعة سريعة:</b> ٢٠ بطاقة، تقول عارف ولا مش عارف، واللي مش عارفه بيرجعلك تاني في نفس الجلسة.</p>' +
        '<p class="st-muted">التقدم محفوظ على جهازك، فتقدر تقفل وتكمّل بعدين.</p>' +
        '</div>';
      return;
    }
    if (sess.i >= sess.queue.length) {
      box.innerHTML = '<div class="st-done">' +
        '<div class="st-done-glyph">✓</div>' +
        '<h3>خلصت الجلسة</h3>' +
        '<p>عارف: <b>' + ltr(String(sess.known)) + '</b> · محتاج مراجعة: <b>' + ltr(String(sess.again)) + '</b></p>' +
        '<div class="st-prog-actions">' +
          '<button class="st-btn primary" data-st="start">جلسة تانية</button>' +
          '<button class="st-btn" data-st="review">راجع اللي مش عارفه</button>' +
        '</div>' +
      '</div>';
      return;
    }
    var t = byId(sess.queue[sess.i]);
    if (!t) { sess.i++; paintDeck(); return; }
    var catName = '';
    catList().forEach(function (c) { if (c.id === t.cat) catName = c.name; });

    box.innerHTML = '<div class="st-flash">' +
        '<div class="st-flash-top"><span class="st-flash-count">' + ltr((sess.i + 1) + ' / ' + sess.queue.length) + '</span>' +
          (catName ? '<span class="st-flash-cat">' + esc(catName) + '</span>' : '') + '</div>' +
        '<div class="st-flash-term">' + esc(t.ar) + '</div>' +
        '<div class="st-flash-en" dir="ltr">' + esc(t.en) + '</div>' +
        (sess.reveal
          ? '<div class="st-flash-def"><p>' + esc(t.def) + '</p>' + (t.ex ? '<p class="st-flash-ex">مثال: ' + esc(t.ex) + '</p>' : '') + '</div>'
          : '<button class="st-btn ghost st-reveal" data-st="reveal">شوف الشرح</button>') +
        '<div class="st-flash-actions">' +
          '<button class="st-btn ok" data-st="know">أعرفها</button>' +
          '<button class="st-btn bad" data-st="dont">مش عارفها</button>' +
        '</div>' +
      '</div>';
  }

  function answer(know) {
    if (!sess || sess.i >= sess.queue.length) return;
    var id = sess.queue[sess.i];
    var c = cardState(id);
    c.seen = num(c.seen) + 1;
    c.t = Date.now();
    S.seen = num(S.seen) + 1;
    if (know) {
      c.b = clamp(num(c.b) + 1, 0, 3);
      sess.known++;
      S.known = num(S.known) + 1;
    } else {
      c.b = 0;
      c.miss = num(c.miss) + 1;
      sess.again++;
      /* اللي مش عارفه بيرجع في آخر الجلسة */
      if (sess.queue.length < 80) sess.queue.push(id);
    }
    save();
    sess.i++;
    sess.reveal = false;
    paintDeck();
  }

  /* ========================================================================
     ٣) القاموس
     ====================================================================== */
  var dictState = { q: '', cat: 'all' };

  function dictHtml() {
    var cats = catList();
    return '<section class="st-card st-dict">' +
        '<div class="st-searchrow">' +
          '<input class="st-search" id="stQ" type="search" autocomplete="off" ' +
            'placeholder="دوّر بالعربي أو بالإنجليزي… شوكة، تبييت، fork" value="' + esc(dictState.q) + '">' +
        '</div>' +
        '<div class="st-chips" id="stChips">' +
          '<button class="st-chip' + (dictState.cat === 'all' ? ' on' : '') + '" data-cat="all">الكل</button>' +
          cats.map(function (c) {
            return '<button class="st-chip' + (dictState.cat === c.id ? ' on' : '') + '" data-cat="' + esc(c.id) + '">' + esc(c.name) + '</button>';
          }).join('') +
        '</div>' +
        '<div class="st-count" id="stCount"></div>' +
        '<div class="st-list" id="stList"></div>' +
      '</section>';
  }

  function paintDict() {
    var list = document.getElementById('stList');
    if (!list) return;
    var q = norm(dictState.q);
    var all = termList();
    var rows = all.filter(function (t) {
      if (dictState.cat !== 'all' && t.cat !== dictState.cat) return false;
      if (!q) return true;
      if (norm(t.ar).indexOf(q) > -1) return true;
      if (norm(t.en).indexOf(q) > -1) return true;
      if (norm(t.def).indexOf(q) > -1) return true;
      /* لو كتب أول حروف كلمة إنجليزية */
      if (/^[a-z]/.test(q) && norm(t.en).indexOf(q) === 0) return true;
      return false;
    });
    var count = document.getElementById('stCount');
    if (count) count.textContent = rows.length ? rows.length + ' مصطلح' : '';
    if (!rows.length) {
      list.innerHTML = '<div class="st-empty"><p>مفيش مصطلح بالاسم ده. جرّب كلمة تانية أو شيل فلتر القسم.</p></div>';
      return;
    }
    var catName = {};
    catList().forEach(function (c) { catName[c.id] = c.name; });
    list.innerHTML = rows.map(function (t) {
      var c = S.cards[t.id];
      var known = c && num(c.b) >= 2;
      return '<article class="st-item">' +
          '<div class="st-item-top">' +
            '<h3 class="st-item-ar">' + esc(t.ar) + '</h3>' +
            '<span class="st-item-en" dir="ltr">' + esc(t.en) + '</span>' +
          '</div>' +
          '<p class="st-item-def">' + esc(t.def) + '</p>' +
          (t.ex ? '<p class="st-item-ex">مثال: ' + esc(t.ex) + '</p>' : '') +
          '<div class="st-item-foot">' +
            (catName[t.cat] ? '<span class="st-tag">' + esc(catName[t.cat]) + '</span>' : '') +
            '<button class="st-mini" data-add="' + esc(t.id) + '">' + (known ? '✓ في مراجعتك' : 'ضيفها للمراجعة') + '</button>' +
          '</div>' +
        '</article>';
    }).join('');
  }

  /* ========================================================================
     الصفحة والتبويبات
     ====================================================================== */
  function activeTab() {
    var t2 = routeTab();
    for (var i = 0; i < TABS.length; i++) if (TABS[i].id === t2) return t2;
    for (var j = 0; j < TABS.length; j++) if (TABS[j].id === S.tab) return S.tab;
    return 'elo';
  }

  function pageHtml(tab) {
    var e = tab === 'elo' ? eloEstimate() : null;
    var head = '<div class="st-head">' +
        '<div class="st-head-txt">' +
          '<h2 class="st-title">المذاكرة</h2>' +
          '<p class="st-sub">تقدير مستواك، ومراجعة المصطلحات، وقاموس تدور فيه بالعربي أو بالإنجليزي.</p>' +
        '</div>' +
      '</div>';
    var tabs = '<div class="st-tabs" role="tablist">' + TABS.map(function (x) {
      return '<button class="st-tab' + (x.id === tab ? ' on' : '') + '" data-tab="' + x.id + '" role="tab">' +
        '<span class="st-tab-glyph" aria-hidden="true">' + x.glyph + '</span>' + esc(x.name) + '</button>';
    }).join('') + '</div>';

    var body = tab === 'cards' ? cardsHtml() : (tab === 'dict' ? dictHtml() : eloHtml(e));
    return '<div class="page st-page" dir="rtl">' + head + tabs + '<div class="st-body">' + body + '</div></div>';
  }

  function mount() {
    var v = view();
    if (!v) return;
    var tab = activeTab();
    v.innerHTML = '';
    var wrap = h(pageHtml(tab));
    v.appendChild(wrap);

    wrap.querySelectorAll('[data-tab]').forEach(function (b) {
      b.addEventListener('click', function () {
        click();
        S.tab = b.getAttribute('data-tab');
        save();
        go('#/' + ROOT + '/' + S.tab);
        if (routeName() === ROOT) mount();
      });
    });

    if (tab === 'cards') wireCards(wrap);
    else if (tab === 'dict') wireDict(wrap);
    /* نمرّر شريط التابات نفسه بس — مش الصفحة — عشان مفيش تمرير أفقي */
    var on = wrap.querySelector('.st-tab.on');
    var bar = wrap.querySelector('.st-tabs');
    if (on && bar && bar.scrollWidth > bar.clientWidth + 1) {
      bar.scrollLeft = on.offsetLeft - (bar.clientWidth - on.offsetWidth) / 2;
    }
    window.scrollTo(0, 0);
  }

  function wireCards(wrap) {
    paintDeck();
    wrap.addEventListener('click', function (ev) {
      var b = ev.target.closest ? ev.target.closest('[data-st]') : null;
      if (!b) return;
      var act = b.getAttribute('data-st');
      click();
      if (act === 'start') { startSession(false); paintDeck(); }
      else if (act === 'review') { startSession(true); paintDeck(); }
      else if (act === 'reveal') { if (sess) { sess.reveal = true; paintDeck(); } }
      else if (act === 'know') answer(true);
      else if (act === 'dont') answer(false);
      else if (act === 'reset') {
        S.cards = {}; save();
        sess = null;
        toast('اتصفّر التقدم');
        mount();
      }
    });
  }

  function wireDict(wrap) {
    paintDict();
    var input = wrap.querySelector('#stQ');
    var timer = null;
    if (input) {
      input.addEventListener('input', function () {
        dictState.q = input.value;
        clearTimeout(timer);
        timer = setTimeout(paintDict, 90);
      });
    }
    var chips = wrap.querySelector('#stChips');
    if (chips) {
      chips.addEventListener('click', function (ev) {
        var b = ev.target.closest ? ev.target.closest('[data-cat]') : null;
        if (!b) return;
        click();
        dictState.cat = b.getAttribute('data-cat');
        chips.querySelectorAll('.st-chip').forEach(function (x) { x.classList.toggle('on', x === b); });
        paintDict();
      });
    }
    var list = wrap.querySelector('#stList');
    if (list) {
      list.addEventListener('click', function (ev) {
        var b = ev.target.closest ? ev.target.closest('[data-add]') : null;
        if (!b) return;
        click();
        var c = cardState(b.getAttribute('data-add'));
        c.b = 3; c.t = Date.now();
        save();
        b.textContent = '✓ في مراجعتك';
        toast('بقت في مراجعتك');
      });
    }
  }

  /* ========================================================================
     الرئيسية والتنقل
     ====================================================================== */
  function injectNav() {
    var nav = document.getElementById('mainNav');
    if (!nav || nav.querySelector('[data-st-nav]')) return;
    var b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('data-st-nav', '1');
    b.textContent = 'المذاكرة';
    b.addEventListener('click', function () { click(); go('#/' + ROOT); });
    nav.appendChild(b);
  }

  function syncNav() {
    var nav = document.getElementById('mainNav');
    if (!nav) return;
    var b = nav.querySelector('[data-st-nav]');
    if (!b) return;
    var on = routeName() === ROOT;
    b.classList.toggle('active', on);
    if (on) { try { b.scrollIntoView({ block: 'nearest', inline: 'center' }); } catch (e) {} }
  }

  function injectHomeCard() {
    if (routeName() !== 'home') return;
    var v = view();
    if (!v || v.querySelector('[data-st-home]')) return;
    var e = eloEstimate();
    var list = termList();
    var known = knownCount(list);
    var card = h('<section class="st-home" data-st-home="1">' +
        '<div class="st-home-row">' +
          '<div class="st-home-elo"><b>' + (e.n ? ltr(String(e.rating)) : '—') + '</b><span>تقدير إيلو</span></div>' +
          '<div class="st-home-txt">' +
            '<b>المذاكرة والمصطلحات</b>' +
            '<span>' + (known ? ltr(String(known)) + ' من ' + ltr(String(list.length)) + ' مصطلح عارفهم · ' : '') +
            'قاموس بالعربي والإنجليزي</span>' +
          '</div>' +
        '</div>' +
        '<div class="st-home-actions">' +
          '<button class="st-mini" data-st-go="elo">تقدير تصنيفك</button>' +
          '<button class="st-mini" data-st-go="cards">فلاش كاردز</button>' +
          '<button class="st-mini" data-st-go="dict">القاموس</button>' +
        '</div>' +
      '</section>');
    card.addEventListener('click', function (ev) {
      var b = ev.target.closest ? ev.target.closest('[data-st-go]') : null;
      if (!b) return;
      click();
      go('#/' + ROOT + '/' + b.getAttribute('data-st-go'));
    });
    /* الكارت بيتحط جوه صفحة الرئيسية نفسها، بعد أول كارت (الهيرو) */
    var host = v.querySelector('.page') || v;
    var first = host.firstElementChild;
    if (first && first.nextElementSibling) host.insertBefore(card, first.nextElementSibling);
    else host.appendChild(card);
  }

  /* ========================================================================
     التشغيل: لفّ App.render + setTimeout retry
     ====================================================================== */
  var bootTries = 0;

  function install() {
    if (!window.App || typeof App.render !== 'function') return false;
    if (!App.render.__stWrapped) {
      var orig = App.render;
      var fn = function () {
        var out = orig.apply(App, arguments);
        try {
          if (routeName() === ROOT) mount();
          else { injectNav(); syncNav(); }
        } catch (e) { if (window.console) console.warn('study', e); }
        return out;
      };
      fn.__stWrapped = 1;
      fn.__stOrig = orig;
      App.render = fn;
    }
    if (typeof App.renderHome === 'function' && !App.renderHome.__stWrapped) {
      var origHome = App.renderHome;
      var fnHome = function () {
        var out = origHome.apply(App, arguments);
        try { injectHomeCard(); } catch (e) {}
        return out;
      };
      fnHome.__stWrapped = 1;
      fnHome.__stOrig = origHome;
      App.renderHome = fnHome;
    }
    return true;
  }

  function boot() {
    bootTries++;
    var ok = false;
    try { ok = install(); } catch (e) { if (window.console) console.warn('study install', e); }
    try {
      injectNav();
      syncNav();
      if (routeName() === ROOT) {
        var v = view();
        if (v && !v.querySelector('.st-page')) mount();
      } else {
        injectHomeCard();
      }
    } catch (e) {}
    if (!ok && bootTries < 40) setTimeout(boot, 250);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  setTimeout(boot, 300);
  setTimeout(boot, 900);
  window.addEventListener('hashchange', function () { boot(); });
  window.addEventListener('load', function () { setTimeout(boot, 200); });

  /* واجهة صغيرة للاختبار */
  window.Study = {
    route: ROOT,
    elo: eloEstimate,
    terms: termList,
    state: function () { return S; },
    session: function () { return sess; },
    start: startSession,
    reset: function () { S.cards = {}; save(); }
  };
})();
