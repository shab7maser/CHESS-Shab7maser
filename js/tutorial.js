/* Interactive tutorial for the site — v2.
   Same style as the first version (a question on the first open, a spotlight on
   the real page, a card with one short line, two hands-on boards, a row in the
   settings to run it again), but it now covers the whole site in six chapters
   instead of the first three pages, and every text is a key with Arabic (فصحى)
   and English. Nothing here touches the game logic: it reads the page, scrolls
   it, and opens routes the site already has. */
(function () {
  'use strict';

  var KEY = 'shab7maser_tutorial_v1';     // {asked: true, done: true}
  var SKIP_ROUTES = ['game', 'analysis']; // never interrupt a match or a review

  /* ================= text ================= */
  var TEXTS = {
    ar: {
      askTitle: 'هل تريد جولة في الموقع؟',
      askBody: 'جولة قصيرة على الرقعة، واللعب، والتدريب، والتحليل، والإعدادات — يمكنك تخطيها في أي لحظة.',
      yes: 'نعم، ابدأ',
      no: 'لا، شكرًا',
      next: 'التالي',
      back: 'السابق',
      skip: 'تخطي الجولة',
      close: 'إغلاق',
      done: 'تم',
      doneToast: 'تمت الجولة. لإعادتها: الإعدادات ← التوتوريال.',
      jump: 'أو ابدأ من فصل:',
      full: 'الجولة كاملة',
      step: 'خطوة {i} من {n}',

      chBasics: 'الأساسيات',
      chPlay: 'اللعب',
      chLearn: 'التعلّم والتدريب',
      chProgress: 'التحليل والتقدّم',
      chLook: 'الإعدادات والمظهر',
      chEnd: 'الختام',

      welcomeT: 'مرحبًا بك في شطرنج',
      welcomeB: 'جولة قصيرة: الرقعة، واللعب، والتدريب، والتحليل، والإعدادات. كل خطوة سطر واحد.',

      boardT: 'الرقعة والقطع',
      boardB: 'رقعة ٨×٨، ولكل لاعب ١٦ قطعة. تلعب من الأسفل بالأبيض، والبوت من الأعلى.',

      moveT: 'تحريك القطعة',
      moveB: 'اضغط على أي قطعة بيضاء لتظهر مربعات حركتها، ثم اضغط على المربع الذي تريده.',
      moveHint: 'جرّب البيدق e2 أولًا، ثم الملك.',
      moveDone: 'هذه هي الطريقة: تضغط القطعة، ترى حركاتها، تضغط المربع.',

      captureT: 'الأخذ والكش',
      captureB: 'إن كان المربع الذي تذهب إليه فيه قطعة خصم، تأخذها. جرّب: الوزير الأبيض d1 يأخذ الرخ d8.',
      captureHint: 'اضغط الوزير الأبيض d1، ثم الرخ الأسود d8.',
      captureDone: 'أخذت الرخ ✓ والملك الأسود في كش. الكش يعني أن الملك مهدَّد ويجب الدفاع عنه فورًا.',

      playBotsT: 'البوتات والمستويات',
      playBotsB: 'ستة مستويات من ١ (مبتدئ) إلى ٦ (مستحيل). كل مستوى يلعب بطريقة مختلفة وله عدد رجوعات مختلف.',

      playClockT: 'الوقت واللون',
      playClockB: 'اختر وقتًا مفتوحًا أو ٥ أو ١٠ أو ١٥ دقيقة أو وقتًا من عندك، مع زيادة لكل نقلة، ثم اختر لونك.',

      playFriendT: 'اللعب مع صاحبك',
      playFriendB: 'على جهاز واحد، أو بكود من ستة حروف تنسخ لينكه وترسله لصاحبك ليفتحه ويدخل معك.',

      playVariantsT: 'أوضاع جديدة',
      playVariantsB: 'ملك التل: من يصل بملكه إلى الوسط يفوز. ثلاث كشات: من يكش ثلاث مرات يفوز. ذرّي: القطعة المأخوذة تنفجر.',

      play960T: 'شطرنج ٩٦٠',
      play960B: 'مفتاح واحد يرتّب القطع الخلفية ترتيبًا مختلفًا في كل مباراة، بقواعد فيشر نفسها.',

      playStagesT: 'المراحل',
      playStagesB: 'عشرة آلاف مرحلة متدرجة في فصول، لكل مرحلة هدف ونجوم، وتُفتح بالترتيب.',

      learnT: 'اتعلم من الصفر',
      learnB: 'كورس من ٣٦ درسًا في أربعة مستويات: من الرقعة حتى مباراة كاملة، وتقدمك محفوظ درسًا بدرس.',

      learnHubT: 'التعلّم',
      learnHubB: 'باب واحد للخطط والدروس وورقة أخطائك وتحليل أي وضع وألغاز بمستويات.',

      learnOpenT: 'الفتحات',
      learnOpenB: 'أشهر الفتحات نقلة نقلة مع سبب كل نقلة، ثم زر «درّبني» لتلعبها بنفسك.',

      trainT: 'التدريب والألغاز',
      trainB: 'ألغاز كش مات وتكتيكات متحقَّق منها بالمحرك. وفي التدريب الذكي تمارين على نوع خطئك أنت.',

      trainEndT: 'نهايات اللعب',
      trainEndB: 'أوضاع كش مات جاهزة تلعبها ضد البوت حتى النهاية: ملك ووزير، ملك ورخّ، وبيدق يترقّى.',

      path30T: 'مسار ٣٠ يوم',
      path30B: 'خطة يومية من الصفر: مهمة صغيرة ودرس أو لغز مرتبط بها، ومقياس يقول هل خلصت.',

      scenT: 'السيناريوهات',
      scenB: 'أربعة أوضاع جاهزة، لكل واحد هدف ونتيجة تُحفظ، فتقارن نفسك في كل مرة.',

      histT: 'السجل والتحليل',
      histB: 'كل مباراة محفوظة لتشاهدها أو تحلّلها، ومن التحليل تحفظ الوضع وتلعب منه تدريبًا.',

      insightT: 'استوديو التحليل',
      insightB: 'إحصاءات متقدمة، ودفتر ملاحظات، وشجرة افتتاحيات — ثلاث صفحات تحت سقف واحد.',

      studyT: 'المذاكرة',
      studyB: 'تقدير تصنيفك، وفلاش كاردز للمراجعة، وقاموس مصطلحات تبحث فيه بالعربي والإنجليزي.',

      masteryT: 'تقدمي وشجرة المهارات',
      masteryB: 'نقاط خبرة تفتح شجرة المهارات، وجلسة تمرين ١٥ دقيقة، وشهادة تجمع حصيلتك.',

      weeklyT: 'التقرير والمهام',
      weeklyB: 'تقرير أسبوعي، ومهام يومية، وأوسمة، وبطولة أسبوعية — كلها محسوبة من تقدمك الحقيقي.',

      meT: 'شخصيتي',
      meB: 'الاسم والأفاتار واللقب، والألقاب تتغير مع تقدمك، مع عشرين إنجازًا.',

      clubT: 'النادي والمكتبة',
      clubB: 'مكتبة مباريات مشاهير تشاهدها نقلة نقلة، وبوت يتكلم، ولوحة نتائج لفصلك.',

      schoolT: 'وضع المدرسة',
      schoolB: 'عشر دروس صغيرة وامتحان، بلا خسارة ولا ضغط، ووضع المدرّس يقدّم الفصل معًا.',

      blindT: 'الشطرنج الأعمى',
      blindB: 'تلعب بلا قطع مرئية وتكتب النقلة بنفسك. ومعها «احفظ الوضع» لتمرين الذاكرة.',

      soundT: 'الصوت',
      soundB: 'مؤثرات وموسيقى، كل واحد بمستواه، ومجموعات أصوات للقطع، ونطق النقلات.',

      voiceT: 'التحكم بالصوت واللوحة',
      voiceB: 'تقول النقلة بصوتك فتُلعب، ومن هنا تخصص ألوان اللوحة وحجمها والسهام.',

      lookT: 'الثيمات',
      lookB: 'ثيم الموقع والرقعة والقطع، وحزم كاملة مثل فلسطين ورأس السنة، وتغيير تلقائي.',

      guideT: 'شرح الموقع',
      guideB: 'قسم في الإعدادات يشرح كل قسم بسطرين مع لينك يفتحه. من هنا تعرف أي شيء دون أن تبحث.',

      fullT: 'ملء الشاشة والتركيز',
      fullB: 'ملء الشاشة من الشريط العلوي، وداخل المباراة وضع التركيز يخفي كل شيء إلا الرقعة والساعة.',

      langT: 'اللغة',
      langB: 'الموقع بالعربية الفصحى والإنجليزية، واللغة تغيّر كل النصوص والاتجاه.',

      backupT: 'النسخة الاحتياطية',
      backupB: 'تقدمك محفوظ في المتصفح وحده. صدّر ملفًا واستورده على جهاز آخر لتنقل كل شيء.',

      firstMatchT: 'هيا نلعب أول مباراة',
      firstMatchB: 'آخر خطوة: مباراة حقيقية مع أسهل بوت (المستوى ١)، أنت الأبيض وبلا وقت. العب على راحتك.',
      startMatch: 'هيا نلعب',

      rowTitle: 'التوتوريال',
      rowHint: 'جولة قصيرة تشرح الموقع خطوة بخطوة.',
      rowBtn: 'ابدأ التوتوريال'
    },

    en: {
      askTitle: 'Want a tour of the site?',
      askBody: 'A short tour of the board, playing, training, analysis and settings. You can skip it at any point.',
      yes: 'Yes, start',
      no: 'No thanks',
      next: 'Next',
      back: 'Back',
      skip: 'Skip the tour',
      close: 'Close',
      done: 'Done',
      doneToast: 'Tour finished. To run it again: Settings, then Tutorial.',
      jump: 'Or start from a chapter:',
      full: 'The whole tour',
      step: 'Step {i} of {n}',

      chBasics: 'The basics',
      chPlay: 'Playing',
      chLearn: 'Learning and training',
      chProgress: 'Analysis and progress',
      chLook: 'Settings and look',
      chEnd: 'The end',

      welcomeT: 'Welcome to شطرنج',
      welcomeB: 'A short tour: the board, playing, training, analysis and settings. One line per step.',

      boardT: 'The board and the pieces',
      boardB: 'An 8×8 board, sixteen pieces a side. You play from the bottom as White, the bot from the top.',

      moveT: 'Moving a piece',
      moveB: 'Tap any white piece to see the squares it can reach, then tap the square you want.',
      moveHint: 'Try the e2 pawn first, then the king.',
      moveDone: 'That is the whole idea: tap the piece, see its moves, tap the square.',

      captureT: 'Captures and check',
      captureB: 'If the square you move to holds an enemy piece, you take it. Try: the white queen on d1 takes the rook on d8.',
      captureHint: 'Tap the white queen on d1, then the black rook on d8.',
      captureDone: 'Rook taken ✓ and the black king is in check. Check means the king is attacked and must be defended at once.',

      playBotsT: 'The bots and the levels',
      playBotsB: 'Six levels from 1 (beginner) to 6 (impossible). Each one plays differently and allows a different number of take-backs.',

      playClockT: 'Clock and colour',
      playClockB: 'Pick an open clock, or 5, 10, 15 minutes, or your own time, with an increment per move, then pick your colour.',

      playFriendT: 'Playing a friend',
      playFriendB: 'On one device, or with a six-letter code whose link you copy and send so your friend can open it and join.',

      playVariantsT: 'New variants',
      playVariantsB: 'King of the Hill: reach the centre with your king. Three-check: give check three times. Atomic: the captured piece explodes.',

      play960T: 'Chess 960',
      play960B: 'One switch puts the back pieces in a different order every game, under the same Fischer rules.',

      playStagesT: 'Stages',
      playStagesB: 'Ten thousand graded stages in chapters, each with a goal and stars, unlocked in order.',

      learnT: 'Learn from zero',
      learnB: 'A course of 36 lessons in four levels: from the board to a whole game, with your progress kept lesson by lesson.',

      learnHubT: 'Learn hub',
      learnHubB: 'One door to the plans, the lessons, your mistakes sheet, any position analysed and levelled puzzles.',

      learnOpenT: 'Openings',
      learnOpenB: 'The main openings move by move with the reason for each, then a practice button to play them yourself.',

      trainT: 'Training and puzzles',
      trainB: 'Mate and tactic puzzles checked by the engine. Smart training builds exercises on your own kind of mistake.',

      trainEndT: 'Endgames',
      trainEndB: 'Ready mating positions played out against the bot: king and queen, king and rook, and a pawn that promotes.',

      path30T: '30-day path',
      path30B: 'A daily plan from zero: one small task, a lesson or puzzle tied to it, and a marker for whether it is done.',

      scenT: 'Scenarios',
      scenB: 'Four ready positions, each with a goal and a saved result, so you can compare yourself each time.',

      histT: 'History and analysis',
      histB: 'Every game is saved to watch or analyse, and from an analysis you can keep the position and play on from it.',

      insightT: 'Analysis studio',
      insightB: 'Advanced stats, a notebook and an opening tree — three pages under one roof.',

      studyT: 'Study',
      studyB: 'A rating estimate, flashcards for review, and a glossary you can search in Arabic and English.',

      masteryT: 'Progress and skill tree',
      masteryB: 'Experience that unlocks the skill tree, a 15-minute practice session, and a certificate of your record.',

      weeklyT: 'Report and quests',
      weeklyB: 'A weekly report, daily quests, badges and a weekly tournament, all worked out from your real progress.',

      meT: 'My profile',
      meB: 'Name, avatar and title; the titles change as you progress, with twenty achievements.',

      clubT: 'The club and the library',
      clubB: 'A library of famous games to watch move by move, a bot that talks, and a leaderboard for your class.',

      schoolT: 'School mode',
      schoolB: 'Ten small lessons and an exam, with no losses and no pressure; teacher mode moves a class along together.',

      blindT: 'Blindfold chess',
      blindB: 'Play with no pieces visible and type the moves yourself, with Remember the Position for memory drills.',

      soundT: 'Sound',
      soundB: 'Effects and music, each with its own level, plus piece sound sets and moves read out loud.',

      voiceT: 'Voice control and the board',
      voiceB: 'Say the move and it is played, and set the board colours, size and arrows from here.',

      lookT: 'Themes',
      lookB: 'Site, board and piece themes, whole packs such as Palestine and New Year, and automatic changing.',

      guideT: 'Site guide',
      guideB: 'A settings section that explains every section in two lines with a link that opens it. Nothing left to hunt for.',

      fullT: 'Full screen and focus',
      fullB: 'Full screen from the top bar, and inside a match the focus mode hides everything but the board and the clock.',

      langT: 'Language',
      langB: 'The site is in Modern Standard Arabic and English, and the language changes every text and the direction.',

      backupT: 'Backup',
      backupB: 'Your progress lives in the browser alone. Export a file and import it on another device to carry it all across.',

      firstMatchT: 'Let us play your first match',
      firstMatchB: 'Last step: a real game against the easiest bot (level 1). You are White with no clock, so take your time.',
      startMatch: 'Let us play',

      rowTitle: 'Tutorial',
      rowHint: 'A short guided tour of the site.',
      rowBtn: 'Start the tutorial'
    }
  };

  function lang() {
    var l = '';
    try { l = window.Store ? Store.get('lang') : ''; } catch (e) {}
    if (l && String(l).indexOf('ar') === 0) return 'ar';
    if (l === 'eg' || l === 'fl' || l === 'sd' || l === 'lb' || l === 'sy' || l === 'ma' || l === 'sa') return 'ar';
    return l ? 'en' : 'ar';
  }

  function T(k, p) {
    var d = TEXTS[lang()] || TEXTS.ar;
    var s = d[k] != null ? d[k] : TEXTS.ar[k];
    if (s == null) return k;
    if (p) s = s.replace(/\{(\w+)\}/g, function (m, key) { return p[key] != null ? p[key] : m; });
    return s;
  }

  /* ================= chapters ================= */
  var CHAPTERS = [
    { id: 'basics', key: 'chBasics' },
    { id: 'play', key: 'chPlay' },
    { id: 'learn', key: 'chLearn' },
    { id: 'progress', key: 'chProgress' },
    { id: 'look', key: 'chLook' },
    { id: 'end', key: 'chEnd' }
  ];

  /* ================= the steps ================= */
  var STEPS = [
    { key: 'welcome', ch: 'basics' },

    { key: 'board', ch: 'basics', demo: 'start' },
    { key: 'move', ch: 'basics', demo: 'move' },
    { key: 'capture', ch: 'basics', demo: 'capture' },

    { key: 'playBots', ch: 'play', route: '#/play', target: '.level-grid' },
    { key: 'playClock', ch: 'play', route: '#/play', target: '.ps-time' },
    { key: 'playFriend', ch: 'play', route: '#/friend', target: '.friend-grid' },
    { key: 'playVariants', ch: 'play', route: '#/variants', target: '.vx-cards' },
    { key: 'play960', ch: 'play', route: '#/play', target: '[data-c960-type]' },
    { key: 'playStages', ch: 'play', route: '#/stages', target: '.chapter-grid' },

    { key: 'learn', ch: 'learn', route: '#/learn', target: '.learn-levels' },
    { key: 'learnHub', ch: 'learn', route: '#/learnhub', target: '.ls-cards' },
    { key: 'learnOpen', ch: 'learn', route: '#/openings', target: '.op-grid' },
    { key: 'train', ch: 'learn', route: '#/training', target: '.train-grid' },
    { key: 'trainEnd', ch: 'learn', route: '#/endgames', target: '.eg-grid' },
    { key: 'path30', ch: 'learn', route: '#/path30', target: '.pc-days' },
    { key: 'scen', ch: 'learn', route: '#/scenarios', target: '.pc-scen-grid' },

    { key: 'hist', ch: 'progress', route: '#/history', target: '.hist-tools' },
    { key: 'insight', ch: 'progress', route: '#/insight', target: '.ins-body' },
    { key: 'study', ch: 'progress', route: '#/study', target: '.st-tabs' },
    { key: 'mastery', ch: 'progress', route: '#/mastery', target: '.xp-tabs' },
    { key: 'weekly', ch: 'progress', route: '#/weekly', target: '.wk-head' },
    { key: 'me', ch: 'progress', route: '#/me', target: '.ps-tabs' },
    { key: 'club', ch: 'progress', route: '#/club', target: '.cp-modes' },
    { key: 'school', ch: 'progress', route: '#/school', target: '.sm-map' },
    { key: 'blind', ch: 'progress', route: '#/blind', target: '.bm-layout' },

    { key: 'sound', ch: 'look', route: '#/settings', target: '#audioGroup' },
    { key: 'voice', ch: 'look', route: '#/settings', target: '#vbSet' },
    { key: 'look', ch: 'look', route: '#/settings', target: '#boardRow' },
    { key: 'guide', ch: 'look', route: '#/settings', target: '#sdGroup' },
    { key: 'full', ch: 'look', target: '#fsToggle' },
    { key: 'lang', ch: 'look', route: '#/settings', target: '#segLang' },

    { key: 'backup', ch: 'end', route: '#/backup', target: '.bk-card' },
    { key: 'firstMatch', ch: 'end' }
  ];

  var DEMOS = {
    start: { fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1' },
    move: { fen: '4k3/8/8/8/8/8/4P3/4K3 w - - 0 1' },
    capture: { fen: '3r2k1/8/8/8/8/8/8/3Q2K1 w - - 0 1' }
  };

  /* ================= state ================= */
  var saved = read();
  var layer = null;        // the tour overlay
  var askLayer = null;     // the first-open question
  var idx = 0;
  var from = 0;            // first step of the range the player chose
  var to = STEPS.length - 1;  // last step of that range
  var demoBoard = null;
  var targetEl = null;
  var targetSel = '';
  var startRoute = '';
  var askShown = false;
  var askTimer = 0;
  var rafPending = false;

  function read() {
    try {
      var raw = localStorage.getItem(KEY);
      var o = raw ? JSON.parse(raw) : null;
      return { asked: !!(o && o.asked), done: !!(o && o.done) };
    } catch (e) { return { asked: false, done: false }; }
  }

  function write(p) {
    for (var k in p) if (Object.prototype.hasOwnProperty.call(p, k)) saved[k] = p[k];
    try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch (e) {}
  }

  /* ================= small helpers ================= */
  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  function sound(name) {
    try { if (window.Sound && typeof Sound[name] === 'function') Sound[name](); } catch (e) {}
  }

  function route() {
    return (location.hash || '#/home').replace(/^#\/?/, '').split('/')[0] || 'home';
  }

  function hidePwa() {
    var b = document.getElementById('pwaBanner');
    if (b && b.parentNode) b.parentNode.removeChild(b);
  }

  /* the install banner lives at the bottom too: keep it out of the way while a
     layer is open, and stop watching as soon as both are gone */
  var pwaWatch = 0;
  function watchPwa() {
    if (pwaWatch) return;
    pwaWatch = setInterval(function () {
      if (!layer && !askLayer) { clearInterval(pwaWatch); pwaWatch = 0; return; }
      hidePwa();
    }, 800);
  }

  /* a modal that opens on top must never end up under the tour card: the card
     steps aside while an overlay is up, and comes back when it closes */
  var modalWatch = null;
  function syncModal() {
    var open = !!document.querySelector('.overlay');
    if (layer) layer.style.display = open ? 'none' : '';
    if (askLayer) askLayer.style.display = open ? 'none' : '';
    if (!layer && !askLayer && modalWatch) { modalWatch.disconnect(); modalWatch = null; }
  }
  function watchModal() {
    if (modalWatch || !window.MutationObserver) return;
    modalWatch = new MutationObserver(syncModal);
    modalWatch.observe(document.body, { childList: true });
    syncModal();
  }

  function rowOf(node) {
    var r = node && node.closest ? node.closest('.set-row') : null;
    return r || node;
  }

  function box(e, x, y, w, h) {
    if (!e) return;
    e.style.left = Math.round(x) + 'px';
    e.style.top = Math.round(y) + 'px';
    e.style.width = Math.max(0, Math.round(w)) + 'px';
    e.style.height = Math.max(0, Math.round(h)) + 'px';
  }

  function kingSquare(chess, color) {
    var rows = chess.board();
    for (var r = 0; r < 8; r++) {
      for (var c = 0; c < 8; c++) {
        var cell = rows[r][c];
        if (cell && cell.type === 'k' && cell.color === color) return cell.square;
      }
    }
    return null;
  }

  function chapterOf(i) {
    var ch = STEPS[i] && STEPS[i].ch;
    for (var k = 0; k < CHAPTERS.length; k++) if (CHAPTERS[k].id === ch) return CHAPTERS[k];
    return CHAPTERS[0];
  }
  function chapterFirst(id) {
    for (var i = 0; i < STEPS.length; i++) if (STEPS[i].ch === id) return i;
    return 0;
  }
  function chapterLast(id) {
    var last = STEPS.length - 1;
    for (var i = STEPS.length - 1; i >= 0; i--) if (STEPS[i].ch === id) return i;
    return last;
  }

  /* ================= the first-open question ================= */
  function scheduleAsk() {
    clearTimeout(askTimer);
    askTimer = setTimeout(maybeAsk, 650);
  }

  function maybeAsk() {
    if (askShown || layer || askLayer) return;
    if (!window.App || !window.Store) return;
    if (saved.asked) return;
    if (!Store.get('seenIntro') || !Store.get('lang')) return;   // the first-run card comes first
    if (document.querySelector('.overlay')) return;              // a modal is open
    if (SKIP_ROUTES.indexOf(route()) > -1) return;
    askShown = true;
    showAsk();
  }

  function showAsk() {
    var l = el('div', 'tut-layer ask');
    l.innerHTML =
      '<div class="tut-ask">' +
      '  <div class="tut-ask-art" aria-hidden="true"><span>♞</span></div>' +
      '  <h3 class="tut-ask-title">' + esc(T('askTitle')) + '</h3>' +
      '  <p class="tut-ask-body">' + esc(T('askBody')) + '</p>' +
      '  <div class="tut-ask-actions">' +
      '    <button class="btn primary big" type="button" id="tutYes">' + esc(T('yes')) + '</button>' +
      '    <button class="btn ghost big" type="button" id="tutNo">' + esc(T('no')) + '</button>' +
      '  </div>' +
      '</div>';
    askLayer = l;
    hidePwa();
    watchPwa();
    watchModal();
    document.body.appendChild(l);
    requestAnimationFrame(function () { l.classList.add('in'); });

    l.querySelector('#tutYes').addEventListener('click', function () {
      sound('click');
      write({ asked: true });
      dropAsk();
      open();
    });
    l.querySelector('#tutNo').addEventListener('click', function () {
      sound('click');
      write({ asked: true });   // never asked again
      dropAsk();
    });
  }

  function dropAsk() {
    var l = askLayer;
    askLayer = null;
    if (!l) return;
    l.classList.remove('in');
    setTimeout(function () { if (l.parentNode) l.parentNode.removeChild(l); }, 240);
  }

  /* ================= the tour ================= */
  function open(startAt) {
    if (layer) return;
    if (askLayer) dropAsk();
    askShown = true;
    if (!saved.asked) write({ asked: true });   // opened on purpose: no need to ask later
    startRoute = location.hash || '#/home';
    from = typeof startAt === 'number' ? startAt : 0;
    to = STEPS.length - 1;
    idx = from;
    layer = el('div', 'tut-layer');
    layer.appendChild(el('div', 'tut-pane p-top'));
    layer.appendChild(el('div', 'tut-pane p-bottom'));
    layer.appendChild(el('div', 'tut-pane p-left'));
    layer.appendChild(el('div', 'tut-pane p-right'));
    layer.appendChild(el('div', 'tut-ring'));
    hidePwa();
    watchPwa();
    watchModal();
    document.body.appendChild(layer);
    document.addEventListener('keydown', onKey, true);
    window.addEventListener('resize', onResize);
    window.addEventListener('scroll', onScroll, true);
    show(idx);
  }

  /* a chapter on its own: the tour stops at the end of it */
  function openChapter(id) {
    if (!layer) open(0);
    from = chapterFirst(id);
    to = chapterLast(id);
    show(from);
  }

  function show(i) {
    if (!layer) return;
    idx = Math.max(0, Math.min(STEPS.length - 1, i));
    var step = STEPS[idx];
    destroyDemo();
    targetEl = null;

    var old = layer.querySelector('.tut-card');
    if (old && old.parentNode) old.parentNode.removeChild(old);

    var card = buildCard(step);
    layer.appendChild(card);
    layer.classList.add('in');

    if (step.route && location.hash !== step.route) {
      try { App.go(step.route); } catch (e) { location.hash = step.route; }
    }

    if (!step.target) {
      measure();
      mountDemo(card, step);
      return;
    }

    targetSel = step.target;
    var pick = function (node) {
      if (!layer || !card.parentNode) return;
      targetEl = node && step.pick ? step.pick(node) : node;
      if (targetEl) focusTarget(targetEl);
      mountDemo(card, step);
      measure();
    };
    findTarget(step.target, pick);

    /* a page that redraws itself a moment later (the engine, a timer, the
       settings groups) detaches the node we found: look again, twice */
    var mine = idx;
    [250, 700, 1400, 2400].forEach(function (ms) {
      setTimeout(function () {
        if (!layer || idx !== mine || !card.parentNode) return;
        if (targetEl && targetEl.isConnected) { measure(); return; }
        findTarget(step.target, pick, 10);
      }, ms);
    });
  }

  function buildCard(step) {
    var card = el('div', 'tut-card' + (step.target ? '' : ' mid'));
    card.setAttribute('role', 'dialog');
    card.setAttribute('aria-modal', 'true');
    var ch = chapterOf(idx);
    var last = idx >= to;
    var label = last ? (to === STEPS.length - 1 ? T('startMatch') : T('done')) : T('next');

    var dots = '';
    var chStart = chapterFirst(ch.id), chEnd = chapterLast(ch.id);
    for (var i = chStart; i <= chEnd; i++) dots += '<i' + (i === idx ? ' class="on"' : '') + '></i>';

    var jumps = '';
    if (idx === from && !step.demo) {
      jumps = '<div class="tut-jump"><span class="tut-jump-lab">' + esc(T('jump')) + '</span><div class="tut-jump-row">' +
        CHAPTERS.map(function (c) {
          return '<button class="tut-chip' + (c.id === ch.id ? ' on' : '') + '" type="button" data-ch="' + c.id + '">' +
            esc(T(c.key)) + '</button>';
        }).join('') + '</div></div>';
    }

    card.innerHTML =
      '<button class="tut-x" type="button" aria-label="' + esc(T('close')) + '">✕</button>' +
      '<div class="tut-meta"><span class="tut-ch">' + esc(T(ch.key)) + '</span>' +
      '<span class="tut-dots" aria-hidden="true">' + dots + '</span></div>' +
      '<h3 class="tut-title">' + esc(T(step.key + 'T')) + '</h3>' +
      '<p class="tut-body">' + esc(T(step.key + 'B')) + '</p>' +
      jumps +
      '<div class="tut-demo"></div>' +
      '<div class="tut-hint" hidden></div>' +
      '<div class="tut-actions">' +
      '  <button class="btn link tut-skip" type="button">' + esc(T('skip')) + '</button>' +
      '  <span class="tut-spacer"></span>' +
      (idx > from ? '  <button class="btn ghost tut-back" type="button">' + esc(T('back')) + '</button>' : '') +
      '  <button class="btn primary tut-next" type="button">' + esc(label) + '</button>' +
      '</div>';

    card.querySelector('.tut-x').addEventListener('click', function () { sound('click'); close(); });
    card.querySelector('.tut-skip').addEventListener('click', function () { sound('click'); close(); });
    var back = card.querySelector('.tut-back');
    if (back) back.addEventListener('click', function () { sound('click'); show(idx - 1); });
    card.querySelector('.tut-next').addEventListener('click', function () {
      sound('click');
      if (last) {
        if (to === STEPS.length - 1) playFirstMatch();
        else finish();
      } else show(idx + 1);
    });
    card.querySelectorAll('[data-ch]').forEach(function (b) {
      b.addEventListener('click', function () { sound('click'); openChapter(b.getAttribute('data-ch')); });
    });
    return card;
  }

  function findTarget(sel, cb, tries) {
    if (tries == null) tries = 60;
    var node = null;
    try { node = document.querySelector(sel); } catch (e) {}
    if (node) return cb(node);
    if (tries <= 0) return cb(null);
    setTimeout(function () { findTarget(sel, cb, tries - 1); }, 70);
  }

  /* put the highlighted element in the upper part of the screen, clear of the card */
  function focusTarget(node) {
    if (!node || !node.isConnected) return;
    try {
      var r = node.getBoundingClientRect();
      var top = 88;
      var bottomRoom = window.innerHeight - 300;
      if (r.top < top || r.bottom > bottomRoom) window.scrollBy(0, r.top - top);
    } catch (e) {}
  }

  function measure() {
    if (!layer) return;
    var W = window.innerWidth, H = window.innerHeight;
    var x = 0, y = 0, w = 0, h = 0;
    if (targetEl && !targetEl.isConnected && targetSel) {
      try { targetEl = document.querySelector(targetSel); } catch (e) {}
    }
    if (targetEl && !targetEl.isConnected) targetEl = null;
    if (targetEl) {
      var r = targetEl.getBoundingClientRect();
      var pad = 8;
      x = Math.max(0, r.left - pad);
      y = Math.max(0, r.top - pad);
      w = Math.min(W - x, r.width + pad * 2);
      h = Math.min(H - y, r.height + pad * 2);
      /* a tall block (a grid of cards) must not run under the card: the ring
         stops where the card starts, so the spotlight stays readable */
      var card = layer.querySelector('.tut-card');
      var cardH = card ? card.offsetHeight : 0;
      var limit = H - cardH - 22;
      if (cardH && y + h > limit) h = Math.max(80, limit - y);
      if (w < 10 || h < 10) { x = y = w = h = 0; }
    }
    box(layer.querySelector('.p-top'), 0, 0, W, y);
    box(layer.querySelector('.p-bottom'), 0, y + h, W, H - (y + h));
    box(layer.querySelector('.p-left'), 0, y, x, h);
    box(layer.querySelector('.p-right'), x + w, y, W - (x + w), h);
    var ring = layer.querySelector('.tut-ring');
    if (w) { ring.style.display = 'block'; box(ring, x, y, w, h); }
    else { ring.style.display = 'none'; }
  }

  function onScroll() {
    if (rafPending || !layer) return;
    rafPending = true;
    requestAnimationFrame(function () { rafPending = false; measure(); });
  }

  function onResize() {
    if (!layer) return;
    if (targetEl) focusTarget(targetEl);
    measure();
  }

  function onKey(e) {
    if (e.key === 'Escape' || e.key === 'Esc') {
      if (!layer) return;
      e.preventDefault();
      close();
      return;
    }
    if (!layer) return;
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    var rtl = document.documentElement.dir === 'rtl';
    var fwd = (e.key === 'ArrowRight') !== rtl;
    var next = fwd ? idx + 1 : idx - 1;
    if (next < from) return;
    if (next > to) { if (fwd) { if (to === STEPS.length - 1) playFirstMatch(); else finish(); } return; }
    sound('click');
    show(next);
  }

  function finish() {
    write({ done: true });
    close(true);
    try { if (window.App && App.toast) App.toast(T('doneToast'), 3200); } catch (e) {}
  }

  /* the tour ends on a real game: the easiest bot, then back to the home page */
  function playFirstMatch() {
    write({ done: true });
    close(true);
    if (window.Onboard && typeof Onboard.startFirstMatch === 'function') {
      try { Onboard.startFirstMatch(); return; } catch (e) {}
    }
    try { if (window.App) App.go('#/play'); } catch (e) {}
  }

  function close(finished) {
    if (!layer) return;
    var l = layer;
    layer = null;
    destroyDemo();
    document.removeEventListener('keydown', onKey, true);
    window.removeEventListener('resize', onResize);
    window.removeEventListener('scroll', onScroll, true);
    l.classList.remove('in');
    setTimeout(function () { if (l.parentNode) l.parentNode.removeChild(l); }, 240);
    if (startRoute && location.hash !== startRoute) {
      try { App.go(startRoute); } catch (e) { location.hash = startRoute; }
    }
  }

  /* ================= the two hands-on boards ================= */
  function mountDemo(card, step) {
    if (!step.demo) return;
    var host = card.querySelector('.tut-demo');
    if (!host || !window.Board || !window.Chess) return;
    host.classList.add('on');

    var fen = DEMOS[step.demo].fen;
    var chess = new Chess(fen);
    var canPlay = step.demo !== 'start';

    demoBoard = new Board(host, {
      orientation: 'w',
      interactive: canPlay,
      canSelect: function (sq, color) { return canPlay && color === 'w' && chess.turn() === 'w'; },
      getMoves: function (sq) { return chess.moves({ square: sq, verbose: true }); },
      onMove: function (from2, to2) { demoMove(step, chess, from2, to2, card); }
    });
    demoBoard.setPosition(chess);
    if (!canPlay) demoBoard.setInteractive(false);
    if (step.demo === 'move' || step.demo === 'capture') hint(card, T(step.key + 'Hint'), false);
  }

  function demoMove(step, chess, from2, to2, card) {
    var legal = chess.moves({ square: from2, verbose: true }).filter(function (m) { return m.to === to2; });
    if (!legal.length) {
      sound('illegal');
      if (demoBoard) demoBoard.flashIllegal();
      return;
    }
    var mv = null;
    try { mv = chess.move({ from: from2, to: to2, promotion: 'q' }); } catch (e) { return; }
    if (!mv) return;

    if (demoBoard) demoBoard.animateMove(mv);
    sound(mv.captured ? 'capture' : 'move');

    var checkSq = chess.inCheck() ? kingSquare(chess, chess.turn()) : null;
    if (demoBoard) demoBoard.setCheck(checkSq);
    if (checkSq) setTimeout(function () { sound('check'); }, 140);

    if (step.demo === 'move') {
      hint(card, T('moveDone'), true);
      return;
    }

    if (mv.captured) {
      if (demoBoard) demoBoard.setInteractive(false);
      hint(card, T('captureDone'), true);
      return;
    }

    /* the capture lesson needs the rook back */
    setTimeout(function () {
      if (!demoBoard) return;
      chess.load(DEMOS.capture.fen);
      demoBoard.setPosition(chess);
      demoBoard.setCheck(null);
      hint(card, T('captureHint'), false);
    }, 750);
  }

  function hint(card, text, ok) {
    var h = card.querySelector('.tut-hint');
    if (!h) return;
    h.hidden = false;
    h.textContent = text;
    h.classList.toggle('ok', !!ok);
  }

  function destroyDemo() {
    if (!demoBoard) return;
    try { demoBoard.destroy(); } catch (e) {}
    demoBoard = null;
  }

  /* ================= the settings row ================= */
  function injectRow() {
    if (route() !== 'settings') return;
    var view = document.getElementById('view');
    if (!view || view.querySelector('#tutGroup')) return;
    var page = view.querySelector('.page.settings');
    if (!page) return;

    var box_ = el('div', 'set-group');
    box_.id = 'tutGroup';
    box_.innerHTML =
      '<div class="set-row">' +
      '  <div class="set-lab">' + esc(T('rowTitle')) + '<span class="set-hint">' + esc(T('rowHint')) + '</span></div>' +
      '  <button class="btn" type="button" id="btnTutorial">' + esc(T('rowBtn')) + '</button>' +
      '</div>';

    var danger = page.querySelector('.set-group.danger');
    if (danger && danger.parentNode) danger.parentNode.insertBefore(box_, danger);
    else page.appendChild(box_);

    box_.querySelector('#btnTutorial').addEventListener('click', function () {
      sound('click');
      open();
    });
  }

  /* ================= install ================= */
  function install() {
    if (!window.App || App.__tutInstalled) return;
    App.__tutInstalled = true;

    var origRender = App.render;
    App.render = function () {
      var out = origRender.apply(App, arguments);
      try { scheduleAsk(); } catch (e) {}
      return out;
    };

    var origSettings = App.renderSettings;
    if (typeof origSettings === 'function') {
      App.renderSettings = function () {
        var out = origSettings.apply(App, arguments);
        try { injectRow(); } catch (e) {}
        return out;
      };
    }

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', function () { setTimeout(maybeAsk, 1500); });
    } else {
      setTimeout(maybeAsk, 1500);
    }
  }

  window.Tutorial = {
    open: function (at) { open(at); },
    chapter: function (id) { openChapter(id); },
    steps: function () { return STEPS.length; },
    chapters: function () { return CHAPTERS.map(function (c) { return c.id; }); },
    asked: function () { return !!saved.asked; },
    done: function () { return !!saved.done; },
    reset: function () { saved = { asked: false, done: false }; try { localStorage.removeItem(KEY); } catch (e) {} },
    isOpen: function () { return !!layer; }
  };

  install();
})();
