/* Stage data: 10,000 stages in lazy-loaded chunks of 500.
   Each stage is a compact array:
   [id, theme, fen(''=standard), level, goal, goalValue, clockBase, clockInc, playerColor] */
(function () {
  var TOTAL = 10000;
  var CHUNK = 500;
  var CHAPTER = 250;
  function chunksNow() { return window.STAGES_CHUNKS || {}; }
  var loading = {};

  var THEME_NAMES = {
    std:        { ar: 'البداية القياسية', en: 'Standard start', eg: 'البداية العادية' },
    italian:    { ar: 'الافتتاح الإيطالي', en: 'Italian Game', eg: 'الإيطالي' },
    spanish:    { ar: 'الافتتاح الإسباني', en: 'Spanish Opening', eg: 'الإسباني' },
    scotch:     { ar: 'الإسكتلندي', en: 'Scotch Game', eg: 'الإسكتلندي' },
    sicilian:   { ar: 'الدفاع الصقلي', en: 'Sicilian Defence', eg: 'الصقلي' },
    french:     { ar: 'الدفاع الفرنسي', en: 'French Defence', eg: 'الفرنساوي' },
    caro:       { ar: 'كارو-كان', en: 'Caro-Kann', eg: 'كارو-كان' },
    qgd:        { ar: 'غامبيت الملكة المرفوض', en: "Queen's Gambit Declined", eg: 'غامبيت الوزير' },
    london:     { ar: 'نظام لندن', en: 'London System', eg: 'نظام لندن' },
    kid:        { ar: 'الهندي الملكي', en: 'King\u2019s Indian', eg: 'الهندي الملكي' },
    eng_q:      { ar: 'نهاية ملكة', en: 'Queen endgame', eg: 'نهاية وزير' },
    eng_r:      { ar: 'نهاية قلعة', en: 'Rook endgame', eg: 'نهاية رخ' },
    eng_p:      { ar: 'نهاية بيادق', en: 'Pawn endgame', eg: 'نهاية عساكر' },
    eng_minor:  { ar: 'نهاية قطع خفيفة', en: 'Minor piece endgame', eg: 'نهاية قطع خفيفة' },
    tactic:     { ar: 'وضع تكتيكي', en: 'Tactical position', eg: 'وضع تكتيكي' },
    handicap:   { ar: 'مباراة بزيادة', en: 'Handicap match', eg: 'ماتش بزيادة' },
    attack:     { ar: 'هجوم على الملك', en: 'King attack', eg: 'هجوم على الملك' }
  };

  function chunkOf(id) { return Math.ceil(id / CHUNK); }

  var Stages = {
    TOTAL: TOTAL,
    CHUNK: CHUNK,
    CHAPTER: CHAPTER,
    chapters: Math.ceil(TOTAL / CHAPTER),
    themeName: function (key) {
      var n = THEME_NAMES[key];
      if (!n) return key;
      var l = I18N.getLang();
      // openings are only named in ar/en/eg; other languages read the English name
      return n[l] || (I18N.dirOf(l) === 'rtl' ? n.ar : (n.en || n.ar));
    },
    chapterOf: function (id) { return Math.ceil(id / CHAPTER); },
    chapterRange: function (ch) {
      var a = (ch - 1) * CHAPTER + 1;
      return { a: a, b: Math.min(TOTAL, ch * CHAPTER) };
    },
    chapterUnlocked: function (ch) {
      return ch === 1 || ((ch - 1) * CHAPTER + 1) <= (Store.get('currentStage') || 1);
    },
    unlocked: function (id) {
      return id <= (Store.get('currentStage') || 1);
    },
    stars: function (id) { return Store.stageStars(id); },
    get: function (id) {
      var arr = chunksNow()[chunkOf(id)];
      if (!arr) return null;
      for (var i = 0; i < arr.length; i++) if (arr[i][0] === id) return decode(arr[i]);
      return null;
    },
    load: function (id) {
      var n = chunkOf(id);
      if (chunksNow()[n]) return Promise.resolve(Stages.get(id));
      if (loading[n]) return loading[n].then(function () { return Stages.get(id); });
      loading[n] = new Promise(function (resolve, reject) {
        var s = document.createElement('script');
        s.src = 'data/stages/part-' + (n < 10 ? '0' + n : n) + '.js';
        s.onload = function () { resolve(); };
        s.onerror = function () { reject(new Error('stage chunk ' + n + ' failed')); };
        document.head.appendChild(s);
      });
      return loading[n].then(function () { return Stages.get(id); });
    },
    loadChapter: function (ch) {
      var r = Stages.chapterRange(ch);
      var first = chunkOf(r.a), last = chunkOf(r.b);
      var list = [];
      for (var n = first; n <= last; n++) list.push(n);
      return Promise.all(list.map(function (n) {
        if (chunksNow()[n]) return Promise.resolve();
        if (!loading[n]) {
          loading[n] = new Promise(function (resolve, reject) {
            var s = document.createElement('script');
            s.src = 'data/stages/part-' + (n < 10 ? '0' + n : n) + '.js';
            s.onload = resolve;
            s.onerror = function () { reject(new Error('chunk ' + n)); };
            document.head.appendChild(s);
          });
        }
        return loading[n];
      }));
    },
    decode: decode
  };

  function decode(a) {
    return {
      id: a[0],
      theme: a[1],
      fen: a[2] || '',
      level: a[3],
      goal: a[4],
      goalValue: a[5] || 0,
      clock: a[6] ? { base: a[6], inc: a[7] || 0 } : null,
      playerColor: a[8] || 'w'
    };
  }

  Stages.goalText = function (st) {
    if (st.goal === 'draw') return I18N.t('result.goalDraw');
    if (st.goal === 'mate') return I18N.t('result.goalMate', { n: st.goalValue });
    return I18N.t('result.goalWin');
  };

  Stages.name = function (st) {
    return I18N.t('common.stage') + ' ' + st.id + ' · ' + Stages.themeName(st.theme);
  };

  window.Stages = Stages;
})();
