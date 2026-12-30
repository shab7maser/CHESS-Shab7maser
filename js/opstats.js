/* «أداؤك في الفتحات» — صفحة إحصاء لكل فتحة، محسوبة من المباريات المحفوظة
   على الجهاز بس (window.Store 'history'). مفيش تصنيف جاهز في السجل، فالفتحة
   بتتعرّف من أول نقلات المباراة بجدول صغير جوه الملف (والموقع بيقول إن التصنيف
   تقريبي). الملف مستقل: بيضيف صفحته وزرّه في الشريط من غير ما يلمس ملفات اللعب. */
(function () {
  'use strict';

  /* أول وضع في الشطرنج — أي مباراة بدأت من غيره (زي المراحل) مش فتحة */
  var STD_HEAD = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w';
  var MAX_PLIES = 8;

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
  function view() { return document.getElementById('view'); }
  function go(hash) { if (window.App && App.go) App.go(hash); else location.hash = hash; }
  function click() { if (window.Sound) { try { window.Sound.click(); } catch (e) {} } }
  function num(n) { return String(Math.round(n || 0)); }
  function pct(v) { return num(v) + '%'; }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function shortDate(ts) {
    var d = new Date(ts);
    if (isNaN(d.getTime())) return '';
    return pad2(d.getDate()) + '/' + pad2(d.getMonth() + 1);
  }
  function gameWord(n) {
    n = Math.round(n || 0);
    if (n === 1) return 'مباراة واحدة';
    if (n === 2) return 'مباراتين';
    if (n >= 3 && n <= 10) return num(n) + ' مباريات';
    return num(n) + ' مباراة';
  }

  /* ---------------- جدول الفتحات ----------------
     كل قاعدة: بداية نقلات (SAN) بالترتيب. أول قاعدة بتطابق بتاخد المباراة.
     الـ id بيفتح صفحة الفتحة في قسم «الفتحات»؛ الباقي أسماء تقريبية بس. */
  var RULES = [
    {
      key: 'spanish', id: 'spanish', name: 'الفتحة الإسبانية',
      pre: ['e4', 'e5', 'Nf3', 'Nc6', 'Bb5'],
      advice: 'الإسبانية محتاجة صبر: الفيل على b5 بيضغط على الحصان، وبعدها كاستل وd3 وطور باقي قطعك. اللي بيلعبها بسرعة من غير خطة بيتلخبط في الوسط.'
    },
    {
      key: 'italian', id: 'italian', name: 'الفتحة الإيطالية',
      pre: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4'],
      advice: 'الإيطالية بتتحسم على f7: طلّع الحصنة والفيلة وكاستل قبل أي هجوم، وماتفتحش اللعب ببيادقك بدري. لو خصمك دافع كويس، هجومك هيتحول لتضحية بلا مقابل.'
    },
    {
      key: 'sicilian', id: 'sicilian', name: 'الفتحة الصقلية',
      pre: ['e4', 'c5'],
      advice: 'الصقلية أحر فتحة في القايمة: الأسود بياخد مبادرة على الجناح الملكي. العب Nf3 وd4 وطوّل قطعك الأول، وحافظ على وزيرك بعيد عن خطوط الهجوم.'
    },
    {
      key: 'french', id: 'french', name: 'الفتحة الفرنسية',
      pre: ['e4', 'e6'],
      advice: 'الفرنسية بتقفل الوسط، فخطرك كله على الجناح الملكي: e5 وNf3 وBd3 وطوّل قطعك. ولو لعبتها بالأسود، طلّع فيل c8 بره السلسلة قبل ما تقفل نفسك.'
    },
    {
      key: 'caro-kann', id: 'caro-kann', name: 'الفتحة الكارو-كان',
      pre: ['e4', 'c6'],
      advice: 'الكارو-كان بيسيب فيلك الفاتح محبوس لو سبت c8 مقفول. طلّعه بدري، وماتستعجلش على e5 قبل ما تطوّر باقي قطعك.'
    },
    {
      key: 'queens-gambit', id: 'queens-gambit', name: 'جامبت الوزير',
      pre: ['d4', 'd5', 'c4'],
      advice: 'جامبت الوزير مش تضحية: لو الأسود أخد بيدق c4، رجّعه بـ e3 وBxc4 وماتحاولش تحتفظ بيه. اللي بيتمسك بالبيدق بيخسر تطوير.'
    },
    {
      key: 'kings-indian', id: 'kings-indian', name: 'الفتحة الهندية الملكية',
      pre: ['d4', 'Nf6', 'c4', 'g6'],
      noD5: true,
      advice: 'الهندية الملكية بتدي الأسود هجوم على الجناح الملكي: سدّ الوسط بـ e4 وd5، وخلّي عينك على e5 وf5، وماتفتحش الجناح الملكي قبل ما تطوّر.'
    },
    {
      key: 'london', id: 'london', name: 'الفتحة اللندنية',
      london: true,
      advice: 'اللندنية بتشتغل بالتركيبة الثابتة: d4 وNf3 وBf4 وe3 وBd3 وكاستل. لو خرجت عن الترتيب من غير سبب، بتبقى قطعك واقفة بلا خطة.'
    },
    /* الباقي: أسماء عامة، مش فتحات من القسم */
    {
      key: 'open-e5', id: '', name: 'لعبة مفتوحة (e4 e5)',
      pre: ['e4', 'e5'],
      advice: 'في e4 e5 المكسب كله في التطوير: طلّع الحصنة والفيلة وكاستل قبل أي هجوم، وماتحركش نفس القطعة مرتين في الفتحة.'
    },
    {
      key: 'e4-other', id: '', name: 'بدايات e4 التانية',
      pre: ['e4'],
      advice: 'بدايات e4 كتير ومختلفة، واللي بيجمعها إنك لازم تطلع قطعك بسرعة. اختار فتحة واحدة من القسم والعبها 5 مباريات ورا بعض لحد ما تحفظها.'
    },
    {
      key: 'd4-other', id: '', name: 'بدايات d4 التانية',
      pre: ['d4'],
      advice: 'بدايات d4 محتاجة تحكم في الوسط: d4 وc4 وNf3 الأول، وبعدها حدد هجومك على أي جناح. اللعب من غير خطة بيسيب قطعك واقفة.'
    },
    {
      key: 'english', id: '', name: 'البداية الإنجليزية',
      pre: ['c4'],
      advice: 'الإنجليزية بتتحول لوسط مغلق غالبًا: طلّع الفيل على g2 وحصانك على c3، وبعدها ادفع بيدقك d4 في الوقت المناسب.'
    },
    {
      key: 'reti', id: '', name: 'بداية ريتي',
      pre: ['Nf3'],
      advice: 'ريتي بداية هادية: Nf3 وبعدها c4 وg3 وفيل على g2. من غير d4 بدري بتسيب الوسط للخصم، فخد بالك من ده.'
    },
    {
      key: 'other', id: '', name: 'بدايات تانية',
      pre: [],
      advice: 'البدايات دي مش من الجدول اللي عندي، فمش أقدر أحكم عليها بدقة. اختار فتحة واحدة من قسم «الفتحات» وابدأ بيها كل مباراة فترة، والفرق هيبان في النتيجة.'
    }
  ];

  /* ---------------- قراءة المباريات ---------------- */
  function storeArr(k) {
    try {
      var v = window.Store ? Store.get(k) : null;
      return Array.isArray(v) ? v : [];
    } catch (e) { return []; }
  }

  function startsStandard(rec) {
    var f = rec && rec.startFen;
    if (!f) return true;
    var head = String(f).trim().split(/\s+/).slice(0, 2).join(' ');
    return head === STD_HEAD;
  }

  /* أول 8 نقلات بالـ SAN من سجل المباراة نفسه */
  function sansOf(rec) {
    var out = [];
    var mv = rec && rec.moves;
    if (!Array.isArray(mv) || !mv.length || !window.Chess) return out;
    var c;
    try { c = new Chess(); } catch (e) { return out; }
    for (var i = 0; i < Math.min(MAX_PLIES, mv.length); i++) {
      var m = mv[i];
      if (!m || !m[0] || !m[1]) break;
      try {
        var res = c.move({ from: m[0], to: m[1], promotion: m[2] || 'q' });
        if (!res) break;
        out.push(res.san);
      } catch (e) { break; }
    }
    return out;
  }

  function matches(rule, sans) {
    if (rule.london) {
      if (!sans.length || sans[0] !== 'd4') return false;
      var first = sans.slice(0, 7);
      if (first.indexOf('c4') !== -1) return false;
      return first.indexOf('Bf4') !== -1;
    }
    if (rule.noD5 && sans.slice(0, 6).indexOf('d5') !== -1) return false;
    var pre = rule.pre || [];
    if (!pre.length) return true;
    for (var i = 0; i < pre.length; i++) if (sans[i] !== pre[i]) return false;
    return true;
  }

  function classify(rec) {
    var sans = sansOf(rec);
    if (!sans.length) return null;
    for (var i = 0; i < RULES.length; i++) if (matches(RULES[i], sans)) return RULES[i];
    return RULES[RULES.length - 1];
  }

  /* نتيجة المباراة: win / draw / loss */
  function resOf(rec) {
    if (window.History && History.resultKey) {
      var k = History.resultKey(rec && rec.outcome);
      return k === 'lose' ? 'loss' : k;
    }
    var o = rec && rec.outcome;
    if (o === 'win' || o === 'white') return 'win';
    if (o === 'loss' || o === 'black') return 'loss';
    return 'draw';
  }

  /* تقدم قسم «الفتحات» نفسه (مفتاحه الخاص) — للعرض بس */
  function openingsDone() {
    var total = (window.Openings && Openings.list) ? Openings.list.length : 0;
    var done = 0;
    try {
      var raw = localStorage.getItem('shab7maser_openings_v1');
      var d = raw ? JSON.parse(raw) : null;
      if (d && d.done && typeof d.done === 'object') {
        Object.keys(d.done).forEach(function (k) { if (d.done[k]) done++; });
      }
    } catch (e) {}
    return { done: done, total: total };
  }

  /* ---------------- الحساب ---------------- */
  function collect() {
    var list = storeArr('history');
    var map = {}, order = [];
    var games = 0, wins = 0, draws = 0, losses = 0, skipped = 0;

    list.forEach(function (rec) {
      if (!rec || typeof rec !== 'object') return;
      /* ملف مستورد من غير ما يكون هو اللي بيلعب: مش مباراة ليه */
      if (rec.imported && !rec.me) return;
      if (!startsStandard(rec)) { skipped++; return; }
      var rule = classify(rec);
      if (!rule) { skipped++; return; }

      var res = resOf(rec);
      var b = map[rule.key];
      if (!b) {
        b = map[rule.key] = {
          key: rule.key, id: rule.id || '', name: rule.name, advice: rule.advice,
          games: 0, wins: 0, draws: 0, losses: 0, last: 0, score: 0, scorePct: 0
        };
        order.push(b);
      }
      b.games++;
      if (res === 'win') b.wins++;
      else if (res === 'loss') b.losses++;
      else b.draws++;
      b.last = Math.max(b.last, typeof rec.ts === 'number' ? rec.ts : 0);

      games++;
      if (res === 'win') wins++;
      else if (res === 'loss') losses++;
      else draws++;
    });

    order.forEach(function (b) {
      b.score = b.wins + b.draws / 2;
      b.scorePct = b.games ? Math.round(b.score * 100 / b.games) : 0;
      b.wPct = b.games ? (b.wins * 100 / b.games) : 0;
      b.dPct = b.games ? (b.draws * 100 / b.games) : 0;
      b.lPct = b.games ? (b.losses * 100 / b.games) : 0;
    });

    order.sort(function (a, b) {
      if (b.games !== a.games) return b.games - a.games;
      if (b.scorePct !== a.scorePct) return b.scorePct - a.scorePct;
      return a.name.localeCompare(b.name);
    });

    /* أفضل/أضعف فتحة: لازم مباراتين على الأقل عشان الرقم يعني حاجة */
    var qualified = order.filter(function (b) { return b.games >= 2; });
    var pool = qualified.length ? qualified : order.slice();
    var best = null, worst = null;
    pool.forEach(function (b) {
      if (!best || b.scorePct > best.scorePct || (b.scorePct === best.scorePct && b.games > best.games)) best = b;
      if (!worst || b.scorePct < worst.scorePct || (b.scorePct === worst.scorePct && b.games > worst.games)) worst = b;
    });
    if (best && worst && best.key === worst.key) worst = null;
    if (order.length < 2) { best = order[0] || null; worst = null; }

    var opened = openingsDone();
    return {
      games: games, wins: wins, draws: draws, losses: losses, skipped: skipped,
      total: list.length,
      scorePct: games ? Math.round((wins + draws / 2) * 100 / games) : 0,
      buckets: order, best: best, worst: worst,
      qualified: qualified.length, opened: opened
    };
  }

  /* ---------------- الرسم ---------------- */
  function scoreClass(v) { return v >= 60 ? 'ok' : (v <= 40 ? 'bad' : ''); }

  function kpi(lab, val, note, cls, isName) {
    return '<div class="ops-kpi' + (cls ? ' ' + cls : '') + '">' +
      '<span class="ops-kpi-lab">' + esc(lab) + '</span>' +
      '<span class="ops-kpi-val' + (isName ? ' name' : '') + '">' + esc(val) + '</span>' +
      (note ? '<span class="ops-kpi-note">' + esc(note) + '</span>' : '') + '</div>';
  }

  function bar(b) {
    function w(v) { return Math.max(0, Math.min(100, v)).toFixed(1) + '%'; }
    var segs = '';
    if (b.wins) segs += '<i class="w" style="width:' + w(b.wPct) + '"></i>';
    if (b.draws) segs += '<i class="d" style="width:' + w(b.dPct) + '"></i>';
    if (b.losses) segs += '<i class="l" style="width:' + w(b.lPct) + '"></i>';
    return '<div class="ops-bar" role="img" aria-label="' +
      esc('فوز ' + num(b.wins) + '، تعادل ' + num(b.draws) + '، خسارة ' + num(b.losses)) + '">' + segs + '</div>';
  }

  function row(b, i, best, worst) {
    var isBest = best && best.key === b.key;
    var isWorst = worst && worst.key === b.key;
    var cls = 'ops-row' + (isBest ? ' best' : '') + (isWorst ? ' worst' : '');
    var tag = isBest ? '<span class="ops-tag best">أقوى</span>'
      : isWorst ? '<span class="ops-tag worst">أضعف</span>' : '';
    var el = h('<article class="' + cls + '">' +
      '<div class="ops-row-top">' +
      '<span class="ops-rank">' + num(i + 1) + '</span>' +
      '<span class="ops-name">' + esc(b.name) + '</span>' + tag +
      '<span class="ops-score ' + scoreClass(b.scorePct) + '">' + esc(pct(b.scorePct)) + '</span>' +
      '</div>' +
      bar(b) +
      '<div class="ops-row-bot">' +
      '<span class="ops-rec"><b>' + esc(gameWord(b.games)) + '</b> · ' +
      num(b.wins) + ' ف · ' + num(b.draws) + ' ت · ' + num(b.losses) + ' خ</span>' +
      (b.last ? '<span class="ops-sep">•</span><span class="ops-last">آخر مباراة ' + esc(shortDate(b.last)) + '</span>' : '') +
      (b.id ? '<button class="btn ghost" data-ops="' + esc(b.id) + '">الفتحة</button>' : '') +
      '</div></article>');
    var btn = el.querySelector('[data-ops]');
    if (btn) btn.addEventListener('click', function () {
      click();
      go('#/openings/' + btn.getAttribute('data-ops'));
    });
    return el;
  }

  function adviceCard(d) {
    var b = d.worst;
    if (!b) return null;
    var el = h('<section class="ops-card ops-advice">' +
      '<div class="ops-card-head"><div><b>نصيحة للفتحة الأضعف</b>' +
      '<span class="ops-card-sub">من أرقام مبارياتك، مش من مجاملة</span></div></div>' +
      '<div class="ops-advice-top">' +
      '<span class="ops-advice-ico">✎</span>' +
      '<span class="ops-advice-name">' + esc(b.name) + '</span>' +
      '<span class="ops-advice-meta">' + esc(pct(b.scorePct) + ' في ' + gameWord(b.games) +
        ' · ' + num(b.wins) + ' ف / ' + num(b.draws) + ' ت / ' + num(b.losses) + ' خ') + '</span>' +
      '</div>' +
      '<p>' + esc(b.advice) + '</p>' +
      '<div class="ops-acts">' +
      (b.id ? '<button class="btn primary" data-adv-go="' + esc(b.id) + '">ذاكر الفتحة دي</button>' : '') +
      '<button class="btn ghost" data-go="#/play">العب مباراة بيها</button>' +
      '</div></section>');
    var advGo = el.querySelector('[data-adv-go]');
    if (advGo) advGo.addEventListener('click', function () {
      click();
      go('#/openings/' + advGo.getAttribute('data-adv-go'));
    });
    el.querySelectorAll('[data-go]').forEach(function (btn) {
      btn.addEventListener('click', function () { click(); go(btn.getAttribute('data-go')); });
    });
    return el;
  }

  function renderEmpty(d) {
    var el = h('<div class="page ops-page">' +
      '<section class="ops-head">' +
      '<h1>أداؤك في الفتحات</h1>' +
      '<p class="ops-sub">كل فتحة لعبتها، كام مباراة، وكسبت فيها قد إيه.</p>' +
      '</section>' +
      '<section class="ops-card ops-empty">' +
      '<span class="ops-empty-ico">♟</span>' +
      '<b>لسه مفيش مباريات أقدر أحللها</b>' +
      '<p>الصفحة دي بتقرا المباريات اللي خلصتها والمحفوظة على الجهاز، وبتصنّف كل واحدة بالفتحة اللي اتلعبت. العب مباراة أو اتنين مع البوت وارجع.</p>' +
      '<div class="ops-acts">' +
      '<button class="btn primary" data-go="#/play">العب مع بوت</button>' +
      '<button class="btn ghost" data-go="#/openings">قسم الفتحات</button>' +
      '</div></section>' +
      '<p class="ops-foot">الحساب من اللي متسجل على الجهاز ده بس، ومفيش حاجة بتتبعت منه.</p>' +
      '</div>');
    el.querySelectorAll('[data-go]').forEach(function (btn) {
      btn.addEventListener('click', function () { click(); go(btn.getAttribute('data-go')); });
    });
    return el;
  }

  function render() {
    var d = collect();
    if (!d.games) return renderEmpty(d);

    var bestNote = d.best ? (pct(d.best.scorePct) + ' في ' + gameWord(d.best.games)) : '';
    var worstNote = d.worst ? (pct(d.worst.scorePct) + ' في ' + gameWord(d.worst.games)) : 'لسه مفيش أرقام كفاية';

    var el = h('<div class="page ops-page">' +
      '<section class="ops-head">' +
      '<h1>أداؤك في الفتحات</h1>' +
      '<p class="ops-sub">كل فتحة لعبتها، كام مباراة، ونقطك فيها (فوز = 1، تعادل = ½). الصفحة بتقرا مبارياتك المحفوظة على الجهاز.</p>' +
      '<div class="ops-pills">' +
      '<span class="ops-pill">' + esc(gameWord(d.games) + ' محسوبة') + '</span>' +
      '<span class="ops-pill">' + esc(num(d.buckets.length) + ' فتحة جربتها') + '</span>' +
      '<span class="ops-pill ok">' + esc('نقطك ' + pct(d.scorePct)) + '</span>' +
      (d.opened.total ? '<span class="ops-pill">' + esc('قسم الفتحات: ' + num(d.opened.done) + ' من ' + num(d.opened.total)) + '</span>' : '') +
      '</div></section>' +

      '<section class="ops-sum">' +
      kpi('مباريات محسوبة', num(d.games), 'من ' + num(d.total) + ' في السجل') +
      kpi('نقطك في الفتحات', pct(d.scorePct), num(d.wins) + ' ف · ' + num(d.draws) + ' ت · ' + num(d.losses) + ' خ', scoreClass(d.scorePct)) +
      kpi('أقوى فتحة', d.best ? d.best.name : '—', bestNote, 'ok', true) +
      kpi('أضعف فتحة', d.worst ? d.worst.name : '—', worstNote, d.worst ? 'bad' : '', true) +
      '</section>' +

      '<section class="ops-card">' +
      '<div class="ops-card-head"><div><b>الفتحات بالتفصيل</b>' +
      '<span class="ops-card-sub">مرتبة بالأكتر لعبًا</span></div>' +
      '<span class="ops-legend"><i class="lg w"></i> فوز <i class="lg d"></i> تعادل <i class="lg l"></i> خسارة</span></div>' +
      '<div class="ops-list" id="opsList"></div>' +
      '</section>' +
      '</div>');

    var list = el.querySelector('#opsList');
    d.buckets.forEach(function (b, i) { list.appendChild(row(b, i, d.best, d.worst)); });

    var adv = adviceCard(d);
    if (adv) el.insertBefore(adv, el.querySelector('.ops-card'));

    var note = h('<section class="ops-card">' +
      '<p class="ops-note"><b>التصنيف تقريبي.</b> السجل مش بيحفظ اسم الفتحة، فأنا بحددها من أول نقلات المباراة بجدول صغير لأشهر الفتحات. ' +
      'يعني ممكن فتحة قريبة تتحسب مع التانية، والبدايات اللي مش في الجدول بتتجمع في «بدايات تانية». ' +
      (d.skipped ? ('و' + esc(num(d.skipped) + ' مباراة مستبعدة') + ' لأنها بدأت من وضع مش ابتدائي (مراحل) أو من غير نقلات كفاية. ') : '') +
      'الحساب من اللي متسجل على الجهاز ده بس، ومفيش حاجة بتتبعت منه.</p></section>');
    el.appendChild(note);

    return el;
  }

  /* ---------------- التوصيل بالموقع ---------------- */
  function routeName() { return (location.hash || '#/home').replace(/^#\/?/, '').split('/')[0]; }

  function mount() {
    var v = view();
    if (!v) return;
    v.innerHTML = '';
    try {
      v.appendChild(render());
    } catch (e) {
      if (window.console) console.error('opstats', e);
      v.innerHTML = '<div class="page ops-page"><p class="ops-foot">مش عارف أقرا مبارياتك دلوقتي. جرّب تحديث الصفحة.</p></div>';
    }
  }

  function injectNav() {
    var nav = document.getElementById('mainNav');
    if (!nav || nav.querySelector('[data-ops-nav]')) return;
    var b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('data-ops-nav', '1');
    b.textContent = 'فتحاتك';
    b.addEventListener('click', function () { click(); go('#/opstats'); });
    nav.appendChild(b);
  }
  function syncNav() {
    var b = document.querySelector('[data-ops-nav]');
    if (!b) return;
    var on = routeName() === 'opstats';
    b.classList.toggle('active', on);
    if (on) { try { b.scrollIntoView({ block: 'nearest', inline: 'center' }); } catch (e) {} }
  }

  var OpStats = {
    owns: function (name) { return name === 'opstats'; },
    render: render,
    data: collect,
    rules: RULES
  };
  window.OpStats = OpStats;

  function boot() {
    injectNav();
    syncNav();
    if (window.App && App.render && !App._opPatched) {
      App._opPatched = true;
      var origRender = App.render;
      App.render = function () {
        origRender.apply(App, arguments);
        if (routeName() === 'opstats') {
          try { mount(); } catch (e) { if (window.console) console.error('opstats', e); }
        }
        try { injectNav(); syncNav(); } catch (e) {}
      };
    }
  }

  function bootOnce() {
    boot();
    /* أول تحميل على #/opstats: App.render اتنفذ قبل التوصيل، فنرسم هنا */
    if (routeName() === 'opstats') {
      try { mount(); } catch (e) { if (window.console) console.error('opstats', e); }
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bootOnce);
  else bootOnce();
  window.addEventListener('hashchange', function () { injectNav(); syncNav(); });
})();
