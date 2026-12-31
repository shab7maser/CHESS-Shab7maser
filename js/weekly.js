/* «تقرير أسبوعي» — صفحة #/weekly: مبارياتك في آخر 7 أو 30 يوم، نسبة الفوز،
   أكتر افتتاحية بتلعبها، أكتر 3 أخطاء بتتكرر، نصيحة واحدة، ورسم للنقط.
   التقرير بيتقري من اللي متسجل على الجهاز بس: السجل (history) وتحليل كل
   مباراة (analysis) وحركة النقط (pointsLog). وفيه زرارين: طباعة (PDF من
   المتصفح) وتنزيل ملف HTML مستقل بيفتح على أي جهاز.

   الملف مستقل: بيحط صفحته وزرّه في الشريط وبياخد كارت في الرئيسية، من غير
   ما يلمس أي ملف لعب. */
(function () {
  'use strict';

  var DAY = 86400000;
  var START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
  var RANGE_KEY = 'weeklyRange';          // 7 أو 30 — محفوظ في Store
  var AR_MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
    'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  var EN_MONTHS = ['January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'];
  var AR_WD_SHORT = ['حد', 'اتن', 'تلا', 'أرب', 'خمي', 'جمع', 'سبت'];
  var EN_WD_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var AR_WD_FULL = ['الأحد', 'الاتنين', 'التلات', 'الأربع', 'الخميس', 'الجمعة', 'السبت'];
  var EN_WD_FULL = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  /* the three tables read in the page language, so a weekly report never mixes
     an Arabic month into an English sentence */
  function isArWeek() {
    try { return String(window.I18N && I18N.getLang ? I18N.getLang() : 'ar').indexOf('ar') === 0; } catch (e) { return true; }
  }
  function langTable(ar, en) {
    if (typeof Proxy === 'function') {
      return new Proxy({}, { get: function (t, k) { var a = isArWeek() ? ar : en; return a[k]; } });
    }
    return ar;
  }
  var MONTHS = langTable(AR_MONTHS, EN_MONTHS);
  var WD_SHORT = langTable(AR_WD_SHORT, EN_WD_SHORT);
  var WD_FULL = langTable(AR_WD_FULL, EN_WD_FULL);

  /* ---------------- أدوات صغيرة ---------------- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function h(html) {
    var d = document.createElement('div');
    d.innerHTML = String(html).trim();
    return d.firstElementChild;
  }
  function click() { if (window.Sound) { try { window.Sound.click(); } catch (e) {} } }
  function toast(m) { if (window.App && App.toast) { try { App.toast(m); } catch (e) {} } }
  function go(hash) { if (window.App && App.go) App.go(hash); }
  function num(n) { return String(Math.round(n || 0)); }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function storeGet(k, d) {
    try {
      var v = window.Store ? Store.get(k) : null;
      return (v === undefined || v === null) ? d : v;
    } catch (e) { return d; }
  }
  /* جمع عربي سليم: 1 / 2 / 3-10 / 11+ */
  function gameWord(n) {
    n = Math.round(n || 0);
    if (n === 1) return 'مباراة واحدة';
    if (n === 2) return 'مباراتين';
    if (n >= 3 && n <= 10) return num(n) + ' مباريات';
    return num(n) + ' مباراة';
  }
  function timeWord(n) {
    n = Math.round(n || 0);
    if (n === 1) return 'مرة واحدة';
    if (n === 2) return 'مرتين';
    if (n >= 3 && n <= 10) return num(n) + ' مرات';
    return num(n) + ' مرة';
  }
  function lang() {
    try {
      var l = window.I18N && I18N.getLang ? I18N.getLang() : 'ar';
      return l === 'en' ? 'en' : (l === 'eg' ? 'eg' : 'ar');
    } catch (e) { return 'ar'; }
  }
  function triple(t) {
    if (t == null) return '';
    if (typeof t === 'string') return t;
    var i = lang() === 'en' ? 2 : (lang() === 'eg' ? 1 : 0);
    return t[i] || t[0] || '';
  }

  /* ---------------- المدى ---------------- */
  function rangeDays() {
    var v = Number(storeGet(RANGE_KEY, 7));
    return v === 30 ? 30 : 7;
  }
  function setRange(v) {
    v = v === 30 ? 30 : 7;
    try { Store.set(RANGE_KEY, v); } catch (e) {}
  }
  function dayKey(d) { return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
  function dayList(days) {
    var now = new Date();
    var out = [];
    for (var i = days - 1; i >= 0; i--) {
      var d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
      out.push({ date: d, key: dayKey(d), start: d.getTime(), wd: d.getDay(), today: i === 0 });
    }
    return out;
  }
  function dateText(d) {
    return d.getDate() + ' ' + MONTHS[d.getMonth()] + ' ' + d.getFullYear();
  }
  function shortDate(d) { return pad2(d.getDate()) + '/' + pad2(d.getMonth() + 1); }
  function rangeText(days) {
    var list = dayList(days);
    var a = list[0].date, b = list[list.length - 1].date;
    if (a.getMonth() === b.getMonth()) {
      return a.getDate() + ' – ' + b.getDate() + ' ' + MONTHS[b.getMonth()] + ' ' + b.getFullYear();
    }
    return a.getDate() + ' ' + MONTHS[a.getMonth()] + ' – ' + b.getDate() + ' ' + MONTHS[b.getMonth()] + ' ' + b.getFullYear();
  }

  /* ---------------- المباريات ---------------- */
  /* مبارياتي أنا: البوت والمراحل والأونلاين (وملف مستورد فيه اسمي).
     مباريات نفس الجهاز مش داخلة لأن مفيش «أنا» فيها. */
  function myGames() {
    var list = [];
    try { list = window.History ? History.all() : []; } catch (e) { list = []; }
    if (!Array.isArray(list)) return [];
    return list.filter(function (r) {
      if (!r || typeof r !== 'object') return false;
      if (r.mode === 'local') return false;
      if (r.mode === 'imported' && !r.me) return false;
      return true;
    });
  }
  function resOf(rec) {
    var o = rec && rec.outcome;
    if (o === 'win' || o === 'white') return 'w';
    if (o === 'loss' || o === 'black') return 'l';
    return 'd';
  }
  /* لون كل نقلة في مباراة محفوظة (بنعيد اللعب عشان نعرف مين لعب إيه) */
  function plyInfo(rec) {
    var c = null;
    try {
      c = new Chess();
      c.load(rec.startFen || START_FEN);
    } catch (e) {
      try { c = new Chess(); c.load(START_FEN); } catch (e2) { return null; }
    }
    var mv = rec.moves || [], out = [];
    for (var i = 0; i < mv.length; i++) {
      var m = null;
      try { m = c.move({ from: mv[i][0], to: mv[i][1], promotion: mv[i][2] || 'q' }); }
      catch (e3) { m = null; }
      out.push(m ? { color: m.color, san: m.san } : null);
    }
    return out;
  }

  /* ---------------- الافتتاحية ---------------- */
  function openingLine(sans) {
    var out = [];
    for (var i = 0; i < Math.min(4, sans.length); i++) {
      if (!sans[i]) break;
      out.push(sans[i].san);
    }
    return out.join(' ');
  }
  function openingName(line) {
    var moves = String(line || '').split(' ').filter(Boolean);
    if (!moves.length) return null;
    var list = (window.Openings && Openings.list) ? Openings.list : [];
    var best = null;
    for (var i = 0; i < list.length; i++) {
      var o = list[i];
      var om = (o.moves || []).map(function (x) { return x.san; });
      var k = 0;
      while (k < om.length && k < moves.length && om[k] === moves[k]) k++;
      if (k >= 2 && (!best || k > best.k)) best = { k: k, o: o };
    }
    if (!best) return null;
    return triple(best.o.name);
  }
  function openingData(games, pliesOf) {
    var map = {}, order = [];
    games.forEach(function (rec) {
      var info = pliesOf(rec);
      if (!info || !info.length) return;
      var line = openingLine(info);
      if (!line) return;
      if (!map[line]) { map[line] = { line: line, n: 0, w: 0, l: 0, d: 0, white: 0, black: 0 }; order.push(line); }
      var e = map[line];
      e.n++;
      var res = resOf(rec);
      if (res === 'w') e.w++; else if (res === 'l') e.l++; else e.d++;
      if (rec.playerColor === 'b') e.black++; else e.white++;
    });
    var list = order.map(function (k) {
      var e = map[k];
      e.name = openingName(e.line) || e.line;
      e.named = !!openingName(e.line);
      e.rate = e.n ? Math.round(e.w * 100 / e.n) : 0;
      e.side = e.black > e.white ? 'black' : 'white';
      return e;
    });
    list.sort(function (a, b) { return b.n - a.n || b.w - a.w; });
    return { list: list, top: list[0] || null, second: list[1] || null };
  }

  /* ---------------- النقط ---------------- */
  function pointsData(days) {
    var cur = 1000;
    try { cur = window.Points ? Points.get() : Number(storeGet('points', 1000)); }
    catch (e) { cur = Number(storeGet('points', 1000)); }
    if (!isFinite(cur)) cur = 1000;
    var start = window.Points ? Points.START : 1000;

    var log = storeGet('pointsLog', []);
    if (!Array.isArray(log)) log = [];
    log = log.filter(function (x) { return x && typeof x.ts === 'number' && typeof x.v === 'number'; })
      .sort(function (a, b) { return a.ts - b.ts; });

    var list = dayList(days);
    var from = list[0].start;
    var before = null, inside = null, perDay = {};
    log.forEach(function (x) {
      if (x.ts < from) { before = x.v; return; }
      if (inside === null) inside = x.v;
      perDay[dayKey(new Date(x.ts))] = x.v;
    });
    var base;
    if (before !== null) base = before;
    else if (inside !== null) base = inside;
    else base = start;

    var series = [], carry = base, moved = false;
    list.forEach(function (d) {
      if (typeof perDay[d.key] === 'number') { carry = perDay[d.key]; moved = true; }
      series.push({ v: carry, key: d.key, wd: d.wd, date: d.date });
    });
    var min = Infinity, max = -Infinity;
    series.forEach(function (p) { if (p.v < min) min = p.v; if (p.v > max) max = p.v; });
    if (!series.length) { min = cur; max = cur; }
    return {
      now: cur, base: base, delta: cur - base, series: series,
      min: min, max: max, moved: moved || !!log.length
    };
  }

  /* ---------------- الأخطاء المتكررة ---------------- */
  /* بنقرا من تحليل كل مباراة: نوع الغلطة اللي التحليل سجّلها على نقلاتي أنا
     (قطعة سايبة / أكل ضايع / تبادل خسران) وكمان الغلطات الكبيرة والمتوسطة. */
  function mistakesData(games, pliesOf) {
    var o = {
      analyzed: 0, hang: 0, miss: 0, lose: 0, blunder: 0, mistake: 0, inacc: 0,
      gHang: 0, gBlunder: 0, timeLoss: 0, earlyMate: 0, accSum: 0, accN: 0, acc: null
    };
    games.forEach(function (rec) {
      var res = resOf(rec);
      var plies = (rec.moves || []).length;
      if (res === 'l' && rec.reason === 'timeout') o.timeLoss++;
      if (res === 'l' && rec.reason === 'checkmate' && plies <= 40) o.earlyMate++;
      var a = rec.analysis;
      /* نسخة التحليل لازم تكون اللي الموقع بيفهمها (v1..v3) */
      if (!a || typeof a.v !== 'number' || a.v < 1 || a.v > 3) return;
      if (!a.m || !a.m.length) return;
      var info = pliesOf(rec);
      if (!info) return;
      var me = (a.sum && a.sum.me) || (rec.playerColor === 'b' ? 'b' : 'w');
      o.analyzed++;
      var acc = a.acc ? a.acc[me] : null;
      if (typeof acc === 'number') { o.accSum += acc; o.accN++; }
      var hadHang = false, hadBlunder = false;
      for (var i = 0; i < a.m.length && i < info.length; i++) {
        if (!info[i] || info[i].color !== me) continue;
        var row = a.m[i];
        if (!row || !row.k) continue;
        if (row.k === 'b') { o.blunder++; hadBlunder = true; }
        else if (row.k === 'm') o.mistake++;
        else if (row.k === 'i') o.inacc++;
        if (row.f === 'hang') { o.hang++; hadHang = true; }
        else if (row.f === 'misscapture') o.miss++;
        else if (row.f === 'lose') o.lose++;
      }
      if (hadHang) o.gHang++;
      if (hadBlunder) o.gBlunder++;
    });
    o.acc = o.accN ? Math.round(o.accSum / o.accN) : null;
    return o;
  }

  function mistakeList(o) {
    var out = [];
    /* الترتيب مش بعدد المرات بس: الغلطة اللي ليها سبب واضح (قطعة سايبة،
       أكل ضايع، تبادل خسران) أهم من تصنيف عام زي «غلطة متوسطة»، عشان
       الاتنين مش بيتكرروا على نفس النقلة في القايمة. */
    function add(key, n, rank, label, note) {
      if (n > 0) out.push({ key: key, n: n, rank: rank, label: label, note: note });
    }
    add('hang', o.hang, 0, 'قطعة سبتها من غير حماية',
      'نقلة سبت فيها قطعة في مرمى الخصم ومفيش حاجة بتحميها.');
    add('miss', o.miss, 0, 'فرصة أكل مجانية ضاعت',
      'كان فيه أكل مضمون على الرقعة ومشوفتهوش.');
    add('lose', o.lose, 0, 'تبادل خسران',
      'خدت قطعة أرخص بقطعة أغلى منك.');
    add('timeout', o.timeLoss, 1, 'خسارة على الوقت',
      'الوقت خلص قبل ما المباراة تخلص.');
    add('earlyMate', o.earlyMate, 1, 'كش مات بدري',
      'خسرت بكش مات في أول 20 نقلة.');
    add('blunder', o.blunder, 2, 'غلطة فادحة',
      'نقلة ضيّعت أكتر من 20٪ من فرصك في الفوز.');
    add('mistake', o.mistake, 2, 'غلطة متوسطة',
      'نقلة ضيّعت من 10 لـ20٪ من فرصك.');
    /* لو فيه غلطة بسبب واضح (قطعة سايبة / أكل ضايع / تبادل خسران) منعرضش
       التصنيف العام (غلطة متوسطة أو فادحة) جنبها، عشان القايمة متبقاش
       بتعد النقلة الواحدة مرتين. الترتيب بعدد المرات. */
    var hasSpecific = false;
    out.forEach(function (x) { if (x.rank === 0) hasSpecific = true; });
    if (hasSpecific) out = out.filter(function (x) { return x.rank !== 2; });
    out.sort(function (a, b) { return (b.n - a.n) || (a.rank - b.rank); });
    return out;
  }

  /* ---------------- النصيحة الواحدة ---------------- */
  /* نصيحة واحدة بس، مربوطة بأكتر حاجة متكررة في أرقامك، ومعاها هدف يتقاس. */
  function tipOf(d) {
    var top = d.mistakes[0];
    var o = d.mist;
    if (!d.games) {
      return {
        text: 'العب مباراة واحدة كل يوم بدل خمسة كل أسبوع. مباراة قصيرة كل يوم بتخلي التحليل يشتغل ويوريك غلطة واحدة تصلحها، وده أسرع طريق للنقط.',
        goal: 'الهدف: 5 مباريات في 7 أيام، ومش مهم تكسبهم كلهم.',
        why: 'مفيش مباريات في الفترة دي، فمفيش أرقام أتكلم عنها.'
      };
    }
    if (!top && !o.analyzed) {
      return {
        text: 'خُد أي مباراة من سجلك واضغط «حلّل» مرة واحدة. التحليل بيسجّل كل نقلة غلط ونوعها، وبعدها التقرير ده هيقولك بالظبط إيه اللي بيتكرر عندك.',
        goal: 'الهدف: حلّل 3 مباريات من اللي لعبتهم في الفترة دي.',
        why: 'في ' + gameWord(d.games) + ' في الفترة، ومفيش ولا واحدة محللة.'
      };
    }
    if (top && top.key === 'hang') {
      return {
        text: 'أكتر حاجة بتتكرر عندك: بتسيب قطعة من غير حماية. قبل كل نقلة، ابص على قطعك انت الأول: أي قطعة واقفة في مرمى الخصم ومش محمية، حرّكها أو حميها. مفيش هجوم بينجح وقطعة سايبة وراك.',
        goal: 'الهدف: مباراتين ورا بعض من غير ولا قطعة سايبة من غير حماية.',
        why: 'التحليل لقى ' + timeWord(o.hang) + ' في ' + gameWord(o.analyzed) + ' محللة.'
      };
    }
    if (top && top.key === 'miss') {
      return {
        text: 'بتسيّب أكل مجاني على الرقعة. بعد كل نقلة للخصم، بصّ على كل قطعة ليه مش محمية: لو تقدر تاخدها ببلاش، خدها. الأكل المجاني بيحوّل مباراة خاسرة لمكسب.',
        goal: 'الهدف: في كل مباراة، قبل ما تلعب، شوف لو فيه أكل مجاني واحد على الأقل.',
        why: 'التحليل لقى ' + timeWord(o.miss) + ' في ' + gameWord(o.analyzed) + ' محللة.'
      };
    }
    if (top && top.key === 'timeout') {
      return {
        text: 'الوقت بيكسبك مباريات بتخسرها. من النقلة 20، خُد 3 ثواني بالكتير في كل نقلة، وسيب وقت للآخر: النقلات الأخيرة هي اللي بتتحسم فيها المباريات.',
        goal: 'الهدف: مباراة كاملة تخلصها وعندك وقت على الساعة.',
        why: 'خسرت ' + timeWord(o.timeLoss) + ' على الوقت في الفترة دي.'
      };
    }
    if (top && top.key === 'lose') {
      return {
        text: 'بتعمل تبادلات خسرانة. قبل أي تبادل، احسب اللي هيفضل على الرقعة بعد التبادل مش اللي هتاخده: لو هتاخد حصان وتخسر فيل، ده مش مكسب.',
        goal: 'الهدف: مباراتين من غير تبادل خسران.',
        why: 'التحليل لقى ' + timeWord(o.lose) + ' في ' + gameWord(o.analyzed) + ' محللة.'
      };
    }
    if (top && top.key === 'blunder') {
      return {
        text: 'الغلطات الفادحة بتيجي في النقلات اللي بتبان كسبانة. لما تلاقي نقلة شكلها هتاخد حاجة ببلاش، استنى ثانية واسأل: إيه اللي الخصم هيرد بيه؟',
        goal: 'الهدف: صفر غلطة فادحة في مباراة واحدة.',
        why: 'التحليل لقى ' + timeWord(o.blunder) + ' في ' + gameWord(o.analyzed) + ' محللة.'
      };
    }
    if (top && top.key === 'earlyMate') {
      return {
        text: 'بتتكش مات بدري. أول 10 نقلات: طلّع حصانين وفيلين، وقلّع (O-O) قبل ما تبدأ تهاجم. الملك في النص هو أول حاجة الخصم بيستهدفها.',
        goal: 'الهدف: مباراتين تقلّع فيهم قبل النقلة 10.',
        why: 'خسرت بكش مات في أول 20 نقلة ' + timeWord(o.earlyMate) + '.'
      };
    }
    if (top && (top.key === 'blunder' || top.key === 'mistake')) {
      return {
        text: 'الغلطات اللي بتتكرر عندك مش نوع واحد، هي نقلات مستعجلة. خُد ثانية زيادة قبل النقلة اللي هتاخد فيها حاجة أو هتهدد: اسأل نفسك إيه اللي الخصم هيرد بيه، وإيه اللي هيسيبلك مكشوف.',
        goal: 'الهدف: مباراة كاملة من غير غلطة فادحة واحدة.',
        why: 'التحليل لقى ' + timeWord(o.blunder) + ' غلطة فادحة و' + timeWord(o.mistake) + ' غلطة متوسطة في ' + gameWord(o.analyzed) + ' محللة.'
      };
    }
    if (d.opening && d.opening.n >= 3 && d.opening.rate < 45) {
      return {
        text: 'افتتاحيتك «' + d.opening.name + '» بتلعبها كتير وبتكسب بيها قليل. جرّب تفتح بقسم «الفتحات» في الموقع وتلعب نقلاتها بالترتيب مرة واحدة، وبعدها العبها في مباراة حقيقية.',
        goal: 'الهدف: تلعب «' + d.opening.name + '» بعد ما تتدرب عليها، وتشوف الفرق في نسبة الفوز.',
        why: 'لعبتها ' + timeWord(d.opening.n) + ' وكسبت ' + num(d.opening.w) + ' بس.'
      };
    }
    if (o.acc !== null && o.acc < 70) {
      return {
        text: 'دقتك في التحليل ' + num(o.acc) + '٪، ومعناها إن في نقلات كتير بتخسر من غير ما تحس. قبل كل نقلة، بصّ على كل نقلات الخصم الممكنة اللي بتاخد حاجة منك.',
        goal: 'الهدف: توصل دقة 75٪ في مباراة واحدة.',
        why: 'متوسط دقتك في ' + gameWord(o.analyzed) + ' محللة: ' + num(o.acc) + '٪.'
      };
    }
    return {
      text: 'أرقامك في الفترة دي كويسة ومفيش غلطة واحدة بتتكرر. التحدي الجاي: زوّد مستوى البوت درجة، وخلي هدفك تفضل بنفس نسبة الفوز.',
      goal: 'الهدف: مستوى أعلى بدرجة، ونسبة فوز زي ما هي.',
      why: o.acc !== null ? ('متوسط دقتك ' + num(o.acc) + '٪ في ' + gameWord(o.analyzed) + ' محللة.')
        : ('لعبت ' + gameWord(d.games) + ' في الفترة دي.')
    };
  }

  /* ---------------- تجميع كل الأرقام ---------------- */
  function collect(days) {
    days = days || rangeDays();
    var list = dayList(days);
    var from = list[0].start;
    var cache = {};
    function pliesOf(rec) {
      if (!rec) return null;
      var k = rec.id || ('t' + (rec.ts || 0) + '_' + ((rec.moves || []).length));
      if (!(k in cache)) cache[k] = plyInfo(rec);
      return cache[k];
    }
    var games = myGames().filter(function (r) {
      return typeof r.ts === 'number' && r.ts >= from;
    });
    var n = 0, w = 0, d = 0, l = 0, stages = 0, friend = 0, bot = 0;
    games.forEach(function (r) {
      var res = resOf(r);
      n++;
      if (res === 'w') w++; else if (res === 'l') l++; else d++;
      if (r.mode === 'stage') stages++;
      else if (r.mode === 'online') friend++;
      else bot++;
    });
    var open = openingData(games, pliesOf);
    var mist = mistakesData(games, pliesOf);
    var pts = pointsData(days);
    var data = {
      days: days, from: from, list: list, games: games,
      n: n, w: w, d: d, l: l, rate: n ? Math.round(w * 100 / n) : 0,
      stages: stages, friend: friend, bot: bot,
      open: open, opening: open.top, mist: mist, mistakes: mistakeList(mist),
      pts: pts
    };
    data.tip = tipOf(data);
    return data;
  }

  /* ---------------- الرسم ---------------- */
  function chartHtml(pts, days) {
    var series = pts.series;
    if (!series.length) return '';
    var W = 340, H = 132, padX = 12, padT = 18, padB = 18;
    var vals = series.map(function (p) { return p.v; });
    var min = Math.min.apply(null, vals), max = Math.max.apply(null, vals);
    if (max - min < 24) { var mid = (max + min) / 2; min = mid - 12; max = mid + 12; }
    var span = (max - min) || 1;
    var n = series.length;
    var step = (W - padX * 2) / Math.max(1, n - 1);
    function xs(i) { return padX + i * step; }
    function ys(v) { return padT + (H - padT - padB) * (1 - (v - min) / span); }
    var ptsStr = series.map(function (p, i) { return xs(i).toFixed(1) + ',' + ys(p.v).toFixed(1); });
    var area = 'M' + xs(0).toFixed(1) + ',' + (H - padB) + ' L' + ptsStr.join(' L') +
      ' L' + xs(n - 1).toFixed(1) + ',' + (H - padB) + ' Z';
    var grid = [0, 0.5, 1].map(function (t) {
      var y = padT + (H - padT - padB) * t;
      return '<line x1="' + padX + '" y1="' + y.toFixed(1) + '" x2="' + (W - padX) + '" y2="' + y.toFixed(1) + '" class="wk-grid"/>';
    }).join('');
    var dots = '';
    series.forEach(function (p, i) {
      var show = n <= 10 || i === 0 || i === n - 1 || (i % 5 === 0);
      if (!show) return;
      dots += '<span class="wk-dot' + (i === n - 1 ? ' now' : '') + '" style="left:' +
        ((xs(i) / W) * 100).toFixed(2) + '%;top:' + ((ys(p.v) / H) * 100).toFixed(2) + '%"></span>';
    });
    return '<div class="wk-plot">' +
      '<svg class="wk-chart" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" role="img" ' +
      'aria-label="حركة النقط في آخر ' + days + ' يوم" dir="ltr">' +
      '<defs><linearGradient id="wkFill" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0%" stop-color="currentColor" stop-opacity=".32"/>' +
      '<stop offset="100%" stop-color="currentColor" stop-opacity="0"/>' +
      '</linearGradient></defs>' + grid +
      '<path d="' + area + '" fill="url(#wkFill)" stroke="none"/>' +
      '<polyline points="' + ptsStr.join(' ') + '" class="wk-line"/></svg>' +
      dots + '</div>';
  }

  function axisHtml(pts, days) {
    var series = pts.series;
    if (!series.length) return '';
    if (days <= 10) {
      return '<div class="wk-axis">' + series.map(function (p, i) {
        return '<span class="wk-axis-d' + (i === series.length - 1 ? ' today' : '') + '">' + WD_SHORT[p.wd] + '</span>';
      }).join('') + '</div>';
    }
    var idx = [0, 5, 10, 15, 20, 25, series.length - 1];
    var seen = {};
    var out = idx.filter(function (i) {
      if (i < 0 || i >= series.length || seen[i]) return false;
      seen[i] = 1; return true;
    }).map(function (i) {
      return '<span class="wk-axis-d">' + series[i].date.getDate() + '</span>';
    }).join('');
    return '<div class="wk-axis">' + out + '</div>';
  }

  /* ---------------- أجزاء الصفحة ---------------- */
  function wdlHtml(d) {
    if (!d.n) return '';
    var w = Math.round(d.w * 100 / d.n), dr = Math.round(d.d * 100 / d.n);
    return '<div class="wk-wdl" role="img" aria-label="' + d.w + ' فوز، ' + d.d + ' تعادل، ' + d.l + ' خسارة">' +
      '<i class="w" style="width:' + w + '%"></i>' +
      '<i class="d" style="width:' + dr + '%"></i>' +
      '<i class="l" style="width:' + Math.max(0, 100 - w - dr) + '%"></i>' +
      '</div>' +
      '<div class="wk-wdl-key">' +
      '<span><i class="k w"></i>فوز <b>' + d.w + '</b></span>' +
      '<span><i class="k d"></i>تعادل <b>' + d.d + '</b></span>' +
      '<span><i class="k l"></i>خسارة <b>' + d.l + '</b></span>' +
      '</div>';
  }

  function heroHtml(d) {
    var delta = d.pts.delta;
    var deltaTxt = (delta > 0 ? '+' : delta < 0 ? '−' : '') + num(Math.abs(delta));
    var cls = delta > 0 ? 'up' : delta < 0 ? 'down' : 'flat';
    var rate = d.n ? num(d.rate) + '%' : '—';
    return '<section class="wk-card wk-hero">' +
      '<div class="wk-hero-main">' +
      '<span class="wk-hero-lab">نسبة الفوز</span>' +
      '<b class="wk-hero-val">' + rate + '</b>' +
      '<span class="wk-hero-note">' + (d.n
        ? ('من ' + gameWord(d.n) + ': ' + d.w + ' فوز · ' + d.d + ' تعادل · ' + d.l + ' خسارة')
        : 'مفيش مباريات في الفترة دي') + '</span>' +
      '</div>' +
      '<div class="wk-hero-side">' +
      '<div class="wk-mini"><span>النقط دلوقتي</span><b>' + num(d.pts.now) + '</b></div>' +
      '<div class="wk-mini"><span>حركة الفترة</span><b class="' + cls + '">' + deltaTxt + '</b></div>' +
      '<div class="wk-mini"><span>محللة</span><b>' + num(d.mist.analyzed) + ' من ' + num(d.n) + '</b></div>' +
      '</div>' +
      wdlHtml(d) +
      '</section>';
  }

  function pointsHtml(d) {
    var pts = d.pts;
    var delta = pts.delta;
    var deltaTxt = (delta > 0 ? '+' : delta < 0 ? '−' : '') + num(Math.abs(delta));
    var cls = delta > 0 ? 'up' : delta < 0 ? 'down' : 'flat';
    var note = pts.moved
      ? ('من ' + num(pts.base) + ' لـ' + num(pts.now) + ' نقطة')
      : 'لسه مفيش حركة نقط متسجلة في الفترة';
    return '<section class="wk-card wk-points">' +
      '<div class="wk-card-head"><div><b>تقدم النقاط</b>' +
      '<span class="wk-card-sub">آخر قيمة مسجلة كل يوم · ' + esc(note) + '</span></div>' +
      '<span class="wk-delta ' + cls + '">' + deltaTxt + '</span></div>' +
      chartHtml(pts, d.days) + axisHtml(pts, d.days) +
      '</section>';
  }

  function openingHtml(d) {
    var top = d.opening;
    if (!top) {
      return '<section class="wk-card wk-open-card">' +
        '<div class="wk-card-head"><div><b>أكتر افتتاحية بتلعبها</b>' +
        '<span class="wk-card-sub">من أول 4 نقلات في كل مباراة</span></div></div>' +
        '<p class="wk-empty-line">لسه مفيش مباريات كفاية في الفترة دي عشان نعرف افتتاحيتك.</p>' +
        '</section>';
    }
    var moves = top.line.split(' ');
    var pretty = '';
    for (var i = 0; i < moves.length; i++) {
      pretty += (i % 2 === 0 ? (Math.floor(i / 2) + 1) + '.' : ' ') + moves[i] + (i === moves.length - 1 ? '' : ' ');
    }
    var side = top.side === 'black' ? 'لعبتها كأسود' : 'لعبتها كأبيض';
    var second = d.open.second
      ? '<div class="wk-open-alt">تاني أكتر واحدة: <b>' + esc(d.open.second.name) + '</b> (' + timeWord(d.open.second.n) + ')</div>'
      : '';
    return '<section class="wk-card wk-open-card">' +
      '<div class="wk-card-head"><div><b>أكتر افتتاحية بتلعبها</b>' +
      '<span class="wk-card-sub">من أول 4 نقلات في كل مباراة</span></div>' +
      '<span class="wk-pill">' + timeWord(top.n) + '</span></div>' +
      '<div class="wk-open-name">' + esc(top.name) + '</div>' +
      '<div class="wk-open-moves" dir="ltr">' + esc(pretty.trim()) + '</div>' +
      '<div class="wk-open-rec">' + esc(side) + ' · كسبت ' + top.w + ' وخسرت ' + top.l +
      (top.d ? ' وتعادلت ' + top.d : '') + ' · نسبة الفوز ' + top.rate + '%</div>' +
      second +
      '</section>';
  }

  function mistakesHtml(d) {
    var o = d.mist, list = d.mistakes.slice(0, 3);
    var sub = o.analyzed
      ? ('من ' + gameWord(o.analyzed) + ' محللة' + (o.acc !== null ? ' · متوسط دقتك ' + o.acc + '%' : ''))
      : (list.length
        ? 'من سجلك — التحليل بيظهر أخطاء تانية'
        : 'محتاج مباراة واحدة محللة على الأقل');
    var body;
    if (!list.length) {
      body = '<p class="wk-empty-line">' + (o.analyzed
        ? 'مفيش غلطة واضحة بتتكرر في المباريات المحللة. لعب نضيف.'
        : 'افتح أي مباراة من السجل واضغط «حلّل»، وبعد ما يخلص هتلاقي هنا أكتر 3 أخطاء بتتكرر عندك.') + '</p>' +
        (o.analyzed ? '' : '<div class="wk-row"><button class="btn ghost" data-go="#/history">افتح السجل</button></div>');
    } else {
      body = '<ol class="wk-mis">' + list.map(function (m, i) {
        return '<li><span class="wk-mis-n">' + (i + 1) + '</span>' +
          '<div class="wk-mis-body"><div class="wk-mis-top"><b>' + esc(m.label) + '</b>' +
          '<span class="wk-mis-c">×' + m.n + '</span></div>' +
          '<p>' + esc(m.note) + '</p></div></li>';
      }).join('') + '</ol>' +
        (list.length === 1 ? '<p class="wk-note">نوع واحد بس من الأخطاء ظهر في المباريات دي.</p>'
          : list.length === 2 ? '<p class="wk-note">نوعين بس من الأخطاء ظهروا في المباريات دي.</p>' : '') +
        (o.analyzed ? '' : '<div class="wk-row"><button class="btn ghost" data-go="#/history">حلّل مباراة من السجل</button></div>');
    }
    return '<section class="wk-card wk-mis-card">' +
      '<div class="wk-card-head"><div><b>أكتر 3 أخطاء بتتكرر</b>' +
      '<span class="wk-card-sub">' + esc(sub) + '</span></div></div>' + body +
      '</section>';
  }

  function tipHtml(d) {
    return '<section class="wk-card wk-tip">' +
      '<div class="wk-card-head"><div><b>نصيحة واحدة للأسبوع الجاي</b></div></div>' +
      '<p class="wk-tip-text">' + esc(d.tip.text) + '</p>' +
      '<p class="wk-tip-goal"><b>الهدف:</b> ' + esc(d.tip.goal) + '</p>' +
      '<p class="wk-tip-why">' + esc(d.tip.why) + '</p>' +
      '</section>';
  }

  function footHtml(d) {
    return '<p class="wk-foot">التقرير ده محسوب من اللي متسجل على الجهاز: السجل، وتحليل كل مباراة، وحركة النقط. ' +
      'مفيش حاجة بتتبعت منه لأي حد، وبيتغيّر أول ما تلعب مباراة جديدة.</p>';
  }

  function bodyHtml(d) {
    return heroHtml(d) + pointsHtml(d) + openingHtml(d) + mistakesHtml(d) + tipHtml(d) + footHtml(d);
  }

  function T(ar, en) { try { return (String(window.I18N && I18N.getLang ? I18N.getLang() : 'ar').indexOf('ar') === 0) ? ar : en; } catch (e) { return ar; } }

  function printHeadHtml(d) {
    var name = '';
    try { name = String(storeGet('playerName', '') || '').trim(); } catch (e) { name = ''; }
    var now = new Date();
    return '<div class="wk-print-head">' +
      '<div class="wk-print-brand">♞ شطرنج · Shab7maser</div>' +
      '<div class="wk-print-title">' + esc(T('تقرير أسبوعي', 'Weekly report')) + (d.days === 30 ? ' (' + esc(T('آخر 30 يوم', 'last 30 days')) + ')' : '') + '</div>' +
      '<div class="wk-print-meta">' + esc(rangeText(d.days)) +
      (name ? ' · ' + esc(T('اللاعب', 'Player')) + ': ' + esc(name) : '') +
      ' · ' + esc(T('اتولد في', 'Generated')) + ' ' + pad2(now.getDate()) + '/' + pad2(now.getMonth() + 1) + '/' + now.getFullYear() + '</div>' +
      '</div>';
  }

  /* ---------------- الصفحة ---------------- */
  function emptyHtml(d, otherDays) {
    var other = otherDays ? collect(otherDays) : null;
    var canOther = other && other.n > 0;
    return '<section class="wk-card wk-empty">' +
      '<span class="wk-empty-ico">▤</span>' +
      '<b>مفيش مباريات في آخر ' + (d.days === 7 ? '7 أيام' : '30 يوم') + '</b>' +
      '<p>' + (canOther
        ? ('في ' + gameWord(other.n) + ' في آخر ' + (otherDays === 30 ? '30 يوم' : '7 أيام') + '. تقدر تشوف التقرير الكامل بدل ما تستنى.')
        : 'التقرير بيتملي لوحده أول ما تلعب مباراة أو تحلّل واحدة. ابدأ بمباراة قصيرة مع البوت.') + '</p>' +
      '<div class="wk-row">' +
      (canOther ? '<button class="btn primary" data-days-jump="' + otherDays + '">شوف آخر ' + (otherDays === 30 ? '30 يوم' : '7 أيام') + '</button>' : '') +
      '<button class="btn' + (canOther ? '' : ' primary') + '" data-go="#/play">العب مباراة</button>' +
      '<button class="btn ghost" data-go="#/history">السجل</button>' +
      '</div></section>';
  }

  function render() {
    var days = rangeDays();
    var d = collect(days);
    var otherDays = days === 7 ? 30 : 7;

    var wrap = h('<div class="page weekly">' +
      printHeadHtml(d) +
      '<section class="wk-head">' +
      '<div class="wk-head-top">' +
      '<h1>تقرير أسبوعي</h1>' +
      '<div class="wk-seg" role="group" aria-label="مدة التقرير">' +
      '<button type="button" class="wk-seg-btn' + (days === 7 ? ' on' : '') + '" data-days="7">7 أيام</button>' +
      '<button type="button" class="wk-seg-btn' + (days === 30 ? ' on' : '') + '" data-days="30">30 يوم</button>' +
      '</div></div>' +
      '<p class="wk-sub">' + esc(rangeText(days)) + ' · ' +
      (d.n ? gameWord(d.n) + ' من سجلك' : '<span>لسه مفيش مباريات</span>') + '</p>' +
      '</section>' +
      (d.n
        ? '<div class="wk-tools">' +
          '<button class="btn primary" id="wkPrint" type="button">🖨 طباعة / PDF</button>' +
          '<button class="btn" id="wkDown" type="button">⬇ نزّل التقرير</button>' +
          '</div>'
        : '') +
      (d.n ? bodyHtml(d) : emptyHtml(d, otherDays)) +
      '</div>');

    /* المدى */
    wrap.querySelectorAll('[data-days]').forEach(function (b) {
      b.addEventListener('click', function () {
        click();
        var v = Number(b.getAttribute('data-days'));
        if (v === rangeDays()) return;
        setRange(v);
        mount();
      });
    });
    wrap.querySelectorAll('[data-days-jump]').forEach(function (b) {
      b.addEventListener('click', function () {
        click();
        setRange(Number(b.getAttribute('data-days-jump')));
        mount();
      });
    });
    wrap.querySelectorAll('[data-go]').forEach(function (b) {
      b.addEventListener('click', function () { click(); go(b.getAttribute('data-go')); });
    });

    var printBtn = wrap.querySelector('#wkPrint');
    if (printBtn) printBtn.addEventListener('click', function () { click(); printReport(); });
    var downBtn = wrap.querySelector('#wkDown');
    if (downBtn) downBtn.addEventListener('click', function () { click(); downloadReport(d); });

    return wrap;
  }

  /* ---------------- الطباعة والتنزيل ---------------- */
  function printReport() {
    var v = document.getElementById('view');
    if (!v) return;
    /* على الموبايل بعض المتصفحات بتطبع الصفحة زي ما هي؛ الستايل بيخفي كل حاجة
       غير التقرير، فمفيش داعي نعمل أي حاجة غير نداء الطباعة */
    try { window.print(); } catch (e) { toast('المتصفح ده مش بيدعم الطباعة'); }
  }

  function fileStamp() {
    var d = new Date();
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }

  function downloadCss() {
    return [
      ':root{--ink:#12202c;--mut:#5c6a78;--line:#d8dee5;--acc:#0f7a56;--bad:#b3261e;--soft:#f4f7f5}',
      '*{box-sizing:border-box}',
      'body{margin:0;padding:64px 18px 60px;background:#eef1f4;color:var(--ink);',
      'font-family:system-ui,-apple-system,"Segoe UI",Tahoma,"Noto Sans Arabic",Arial,sans-serif;line-height:1.6}',
      '.sheet{max-width:820px;margin:0 auto;background:#fff;border:1px solid var(--line);border-radius:18px;padding:26px 24px 22px;',
      'display:flex;flex-direction:column;gap:14px}',
      '.wk-print-head{border-bottom:2px solid var(--accent);padding-bottom:12px;margin-bottom:2px}',
      '.wk-print-brand{font-size:12px;color:var(--accent);font-weight:800;letter-spacing:.4px}',
      '.wk-print-title{font-size:26px;font-weight:800;margin-top:2px}',
      '.wk-print-meta{font-size:12.5px;color:var(--mut);margin-top:4px}',
      '.wk-card{border:1px solid var(--line);border-radius:14px;padding:14px 16px;background:#fff}',
      '.wk-card-head{display:flex;justify-content:space-between;align-items:flex-start;gap:10px;margin-bottom:10px;flex-wrap:wrap}',
      '.wk-card-head b{font-size:15px;font-weight:800}',
      '.wk-card-sub{display:block;font-size:11.5px;color:var(--mut);margin-top:2px}',
      '.wk-hero{display:grid;grid-template-columns:1.1fr 1fr;gap:12px;background:var(--soft)}',
      '.wk-hero-main{display:flex;flex-direction:column;gap:2px}',
      '.wk-hero-lab{font-size:12px;color:var(--mut)}',
      '.wk-hero-val{font-size:44px;font-weight:800;line-height:1.05;color:var(--accent)}',
      '.wk-hero-note{font-size:12px;color:var(--mut)}',
      '.wk-hero-side{display:flex;flex-direction:column;gap:8px;justify-content:center}',
      '.wk-mini{display:flex;justify-content:space-between;gap:8px;font-size:12.5px;color:var(--mut);border-bottom:1px dashed var(--line);padding-bottom:5px}',
      '.wk-mini b{color:var(--ink);font-variant-numeric:tabular-nums}',
      '.wk-mini b.up{color:var(--accent)}.wk-mini b.down{color:var(--bad)}',
      '.wk-wdl{grid-column:1/-1;display:flex;height:10px;border-radius:999px;overflow:hidden;background:#e6ebef}',
      '.wk-wdl i{display:block;height:100%}',
      '.wk-wdl i.w{background:var(--accent)}.wk-wdl i.d{background:#b9c4ce}.wk-wdl i.l{background:var(--bad)}',
      '.wk-wdl-key{grid-column:1/-1;display:flex;gap:14px;font-size:11.5px;color:var(--mut)}',
      '.wk-wdl-key .k{display:inline-block;width:8px;height:8px;border-radius:2px;margin-inline-end:5px}',
      '.wk-wdl-key .k.w{background:var(--accent)}.wk-wdl-key .k.d{background:#b9c4ce}.wk-wdl-key .k.l{background:var(--bad)}',
      '.wk-wdl-key b{color:var(--ink)}',
      '.wk-delta{font-size:12px;font-weight:800;border:1px solid var(--line);border-radius:999px;padding:3px 10px;font-variant-numeric:tabular-nums}',
      '.wk-delta.up{color:var(--accent);border-color:#a9d8c5}.wk-delta.down{color:var(--bad);border-color:#e7b6b2}',
      '.wk-plot{position:relative;height:150px;color:var(--accent)}',
      '.wk-chart{display:block;width:100%;height:150px;overflow:visible}',
      '.wk-chart .wk-grid{stroke:#e2e7ec;stroke-width:1;vector-effect:non-scaling-stroke}',
      '.wk-chart .wk-line{fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round;vector-effect:non-scaling-stroke}',
      '.wk-dot{position:absolute;width:8px;height:8px;border-radius:999px;background:#fff;border:2px solid var(--accent);transform:translate(-50%,-50%)}',
      '.wk-dot.now{background:var(--accent);width:10px;height:10px}',
      '.wk-axis{display:flex;justify-content:space-between;margin-top:6px;direction:ltr}',
      '.wk-axis-d{flex:1 1 0;text-align:center;font-size:10.5px;color:var(--mut)}',
      '.wk-axis-d.today{color:var(--accent);font-weight:800}',
      '.wk-pill{font-size:11.5px;color:var(--accent);border:1px solid #a9d8c5;border-radius:999px;padding:3px 10px;white-space:nowrap}',
      '.wk-open-name{font-size:20px;font-weight:800}',
      '.wk-open-moves{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:13px;color:var(--mut);',
      'background:var(--soft);border:1px solid var(--line);border-radius:10px;padding:7px 10px;margin-top:8px;text-align:left}',
      '.wk-open-rec{font-size:12.5px;color:var(--mut);margin-top:8px}',
      '.wk-open-alt{font-size:12px;color:var(--mut);margin-top:6px}',
      '.wk-open-alt b{color:var(--ink)}',
      '.wk-mis{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:10px}',
      '.wk-mis li{display:flex;gap:10px;align-items:flex-start}',
      '.wk-mis-n{flex:0 0 auto;width:24px;height:24px;border-radius:999px;background:var(--soft);border:1px solid var(--line);',
      'display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:800;color:var(--accent)}',
      '.wk-mis-body{flex:1 1 auto;min-width:0}',
      '.wk-mis-top{display:flex;justify-content:space-between;gap:8px;align-items:baseline}',
      '.wk-mis-top b{font-size:14px}',
      '.wk-mis-c{font-size:12px;font-weight:800;color:var(--bad);font-variant-numeric:tabular-nums}',
      '.wk-mis p{margin:2px 0 0;font-size:12.5px;color:var(--mut)}',
      '.wk-tip{background:var(--soft);border-color:#c9e2d6}',
      '.wk-tip-text{margin:0;font-size:15px;line-height:1.85}',
      '.wk-tip-goal{margin:10px 0 0;font-size:13px;color:var(--ink)}',
      '.wk-tip-goal b{color:var(--accent)}',
      '.wk-tip-why{margin:6px 0 0;font-size:11.5px;color:var(--mut)}',
      '.wk-note,.wk-empty-line{font-size:12.5px;color:var(--mut);margin:0}',
      '.wk-foot{font-size:11.5px;color:var(--mut);margin:4px 0 0}',
      '.wk-dl-print{position:fixed;inset-block-start:16px;inset-inline-start:16px;padding:10px 18px;border:0;border-radius:999px;',
      'background:#0f7a56;color:#fff;font:inherit;font-size:13px;font-weight:800;cursor:pointer;box-shadow:0 8px 20px rgba(0,0,0,.18)}',
      '@media print{body{background:#fff;padding:0}.sheet{border:0;border-radius:0;padding:0;max-width:none}',
      '.wk-dl-print{display:none}.wk-card{break-inside:avoid;page-break-inside:avoid}',
      '.wk-hero,.wk-tip{background:#f7faf8}}',
      '@media (max-width:620px){.wk-hero{grid-template-columns:1fr}.wk-hero-val{font-size:38px}}'
    ].join('\n');
  }

  function docHtml(d) {
    var title = 'تقرير شطرنج · ' + rangeText(d.days);
    return '<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8">' +
      '<meta name="viewport" content="width=device-width,initial-scale=1">' +
      '<title>' + esc(title) + '</title><style>' + downloadCss() + '</style></head><body>' +
      '<div class="sheet">' + printHeadHtml(d) + bodyHtml(d) + '</div>' +
      '<button class="wk-dl-print" type="button" onclick="window.print()">طباعة / حفظ PDF</button>' +
      '</body></html>';
  }

  function downloadReport(d) {
    var html = docHtml(d);
    var name = 'shab7maser-report-' + fileStamp() + '.html';
    try {
      var blob = new Blob([html], { type: 'text/html;charset=utf-8' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = name;
      a.rel = 'noopener';
      document.body.appendChild(a);
      a.click();
      setTimeout(function () {
        URL.revokeObjectURL(url);
        if (a.parentNode) a.parentNode.removeChild(a);
      }, 1500);
      toast('نزّلنا التقرير — افتحه واطبعه PDF لو حبيت');
    } catch (e) {
      toast('مش عارف أنزّل الملف على المتصفح ده');
    }
  }

  /* ---------------- التركيب في الموقع ---------------- */
  function view() { return document.getElementById('view'); }
  function routeName() { return (location.hash || '').replace(/^#\/?/, '').split('/')[0]; }

  function mount() {
    var v = view();
    if (!v) return;
    v.innerHTML = '';
    v.appendChild(render());
  }

  /* زر في الشريط */
  function injectNav() {
    var nav = document.getElementById('mainNav');
    if (!nav) return;
    var b = nav.querySelector('[data-wk-nav]');
    if (!b) {
      b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('data-wk-nav', '1');
      b.textContent = 'تقرير';
      b.addEventListener('click', function () { click(); go('#/weekly'); });
      nav.appendChild(b);
    }
    b.classList.toggle('active', routeName() === 'weekly');
    if (routeName() === 'weekly') {
      try { b.scrollIntoView({ block: 'nearest', inline: 'center' }); } catch (e) {}
    }
  }

  /* كارت في الرئيسية */
  function injectHomeCard() {
    var page = document.querySelector('#view .page.home');
    if (!page || page.querySelector('[data-wk-home]')) return;
    var d = collect(rangeDays());
    var desc = d.n
      ? (gameWord(d.n) + ' · نسبة فوز ' + d.rate + '% · ' + (d.pts.delta >= 0 ? '+' : '−') + num(Math.abs(d.pts.delta)) + ' نقطة')
      : 'لسه مفيش مباريات في الفترة دي';
    var card = h('<button class="mode-card wk-home-card" type="button" data-wk-home="1">' +
      '<span class="mode-glyph">▤</span>' +
      '<span class="mode-title">تقرير أسبوعي</span>' +
      '<span class="mode-desc">' + esc(desc) + '</span></button>');
    card.addEventListener('click', function () { click(); go('#/weekly'); });
    var modes = page.querySelectorAll('.modes');
    var last = modes.length ? modes[modes.length - 1] : null;
    if (last) last.appendChild(card);
    else {
      var sec = h('<section class="modes"></section>');
      sec.appendChild(card);
      page.appendChild(sec);
    }
  }

  function hook() {
    if (!window.App || typeof App.render !== 'function' || App.render.__wkWrapped) return;
    var orig = App.render;
    App.render = function () {
      var out = orig.apply(App, arguments);
      var name = routeName();
      if (name === 'weekly') {
        try { mount(); } catch (e) {
          var v = view();
          if (v) {
            v.innerHTML = '<div class="page weekly"><p class="wk-foot">مش عارف أقرا التقرير دلوقتي. جرّب تحديث الصفحة.</p></div>';
          }
          if (window.console) console.error('weekly', e);
        }
      } else if (!name || name === 'home') {
        try { injectHomeCard(); } catch (e2) {}
      }
      try { injectNav(); } catch (e3) {}
      return out;
    };
    App.render.__wkWrapped = 1;
  }

  var Weekly = {
    owns: function (name) { return name === 'weekly'; },
    render: render,
    data: collect,
    doc: function (days) { return docHtml(collect(days || rangeDays())); }
  };
  window.Weekly = Weekly;

  function boot() {
    hook();
    try { injectNav(); } catch (e) {}
    try { if (routeName() === 'weekly') mount(); } catch (e2) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  window.addEventListener('hashchange', function () { try { hook(); injectNav(); if (routeName() === 'weekly') mount(); } catch (e) {} });
  setTimeout(function () { try { hook(); injectNav(); } catch (e) {} }, 300);
})();
