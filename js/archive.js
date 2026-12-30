/* «أرشيف بالمقاس» — بحث وفلترة متقدمة لسجل المباريات.
   ملف مستقل: كل النصوص جواه (فصحى + مصري + إنجليزي)، والوسوم والفلاتر المحفوظة
   بيتحفظوا في مفتاح خاص بالقسم (shab7maser_archive_v1) — مش بنلمس مفتاح الموقع.
   الربط بالواجهة وقت التشغيل بس: لفّ Extras.owns / Extras.render عشان المسار
   #/archive، ولفّ App.render عشان زرار الدخول في صفحة السجل وكارت في الرئيسية.
   المدة (طول المباراة) مش كانت متسجلة في السجل القديم، فبنلفّ Game و History.add
   عشان كل مباراة جديدة تتسجل بمدة حقيقية — والقديمة بتتعامل «مدة غير معروفة». */
(function () {
  'use strict';

  var KEY = 'shab7maser_archive_v1';
  var ROUTE = 'archive';

  /* ==================== الكلام ==================== */
  var TEXT = {
    ar: {
      title: 'أرشيف بالمقاس',
      sub: 'دوّر في كل مبارياتك بالنتيجة والخصم والتاريخ وعدد النقلات وطول المباراة والافتتاحية والوسوم، وشوف إحصائيات النتيجة اللي فلترتها، وصدّرها PGN.',
      search: 'بحث',
      filters: 'الفلاتر',
      searchPh: 'اسم الخصم، الحدث، وسم…',
      result: 'النتيجة',
      win: 'كسب', loss: 'خسارة', draw: 'تعادل', unknown: 'غير معروف', all: 'الكل',
      opp: 'الخصم',
      oppPh: 'اكتب اسم الخصم',
      date: 'التاريخ',
      today: 'اليوم', week: 'آخر ٧ أيام', month: 'آخر ٣٠ يوم', custom: 'مخصص', allTime: 'كل الوقت',
      from: 'من', to: 'لـ',
      moves: 'عدد النقلات',
      length: 'طول المباراة (بالدقايق)',
      speed: 'سرعة الوقت',
      bullet: 'بوليت', blitz: 'بليتز', classic: 'كلاسيك', noClock: 'بدون ساعة',
      opening: 'الافتتاحية',
      noOpening: 'بدون فتحة معروفة',
      tags: 'الوسوم',
      noTags: 'بدون وسوم',
      addTag: 'ضيف وسم',
      tagTitle: 'وسوم المباراة',
      tagHint: 'اكتب الوسم واضغط إنتر، أو اختار من الاقتراحات. أي وسم بتختاره هنا بيتفلتر بيه في الأرشيف.',
      tagPh: 'وسم جديد…',
      mode: 'نوع المباراة',
      modeBot: 'بوت', modeStage: 'مراحل', modeOnline: 'مع صحاب', modeLocal: 'محلي', modeImported: 'مستورد',
      sort: 'الترتيب',
      sNewest: 'الأحدث', sOldest: 'الأقدم', sLong: 'الأطول نقلات', sShort: 'الأقصر نقلات',
      sDurDesc: 'الأطول وقت', sDurAsc: 'الأقصر وقت',
      saveFilter: 'حفظ الفلتر',
      savedTitle: 'فلاتر محفوظة',
      namePh: 'اسم الفلتر (مثلًا: كسب بالأسود)',
      save: 'حفظ', cancel: 'إلغاء', del: 'مسح',
      clear: 'امسح الفلاتر',
      export: 'صدّر النتيجة PGN',
      count: 'بتبص على {n} من {t} مباراة',
      noDur: '{n} مباراة قديمة مالهاش مدة محفوظة، اتشالت من فلتر الطول.',
      empty: 'مفيش مباريات بالفلتر ده',
      emptyAll: 'لسه مفيش مباريات محفوظة — العب مباراة الأول، وبعدين ارجع هنا.',
      stats: 'إحصائيات النتيجة المفلترة',
      games: 'مباراة', rate: 'نسبة الفوز', score: 'نسبة النقاط',
      oppStats: 'ضد كل خصم',
      oppGames: 'مباريات', oppRate: 'نسبة فوزك',
      exported: 'اتصدّر {n} مباراة في ملف PGN',
      nothing: 'مفيش مباريات تصدّرها',
      filterSaved: 'اتحفظ الفلتر',
      filterName: 'اسم الفلتر إيه؟',
      tagSaved: 'اتحفظ الوسم',
      minutes: 'د', movesUnit: 'نقلة',
      openRow: 'افتح تحليل المباراة',
      tagsBtn: 'وسوم',
      durUnknown: 'مدة غير معروفة',
      toolCard: 'أرشيف بالمقاس',
      toolDesc: 'بحث وفلترة متقدمة في سجل مبارياتك، وإحصائيات ضد كل خصم، وتصدير PGN.',
      openBtn: 'أرشيف بالمقاس',
      homeDesc: 'فلتر سجلك بالنتيجة والخصم والافتتاحية والوسوم، وشوف إحصائياتك.',
      filteredBy: 'فلتر شغال',
      anyTag: 'أي وسم',
      allTags: 'كل الوسوم',
      opponentN: 'ضد {n}'
    },
    eg: {
      title: 'أرشيف على مقاسك',
      sub: 'دوّر في كل مبارياتك بالنتيجة والخصم والتاريخ وعدد النقلات وطول المباراة والافتتاحية والوسوم، وشوف إحصائيات النتيجة اللي فلترتها، وصدّرها PGN.',
      search: 'بحث',
      filters: 'الفلاتر',
      searchPh: 'اسم الخصم، الحدث، وسم…',
      result: 'النتيجة',
      win: 'كسب', loss: 'خسارة', draw: 'تعادل', unknown: 'مش معروف', all: 'الكل',
      opp: 'الخصم',
      oppPh: 'اكتب اسم الخصم',
      date: 'التاريخ',
      today: 'النهارده', week: 'آخر ٧ أيام', month: 'آخر ٣٠ يوم', custom: 'مخصص', allTime: 'كل الوقت',
      from: 'من', to: 'لـ',
      moves: 'عدد النقلات',
      length: 'طول المباراة (بالدقايق)',
      speed: 'سرعة الوقت',
      bullet: 'بوليت', blitz: 'بليتز', classic: 'كلاسيك', noClock: 'من غير ساعة',
      opening: 'الافتتاحية',
      noOpening: 'من غير فتحة معروفة',
      tags: 'الوسوم',
      noTags: 'من غير وسوم',
      addTag: 'حط وسم',
      tagTitle: 'وسوم المباراة',
      tagHint: 'اكتب الوسم واضغط إنتر، أو اختار من الاقتراحات. أي وسم بتختاره هنا هيتفلتر بيه في الأرشيف.',
      tagPh: 'وسم جديد…',
      mode: 'نوع المباراة',
      modeBot: 'بوت', modeStage: 'مراحل', modeOnline: 'مع صحاب', modeLocal: 'محلي', modeImported: 'مستورد',
      sort: 'الترتيب',
      sNewest: 'الأحدث', sOldest: 'الأقدم', sLong: 'الأطول نقلات', sShort: 'الأقصر نقلات',
      sDurDesc: 'الأطول وقت', sDurAsc: 'الأقصر وقت',
      saveFilter: 'احفظ الفلتر',
      savedTitle: 'فلاتر محفوظة',
      namePh: 'اسم الفلتر (زي: كسب بالأسود)',
      save: 'حفظ', cancel: 'إلغاء', del: 'امسح',
      clear: 'امسح الفلاتر',
      export: 'صدّر النتيجة PGN',
      count: 'بتبص على {n} من {t} مباراة',
      noDur: '{n} مباراة قديمة ملهاش مدة محفوظة، اتشالت من فلتر الطول.',
      empty: 'مفيش مباريات بالفلتر ده',
      emptyAll: 'لسه مفيش مباريات محفوظة — العب مباراة الأول، وبعدين ارجع هنا.',
      stats: 'إحصائيات النتيجة المفلترة',
      games: 'مباراة', rate: 'نسبة الفوز', score: 'نسبة النقط',
      oppStats: 'ضد كل خصم',
      oppGames: 'مباريات', oppRate: 'نسبة فوزك',
      exported: 'اتصدّر {n} مباراة في ملف PGN',
      nothing: 'مفيش مباريات تصدّرها',
      filterSaved: 'اتحفظ الفلتر',
      filterName: 'اسم الفلتر إيه؟',
      tagSaved: 'اتحفظ الوسم',
      minutes: 'د', movesUnit: 'نقلة',
      openRow: 'افتح تحليل المباراة',
      tagsBtn: 'وسوم',
      durUnknown: 'مدة مش معروفة',
      toolCard: 'أرشيف على مقاسك',
      toolDesc: 'بحث وفلترة متقدمة في سجل مبارياتك، وإحصائيات ضد كل خصم، وتصدير PGN.',
      openBtn: 'أرشيف على مقاسك',
      homeDesc: 'فلتر سجلك بالنتيجة والخصم والافتتاحية والوسوم، وشوف إحصائياتك.',
      filteredBy: 'فلتر شغال',
      anyTag: 'أي وسم',
      allTags: 'كل الوسوم',
      opponentN: 'ضد {n}'
    },
    en: {
      title: 'Archive, made to measure',
      sub: 'Search your games by result, opponent, date, move count, game length, opening and tags. See the stats for the filtered set, then export it as PGN.',
      search: 'Search',
      filters: 'Filters',
      searchPh: 'Opponent, event, tag…',
      result: 'Result',
      win: 'Win', loss: 'Loss', draw: 'Draw', unknown: 'Unknown', all: 'All',
      opp: 'Opponent',
      oppPh: 'Type an opponent',
      date: 'Date',
      today: 'Today', week: 'Last 7 days', month: 'Last 30 days', custom: 'Custom', allTime: 'All time',
      from: 'From', to: 'To',
      moves: 'Moves',
      length: 'Game length (minutes)',
      speed: 'Time control',
      bullet: 'Bullet', blitz: 'Blitz', classic: 'Classic', noClock: 'No clock',
      opening: 'Opening',
      noOpening: 'No known opening',
      tags: 'Tags',
      noTags: 'No tags',
      addTag: 'Add tag',
      tagTitle: 'Game tags',
      tagHint: 'Type a tag and press Enter, or pick a suggestion. Any tag chosen here becomes a filter in the archive.',
      tagPh: 'New tag…',
      mode: 'Game type',
      modeBot: 'Bot', modeStage: 'Stages', modeOnline: 'Friend', modeLocal: 'Local', modeImported: 'Imported',
      sort: 'Sort',
      sNewest: 'Newest', sOldest: 'Oldest', sLong: 'Most moves', sShort: 'Fewest moves',
      sDurDesc: 'Longest', sDurAsc: 'Shortest',
      saveFilter: 'Save filter',
      savedTitle: 'Saved filters',
      namePh: 'Filter name (e.g. wins as Black)',
      save: 'Save', cancel: 'Cancel', del: 'Delete',
      clear: 'Clear filters',
      export: 'Export result as PGN',
      count: 'Showing {n} of {t} games',
      noDur: '{n} older games have no saved length and were left out of the length filter.',
      empty: 'No games match this filter',
      emptyAll: 'No games saved yet. Play one, then come back.',
      stats: 'Stats for the filtered set',
      games: 'games', rate: 'Win rate', score: 'Score',
      oppStats: 'Against each opponent',
      oppGames: 'Games', oppRate: 'Your win rate',
      exported: 'Exported {n} games to a PGN file',
      nothing: 'Nothing to export',
      filterSaved: 'Filter saved',
      filterName: 'Name this filter?',
      tagSaved: 'Tag saved',
      minutes: 'm', movesUnit: 'moves',
      openRow: 'Open the game analysis',
      tagsBtn: 'Tags',
      durUnknown: 'Length unknown',
      toolCard: 'Made-to-measure archive',
      toolDesc: 'Advanced search and filters over your games, per-opponent stats, and PGN export.',
      openBtn: 'Made-to-measure archive',
      homeDesc: 'Filter your record by result, opponent, opening and tags, and see your stats.',
      filteredBy: 'Filter on',
      anyTag: 'Any tag',
      allTags: 'All tags',
      opponentN: 'vs {n}'
    }
  };

  function langKey() {
    var l = '';
    try { l = (window.I18N && I18N.getLang && I18N.getLang()) || ''; } catch (e) {}
    if (l === 'eg') return 'eg';
    if (l === 'ar' || l.indexOf('ar') === 0) return 'ar';
    return 'en';
  }
  function S(k, p) {
    var d = TEXT[langKey()] || TEXT.ar;
    var v = d[k] != null ? d[k] : (TEXT.ar[k] != null ? TEXT.ar[k] : k);
    if (p) v = String(v).replace(/\{(\w+)\}/g, function (m, key) { return p[key] != null ? p[key] : m; });
    return v;
  }

  /* ==================== أدوات صغيرة ==================== */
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
  function view() { return document.getElementById('view'); }
  function go(hash) { if (window.App && App.go) App.go(hash); }
  function toast(m) { if (window.App && App.toast) { try { App.toast(m); } catch (e) {} } }
  function click() { if (window.Sound && Sound.click) { try { Sound.click(); } catch (e) {} } }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }

  /* بحث عربي مرن: تشكيل وألف/همزة وتاء مربوطة مش بتفرق */
  function norm(s) {
    s = String(s == null ? '' : s).toLowerCase();
    s = s.replace(/[\u064B-\u0652\u0670\u0640]/g, '');
    s = s.replace(/[\u0623\u0625\u0622\u0671]/g, '\u0627');
    s = s.replace(/\u0649/g, '\u064A').replace(/\u0626/g, '\u064A').replace(/\u0624/g, '\u0648');
    s = s.replace(/\u0629/g, '\u0647');
    return s.replace(/\s+/g, ' ').trim();
  }

  /* جمع «مباراة» بالعربي */
  function matchWord(n) {
    if (langKey() === 'en') return n === 1 ? 'game' : 'games';
    if (n === 1) return 'مباراة';
    if (n === 2) return 'مباراتين';
    if (n >= 3 && n <= 10) return 'مباريات';
    return 'مباراة';
  }

  function stamp(ts) {
    var d = new Date(ts);
    if (isNaN(d.getTime())) return '—';
    return pad2(d.getDate()) + '/' + pad2(d.getMonth() + 1) + '/' + d.getFullYear() +
      ' · ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes());
  }
  function ymd(d) {
    d = d || new Date();
    return d.getFullYear() + pad2(d.getMonth() + 1) + pad2(d.getDate());
  }
  function startOfToday() {
    var d = new Date();
    d.setHours(0, 0, 0, 0);
    return d.getTime();
  }
  function dayStartBack(n) {
    var d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - n);
    return d.getTime();
  }
  /* تاريخ من <input type="date"> (YYYY-MM-DD) كبداية اليوم في توقيت الجهاز */
  function dateInputStart(v) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(v || ''));
    if (!m) return null;
    var d = new Date(+m[1], (+m[2]) - 1, +m[3], 0, 0, 0, 0);
    return isNaN(d.getTime()) ? null : d.getTime();
  }
  function dateInputEnd(v) {
    var s = dateInputStart(v);
    return s == null ? null : s + 86400000 - 1;
  }

  /* ==================== الحفظ ==================== */
  function blank() { return { tags: {}, saved: [], last: null }; }
  function load() {
    var d = null;
    try { d = JSON.parse(window.localStorage.getItem(KEY) || 'null'); } catch (e) { d = null; }
    if (!d || typeof d !== 'object') return blank();
    if (!d.tags || typeof d.tags !== 'object') d.tags = {};
    if (!Array.isArray(d.saved)) d.saved = [];
    if (!d.last || typeof d.last !== 'object') d.last = null;
    return d;
  }
  function save(d) {
    try { window.localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {}
  }
  var DB = load();
  var TAG_VER = 0;

  function tagsOf(id) {
    var t = DB.tags[id];
    return Array.isArray(t) ? t : [];
  }
  function setTags(id, list) {
    var out = [], seen = {};
    (list || []).forEach(function (t) {
      t = String(t == null ? '' : t).trim().replace(/\s+/g, ' ');
      if (!t) return;
      if (t.length > 24) t = t.slice(0, 24);
      var k = norm(t);
      if (seen[k]) return;
      seen[k] = 1;
      out.push(t);
    });
    if (out.length) DB.tags[id] = out;
    else delete DB.tags[id];
    TAG_VER++;
    save(DB);
    return out;
  }
  function allTags() {
    var map = {};
    Object.keys(DB.tags).forEach(function (id) {
      var list = DB.tags[id];
      if (!Array.isArray(list)) return;
      list.forEach(function (t) {
        var k = norm(t);
        if (!k) return;
        if (!map[k]) map[k] = { key: k, label: t, n: 0 };
        map[k].n++;
      });
    });
    return Object.keys(map).map(function (k) { return map[k]; })
      .sort(function (a, b) { return (b.n - a.n) || a.label.localeCompare(b.label); });
  }
  var SUGGEST = {
    ar: ['تستاهل تحليل', 'غلطة كبيرة', 'مهمة', 'مات', 'هجوم', 'دفاع', 'أحسن مباراة'],
    eg: ['تستاهل تحليل', 'غلطة كبيرة', 'مهمة', 'مات', 'هجوم', 'دفاع', 'أحسن مباراة'],
    en: ['worth review', 'big blunder', 'important', 'mate', 'attack', 'defence', 'best game']
  };

  /* ==================== السجل: صفوف مشتقة ==================== */
  function plainSan(s) { return String(s || '').replace(/[+#!?]/g, ''); }

  function pick3(a) {
    if (!a) return '';
    if (typeof a === 'string') return a;
    var k = langKey();
    if (k === 'eg') return a[1] || a[0] || a[2] || '';
    if (k === 'ar') return a[0] || a[1] || a[2] || '';
    return a[2] || a[0] || '';
  }

  /* جدول الفتحات من ملف الفتحات نفسه (window.Openings.list) — مش بنكرر البيانات */
  var OPEN_CACHE = null;
  function openingTable() {
    if (OPEN_CACHE) return OPEN_CACHE;
    var src = (window.Openings && window.Openings.list) || null;
    var out = [];
    if (src && src.length) {
      for (var i = 0; i < src.length; i++) {
        var o = src[i], seq = [], mv = o.moves || [];
        for (var j = 0; j < mv.length; j++) {
          var san = mv[j] && mv[j].san ? String(mv[j].san) : '';
          if (san) seq.push(plainSan(san));
        }
        if (seq.length >= 4) out.push({ id: o.id, seq: seq, name: o.name || [] });
      }
    }
    OPEN_CACHE = out;
    return out;
  }

  /* نقلات المباراة بالـSAN من وضع بدايتها — أول ١٢ نقلة كفاية لاسم الفتحة */
  function sanHead(rec, n) {
    var c = new Chess();
    try { if (rec.startFen) c.load(rec.startFen); } catch (e) { c = new Chess(); }
    var out = [], mv = rec.moves || [];
    for (var i = 0; i < Math.min(n, mv.length); i++) {
      if (!mv[i] || !mv[i][0] || !mv[i][1]) break;
      try {
        var m = c.move({ from: mv[i][0], to: mv[i][1], promotion: mv[i][2] || 'q' });
        if (!m) break;
        out.push(plainSan(m.san));
      } catch (e) { break; }
    }
    return out;
  }

  /* أطول فتحة من الجدول بتطابق بداية المباراة (٤ نقلات على الأقل) */
  function openingOf(rec) {
    var table = openingTable();
    if (!table.length) return null;
    var sans = sanHead(rec, 12);
    if (sans.length < 4) return null;
    var best = null, bestN = 0;
    for (var i = 0; i < table.length; i++) {
      var seq = table[i].seq, n = 0;
      for (var k = 0; k < seq.length && k < sans.length; k++) {
        if (seq[k] !== sans[k]) break;
        n++;
      }
      if (n >= 4 && n > bestN) { best = table[i]; bestN = n; }
    }
    return best ? { id: best.id, name: pick3(best.name) } : null;
  }

  function modeOf(rec) {
    if (rec.imported || rec.mode === 'imported') return 'imported';
    if (rec.mode === 'stage') return 'stage';
    if (rec.mode === 'online') return 'online';
    if (rec.mode === 'local') return 'local';
    return 'bot';
  }
  function modeLabel(m) {
    return m === 'stage' ? S('modeStage') : m === 'online' ? S('modeOnline')
      : m === 'local' ? S('modeLocal') : m === 'imported' ? S('modeImported') : S('modeBot');
  }

  /* نتيجة الصف: مباراة مستوردة مش عارفين فيها مين اللاعب تفضل «غير معروف» */
  function resultOf(rec) {
    if (rec.imported && !rec.me) return 'unknown';
    var o = rec.outcome;
    if (o === 'win' || o === 'white') return 'win';
    if (o === 'loss' || o === 'black') return 'lose';
    return 'draw';
  }
  function resultLabel(key, rec) {
    if (key === 'win') return S('win');
    if (key === 'lose') return S('loss');
    if (key === 'draw') return S('draw');
    var pr = rec && rec.pgnResult;
    if (pr && pr !== '*') return pr === '1/2-1/2' ? '½–½' : pr;
    return '—';
  }

  function oppText(rec) {
    try { if (window.History && History.opponentText) return String(History.opponentText(rec) || '').trim(); } catch (e) {}
    return String(rec.opponentName || '').trim();
  }

  /* سرعة الوقت من إعداد الساعة (بوليت/بليتز/كلاسيك/بدون) */
  function timeClass(clock) {
    if (!clock || typeof clock.base !== 'number' || !clock.base) return 'none';
    var sec = clock.base;
    if (sec <= 180) return 'bullet';
    if (sec <= 480) return 'blitz';
    return 'classic';
  }
  function tcLabel(tc) {
    return tc === 'bullet' ? S('bullet') : tc === 'blitz' ? S('blitz')
      : tc === 'classic' ? S('classic') : S('noClock');
  }

  var ROWS = [];
  var ROWS_SIG = '';

  function buildRows() {
    var list = (window.History && History.all) ? History.all() : [];
    var sig = TAG_VER + ':' + list.length + ':' +
      (list.length ? (list[0].id || '') + ':' + (list[list.length - 1].id || '') : '');
    if (sig === ROWS_SIG && ROWS.length === list.length) return ROWS;
    var rows = [];
    for (var i = 0; i < list.length; i++) {
      var rec = list[i];
      if (!rec || typeof rec !== 'object') continue;
      var plies = rec.moves && rec.moves.length ? rec.moves.length : 0;
      var dur = (typeof rec.durationMs === 'number' && rec.durationMs > 0) ? rec.durationMs : null;
      var tags = tagsOf(rec.id);
      var op = openingOf(rec);
      var res = resultOf(rec);
      var mode = modeOf(rec);
      var row = {
        rec: rec,
        id: rec.id || '',
        res: res,
        resLabel: resultLabel(res, rec),
        plies: plies,
        moves: Math.ceil(plies / 2),
        ts: Number(rec.ts) || 0,
        dur: dur,
        tc: timeClass(rec.clock),
        opening: op,
        op: op,
        opp: oppText(rec),
        mode: mode,
        tags: tags
      };
      row.hay = norm([
        row.opp, rec.playerName, rec.eventName, rec.whiteName, rec.blackName,
        op ? op.name : '', tags.join(' '), modeLabel(mode), row.resLabel, stamp(row.ts)
      ].join(' | '));
      rows.push(row);
    }
    ROWS = rows;
    ROWS_SIG = sig;
    return ROWS;
  }

  /* ==================== حالة الفلتر ==================== */
  function blankFilter() {
    return {
      q: '', res: [], opp: '', date: 'all', from: '', to: '',
      mvMin: '', mvMax: '', duMin: '', duMax: '',
      tc: [], op: [], tg: [], mode: 'all', sort: 'newest'
    };
  }
  var F = blankFilter();

  function strList(v) { return Array.isArray(v) ? v.filter(function (x) { return typeof x === 'string' && x; }) : []; }
  function numOrEmpty(v) {
    if (v === '' || v == null) return '';
    var n = Number(v);
    return isFinite(n) && n >= 0 ? String(Math.round(n)) : '';
  }
  function cleanFilter(f) {
    var b = blankFilter();
    if (!f || typeof f !== 'object') return b;
    b.q = typeof f.q === 'string' ? f.q : '';
    b.res = strList(f.res);
    b.opp = typeof f.opp === 'string' ? f.opp : '';
    b.date = ['all', 'today', 'week', 'month', 'custom'].indexOf(f.date) > -1 ? f.date : 'all';
    b.from = typeof f.from === 'string' ? f.from : '';
    b.to = typeof f.to === 'string' ? f.to : '';
    b.mvMin = numOrEmpty(f.mvMin); b.mvMax = numOrEmpty(f.mvMax);
    b.duMin = numOrEmpty(f.duMin); b.duMax = numOrEmpty(f.duMax);
    b.tc = strList(f.tc).filter(function (x) { return ['bullet', 'blitz', 'classic', 'none'].indexOf(x) > -1; });
    b.op = strList(f.op).filter(function (id) {
      if (id === '__none') return true;
      var t = openingTable();
      for (var i = 0; i < t.length; i++) if (t[i].id === id) return true;
      return false;
    });
    b.tg = strList(f.tg);
    b.mode = ['all', 'bot', 'stage', 'online', 'local', 'imported'].indexOf(f.mode) > -1 ? f.mode : 'all';
    b.sort = ['newest', 'oldest', 'movesDesc', 'movesAsc', 'durDesc', 'durAsc'].indexOf(f.sort) > -1 ? f.sort : 'newest';
    return b;
  }
  function copyFilter(f) { return cleanFilter(JSON.parse(JSON.stringify(f))); }

  function hasFilter(f) {
    f = f || F;
    return !!(f.q || f.res.length || f.opp || f.date !== 'all' || f.mvMin || f.mvMax ||
      f.duMin || f.duMax || f.tc.length || f.op.length || f.tg.length || f.mode !== 'all');
  }

  /* ==================== المطابقة والترتيب ==================== */
  function inRange(v, min, max) {
    if (min !== '' && v < Number(min)) return false;
    if (max !== '' && v > Number(max)) return false;
    return true;
  }

  function dateOk(row, f) {
    if (f.date === 'all') return true;
    var ts = row.ts;
    if (!ts) return false;
    if (f.date === 'today') return ts >= startOfToday();
    if (f.date === 'week') return ts >= dayStartBack(6);
    if (f.date === 'month') return ts >= dayStartBack(29);
    if (f.date === 'custom') {
      var a = dateInputStart(f.from), b = dateInputEnd(f.to);
      if (a != null && ts < a) return false;
      if (b != null && ts > b) return false;
      return true;
    }
    return true;
  }

  function matches(row, f) {
    if (f.res.length && f.res.indexOf(row.res) === -1) return false;
    if (f.mode !== 'all' && row.mode !== f.mode) return false;
    if (!dateOk(row, f)) return false;
    if (f.mvMin !== '' || f.mvMax !== '') { if (!inRange(row.moves, f.mvMin, f.mvMax)) return false; }
    if (f.duMin !== '' || f.duMax !== '') {
      if (row.dur == null) return false;                       // مدة غير معروفة: تخرج من فلتر الطول
      if (!inRange(row.dur / 60000, f.duMin, f.duMax)) return false;
    }
    if (f.tc.length && f.tc.indexOf(row.tc) === -1) return false;
    if (f.op.length) {
      var key = row.op ? row.op.id : '__none';
      if (f.op.indexOf(key) === -1) return false;
    }
    if (f.tg.length) {
      var mine = row.tags.map(norm);
      for (var i = 0; i < f.tg.length; i++) if (mine.indexOf(norm(f.tg[i])) === -1) return false;
    }
    if (f.opp) {
      var q = norm(f.opp);
      if (norm(row.opp).indexOf(q) === -1) return false;
    }
    if (f.q) {
      var words = norm(f.q).split(' ').filter(Boolean);
      for (var k = 0; k < words.length; k++) if (row.hay.indexOf(words[k]) === -1) return false;
    }
    return true;
  }

  function sortRows(rows, sort) {
    var out = rows.slice();
    out.sort(function (a, b) {
      if (sort === 'oldest') return (a.ts - b.ts) || 0;
      if (sort === 'movesDesc') return (b.moves - a.moves) || (b.ts - a.ts);
      if (sort === 'movesAsc') return (a.moves - b.moves) || (b.ts - a.ts);
      if (sort === 'durDesc') {
        var da = a.dur == null ? -1 : a.dur, db = b.dur == null ? -1 : b.dur;
        return (db - da) || (b.ts - a.ts);
      }
      if (sort === 'durAsc') {
        var ea = a.dur == null ? Infinity : a.dur, eb = b.dur == null ? Infinity : b.dur;
        return (ea - eb) || (b.ts - a.ts);
      }
      return (b.ts - a.ts) || 0;
    });
    return out;
  }

  /* ==================== إحصائيات النتيجة المفلترة ==================== */
  function statsOf(rows) {
    var s = { games: rows.length, win: 0, loss: 0, draw: 0, unknown: 0, rate: 0, score: 0, noDur: 0, opps: [] };
    var map = {};
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i];
      if (r.res === 'win') s.win++;
      else if (r.res === 'lose') s.loss++;
      else if (r.res === 'draw') s.draw++;
      else s.unknown++;
      if (r.dur == null) s.noDur++;
      var name = r.opp || '—';
      var k = norm(name);
      if (!map[k]) map[k] = { name: name, games: 0, win: 0, loss: 0, draw: 0, unknown: 0, rate: 0 };
      var o = map[k];
      o.games++;
      if (r.res === 'win') o.win++;
      else if (r.res === 'lose') o.loss++;
      else if (r.res === 'draw') o.draw++;
      else o.unknown++;
    }
    var known = s.win + s.loss + s.draw;
    s.rate = known ? Math.round(s.win * 100 / known) : 0;
    s.score = known ? Math.round((s.win + s.draw * 0.5) * 100 / known) : 0;
    s.opps = Object.keys(map).map(function (k) { return map[k]; });
    s.opps.forEach(function (o) {
      var kn = o.win + o.loss + o.draw;
      o.rate = kn ? Math.round(o.win * 100 / kn) : 0;
    });
    s.opps.sort(function (a, b) { return (b.games - a.games) || (b.rate - a.rate) || a.name.localeCompare(b.name); });
    return s;
  }


  /* أيقونات SVG صغيرة بدل الإيموجي (الإيموجي مش مضمون يترسم على كل جهاز) */
  function svgArchive(size) {
    var n = size || 30;
    return '<svg viewBox="0 0 24 24" width="' + n + '" height="' + n + '" fill="none" stroke="currentColor" ' +
      'stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<rect x="3" y="4" width="18" height="4.6" rx="1.2"/>' +
      '<path d="M4.7 8.6v10.1A1.3 1.3 0 0 0 6 20h12a1.3 1.3 0 0 0 1.3-1.3V8.6"/>' +
      '<path d="M9.6 13.2h4.8"/></svg>';
  }
  function svgTag(size) {
    var n = size || 15;
    return '<svg viewBox="0 0 24 24" width="' + n + '" height="' + n + '" fill="none" stroke="currentColor" ' +
      'stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M20.4 13.6 13.6 20.4a1.8 1.8 0 0 1-2.5 0L3.6 12.9a1.8 1.8 0 0 1-.5-1.3V4.8A1.8 1.8 0 0 1 4.8 3h6.8a1.8 1.8 0 0 1 1.3.5l7.5 7.5a1.8 1.8 0 0 1 0 2.6Z"/>' +
      '<circle cx="8" cy="8" r="1.5"/></svg>';
  }

  /* ==================== الواجهة ==================== */
  var UI = null;

  function chipBtn(kind, value, label, count, title) {
    return '<button type="button" class="arch-chip" data-k="' + esc(kind) + '" data-v="' + esc(value) + '"' +
      (title ? ' title="' + esc(title) + '"' : '') + '>' + esc(label) +
      (count != null ? '<i>' + count + '</i>' : '') + '</button>';
  }

  function facetCounts(rows) {
    var c = { res: {}, tc: {}, op: {}, tg: {}, mode: {}, noOp: 0, noTg: 0, noDur: 0 };
    rows.forEach(function (r) {
      c.res[r.res] = (c.res[r.res] || 0) + 1;
      c.tc[r.tc] = (c.tc[r.tc] || 0) + 1;
      c.mode[r.mode] = (c.mode[r.mode] || 0) + 1;
      if (r.op) c.op[r.op.id] = (c.op[r.op.id] || 0) + 1; else c.noOp++;
      if (r.tags.length) r.tags.forEach(function (t) { c.tg[norm(t)] = (c.tg[norm(t)] || 0) + 1; });
      else c.noTg++;
      if (r.dur == null) c.noDur++;
    });
    return c;
  }

  function tagsChipsHtml() {
    var c = facetCounts(ROWS);
    var tags = allTags();
    return tags.map(function (t) { return chipBtn('tg', t.label, t.label, t.n); }).join('') +
      (c.noTg ? chipBtn('tg', '__none', S('noTags'), c.noTg) : '');
  }

  function sortOptions() {
    return [['newest', S('sNewest')], ['oldest', S('sOldest')], ['movesDesc', S('sLong')],
      ['movesAsc', S('sShort')], ['durDesc', S('sDurDesc')], ['durAsc', S('sDurAsc')]]
      .map(function (o) {
        return '<option value="' + o[0] + '"' + (F.sort === o[0] ? ' selected' : '') + '>' + esc(o[1]) + '</option>';
      }).join('');
  }

  function filterPanelHtml() {
    var rows = ROWS, c = facetCounts(rows);
    var tags = allTags();
    var openIds = {};
    rows.forEach(function (r) { if (r.op) openIds[r.op.id] = r.op.name; });

    var resChips = chipBtn('res', 'win', S('win'), c.res.win || 0) +
      chipBtn('res', 'lose', S('loss'), c.res.lose || 0) +
      chipBtn('res', 'draw', S('draw'), c.res.draw || 0) +
      (c.res.unknown ? chipBtn('res', 'unknown', S('unknown'), c.res.unknown) : '');

    var dateChips = chipBtn('date', 'all', S('allTime'), null) +
      chipBtn('date', 'today', S('today'), null) +
      chipBtn('date', 'week', S('week'), null) +
      chipBtn('date', 'month', S('month'), null) +
      chipBtn('date', 'custom', S('custom'), null);

    var tcChips = chipBtn('tc', 'bullet', S('bullet'), c.tc.bullet || 0) +
      chipBtn('tc', 'blitz', S('blitz'), c.tc.blitz || 0) +
      chipBtn('tc', 'classic', S('classic'), c.tc.classic || 0) +
      chipBtn('tc', 'none', S('noClock'), c.tc.none || 0);

    var opChips = Object.keys(openIds).map(function (id) {
      return chipBtn('op', id, openIds[id], c.op[id] || 0);
    }).join('') + (c.noOp ? chipBtn('op', '__none', S('noOpening'), c.noOp) : '');

    var tgChips = tagsChipsHtml();

    var modeChips = chipBtn('mode', 'all', S('all'), null) +
      chipBtn('mode', 'bot', S('modeBot'), c.mode.bot || 0) +
      chipBtn('mode', 'stage', S('modeStage'), c.mode.stage || 0) +
      chipBtn('mode', 'online', S('modeOnline'), c.mode.online || 0) +
      chipBtn('mode', 'local', S('modeLocal'), c.mode.local || 0) +
      chipBtn('mode', 'imported', S('modeImported'), c.mode.imported || 0);

    var oppList = {};
    rows.forEach(function (r) { if (r.opp) oppList[norm(r.opp)] = r.opp; });
    var dl = Object.keys(oppList).map(function (k) { return '<option value="' + esc(oppList[k]) + '"></option>'; }).join('');

    return '' +
      '<div class="arch-fcard">' +
      '  <label class="arch-flab" for="archQ">' + esc(S('search')) + '</label>' +
      '  <div class="arch-searchwrap"><span aria-hidden="true">⌕</span>' +
      '  <input class="arch-input" id="archQ" type="search" autocomplete="off" placeholder="' + esc(S('searchPh')) + '"></div>' +
      '</div>' +
      '<div class="arch-fcard">' +
      '  <span class="arch-flab">' + esc(S('result')) + '</span>' +
      '  <div class="arch-chips" data-f="res">' + resChips + '</div>' +
      '</div>' +
      '<div class="arch-fcard">' +
      '  <label class="arch-flab" for="archOpp">' + esc(S('opp')) + '</label>' +
      '  <input class="arch-input" id="archOpp" type="text" autocomplete="off" list="archOppList" placeholder="' + esc(S('oppPh')) + '">' +
      '  <datalist id="archOppList">' + dl + '</datalist>' +
      '</div>' +
      '<div class="arch-fcard">' +
      '  <span class="arch-flab">' + esc(S('date')) + '</span>' +
      '  <div class="arch-chips" data-f="date">' + dateChips + '</div>' +
      '  <div class="arch-range arch-dates" id="archDates" hidden>' +
      '    <label>' + esc(S('from')) + '<input class="arch-input" id="archFrom" type="date"></label>' +
      '    <label>' + esc(S('to')) + '<input class="arch-input" id="archTo" type="date"></label>' +
      '  </div>' +
      '</div>' +
      '<div class="arch-fcard">' +
      '  <span class="arch-flab">' + esc(S('moves')) + '</span>' +
      '  <div class="arch-range">' +
      '    <input class="arch-input" id="archMvMin" type="number" min="0" step="1" inputmode="numeric" placeholder="' + esc(S('from')) + '">' +
      '    <span aria-hidden="true">–</span>' +
      '    <input class="arch-input" id="archMvMax" type="number" min="0" step="1" inputmode="numeric" placeholder="' + esc(S('to')) + '">' +
      '  </div>' +
      '</div>' +
      '<div class="arch-fcard">' +
      '  <span class="arch-flab">' + esc(S('length')) + '</span>' +
      '  <div class="arch-range">' +
      '    <input class="arch-input" id="archDuMin" type="number" min="0" step="1" inputmode="numeric" placeholder="' + esc(S('from')) + '">' +
      '    <span aria-hidden="true">–</span>' +
      '    <input class="arch-input" id="archDuMax" type="number" min="0" step="1" inputmode="numeric" placeholder="' + esc(S('to')) + '">' +
      '  </div>' +
      '  <span class="arch-flab arch-flab-sub">' + esc(S('speed')) + '</span>' +
      '  <div class="arch-chips" data-f="tc">' + tcChips + '</div>' +
      '</div>' +
      '<div class="arch-fcard">' +
      '  <span class="arch-flab">' + esc(S('opening')) + '</span>' +
      '  <div class="arch-chips" data-f="op">' + opChips + '</div>' +
      '</div>' +
      '<div class="arch-fcard">' +
      '  <span class="arch-flab">' + esc(S('tags')) + '</span>' +
      '  <div class="arch-chips" data-f="tg">' + (tgChips || '<span class="arch-hint">' + esc(S('noTags')) + '</span>') + '</div>' +
      '</div>' +
      '<div class="arch-fcard">' +
      '  <span class="arch-flab">' + esc(S('mode')) + '</span>' +
      '  <div class="arch-chips" data-f="mode">' + modeChips + '</div>' +
      '</div>';
  }

  function render() {
    var host = view();
    if (!host) return;
    F = cleanFilter(DB.last || blankFilter());
    ROWS_SIG = '';
    buildRows();

    var wrap = h('<div class="page arch-page" dir="' + (langKey() === 'en' ? 'ltr' : 'rtl') + '">' +
      '<div class="page-head">' +
      '  <h2 class="page-title">' + esc(S('title')) + '</h2>' +
      '  <p class="page-sub">' + esc(S('sub')) + '</p>' +
      '</div>' +
      '<div class="arch-bar">' +
      '  <button type="button" class="btn ghost arch-ftoggle" id="archFToggle" aria-expanded="false">⚙ ' + esc(S('filters')) + '</button>' +
      '  <label class="arch-sortwrap"><span>' + esc(S('sort')) + '</span>' +
      '  <select class="arch-select" id="archSort">' + sortOptions() + '</select></label>' +
      '  <button type="button" class="btn" id="archSaveBtn">' + esc(S('saveFilter')) + '</button>' +
      '  <button type="button" class="btn ghost" id="archClearBtn">' + esc(S('clear')) + '</button>' +
      '  <button type="button" class="btn primary arch-export" id="archExportBtn">⬇ ' + esc(S('export')) + '</button>' +
      '</div>' +
      '<div class="arch-savedwrap" id="archSavedWrap" hidden>' +
      '  <span class="arch-flab">' + esc(S('savedTitle')) + '</span>' +
      '  <div class="arch-saved" id="archSaved"></div>' +
      '</div>' +
      '<div class="arch-layout">' +
      '  <aside class="arch-side" id="archSide">' + filterPanelHtml() + '</aside>' +
      '  <section class="arch-main">' +
      '    <div class="arch-count" id="archCount" role="status" aria-live="polite"></div>' +
      '    <div class="arch-note" id="archNote" hidden></div>' +
      '    <div class="arch-stats" id="archStats"></div>' +
      '    <details class="arch-oppbox" id="archOppBox"><summary>' + esc(S('oppStats')) + '</summary>' +
      '      <div class="arch-opptable" id="archOppStats"></div></details>' +
      '    <div class="arch-list" id="archList"></div>' +
      '    <div class="arch-empty" id="archEmpty" hidden></div>' +
      '  </section>' +
      '</div>' +
      '</div>');
    host.appendChild(wrap);

    UI = {
      wrap: wrap,
      side: wrap.querySelector('#archSide'),
      q: wrap.querySelector('#archQ'),
      opp: wrap.querySelector('#archOpp'),
      sort: wrap.querySelector('#archSort'),
      dates: wrap.querySelector('#archDates'),
      from: wrap.querySelector('#archFrom'),
      to: wrap.querySelector('#archTo'),
      mvMin: wrap.querySelector('#archMvMin'),
      mvMax: wrap.querySelector('#archMvMax'),
      duMin: wrap.querySelector('#archDuMin'),
      duMax: wrap.querySelector('#archDuMax'),
      count: wrap.querySelector('#archCount'),
      note: wrap.querySelector('#archNote'),
      stats: wrap.querySelector('#archStats'),
      oppBox: wrap.querySelector('#archOppBox'),
      oppStats: wrap.querySelector('#archOppStats'),
      list: wrap.querySelector('#archList'),
      empty: wrap.querySelector('#archEmpty'),
      saved: wrap.querySelector('#archSaved'),
      savedWrap: wrap.querySelector('#archSavedWrap')
    };
    wire();
    paint();
  }

  function on(el, ev, fn) { if (el) el.addEventListener(ev, fn); }

  function persistSoon() {
    clearTimeout(persistSoon._t);
    persistSoon._t = setTimeout(function () {
      DB.last = copyFilter(F);
      save(DB);
    }, 400);
  }

  var CURRENT = [];
  var paintSoon = null;

  function apply(immediate) {
    persistSoon();
    syncChips();
    if (immediate) { paint(); return; }
    clearTimeout(paintSoon);
    paintSoon = setTimeout(paint, 70);
  }

  function toggleChip(kind, value) {
    function flip(arr, v) {
      var i = arr.indexOf(v);
      if (i > -1) arr.splice(i, 1); else arr.push(v);
    }
    if (kind === 'date') F.date = value;
    else if (kind === 'mode') F.mode = value;
    else if (kind === 'res') flip(F.res, value);
    else if (kind === 'tc') flip(F.tc, value);
    else if (kind === 'op') flip(F.op, value);
    else if (kind === 'tg') flip(F.tg, value);
  }

  function syncChips() {
    if (!UI || !UI.side) return;
    UI.side.querySelectorAll('.arch-chip').forEach(function (chip) {
      var k = chip.getAttribute('data-k'), v = chip.getAttribute('data-v'), on_ = false;
      if (k === 'date') on_ = F.date === v;
      else if (k === 'mode') on_ = F.mode === v;
      else if (k === 'res') on_ = F.res.indexOf(v) > -1;
      else if (k === 'tc') on_ = F.tc.indexOf(v) > -1;
      else if (k === 'op') on_ = F.op.indexOf(v) > -1;
      else if (k === 'tg') on_ = F.tg.indexOf(v) > -1;
      chip.classList.toggle('on', on_);
      chip.setAttribute('aria-pressed', on_ ? 'true' : 'false');
    });
    if (UI.dates) UI.dates.hidden = F.date !== 'custom';
  }

  function syncInputs() {
    if (!UI) return;
    if (UI.q && UI.q.value !== F.q) UI.q.value = F.q;
    if (UI.opp && UI.opp.value !== F.opp) UI.opp.value = F.opp;
    if (UI.sort) UI.sort.value = F.sort;
    if (UI.from) UI.from.value = F.from;
    if (UI.to) UI.to.value = F.to;
    if (UI.mvMin) UI.mvMin.value = F.mvMin;
    if (UI.mvMax) UI.mvMax.value = F.mvMax;
    if (UI.duMin) UI.duMin.value = F.duMin;
    if (UI.duMax) UI.duMax.value = F.duMax;
    syncChips();
  }

  function wire() {
    var w = UI;
    on(w.q, 'input', function () { F.q = w.q.value || ''; apply(); });
    on(w.opp, 'input', function () { F.opp = w.opp.value || ''; apply(); });
    on(w.sort, 'change', function () { F.sort = w.sort.value; apply(true); });
    on(w.from, 'change', function () { F.from = w.from.value || ''; apply(true); });
    on(w.to, 'change', function () { F.to = w.to.value || ''; apply(true); });
    [['mvMin', 'mvMin'], ['mvMax', 'mvMax'], ['duMin', 'duMin'], ['duMax', 'duMax']].forEach(function (p) {
      var el = w[p[0]];
      on(el, 'input', function () {
        var v = String(el.value || '').replace(/[^\d]/g, '');
        if (v !== el.value) el.value = v;
        F[p[1]] = v;
        apply();
      });
    });

    on(w.side, 'click', function (e) {
      var chip = e.target.closest ? e.target.closest('.arch-chip') : null;
      if (!chip) return;
      click();
      toggleChip(chip.getAttribute('data-k'), chip.getAttribute('data-v'));
      apply(true);
    });

    on(document.getElementById('archFToggle'), 'click', function () {
      click();
      var open = w.side.classList.toggle('open');
      this.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    on(document.getElementById('archClearBtn'), 'click', function () {
      click();
      F = blankFilter();
      syncInputs();
      persistSoon();
      paint();
    });
    on(document.getElementById('archSaveBtn'), 'click', function () { click(); openSaveFilter(); });
    on(document.getElementById('archExportBtn'), 'click', function () { click(); exportRows(); });

    on(w.list, 'click', function (e) {
      var tagBtn = e.target.closest ? e.target.closest('.arch-tagbtn') : null;
      if (tagBtn) {
        click();
        var id = tagBtn.getAttribute('data-id');
        var row = findRow(id);
        if (row) openTagModal(row);
        return;
      }
      var rowBtn = e.target.closest ? e.target.closest('.arch-row') : null;
      if (rowBtn) {
        click();
        go('#/analysis/' + rowBtn.getAttribute('data-id'));
      }
    });

    on(w.saved, 'click', function (e) {
      var del = e.target.closest ? e.target.closest('.arch-del') : null;
      if (del) {
        click();
        var did = del.getAttribute('data-id');
        DB.saved = DB.saved.filter(function (s) { return s.id !== did; });
        save(DB);
        paintSaved();
        return;
      }
      var use = e.target.closest ? e.target.closest('.arch-apply') : null;
      if (use) {
        click();
        var sid = use.getAttribute('data-id');
        var found = null;
        DB.saved.forEach(function (s) { if (s.id === sid) found = s; });
        if (!found) return;
        F = cleanFilter(found.f);
        syncInputs();
        persistSoon();
        paint();
      }
    });
  }

  function findRow(id) {
    for (var i = 0; i < ROWS.length; i++) if (ROWS[i].id === id) return ROWS[i];
    return null;
  }

  /* الفلتر مع كل حاجة ما عدا الطول — عشان نعدّ اللي اتشال بسبب مدة غير معروفة */
  function matchesExceptDur(row) {
    var saved = { duMin: F.duMin, duMax: F.duMax };
    F.duMin = ''; F.duMax = '';
    var ok = matches(row, F);
    F.duMin = saved.duMin; F.duMax = saved.duMax;
    return ok;
  }

  function paint() {
    if (!UI || !document.body.contains(UI.wrap)) return;
    var all = ROWS;
    var shown = sortRows(all.filter(function (r) { return matches(r, F); }), F.sort);
    CURRENT = shown;

    UI.count.textContent = S('count', { n: shown.length, t: all.length });

    var droppedForDur = 0;
    if (F.duMin !== '' || F.duMax !== '') {
      all.forEach(function (r) {
        if (r.dur == null && matchesExceptDur(r)) droppedForDur++;
      });
    }
    if (UI.note) {
      UI.note.hidden = !droppedForDur;
      UI.note.textContent = droppedForDur ? S('noDur', { n: droppedForDur }) : '';
    }

    var st = statsOf(shown);
    paintStats(st);
    paintList(shown);
    paintSaved();

    if (UI.empty) {
      var noRows = all.length === 0;
      UI.empty.hidden = shown.length > 0;
      if (!shown.length) {
        UI.empty.innerHTML = '<p>' + esc(noRows ? S('emptyAll') : S('empty')) + '</p>' +
          (noRows ? '' : '<button type="button" class="btn ghost" id="archEmptyClear">' + esc(S('clear')) + '</button>');
        var b = UI.empty.querySelector('#archEmptyClear');
        on(b, 'click', function () { click(); F = blankFilter(); syncInputs(); persistSoon(); paint(); });
      }
    }
  }

  function paintStats(st) {
    if (!UI.stats) return;
    var known = st.win + st.loss + st.draw;
    var wPct = known ? (st.win * 100 / known) : 0;
    var dPct = known ? (st.draw * 100 / known) : 0;
    var lPct = known ? (st.loss * 100 / known) : 0;
    UI.stats.innerHTML = '<div class="arch-statgrid">' +
      '<div class="arch-stat"><b>' + st.games + '</b><span>' + esc(S('games')) + '</span></div>' +
      '<div class="arch-stat win"><b>' + st.win + '</b><span>' + esc(S('win')) + '</span></div>' +
      '<div class="arch-stat lose"><b>' + st.loss + '</b><span>' + esc(S('loss')) + '</span></div>' +
      '<div class="arch-stat draw"><b>' + st.draw + '</b><span>' + esc(S('draw')) + '</span></div>' +
      '<div class="arch-stat rate"><b>' + st.rate + '%</b><span>' + esc(S('rate')) + '</span></div>' +
      '</div>' +
      (known ? '<div class="arch-split" title="' + esc(S('stats')) + '">' +
        '<i class="w" style="width:' + wPct.toFixed(1) + '%"></i>' +
        '<i class="d" style="width:' + dPct.toFixed(1) + '%"></i>' +
        '<i class="l" style="width:' + lPct.toFixed(1) + '%"></i></div>' : '') +
      (st.unknown ? '<div class="arch-note">' + esc(S('unknown')) + ': ' + st.unknown + '</div>' : '');

    if (!UI.oppStats) return;
    if (!st.opps.length) { UI.oppStats.innerHTML = ''; return; }
    UI.oppStats.innerHTML = '<div class="arch-optable">' +
      '<div class="arch-ophead"><span>' + esc(S('opp')) + '</span><span>' + esc(S('oppGames')) +
      '</span><span>W · L · D</span><span>' + esc(S('oppRate')) + '</span></div>' +
      st.opps.map(function (o) {
        return '<div class="arch-oprow">' +
          '<span class="arch-opname">' + esc(o.name) + '</span>' +
          '<span class="arch-opnum">' + o.games + '</span>' +
          '<span class="arch-opnum">' + o.win + ' · ' + o.loss + ' · ' + o.draw + '</span>' +
          '<span class="arch-oprate"><i style="width:' + o.rate + '%"></i><b>' + o.rate + '%</b></span>' +
          '</div>';
      }).join('') + '</div>';
  }

  function paintList(shown) {
    if (!UI.list) return;
    var html = shown.map(function (r) {
      var meta = [stamp(r.ts), modeLabel(r.mode), r.opening ? r.opening.name : S('noOpening')];
      var tagsHtml = r.tags.map(function (t) {
        return '<span class="arch-rtag">' + esc(t) + '</span>';
      }).join('');
      var durTxt = r.dur != null ? Math.max(1, Math.round(r.dur / 60000)) + ' ' + S('minutes') : '—';
      return '<div class="arch-item" data-id="' + esc(r.id) + '">' +
        '<button type="button" class="arch-row" data-id="' + esc(r.id) + '" title="' + esc(S('openRow')) + '">' +
        '  <span class="arch-res" data-r="' + r.res + '">' + esc(r.resLabel) + '</span>' +
        '  <span class="arch-rmain">' +
        '    <span class="arch-ropp">' + esc(r.opp || '—') + '</span>' +
        '    <span class="arch-rmeta">' + esc(meta.join(' · ')) + '</span>' +
        '  </span>' +
        '  <span class="arch-rtags">' + tagsHtml + '</span>' +
        '  <span class="arch-rnum">' + r.moves + ' ' + esc(S('movesUnit')) + '</span>' +
        '  <span class="arch-rnum arch-rdur" title="' + esc(S('length')) + '">' + esc(durTxt) + '</span>' +
        '</button>' +
        '<button type="button" class="arch-tagbtn" data-id="' + esc(r.id) + '" title="' + esc(S('tagsBtn')) +
        '" aria-label="' + esc(S('tagsBtn')) + '">' + svgTag(15) + '</button>' +
        '</div>';
    }).join('');
    UI.list.innerHTML = html;
  }

  function paintSaved() {
    if (!UI.saved || !UI.savedWrap) return;
    var list = Array.isArray(DB.saved) ? DB.saved : [];
    UI.savedWrap.hidden = !list.length;
    UI.saved.innerHTML = list.map(function (s) {
      return '<span class="arch-savedchip">' +
        '<button type="button" class="arch-apply" data-id="' + esc(s.id) + '">' + esc(s.name) + '</button>' +
        '<button type="button" class="arch-del" data-id="' + esc(s.id) + '" aria-label="' + esc(S('del')) + '">✕</button>' +
        '</span>';
    }).join('');
  }

  /* ==================== الوسوم ==================== */
  function invalidate() {
    ROWS_SIG = '';
    buildRows();
  }

  function openTagModal(row) {
    var sel = tagsOf(row.id).slice();
    var sugg = (SUGGEST[langKey()] || SUGGEST.ar).slice();
    allTags().forEach(function (t) {
      var seen = false;
      for (var i = 0; i < sugg.length; i++) if (norm(sugg[i]) === norm(t.label)) seen = true;
      if (!seen) sugg.push(t.label);
    });
    row.tags.forEach(function (t) {
      var seen = false;
      for (var i = 0; i < sugg.length; i++) if (norm(sugg[i]) === norm(t)) seen = true;
      if (!seen) sugg.unshift(t);
    });

    var ov = App.modal({
      title: S('tagTitle'),
      html: '<div class="arch-tagmodal">' +
        '<div class="arch-chips" id="archTagChips"></div>' +
        '<input class="arch-input" id="archTagInput" type="text" autocomplete="off" placeholder="' + esc(S('tagPh')) + '">' +
        '<p class="arch-hint">' + esc(S('tagHint')) + '</p>' +
        '</div>',
      actions: [
        { label: S('cancel'), kind: 'ghost' },
        {
          label: S('save'), kind: 'primary', onClick: function () {
            setTags(row.id, sel);
            toast(S('tagSaved'));
            invalidate();
            if (UI && UI.side) {
              /* الوسوم الجديدة لازم تبان في الفلتر من غير ما نعيد رسم الصفحة كلها */
              var fcard = UI.side.querySelector('[data-f="tg"]');
              if (fcard) {
                fcard.innerHTML = tagsChipsHtml() ||
                  '<span class="arch-hint">' + esc(S('noTags')) + '</span>';
              }
            }
            paint();
          }
        }
      ]
    });

    var box = ov.querySelector('#archTagChips');
    var input = ov.querySelector('#archTagInput');

    function add(raw) {
      String(raw || '').split(/[,،]/).forEach(function (part) {
        var v = part.trim();
        if (!v) return;
        var dup = false;
        for (var i = 0; i < sel.length; i++) if (norm(sel[i]) === norm(v)) dup = true;
        if (!dup) sel.push(v);
      });
      draw();
    }
    function draw() {
      box.innerHTML = sugg.map(function (t) {
        var on_ = false;
        for (var i = 0; i < sel.length; i++) if (norm(sel[i]) === norm(t)) on_ = true;
        return '<button type="button" class="arch-chip' + (on_ ? ' on' : '') + '" data-t="' + esc(t) +
          '" aria-pressed="' + (on_ ? 'true' : 'false') + '">' + esc(t) + '</button>';
      }).join('');
    }
    box.addEventListener('click', function (e) {
      var chip = e.target.closest ? e.target.closest('.arch-chip') : null;
      if (!chip) return;
      var v = chip.getAttribute('data-t');
      var at = -1;
      for (var i = 0; i < sel.length; i++) if (norm(sel[i]) === norm(v)) at = i;
      if (at > -1) sel.splice(at, 1); else sel.push(v);
      draw();
    });
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.keyCode === 13) {
        e.preventDefault();
        add(input.value);
        input.value = '';
      }
    });
    draw();
    try { input.focus(); } catch (e) {}
  }

  /* ==================== الفلاتر المحفوظة ==================== */
  function describeFilter(f) {
    var bits = [];
    if (f.res.length) bits.push(f.res.map(function (r) {
      return r === 'win' ? S('win') : r === 'lose' ? S('loss') : r === 'draw' ? S('draw') : S('unknown');
    }).join('/'));
    if (f.opp) bits.push(f.opp);
    if (f.date !== 'all') bits.push(f.date === 'today' ? S('today') : f.date === 'week' ? S('week') : f.date === 'month' ? S('month') : S('custom'));
    if (f.op.length) bits.push(f.op.map(function (id) { return openingName(id); }).join('/'));
    if (f.tg.length) bits.push(f.tg.join('/'));
    if (f.mode !== 'all') bits.push(modeLabel(f.mode));
    if (f.q) bits.push(f.q);
    return bits.join(' · ').slice(0, 60) || S('filteredBy');
  }

  function openingName(id) {
    if (id === '__none') return S('noOpening');
    var t = openingTable();
    for (var i = 0; i < t.length; i++) if (t[i].id === id) return pick3(t[i].name);
    return id;
  }

  function openSaveFilter() {
    var def = describeFilter(F);
    var ov = App.modal({
      title: S('saveFilter'),
      html: '<div class="arch-tagmodal"><input class="arch-input" id="archFilterName" type="text" autocomplete="off" ' +
        'placeholder="' + esc(S('namePh')) + '" value="' + esc(def) + '"></div>',
      actions: [
        { label: S('cancel'), kind: 'ghost' },
        {
          label: S('save'), kind: 'primary', onClick: function () {
            var input = ov.querySelector('#archFilterName');
            var name = String((input && input.value) || '').trim() || def;
            DB.saved = (Array.isArray(DB.saved) ? DB.saved : []).filter(function (s) { return s.name !== name; });
            DB.saved.unshift({ id: 'f' + Date.now().toString(36), name: name.slice(0, 48), f: copyFilter(F) });
            if (DB.saved.length > 20) DB.saved.length = 20;
            save(DB);
            toast(S('filterSaved'));
            paintSaved();
          }
        }
      ]
    });
    var input = ov.querySelector('#archFilterName');
    if (input) { try { input.focus(); input.select(); } catch (e) {} }
  }

  /* ==================== تصدير PGN ==================== */
  function exportRows() {
    var rows = CURRENT || [];
    if (!rows.length) { toast(S('nothing')); return; }
    if (!window.PGN || !PGN.writeAll || !PGN.save) { toast(S('nothing')); return; }
    var text = '';
    try { text = PGN.writeAll(rows.map(function (r) { return r.rec; })); } catch (e) { text = ''; }
    if (!text) { toast(S('nothing')); return; }
    if (PGN.save(text, 'shab7maser-archive-' + ymd() + '.pgn')) {
      toast(S('exported', { n: rows.length }));
    }
  }

  /* ==================== تسجيل طول المباراة ==================== */
  function installDuration() {
    if (window.__archDurHooked) return true;
    if (!window.Game || !window.History || typeof History.add !== 'function') return false;
    window.__archDurHooked = true;

    var G0 = window.Game;
    function WrappedGame(opts) {
      G0.call(this, opts);
      try { this.__archStart = Date.now(); } catch (e) {}
    }
    WrappedGame.prototype = G0.prototype;
    window.Game = WrappedGame;

    var finish = G0.prototype.finish;
    if (typeof finish === 'function') {
      G0.prototype.finish = function () {
        try {
          if (this.__archStart) window.__archDurMs = Math.max(0, Date.now() - this.__archStart);
        } catch (e) {}
        return finish.apply(this, arguments);
      };
    }

    var add = History.add;
    History.add = function (rec) {
      try {
        if (rec && typeof rec.durationMs !== 'number') {
          var ms = window.__archDurMs;
          /* احتياطي: المباراة نفسها لسه مفتوحة، فبناخد بدايتها من نسخة اللعب */
          if (typeof ms !== 'number' || !(ms > 0)) {
            var g = null;
            try { g = window.App && App.currentGame ? App.currentGame() : null; } catch (e2) { g = null; }
            if (g && typeof g.__archStart === 'number') ms = Math.max(0, Date.now() - g.__archStart);
          }
          if (typeof ms === 'number' && ms > 0) rec.durationMs = ms;
        }
      } catch (e) {}
      var out = add.apply(this, arguments);
      window.__archDurMs = null;
      ROWS_SIG = '';
      return out;
    };
    return true;
  }

  /* ==================== زراير الدخول ==================== */
  function decorate(name) {
    if (name === 'history') {
      var tools = document.querySelector('#view .hist-tools');
      if (tools && !document.getElementById('archOpenBtn')) {
        var btn = h('<button type="button" class="btn" id="archOpenBtn">' + esc(S('openBtn')) + '</button>');
        btn.insertAdjacentHTML('afterbegin', svgArchive(15) + ' ');
        btn.addEventListener('click', function () { click(); go('#/' + ROUTE); });
        tools.appendChild(btn);
      }
    } else if (name === 'home') {
      var home = document.querySelector('#view > .page.home');
      if (home && !home.querySelector('.arch-homecard')) {
        var secs = home.querySelectorAll('.modes');
        var sec = secs.length ? secs[secs.length - 1] : null;
        if (sec) {
          var card = h('<button type="button" class="mode-card arch-homecard" data-arch="1">' +
            '<span class="mode-glyph">' + svgArchive(30) + '</span>' +
            '<span class="mode-title">' + esc(S('toolCard')) + '</span>' +
            '<span class="mode-desc">' + esc(S('homeDesc')) + '</span></button>');
          card.addEventListener('click', function () { click(); go('#/' + ROUTE); });
          sec.appendChild(card);
        }
      }
    }
  }

  function decorateTools() {
    var modes = document.querySelector('#view .ex-modes');
    if (!modes || modes.querySelector('.arch-toolcard')) return;
    var card = h('<button type="button" class="mode-card arch-toolcard" data-arch="1">' +
      '<span class="mode-glyph">' + svgArchive(30) + '</span>' +
      '<span class="mode-title">' + esc(S('toolCard')) + '</span>' +
      '<span class="mode-desc">' + esc(S('toolDesc')) + '</span></button>');
    card.addEventListener('click', function () { click(); go('#/' + ROUTE); });
    modes.appendChild(card);
  }

  /* ==================== الربط بالواجهة ==================== */
  function installRoute() {
    if (!window.Extras || !window.App || window.__archRoute) return !!window.__archRoute;
    window.__archRoute = true;

    var owns = Extras.owns, renderExtras = Extras.render;
    Extras.owns = function (name) { return name === ROUTE || owns.apply(this, arguments); };
    Extras.render = function (name, parts) {
      if (name === ROUTE) { render(); return; }
      var res = renderExtras.apply(this, arguments);
      try { if (name === 'tools') decorateTools(); } catch (e) {}
      return res;
    };

    var appRender = App.render;
    App.render = function () {
      var res = appRender.apply(this, arguments);
      try {
        var name = (location.hash || '#/home').replace(/^#\/?/, '').split('/')[0] || 'home';
        if (name !== ROUTE) decorate(name);
      } catch (e) {}
      return res;
    };
    return true;
  }

  function install() {
    installDuration();
    installRoute();
  }
  install();
  if (!window.__archRoute || !window.__archDurHooked) {
    document.addEventListener('DOMContentLoaded', install);
    window.addEventListener('load', install);
  }

  window.Archive = {
    render: render,
    rows: buildRows,
    stats: statsOf,
    filter: function () { return copyFilter(F); },
    tagsOf: tagsOf,
    setTags: setTags,
    allTags: allTags,
    openingOf: openingOf,
    match: matches,
    sortRows: sortRows,
    describe: describeFilter,
    exportRows: exportRows,
    reset: function () { F = blankFilter(); }
  };
})();
