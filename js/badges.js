/* «الأوسمة» — صفحة أوسمة (20 وسام) بتتحسب من اللي متسجل على الجهاز بس:
   السجل (history)، الإحصاءات (stats)، التدريبات (puzzles)، المراحل والنجوم (progress)،
   حركة النقط (pointsLog)، أيام اللعب (playDays)، الستريك (daily/streakBest)،
   بطولة الأسبوع (koTournament/koHistory)، ونهايات اللعب (localStorage).
   صفحة عرض بس: مفيش نقط بتتصرف ومفيش حاجة بتتبعت. الملف مستقل: بيحط زرّه في
   الشريط وبيرسم صفحته من غير ما يلمس أي ملف تاني. */
(function () {
  'use strict';

  var ROUTE = 'badges';

  /* ---------- أدوات صغيرة ---------- */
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
  function go(hash) { if (window.App) window.App.go(hash); }
  function click() { if (window.Sound) window.Sound.click(); }
  function storeGet(k, d) {
    try { var v = window.Store.get(k); return (v === undefined || v === null) ? d : v; }
    catch (e) { return d; }
  }
  function obj(k) {
    var v = storeGet(k, null);
    return (v && typeof v === 'object' && !Array.isArray(v)) ? v : {};
  }
  function arr(k) { var v = storeGet(k, null); return Array.isArray(v) ? v : []; }
  function local(k) {
    try { var raw = localStorage.getItem(k); return raw ? JSON.parse(raw) : null; }
    catch (e) { return null; }
  }
  function num(n) { return String(Math.round(n || 0)); }
  function dText(ts) {
    if (!ts || typeof ts !== 'number') return '';
    var d = new Date(ts);
    if (isNaN(d.getTime())) return '';
    return d.getDate() + '/' + (d.getMonth() + 1) + '/' + d.getFullYear();
  }
  function dayTs(key) {
    var p = String(key || '').split('-');
    if (p.length !== 3) return 0;
    var t = new Date(+p[0], (+p[1]) - 1, +p[2]).getTime();
    return isNaN(t) ? 0 : t;
  }

  /* ---------- قراءة الأرقام من الجهاز ---------- */
  function resOf(r) {
    if (window.History && History.resultKey) {
      var k = History.resultKey(r && r.outcome);
      return k === 'lose' ? 'loss' : k;
    }
    var o = r && r.outcome;
    if (o === 'win' || o === 'white') return 'win';
    if (o === 'loss' || o === 'black') return 'loss';
    return 'draw';
  }

  function collect() {
    var hist = arr('history').filter(function (r) {
      return r && typeof r === 'object' && r.mode !== 'imported';   // ملف مستورد مش مباراة لعبتها
    });

    var tsList = [];
    var wins = 0, mateWins = 0, fastWins = 0;
    var winTs = [], mateTs = [], fastTs = [];
    var levelTs = {};
    var maxWonLevel = 0;

    hist.forEach(function (r) {
      var t = (typeof r.ts === 'number') ? r.ts : 0;
      if (t) tsList.push(t);
      if (resOf(r) !== 'win') return;
      wins++;
      if (t) winTs.push(t);
      if (r.reason === 'checkmate') { mateWins++; if (t) mateTs.push(t); }
      var mv = Math.ceil(((r.moves || []).length) / 2);
      if (mv && mv <= 20) { fastWins++; if (t) fastTs.push(t); }
      var lv = +r.level || 0;
      if ((r.mode === 'open' || r.mode === 'stage') && lv > 0) {
        if (lv > maxWonLevel) maxWonLevel = lv;
        if (t && (!levelTs[lv] || t < levelTs[lv])) levelTs[lv] = t;
      }
    });
    tsList.sort(function (a, b) { return a - b; });
    winTs.sort(function (a, b) { return a - b; });
    mateTs.sort(function (a, b) { return a - b; });
    fastTs.sort(function (a, b) { return a - b; });

    /* التدريبات والمراحل */
    var puzzles = (window.Store && Store.puzzlesSolved) ? Store.puzzlesSolved() : 0;
    var prog = obj('progress');
    var stageIds = Object.keys(prog);
    var stages = stageIds.length;
    var stars = 0;
    stageIds.forEach(function (k) { stars += Number(prog[k]) || 0; });

    /* النقط: أول مرة عدّيت رقم معيّن في سجل النقط */
    var log = arr('pointsLog').filter(function (x) {
      return x && typeof x.ts === 'number' && typeof x.v === 'number';
    }).sort(function (a, b) { return a.ts - b.ts; });
    function crossed(goal) {
      for (var i = 0; i < log.length; i++) if (log[i].v >= goal) return log[i].ts;
      return 0;
    }
    var points = window.Points ? Points.get() : 1000;

    /* الأيام */
    var pd = obj('playDays');
    var dayKeys = Object.keys(pd).filter(function (k) { return pd[k] && typeof pd[k] === 'object'; }).sort();
    var days = dayKeys.length;

    /* الستريك */
    var daily = obj('daily');
    var streak = Math.max(Number(daily.streak) || 0, Number(storeGet('streakBest', 0)) || 0);

    /* بطولة الأسبوع */
    var koRows = arr('koHistory').filter(function (r) { return r && r.result === 'champion'; });
    var koState = obj('koTournament');
    var koWins = koRows.length;
    var koTs = 0;
    if (koRows.length) {
      koRows.forEach(function (r) {
        if (typeof r.ts === 'number' && (!koTs || r.ts < koTs)) koTs = r.ts;
      });
    }
    if (!koWins && koState && koState.status === 'champion') {
      koWins = 1;
      koTs = Number(koState.finishedTs) || Number(koState.ts) || 0;
    }

    /* نهايات اللعب */
    var eg = local('shab7maser_endgames_v1');
    var endgames = 0;
    if (eg && eg.done && typeof eg.done === 'object') {
      Object.keys(eg.done).forEach(function (k) { if (eg.done[k]) endgames++; });
    }

    return {
      games: hist.length, wins: wins, mateWins: mateWins, fastWins: fastWins,
      maxWonLevel: maxWonLevel, levelTs: levelTs,
      firstGameTs: tsList[0] || 0, winTs: winTs, mateTs: mateTs, fastTs: fastTs,
      puzzles: puzzles, stages: stages, stars: stars,
      points: points, crossed: crossed, log: log,
      days: days, dayKeys: dayKeys, streak: streak,
      koWins: koWins, koTs: koTs, endgames: endgames
    };
  }

  /* ---------- أشكال الأوسمة ---------- */
  var SHAPES = {
    star: '<path d="M12 2.3l2.95 5.98 6.6.96-4.78 4.66 1.13 6.58L12 17.4l-5.9 3.1 1.13-6.58L2.45 9.24l6.6-.96z"/>',
    medal: '<path d="M8.7 2.2h6.6l-2 5.1h-2.6z"/><circle cx="12" cy="14.4" r="6.4"/><circle cx="12" cy="14.4" r="2.6" fill="rgba(0,0,0,.45)"/>',
    trophy: '<path d="M7 2.6h10v5.2a5 5 0 0 1-10 0zM4.6 4.2h2.2v1.9H4.6a1.9 1.9 0 0 0 1.9 1.9h.4v1.9h-.4A3.8 3.8 0 0 1 2.7 6.1V5c0-.5.4-.8.9-.8zM19.4 4.2h-2.2v1.9h2.2a1.9 1.9 0 0 1-1.9 1.9h-.4v1.9h.4a3.8 3.8 0 0 0 3.8-3.8V5c0-.5-.4-.8-.9-.8zM10.9 13.1h2.2v3.3h-2.2zM8 16.6h8l.9 4.6H7.1z"/>',
    shield: '<path d="M12 2.1 20.6 5v6.7c0 5.2-3.6 8.6-8.6 10.4-5-1.8-8.6-5.2-8.6-10.4V5z"/>',
    target: '<path d="M12 2.3a9.7 9.7 0 1 0 0 19.4 9.7 9.7 0 0 0 0-19.4zm0 3a6.7 6.7 0 1 1 0 13.4 6.7 6.7 0 0 1 0-13.4z"/><circle cx="12" cy="12" r="2.5"/>',
    bolt: '<path d="M13.7 1.7 4 13.9h6.4l-1 8.4 9.6-12.1h-6.4z"/>',
    crown: '<path d="M2.5 7 7 10.3 12 3.7l5 6.6 4.5-3.3-2 11.5H4.5z"/>',
    flame: '<path d="M12 2.1c3.7 3.7 6.3 6.3 6.3 10.2A6.3 6.3 0 0 1 12 21.9a6.3 6.3 0 0 1-6.3-9.6c.7 1.7 1.9 2.6 3.4 2.9-.8-3.1-.4-6.1 2.9-13.1z"/>',
    flag: '<path d="M5.4 2.3h2v19.4h-2z"/><path d="M7.4 3.6h12l-1.9 4.4 1.9 4.4h-12z"/>',
    gem: '<path d="M7.3 2.5h9.4L21.4 9 12 21.7 2.6 9z"/>',
    book: '<path d="M4.1 5.3A2.9 2.9 0 0 1 7 2.4h12.9v15.3H7a2.9 2.9 0 0 0-2.9 2.9z"/>' +
      '<path d="M7 17.7h12.9v3.9H7a2.9 2.9 0 0 1-2.9-2.9v-.9A2.9 2.9 0 0 1 7 17.7z"/>',
    chess: '<path d="M12 2.1a2.9 2.9 0 0 1 1.85 5.05c.93.72 1.55 1.75 1.55 2.98H8.6c0-1.23.62-2.26 1.55-2.98A2.9 2.9 0 0 1 12 2.1zM8 11.5h8l-1.25 3.4h-5.5zM6.2 16.9h11.6l1.6 4.6H4.6z"/>',
    rocket: '<path d="M12 1.7c3.8 2.4 6.1 6.5 6.1 10.9L12 18.4l-6.1-5.8C5.9 8.2 8.2 4.1 12 1.7z"/>' +
      '<circle cx="12" cy="8.5" r="1.9" fill="rgba(0,0,0,.5)"/>' +
      '<path d="M8.5 15.3 5.8 21.9l3.7-1.9 2.5 1.7 2.5-1.7 3.7 1.9-2.7-6.6z"/>',
    heart: '<path d="M12 21.3S3 15.4 3 9.4a5.05 5.05 0 0 1 9-2.95A5.05 5.05 0 0 1 21 9.4c0 6-9 11.9-9 11.9z"/>'
  };
  function shapeSvg(name) {
    return '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
      (SHAPES[name] || SHAPES.star) + '</svg>';
  }

  /* ---------- الأوسمة ---------- */
  /* goal = الهدف، cur = اللي عملته فعلًا، date = أول تاريخ ينفع نستخرجه */
  var GROUPS = [
    { id: 'start', title: 'البداية', sub: 'أول خطواتك على الموقع' },
    { id: 'play', title: 'الماتشات والبوتات', sub: 'اللي كسبته على الرقعة' },
    { id: 'train', title: 'التدريب والمراحل', sub: 'شغل لوحدك، من غير خصم' },
    { id: 'time', title: 'الأيام والنقط', sub: 'الاستمرار والصعود' },
    { id: 'site', title: 'أوضاع الموقع', sub: 'الصفحات التانية' }
  ];

  var BADGES = [
    {
      id: 'firstGame', g: 'start', shape: 'star', color: '#f59e0b', goal: 1,
      title: 'أول خطوة', desc: 'العب أول مباراة كاملة على الموقع.',
      cur: function (c) { return c.games; },
      date: function (c) { return c.firstGameTs; },
      go: '#/play', goLabel: 'العب مباراة'
    },
    {
      id: 'firstWin', g: 'start', shape: 'medal', color: '#22c55e', goal: 1,
      title: 'أول فوز', desc: 'اكسب مباراة واحدة، في أي وضع.',
      cur: function (c) { return c.wins; },
      date: function (c) { return c.winTs[0] || 0; },
      go: '#/play', goLabel: 'العب مباراة'
    },
    {
      id: 'games10', g: 'start', shape: 'flag', color: '#38bdf8', goal: 10,
      title: 'عشرة على الماشي', desc: 'العب 10 مباريات كاملة.',
      cur: function (c) { return c.games; },
      date: function (c) { return c.ts10 || 0; },
      go: '#/play', goLabel: 'العب مباراة'
    },
    {
      id: 'games50', g: 'start', shape: 'book', color: '#818cf8', goal: 50,
      title: 'خمسين مباراة', desc: 'العب 50 مباراة كاملة.',
      cur: function (c) { return c.games; },
      date: function (c) { return c.ts50 || 0; },
      go: '#/play', goLabel: 'العب مباراة'
    },
    {
      id: 'firstMate', g: 'play', shape: 'chess', color: '#c084fc', goal: 1,
      title: 'كش مات', desc: 'اكسب مباراة بالكش مات، مش باستسلام الخصم.',
      cur: function (c) { return c.mateWins; },
      date: function (c) { return c.mateTs[0] || 0; },
      go: '#/play', goLabel: 'العب مباراة'
    },
    {
      id: 'fastWin', g: 'play', shape: 'bolt', color: '#fde047', goal: 1,
      title: 'فوز سريع', desc: 'اكسب مباراة في 20 نقلة أو أقل.',
      cur: function (c) { return c.fastWins; },
      date: function (c) { return c.fastTs[0] || 0; },
      go: '#/play', goLabel: 'العب مباراة'
    },
    {
      id: 'bot3', g: 'play', shape: 'shield', color: '#38bdf8', goal: 3,
      title: 'كاسر التلاتة', desc: 'اكسب على بوت مستوى 3.',
      cur: function (c) { return c.maxWonLevel; },
      date: function (c) { return c.levelTs[3] || 0; },
      go: '#/play', goLabel: 'العب مع بوت'
    },
    {
      id: 'bot5', g: 'play', shape: 'shield', color: '#818cf8', goal: 5,
      title: 'صايد الخمسة', desc: 'اكسب على بوت مستوى 5.',
      cur: function (c) { return c.maxWonLevel; },
      date: function (c) { return c.levelTs[5] || 0; },
      go: '#/play', goLabel: 'العب مع بوت'
    },
    {
      id: 'bot6', g: 'play', shape: 'crown', color: '#fbbf24', goal: 6,
      title: 'غلبت الأقوى', desc: 'اكسب على بوت مستوى 6، أعلى مستوى في الموقع.',
      cur: function (c) { return c.maxWonLevel; },
      date: function (c) { return c.levelTs[6] || 0; },
      go: '#/play', goLabel: 'العب مع بوت'
    },
    {
      id: 'puz10', g: 'train', shape: 'target', color: '#a78bfa', goal: 10,
      title: 'صايد الألغاز', desc: 'حل 10 تدريبات.',
      cur: function (c) { return c.puzzles; },
      date: function () { return 0; },
      go: '#/train', goLabel: 'حل تدريب'
    },
    {
      id: 'puz25', g: 'train', shape: 'flame', color: '#fb923c', goal: 25,
      title: 'إيد ثابتة', desc: 'حل 25 تدريب.',
      cur: function (c) { return c.puzzles; },
      date: function () { return 0; },
      go: '#/train', goLabel: 'حل تدريب'
    },
    {
      id: 'puz50', g: 'train', shape: 'trophy', color: '#facc15', goal: 50,
      title: 'عقل شطرنجي', desc: 'حل 50 تدريب.',
      cur: function (c) { return c.puzzles; },
      date: function () { return 0; },
      go: '#/train', goLabel: 'حل تدريب'
    },
    {
      id: 'stage10', g: 'train', shape: 'flag', color: '#4ade80', goal: 10,
      title: 'عشر مراحل', desc: 'خلّص 10 مراحل من مسار المراحل.',
      cur: function (c) { return c.stages; },
      date: function () { return 0; },
      go: '#/stages', goLabel: 'افتح المراحل'
    },
    {
      id: 'stars30', g: 'train', shape: 'star', color: '#facc15', goal: 30,
      title: 'لمّ النجوم', desc: 'اجمع 30 نجمة من المراحل (المرحلة بتدي لحد 3).',
      cur: function (c) { return c.stars; },
      date: function () { return 0; },
      go: '#/stages', goLabel: 'افتح المراحل'
    },
    {
      id: 'days7', g: 'time', shape: 'flame', color: '#f472b6', goal: 7,
      title: 'أسبوع شغل', desc: 'العب في 7 أيام مختلفة (مش لازم ورا بعض).',
      cur: function (c) { return c.days; },
      date: function (c) { return dayTs(c.dayKeys[6]); },
      go: '#/play', goLabel: 'العب مباراة'
    },
    {
      id: 'days30', g: 'time', shape: 'gem', color: '#22d3ee', goal: 30,
      title: 'شهر كامل', desc: 'العب في 30 يوم مختلف.',
      cur: function (c) { return c.days; },
      date: function (c) { return dayTs(c.dayKeys[29]); },
      go: '#/play', goLabel: 'العب مباراة'
    },
    {
      id: 'streak7', g: 'time', shape: 'heart', color: '#f472b6', goal: 7,
      title: 'سبعة ورا بعض', desc: 'حل تمرين اليوم 7 أيام متتالية.',
      cur: function (c) { return c.streak; },
      date: function () { return 0; },
      go: '#/train', goLabel: 'تمرين اليوم'
    },
    {
      id: 'points1200', g: 'time', shape: 'rocket', color: '#a3e635', goal: 1200,
      title: 'فوق الألف', desc: 'وصّل نقطك لـ1200.',
      cur: function (c) { return c.points; },
      date: function (c) { return c.crossed(1200); },
      go: '#/stats', goLabel: 'شوف نقطك'
    },
    {
      id: 'koChampion', g: 'site', shape: 'trophy', color: '#fbbf24', goal: 1,
      title: 'بطل الأسبوع', desc: 'اكسب نهائي بطولة الأسبوع وتاخد الكأس.',
      cur: function (c) { return c.koWins; },
      date: function (c) { return c.koTs; },
      go: '#/tournament', goLabel: 'افتح البطولة'
    },
    {
      id: 'endgame1', g: 'site', shape: 'shield', color: '#34d399', goal: 1,
      title: 'نهاية اللعب', desc: 'خلّص وضع واحد من نهايات اللعب.',
      cur: function (c) { return c.endgames; },
      date: function () { return 0; },
      go: '#/endgames', goLabel: 'افتح النهايات'
    }
  ];

  /* ---------- الحالة ---------- */
  function state() {
    var c = collect();
    /* تاريخ المباراة العاشرة والخمسين: السجل مرتب من الأقدم */
    c.ts10 = 0; c.ts50 = 0;
    var ts = [];
    arr('history').forEach(function (r) {
      if (r && r.mode !== 'imported' && typeof r.ts === 'number') ts.push(r.ts);
    });
    ts.sort(function (a, b) { return a - b; });
    c.ts10 = ts[9] || 0;
    c.ts50 = ts[49] || 0;

    var rows = BADGES.map(function (b) {
      var goal = Math.max(1, b.goal || 1);
      var cur = 0;
      try { cur = Number(b.cur(c)) || 0; } catch (e) { cur = 0; }
      if (cur < 0) cur = 0;
      var open = cur >= goal;
      var when = 0;
      if (open && b.date) { try { when = Number(b.date(c)) || 0; } catch (e) { when = 0; } }
      return {
        b: b, goal: goal, cur: Math.min(cur, goal), raw: cur,
        open: open, when: when,
        pct: Math.max(0, Math.min(100, Math.round((Math.min(cur, goal) / goal) * 100)))
      };
    });
    var openCount = rows.filter(function (r) { return r.open; }).length;
    return { rows: rows, open: openCount, total: rows.length, ctx: c };
  }

  /* ---------- الرسم ---------- */
  function metaLine(r) {
    if (r.open) {
      var d = dText(r.when);
      return d ? 'اتفتح ' + d : 'اتفتح ✓';
    }
    if (r.goal > 1) return num(r.cur) + ' من ' + num(r.goal);
    return 'لسه مقفول';
  }

  function tile(r) {
    var b = r.b;
    var cls = 'bg-tile' + (r.open ? ' is-open' : ' is-locked');
    return '<button type="button" class="' + cls + '" data-badge="' + esc(b.id) + '" ' +
      'style="--bc:' + esc(b.color) + '" aria-label="' + esc(b.title + ' — ' + (r.open ? 'مفتوح' : 'مقفول')) + '">' +
      '<span class="bg-ico">' + shapeSvg(b.shape) +
        (r.open ? '' : '<span class="bg-lock" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M7.6 10.4V8a4.4 4.4 0 0 1 8.8 0v2.4h.6A1.9 1.9 0 0 1 18.9 12v7.4a1.9 1.9 0 0 1-1.9 1.9H7A1.9 1.9 0 0 1 5.1 19.4V12A1.9 1.9 0 0 1 7 10.1zM9.6 8v2.4h4.8V8a2.4 2.4 0 0 0-4.8 0z"/></svg></span>') +
        '</span>' +
      '<span class="bg-name">' + esc(b.title) + '</span>' +
      '<span class="bg-desc">' + esc(b.desc) + '</span>' +
      (r.goal > 1 ? '<span class="bg-bar"><i style="width:' + r.pct + '%"></i></span>' : '') +
      '<span class="bg-meta">' + esc(metaLine(r)) + '</span>' +
      '</button>';
  }

  function groupsHtml(st, filter) {
    return GROUPS.map(function (g) {
      var rows = st.rows.filter(function (r) { return r.b.g === g.id; });
      var openN = rows.filter(function (r) { return r.open; }).length;
      return '<section class="bg-group" data-group="' + g.id + '">' +
        '<div class="bg-group-head">' +
        '<div><h2>' + esc(g.title) + '</h2><p>' + esc(g.sub) + '</p></div>' +
        '<span class="bg-group-n">' + openN + ' من ' + rows.length + '</span>' +
        '</div>' +
        '<div class="bg-grid">' + rows.map(tile).join('') + '</div>' +
        '</section>';
    }).join('');
  }

  function startCard() {
    return '<section class="bg-card bg-start">' +
      '<span class="bg-start-ico">' + shapeSvg('medal') + '</span>' +
      '<b>لسه مفيش وسام مفتوح</b>' +
      '<p>كل وسام بيتفتح لوحده أول ما تعمل اللي مكتوب عليه. أسهل واحد دلوقتي: العب أول مباراة، أو حل 10 تدريبات.</p>' +
      '<div class="bg-actions">' +
      '<button class="btn primary" data-go="#/play">العب مباراة</button>' +
      '<button class="btn ghost" data-go="#/train">حل تدريب</button>' +
      '<button class="btn ghost" data-go="#/stages">ابدأ مرحلة</button>' +
      '</div></section>';
  }

  function render() {
    var st = state();
    var pct = st.total ? Math.round(st.open * 100 / st.total) : 0;
    var wrap = h('<div class="page badges">' +
      '<section class="bg-head">' +
      '<div class="bg-head-top"><h1>الأوسمة</h1>' +
      '<span class="bg-count">' + st.open + ' من ' + st.total + '</span></div>' +
      '<p class="bg-sub">كل وسام بيتحسب من اللي متسجل على الجهاز ده. المقفول باين برضه، عشان تعرف اللي فاضل بالظبط.</p>' +
      '<div class="bg-overall" role="img" aria-label="' + pct + '% من الأوسمة">' +
      '<i style="width:' + pct + '%"></i></div>' +
      '</section>' +
      (st.open === 0 ? startCard() : '') +
      '<div class="bg-filters" role="group" aria-label="فلتر الأوسمة">' +
      '<button type="button" class="bg-chip on" data-f="all">الكل</button>' +
      '<button type="button" class="bg-chip" data-f="open">المفتوحة</button>' +
      '<button type="button" class="bg-chip" data-f="locked">المقفولة</button>' +
      '</div>' +
      groupsHtml(st) +
      '<p class="bg-foot">الصفحة للعرض بس: مفيش نقط بتتصرف هنا، ومفيش حاجة بتتبعت من الجهاز.</p>' +
      '</div>');

    wrap.querySelectorAll('[data-go]').forEach(function (b) {
      b.addEventListener('click', function () { click(); go(b.getAttribute('data-go')); });
    });

    wrap.querySelectorAll('.bg-tile').forEach(function (t) {
      t.addEventListener('click', function () { openBadge(t.getAttribute('data-badge'), st); });
    });

    wrap.querySelectorAll('.bg-chip').forEach(function (chip) {
      chip.addEventListener('click', function () {
        click();
        wrap.querySelectorAll('.bg-chip').forEach(function (c) { c.classList.remove('on'); });
        chip.classList.add('on');
        applyFilter(wrap, chip.getAttribute('data-f'));
      });
    });

    return wrap;
  }

  function applyFilter(wrap, mode) {
    wrap.querySelectorAll('.bg-group').forEach(function (g) {
      var any = false;
      g.querySelectorAll('.bg-tile').forEach(function (t) {
        var open = t.classList.contains('is-open');
        var show = (mode === 'all') || (mode === 'open' ? open : !open);
        t.hidden = !show;
        if (show) any = true;
      });
      g.hidden = !any;
    });
  }

  function openBadge(id, st) {
    var row = null;
    st.rows.forEach(function (r) { if (r.b.id === id) row = r; });
    if (!row) return;
    click();
    var b = row.b;
    var when = row.open ? dText(row.when) : '';
    var html = '<div class="bg-modal" style="--bc:' + esc(b.color) + '">' +
      '<div class="bg-modal-ico">' + shapeSvg(b.shape) + '</div>' +
      '<div class="bg-modal-body">' +
      '<div class="bg-modal-state ' + (row.open ? 'is-open' : 'is-locked') + '">' +
      (row.open ? 'مفتوح' : 'مقفول') + '</div>' +
      '<p class="bg-modal-desc">' + esc(b.desc) + '</p>' +
      (row.goal > 1 ? '<div class="bg-modal-bar"><i style="width:' + row.pct + '%"></i></div>' +
        '<div class="bg-modal-num">' + num(row.cur) + ' من ' + num(row.goal) + '</div>'
        : (when ? '<div class="bg-modal-num">اتفتح ' + esc(when) + '</div>' : '')) +
      '</div></div>';

    if (!window.App || !App.modal) return;
    App.modal({
      title: b.title,
      html: html,
      actions: [
        { label: b.goLabel || PHRASE('روح'), kind: 'primary', onClick: function () { go(b.go); } },
        { label: 'تمام', kind: 'ghost' }
      ]
    });
  }

  function mount() {
    var v = view();
    if (!v) return;
    v.innerHTML = '';
    try {
      v.appendChild(render());
    } catch (e) {
      if (window.console) console.error('badges', e);
      v.innerHTML = '<div class="page badges"><p class="bg-foot">مش عارف أقرا الأوسمة دلوقتي. جرّب تحديث الصفحة.</p></div>';
    }
  }

  /* ---------- زر في الشريط ---------- */
  function injectNav() {
    var nav = document.getElementById('mainNav');
    if (!nav || nav.querySelector('[data-bg-nav]')) return;
    var b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('data-bg-nav', '1');
    b.textContent = 'أوسمة';
    b.addEventListener('click', function () { click(); go('#/' + ROUTE); });
    nav.appendChild(b);
  }
  function routeName() { return (location.hash || '').replace(/^#\/?/, '').split('/')[0]; }
  function syncNav() {
    var b = document.querySelector('[data-bg-nav]');
    if (!b) return;
    var on = routeName() === ROUTE;
    b.classList.toggle('active', on);
    if (on) {
      try { b.scrollIntoView({ block: 'nearest', inline: 'center' }); } catch (e) {}
    }
  }

  var Badges = {
    owns: function (name) { return name === ROUTE; },
    render: render,
    state: state,
    list: BADGES
  };
  window.Badges = Badges;

  /* ---------- التوصيل ---------- */
  /* الراوتر في app.js ميعرفش الصفحة دي: بنلف App.render ونحط صفحتنا بعد ما يرسم */
  function hook() {
    if (!window.App || !App.render || App.render.__bgWrapped) return;
    var orig = App.render;
    App.render = function () {
      var out = orig.apply(App, arguments);
      if (routeName() === ROUTE) {
        try { mount(); } catch (e) { if (window.console) console.error('badges', e); }
      }
      try { injectNav(); syncNav(); } catch (e) {}
      return out;
    };
    App.render.__bgWrapped = 1;
  }

  function boot() {
    hook();
    injectNav();
    syncNav();
    /* أول تحميل على #/badges: App.render اتنفذ قبل التوصيل */
    if (routeName() === ROUTE) {
      try { mount(); } catch (e) { if (window.console) console.error('badges', e); }
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  window.addEventListener('hashchange', function () { hook(); injectNav(); syncNav(); });
  setTimeout(boot, 300);
})();
