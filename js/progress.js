/* Progress — إحصائيات أعمق، تقييم لكل نوع وقت، ستريك التمرين، إنجازات،
   بطولة صغيرة، ومتجر النجوم. ملف مستقل: كل نصوصه جواه (مصري + إنجليزي)،
   وحالته محفوظة في Store. app.js و play.js بينادوا ٣ هوكات صغيرة بس:
   Progress.onStats / Progress.onHome / Progress.onResult. */
(function () {
  'use strict';

  var UI = {
    ar: {
      'ins.title': 'إحصائيات أعمق',
      'ins.sub': 'أرقام محسوبة من الماتشات اللي لعبتها',
      'ins.white': 'فوزك بالأبيض',
      'ins.black': 'فوزك بالأسود',
      'ins.val': '{r}% من {n} ماتش',
      'ins.opening': 'أكتر فتحة بتلعبها',
      'ins.openingVal': '{n} ماتش · بتكسب {r}%',
      'ins.noOpening': 'لسه مفيش فتحات متسجلة',
      'ins.firstMistake': 'متوسط أول غلطة كبيرة',
      'ins.firstMistakeVal': 'النقلة {n}',
      'ins.firstMistakeNote': 'من {n} ماتش متحلل',
      'ins.firstMistakeNone': 'لسه مفيش ماتشات متحللة',
      'ins.firstMistakeClean': 'مفيش غلطة كبيرة في {n} ماتش متحلل',
      'ins.after20': 'بعد النقلة ٢٠',
      'ins.after20Lose': 'بتخسر {a}% من الماتشات الطويلة و{b}% من القصيرة',
      'ins.after20Acc': 'دقتك {a}% بعد النقلة ٢٠، و{b}% قبلها',
      'ins.after20Note': 'الطويلة = أكتر من ٢٠ نقلة',
      'ins.empty': 'لسه مفيش ماتشات كفاية. العب كام ماتش والأرقام دي هتظهر لوحدها.',
      'ins.gamesCount': '{n} ماتش في السجل',
      'bs.title': 'إحصاءات البوتات',
      'bs.sub': 'كل مستوى لوحده: كام ماتش، وكام كسبت وخسرت، ونسبة الفوز، ومتوسط النقلات',
      'bs.level': 'مستوى {n}',
      'bs.games': '{n} ماتش',
      'bs.none': 'لسه ما لعبتش المستوى ده',
      'bs.record': '{w} فوز · {l} خسارة · {d} تعادل',
      'bs.avgMoves': 'متوسط {n} نقلة',
      'bs.best': 'أحسن مستوى بتغلبه',
      'bs.bestVal': 'مستوى {n}',
      'bs.bestNote': '{r}% فوز من {g} ماتش',
      'bs.top': 'أعلى مستوى كسبت عليه',
      'bs.topNote': 'من {g} ماتش على المستوى ده',
      'bs.avg': 'متوسط النقلات',
      'bs.avgVal': '{n} نقلة',
      'bs.avgNote': 'في {g} ماتش ضد البوت',
      'bs.total': 'ماتشات البوت',
      'bs.totalNote': '{w} فوز · {l} خسارة',
      'bs.empty': 'لسه ما لعبتش ولا ماتش ضد البوت. العب ماتش من «لعب حر» والأرقام دي هتظهر لوحدها.',
      'bs.go': 'العب ضد البوت',
      'bs.foot': 'ماتشات المراحل واللعب مع صاحبك مش محسوبة هنا — دي ماتشات اللعب الحر ضد البوت بس.',

      'tr.title': 'تقييم لكل نوع وقت',
      'tr.sub': 'كل نوع وقت بيمشي لوحده بنفس معادلة النقاط، ومابيتأثرش بالباقي',
      'tr.open': 'من غير وقت',
      'tr.min': '{n} دقيقة',
      'tr.games': '{n} ماتش',
      'tr.none': 'لسه ما لعبتش',
      'tr.you': 'تقييمك',
      'tr.now': 'دلوقتي',

      'st.title': 'التمرين اليومي',
      'st.sub': 'لغز واحد كل يوم، والستريك بيكبر كل يوم تحل فيه',
      'st.streak': 'ستريك {n} {d}',
      'st.streakOne': 'ستريك يوم واحد',
      'st.best': 'أطول ستريك: {n} {d}',
      'st.week': 'آخر ٧ أيام',
      'st.done': 'خلصت تمرين النهاردة ✓',
      'st.todo': 'لسه فاضل تمرين النهاردة',
      'st.go': 'روح للتمرين',
      'st.today': 'النهاردة',

      'bd.title': 'الإنجازات',
      'bd.sub': '{n} من {t} بادج مفتوح',
      'bd.hint': 'دوس على أي بادج تشوف شرطها وتقدمك فيها.',
      'bd.newToast': 'بادج جديد: {name}',
      'bd.locked': 'لسه مقفول',
      'bd.progress': '{a} / {b}',
      'bd.doneAt': 'اتفتحت في {d}',
      'bd.titleOpen': 'بادج مفتوح',
      'bd.titleLocked': 'بادج مقفول',
      'bd.firstGame': 'أول خطوة',
      'bd.firstGameD': 'العب أول ماتش ليك',
      'bd.firstWin': 'أول فوز',
      'bd.firstWinD': 'اكسب أول ماتش',
      'bd.bot3': 'كاسر البوت',
      'bd.bot3D': 'اكسب بوت مستوى ٣',
      'bd.bot5': 'قاهر الخامس',
      'bd.bot5D': 'اكسب بوت مستوى ٥',
      'bd.puzzles10': 'صائد الألغاز',
      'bd.puzzles10D': 'حل ١٠ ألغاز',
      'bd.puzzles25': 'مثابر',
      'bd.puzzles25D': 'حل ٢٥ لغز',
      'bd.puzzles50': 'عقل شطرنجي',
      'bd.puzzles50D': 'حل ٥٠ لغز',
      'bd.streak5': 'خمسة ورا بعض',
      'bd.streak5D': '٥ أيام تمرين متتالية',
      'bd.streak7': 'أسبوع كامل',
      'bd.streak7D': '٧ أيام تمرين متتالية',
      'bd.friend1': 'أول ماتش مع صاحب',
      'bd.friend1D': 'العب ماتش مع صاحبك أونلاين',
      'bd.friend5': 'دوري الصحاب',
      'bd.friend5D': '٥ ماتشات مع صحابك',
      'bd.games10': 'عشرة على الماشي',
      'bd.games10D': 'العب ١٠ ماتشات',
      'bd.games50': 'المايسترو',
      'bd.games50D': 'العب ٥٠ ماتش',
      'bd.wins10': 'الصياد',
      'bd.wins10D': 'اكسب ١٠ ماتشات',
      'bd.mate5': 'ملك النهايات',
      'bd.mate5D': 'اكسب ٥ ماتشات بالكش مات',
      'bd.fastMate': 'سريع البديهة',
      'bd.fastMateD': 'اكسب ماتش في ٢٠ نقلة أو أقل',
      'bd.medal': 'بطل البطولة',
      'bd.medalD': 'خد ميدالية في البطولة',
      'bd.medal3': 'متوّج',
      'bd.medal3D': 'خد ٣ ميداليات',
      'bd.stages20': 'بطل المراحل',
      'bd.stages20D': 'خلّص ٢٠ مرحلة',
      'bd.stages100': 'أسطورة المراحل',
      'bd.stages100D': 'خلّص ١٠٠ مرحلة',
      'bd.points1200': 'جمع النقاط',
      'bd.points1200D': 'وصّل تقييمك لـ ١٢٠٠ نقطة',
      'bd.points1500': 'نادي الألف والخمس',
      'bd.points1500D': 'وصّل تقييمك لـ ١٥٠٠ نقطة',
      'bd.style1': 'أول شكل',
      'bd.style1D': 'افتح أول شكل بالنجوم',
      'bd.styles5': 'جامع الأشكال',
      'bd.styles5D': 'افتح ٥ أشكال',
      'bd.stars10': 'نجوم كتير',
      'bd.stars10D': 'اجمع ١٠ نجوم',
      'tn.title': 'بطولة صغيرة',
      'tn.sub': '٣ ماتشات ورا بعض: بوت ١، وبعده ٢، وبعده ٣. كسبت ٢ من ٣ = ميدالية.',
      'tn.start': 'ابدأ البطولة',
      'tn.cont': 'كمّل البطولة',
      'tn.matchOf': 'الماتش {n} من ٣',
      'tn.wins': 'كسبت {n} من ٣',
      'tn.done': 'خلّصت البطولة',
      'tn.medal': 'خدت الميدالية',
      'tn.noMedal': 'الميدالية محتاجة كسبتين من ٣',
      'tn.saved': 'النتيجة اتحفظت',
      'tn.paused': 'البطولة واقفة عند الماتش {n}',
      'tn.medals': 'الميداليات: {n}',
      'tn.recent': 'آخر البطولات',
      'tn.none': 'لسه ما لعبتش بطولة',
      'tn.quit': 'إلغاء البطولة',
      'tn.quitConfirm': 'تلغي البطولة الحالية؟ اللي كسبته فيها مش هيتحسب.',
      'tn.line': 'بطولة · الماتش {n} من ٣ · كسبت {w}',

      'sh.title': 'متجر النجوم',
      'sh.sub': 'كل ١٠ نقاط بتتحول لنجمة، والنجوم بتفتح أشكال القطع والرقعات.',
      'sh.points': 'النقاط',
      'sh.stars': 'النجوم',
      'sh.earned': 'جمعت {n} {u}',
      'sh.spent': 'صرفت {n} {u}',
      'sh.buy': 'افتح بـ {n} {u}',
      'sh.own': 'مفتوح',
      'sh.use': 'استخدم',
      'sh.inUse': 'شغال دلوقتي',
      'sh.free': 'مجاني',
      'sh.need': 'محتاج {n} {u} كمان',
      'sh.locked': 'مقفول',
      'sh.bought': 'اتفتح: {name}',
      'sh.applied': 'الشكل اتغير: {name}',
      'sh.confirmTitle': 'فتح شكل جديد',
      'sh.confirmBody': 'تفتح «{name}» بـ {n} {u}؟ عندك {have} {hu}.',
      'sh.settingsLocked': 'الشكل ده مقفول — افتحه من المتجر',
      'sh.openShop': 'روح للمتجر',
      'sh.styles': 'الأشكال',
      'sh.rate': 'النقطة = ٠٫١ نجمة',

      'rw.title': 'المكافآت',
      'rw.sub': 'كل مباراة بتلعبها بتديك XP. الـ XP بيفتح الأشكال خطوة خطوة: أول شكل عند ٥٠ XP، وآخر خطوة عند ٥٠٠ XP.',
      'rw.xpNow': 'الـ XP',
      'rw.openNow': 'مفتوح',
      'rw.nextXp': 'الخطوة الجاية',
      'rw.done': 'اتفتح',
      'rw.left': 'فاضل {n} XP',
      'rw.xpNeed': 'بيتفتح عند {n} XP',
      'rw.haveXp': 'عندك {n} XP',
      'rw.nextLab': 'بعد كده',
      'rw.nextLine': '{n} XP · فاضل {d}',
      'rw.allOpen': 'كل الأشكال مفتوحة',
      'rw.steps': 'خطوات الـ XP',
      'rw.styles': 'الأشكال',
      'rw.levelN': 'المستوى {n}',
      'rw.levelNext': 'فاضل {n} XP للمستوى {l}',
      'rw.lockedHint': 'الشكل ده بيتفتح بالـ XP، مش بالفلوس.',
      'rw.go': 'روح للمكافآت',
      'rw.owned': 'المملوك',
      'rw.ownedN': 'المملوك ({n})',
      'rw.lockedN': 'لسه مقفول ({n})',

      'home.streak': 'ستريك {n} {d}',
      'home.streakOne': 'ستريك يوم واحد',
      'home.streakNone': 'ابدأ ستريك التمرين',
      'common.ok': 'تم',
      'common.cancel': 'إلغاء',
      'common.close': 'قفل'
    },
    en: {
      'ins.title': 'Deeper insights',
      'ins.sub': 'Numbers worked out from the games you played',
      'ins.white': 'Wins as White',
      'ins.black': 'Wins as Black',
      'ins.val': '{r}% of {n} games',
      'ins.opening': 'Your most played opening',
      'ins.openingVal': '{n} games · {r}% won',
      'ins.noOpening': 'No openings recorded yet',
      'ins.firstMistake': 'Average first big mistake',
      'ins.firstMistakeVal': 'Move {n}',
      'ins.firstMistakeNote': 'from {n} analysed games',
      'ins.firstMistakeNone': 'No analysed games yet',
      'ins.firstMistakeClean': 'no big mistake in {n} analysed games',
      'ins.after20': 'After move 20',
      'ins.after20Lose': 'you lose {a}% of long games and {b}% of short ones',
      'ins.after20Acc': 'your accuracy is {a}% after move 20 and {b}% before it',
      'ins.after20Note': 'long = more than 20 moves',
      'ins.empty': 'Not enough games yet. Play a few and these numbers appear on their own.',
      'ins.gamesCount': '{n} games in history',
      'bs.title': 'Bot stats',
      'bs.sub': 'Every level on its own: games, wins and losses, win rate and average length',
      'bs.level': 'Level {n}',
      'bs.games': '{n} games',
      'bs.none': 'Not played yet',
      'bs.record': '{w} won · {l} lost · {d} drawn',
      'bs.avgMoves': '{n} moves on average',
      'bs.best': 'Your best level',
      'bs.bestVal': 'Level {n}',
      'bs.bestNote': '{r}% won in {g} games',
      'bs.top': 'Highest level you beat',
      'bs.topNote': 'in {g} games at this level',
      'bs.avg': 'Average length',
      'bs.avgVal': '{n} moves',
      'bs.avgNote': 'across {g} bot games',
      'bs.total': 'Bot games',
      'bs.totalNote': '{w} won · {l} lost',
      'bs.empty': 'No games against the bot yet. Play one from Free play and these numbers appear on their own.',
      'bs.go': 'Play the bot',
      'bs.foot': 'Stage games and games with a friend are not counted here — these are free-play games against the bot only.',

      'tr.title': 'Rating for each time control',
      'tr.sub': 'Each time control moves on its own with the same points formula',
      'tr.open': 'No clock',
      'tr.min': '{n} min',
      'tr.games': '{n} games',
      'tr.none': 'Not played yet',
      'tr.you': 'Your rating',
      'tr.now': 'now',

      'st.title': 'Daily training',
      'st.sub': 'One puzzle a day, and the streak grows every day you solve it',
      'st.streak': '{n}-{d} streak',
      'st.streakOne': '1-day streak',
      'st.best': 'Best streak: {n} {d}',
      'st.week': 'Last 7 days',
      'st.done': 'Today is done ✓',
      'st.todo': 'Today is still waiting',
      'st.go': 'Go to training',
      'st.today': 'Today',

      'bd.title': 'Badges',
      'bd.sub': '{n} of {t} badges unlocked',
      'bd.hint': 'Tap any badge to see its condition and your progress.',
      'bd.newToast': 'New badge: {name}',
      'bd.locked': 'Still locked',
      'bd.progress': '{a} / {b}',
      'bd.doneAt': 'unlocked {d}',
      'bd.titleOpen': 'Badge unlocked',
      'bd.titleLocked': 'Badge locked',
      'bd.firstGame': 'First step',
      'bd.firstGameD': 'Play your first game',
      'bd.firstWin': 'First win',
      'bd.firstWinD': 'Win your first game',
      'bd.bot3': 'Bot breaker',
      'bd.bot3D': 'Beat the level 3 bot',
      'bd.bot5': 'Fifth slayer',
      'bd.bot5D': 'Beat the level 5 bot',
      'bd.puzzles10': 'Puzzle hunter',
      'bd.puzzles10D': 'Solve 10 puzzles',
      'bd.puzzles25': 'Steady',
      'bd.puzzles25D': 'Solve 25 puzzles',
      'bd.puzzles50': 'Chess mind',
      'bd.puzzles50D': 'Solve 50 puzzles',
      'bd.streak5': 'Five in a row',
      'bd.streak5D': 'Train 5 days back to back',
      'bd.streak7': 'Full week',
      'bd.streak7D': 'Train 7 days back to back',
      'bd.friend1': 'First friend game',
      'bd.friend1D': 'Play a game with a friend online',
      'bd.friend5': 'Friends league',
      'bd.friend5D': 'Play 5 games with friends',
      'bd.games10': 'Ten quick ones',
      'bd.games10D': 'Play 10 games',
      'bd.games50': 'Maestro',
      'bd.games50D': 'Play 50 games',
      'bd.wins10': 'The hunter',
      'bd.wins10D': 'Win 10 games',
      'bd.mate5': 'Endgame king',
      'bd.mate5D': 'Win 5 games by checkmate',
      'bd.fastMate': 'Quick thinker',
      'bd.fastMateD': 'Win a game in 20 moves or less',
      'bd.medal': 'Tournament champion',
      'bd.medalD': 'Win a tournament medal',
      'bd.medal3': 'Crowned',
      'bd.medal3D': 'Win 3 medals',
      'bd.stages20': 'Stage champion',
      'bd.stages20D': 'Finish 20 stages',
      'bd.stages100': 'Stage legend',
      'bd.stages100D': 'Finish 100 stages',
      'bd.points1200': 'Point collector',
      'bd.points1200D': 'Reach 1200 points',
      'bd.points1500': 'The 1500 club',
      'bd.points1500D': 'Reach 1500 points',
      'bd.style1': 'First style',
      'bd.style1D': 'Unlock your first style with stars',
      'bd.styles5': 'Style collector',
      'bd.styles5D': 'Unlock 5 styles',
      'bd.stars10': 'Star rich',
      'bd.stars10D': 'Earn 10 stars',
      'tn.title': 'Mini tournament',
      'tn.sub': 'Three games back to back: bot 1, then 2, then 3. Win 2 of 3 for a medal.',
      'tn.start': 'Start the tournament',
      'tn.cont': 'Continue the tournament',
      'tn.matchOf': 'Game {n} of 3',
      'tn.wins': 'You won {n} of 3',
      'tn.done': 'Tournament finished',
      'tn.medal': 'You got the medal',
      'tn.noMedal': 'The medal needs two wins out of three',
      'tn.saved': 'Result saved',
      'tn.paused': 'Tournament paused at game {n}',
      'tn.medals': 'Medals: {n}',
      'tn.recent': 'Recent tournaments',
      'tn.none': 'No tournament played yet',
      'tn.quit': 'Cancel the tournament',
      'tn.quitConfirm': 'Cancel the current tournament? What you won in it will not count.',
      'tn.line': 'Tournament · game {n} of 3 · won {w}',

      'sh.title': 'Stars shop',
      'sh.sub': 'Every 10 points becomes a star, and stars unlock piece and board styles.',
      'sh.points': 'Points',
      'sh.stars': 'Stars',
      'sh.earned': 'Earned {n} {u}',
      'sh.spent': 'Spent {n} {u}',
      'sh.buy': 'Unlock for {n} {u}',
      'sh.own': 'Unlocked',
      'sh.use': 'Use',
      'sh.inUse': 'In use',
      'sh.free': 'Free',
      'sh.need': 'Need {n} more {u}',
      'sh.locked': 'Locked',
      'sh.bought': 'Unlocked: {name}',
      'sh.applied': 'Style applied: {name}',
      'sh.confirmTitle': 'Unlock a style',
      'sh.confirmBody': 'Unlock "{name}" for {n} {u}? You have {have} {hu}.',
      'sh.settingsLocked': 'This style is locked — unlock it in the shop',
      'sh.openShop': 'Go to the shop',
      'sh.styles': 'Styles',
      'sh.rate': '1 point = 0.1 star',

      'rw.title': 'Rewards',
      'rw.sub': 'Every game you play gives you XP. XP opens the looks one step at a time: the first at 50 XP, the last step at 500 XP.',
      'rw.xpNow': 'XP',
      'rw.openNow': 'Unlocked',
      'rw.nextXp': 'Next step',
      'rw.done': 'Unlocked',
      'rw.left': '{n} XP to go',
      'rw.xpNeed': 'Opens at {n} XP',
      'rw.haveXp': 'You have {n} XP',
      'rw.nextLab': 'Next',
      'rw.nextLine': '{n} XP · {d} to go',
      'rw.allOpen': 'Every look is unlocked',
      'rw.steps': 'XP steps',
      'rw.styles': 'Looks',
      'rw.levelN': 'Level {n}',
      'rw.levelNext': '{n} XP to level {l}',
      'rw.lockedHint': 'This look opens with XP, not with money.',
      'rw.go': 'Go to rewards',
      'rw.owned': 'Owned',
      'rw.ownedN': 'Owned ({n})',
      'rw.lockedN': 'Still locked ({n})',

      'home.streak': '{n}-{d} streak',
      'home.streakOne': '1-day streak',
      'home.streakNone': 'Start your training streak',
      'common.ok': 'Done',
      'common.cancel': 'Cancel',
      'common.close': 'Close'
    }
  };

  function lang() {
    var l = (window.I18N && I18N.getLang) ? I18N.getLang() : 'ar';
    return (l === 'ar' || l === 'eg') ? 'ar' : 'en';
  }
  function t(key, params) {
    var d = UI[lang()] || UI.ar;
    var s = d[key];
    if (s == null) s = UI.en[key];
    if (s == null) s = UI.ar[key];
    if (s == null) return key;
    if (params) s = s.replace(/\{(\w+)\}/g, function (m, k) { return params[k] != null ? params[k] : m; });
    return s;
  }
  function esc(s) { return (window.App && App.esc) ? App.esc(s) : String(s == null ? '' : s); }
  function el(html) { return (window.App && App.h) ? App.h(html) : null; }
  function num(n) { return String(Math.round(n)); }
  function pct(a, b) { return b ? Math.round(a * 100 / b) : 0; }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }

  /* "نجمة / نجمتين / ٥ نجوم" and the same for days */
  function starUnit(n) {
    n = Math.round(n);
    if (lang() === 'ar') {
      if (n === 1) return 'نجمة';
      if (n === 2) return 'نجمتين';
      return (n >= 3 && n <= 10) ? 'نجوم' : 'نجمة';
    }
    return n === 1 ? 'star' : 'stars';
  }
  function dayUnit(n) {
    n = Math.round(n);
    if (lang() === 'ar') {
      if (n === 1) return 'يوم';
      if (n === 2) return 'يومين';
      return (n >= 3 && n <= 10) ? 'أيام' : 'يوم';
    }
    return n === 1 ? 'day' : 'days';
  }
  function starArgs(n) { return { n: n, u: starUnit(n), hu: starUnit(n) }; }
  function dayArgs(n) { return { n: n, d: dayUnit(n) }; }

  /* ---------- storage helpers (always read fresh: Store.reset() must win) ---------- */
  function readObj(key, shape) {
    var v = Store.get(key);
    if (!v || typeof v !== 'object') return shape;
    return v;
  }

  function allGames() {
    /* مباريات التدريب (بدأت من موقف) مش بتتحسب في تقارير الأداء ولا الشارات */
    function notTrain(r) { return !(window.History && History.isTraining && History.isTraining(r)); }
    if (window.History) return History.all().filter(notTrain);
    var h = Store.get('history');
    return Array.isArray(h) ? h.filter(notTrain) : [];
  }
  function resOf(rec) {
    return window.History ? History.resultKey(rec.outcome) : (rec.outcome === 'win' ? 'win' : rec.outcome === 'loss' ? 'lose' : 'draw');
  }
  function isWin(rec) { return resOf(rec) === 'win'; }

  /* ---------- 1. deeper insights ---------- */
  var STANDARD_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

  /* the openings table: the first four plies, with the win rate in each */
  function openings() {
    var map = {}, best = null;
    allGames().forEach(function (rec) {
      if (!rec) return;
      if (rec.startFen && rec.startFen !== STANDARD_FEN) return;   // a stage starts mid-game
      var op = window.History ? History.openingOf(rec) : '';
      if (!op) return;
      var e = map[op] || (map[op] = { san: op, n: 0, w: 0 });
      e.n++;
      if (isWin(rec)) e.w++;
    });
    Object.keys(map).forEach(function (k) {
      var e = map[k];
      if (!best || e.n > best.n || (e.n === best.n && e.w > best.w)) best = e;
    });
    return best;
  }

  /* analysed games only: where the player's first mistake or blunder landed */
  function firstBigMistake() {
    var sum = 0, n = 0, games = 0;
    allGames().forEach(function (rec) {
      var d = (window.Analysis && Analysis.data) ? Analysis.data(rec) : null;
      if (!d || !d.m || !d.m.length) return;
      if (rec.startFen && rec.startFen !== STANDARD_FEN) return;
      games++;
      var side = rec.playerColor === 'b' ? 'b' : 'w';
      for (var i = 0; i < d.m.length; i++) {
        if ((i % 2 === 0 ? 'w' : 'b') !== side) continue;
        if (d.m[i] && (d.m[i].k === 'm' || d.m[i].k === 'b')) {
          sum += Math.floor(i / 2) + 1;
          n++;
          return;
        }
      }
    });
    return { n: n, games: games, avg: n ? Math.round(sum / n) : 0 };
  }

  /* before/after move 20: loss share on long vs short games, and accuracy
     on the player's own moves when the games carry an analysis */
  function afterMove20() {
    var long = { n: 0, l: 0 }, short = { n: 0, l: 0 };
    var before = { s: 0, n: 0 }, after = { s: 0, n: 0 };
    allGames().forEach(function (rec) {
      if (!rec) return;
      var moves = Math.ceil(((rec.moves || []).length) / 2);
      var bucket = moves > 20 ? long : short;
      bucket.n++;
      if (resOf(rec) === 'lose') bucket.l++;
      var d = (window.Analysis && Analysis.data) ? Analysis.data(rec) : null;
      if (!d || !d.m || !d.m.length) return;
      if (rec.startFen && rec.startFen !== STANDARD_FEN) return;
      var side = rec.playerColor === 'b' ? 'b' : 'w';
      for (var i = 0; i < d.m.length; i++) {
        if ((i % 2 === 0 ? 'w' : 'b') !== side) continue;
        var row = d.m[i];
        if (!row || row.k === '' || typeof row.a !== 'number') continue;
        var b = (Math.floor(i / 2) + 1) > 20 ? after : before;
        b.s += row.a; b.n++;
      }
    });
    return {
      long: long, short: short,
      accBefore: before.n ? Math.round(before.s / before.n) : null,
      accAfter: after.n ? Math.round(after.s / after.n) : null,
      accMoves: after.n + before.n
    };
  }

  function insightsHtml() {
    var list = allGames();
    var st = window.History ? History.stats() : null;
    var out = '';
    function card(ico, lab, val, note) {
      return '<div class="pr-card"><span class="pr-ico">' + ico + '</span>' +
        '<span class="pr-lab">' + esc(lab) + '</span>' +
        '<span class="pr-val">' + esc(val) + '</span>' +
        (note ? '<span class="pr-note">' + esc(note) + '</span>' : '') + '</div>';
    }
    if (!list.length) {
      out = '<div class="pr-empty">' + esc(t('ins.empty')) + '</div>';
    } else {
      var wg = st ? st.whiteGames : 0, ww = st ? st.whiteWins : 0;
      var bg = st ? st.blackGames : 0, bw = st ? st.blackWins : 0;
      out += card('♔', t('ins.white'), wg ? pct(ww, wg) + '%' : '—',
        wg ? t('ins.val', { r: pct(ww, wg), n: wg }) : t('tr.none'));
      out += card('♚', t('ins.black'), bg ? pct(bw, bg) + '%' : '—',
        bg ? t('ins.val', { r: pct(bw, bg), n: bg }) : t('tr.none'));
      var op = openings();
      out += card('📖', t('ins.opening'), op ? op.san : '—',
        op ? t('ins.openingVal', { n: op.n, r: pct(op.w, op.n) }) : t('ins.noOpening'));
      var fm = firstBigMistake();
      var fmNote = fm.n ? t('ins.firstMistakeNote', { n: fm.n })
        : (fm.games ? t('ins.firstMistakeClean', { n: fm.games }) : t('ins.firstMistakeNone'));
      out += card('⚠️', t('ins.firstMistake'), fm.n ? t('ins.firstMistakeVal', { n: fm.avg }) : '—', fmNote);
      var a = afterMove20();
      var val = '—', note = t('ins.after20Note');
      if (a.accAfter != null && a.accMoves >= 20) {
        val = a.accAfter + '%';
        note = t('ins.after20Acc', { a: a.accAfter, b: a.accBefore });
      } else if (a.long.n + a.short.n) {
        val = pct(a.long.l, a.long.n) + '%';
        note = t('ins.after20Lose', { a: pct(a.long.l, a.long.n), b: pct(a.short.l, a.short.n) });
      }
      out += card('⏱️', t('ins.after20'), val, note);
    }
    return '<section class="set-group pr-sec" id="prInsights">' +
      '<div class="pr-head"><h3>' + esc(t('ins.title')) + '</h3>' +
      '<p>' + esc(t('ins.sub')) + '</p></div>' +
      '<div class="pr-cards">' + out + '</div>' +
      '<div class="pr-foot">' + esc(t('ins.gamesCount', { n: list.length })) + '</div>' +
      '</section>';
  }

  /* ---------- 1b. إحصاءات كل بوت/مستوى ---------- */
  function botStats() {
    var rows = [], i;
    for (i = 1; i <= 6; i++) rows.push({ lv: i, n: 0, w: 0, l: 0, d: 0, plies: 0 });
    var total = { n: 0, w: 0, l: 0, d: 0, plies: 0 };
    allGames().forEach(function (rec) {
      if (!rec || rec.mode !== 'open' || rec.imported) return;   // اللعب الحر ضد البوت بس
      var lv = Math.min(6, Math.max(1, Math.round(Number(rec.level) || 3)));
      var row = rows[lv - 1];
      var res = resOf(rec);
      row.n++; total.n++;
      if (res === 'win') { row.w++; total.w++; }
      else if (res === 'lose') { row.l++; total.l++; }
      else { row.d++; total.d++; }
      var plies = (rec.moves || []).length;
      row.plies += plies; total.plies += plies;
    });
    var best = null, top = null;
    rows.forEach(function (r) {
      if (!r.n) return;
      if (r.w > 0 && (!top || r.lv > top.lv)) top = r;
      var rate = r.w / r.n;
      if (!best || rate > best.rate || (rate === best.rate && r.n > best.n)) {
        best = { lv: r.lv, rate: rate, n: r.n };
      }
    });
    return { rows: rows, total: total, best: best, top: top };
  }

  function botName(lv) {
    try { return window.I18N ? I18N.t('bot.' + lv + '.name') : ''; } catch (e) { return ''; }
  }
  function avgMoves(o) { return o.n ? Math.round(o.plies / o.n / 2) : 0; }

  function botStatsHtml() {
    var st = botStats();
    var head = '<div class="pr-head"><h3>' + esc(t('bs.title')) + '</h3>' +
      '<p>' + esc(t('bs.sub')) + '</p></div>';
    var body;
    if (!st.total.n) {
      body = '<div class="pr-empty">' + esc(t('bs.empty')) + '</div>' +
        '<div class="pr-bot-go"><button class="btn primary" id="prBotGo">' + esc(t('bs.go')) + '</button></div>';
    } else {
      var cards = '';
      cards += '<div class="pr-card"><span class="pr-ico">★</span><span class="pr-lab">' + esc(t('bs.best')) + '</span>' +
        '<span class="pr-val">' + (st.best ? esc(t('bs.bestVal', { n: st.best.lv })) : '—') + '</span>' +
        '<span class="pr-note">' + (st.best ? esc(t('bs.bestNote', { r: pct(st.best.rate, 1), g: st.best.n })) : esc(t('bs.none'))) + '</span></div>';
      cards += '<div class="pr-card"><span class="pr-ico">♛</span><span class="pr-lab">' + esc(t('bs.top')) + '</span>' +
        '<span class="pr-val">' + (st.top ? esc(t('bs.bestVal', { n: st.top.lv })) : '—') + '</span>' +
        '<span class="pr-note">' + (st.top ? esc(t('bs.topNote', { g: st.top.n })) : esc(t('bs.none'))) + '</span></div>';
      cards += '<div class="pr-card"><span class="pr-ico">⏱️</span><span class="pr-lab">' + esc(t('bs.avg')) + '</span>' +
        '<span class="pr-val">' + esc(t('bs.avgVal', { n: avgMoves(st.total) })) + '</span>' +
        '<span class="pr-note">' + esc(t('bs.avgNote', { g: st.total.n })) + '</span></div>';
      cards += '<div class="pr-card"><span class="pr-ico">♟️</span><span class="pr-lab">' + esc(t('bs.total')) + '</span>' +
        '<span class="pr-val">' + num(st.total.n) + '</span>' +
        '<span class="pr-note">' + esc(t('bs.totalNote', { w: st.total.w, l: st.total.l })) + '</span></div>';

      var list = st.rows.map(function (r) {
        var name = botName(r.lv);
        if (!r.n) {
          return '<div class="pr-bot-row off">' +
            '<div class="pr-bot-top"><span class="pr-bot-lv">' + esc(t('bs.level', { n: r.lv })) + '</span>' +
            (name ? '<span class="pr-bot-name">' + esc(name) + '</span>' : '') +
            '<span class="pr-bot-pct">—</span></div>' +
            '<div class="pr-bot-bar"><i style="width:0"></i></div>' +
            '<div class="pr-bot-meta">' + esc(t('bs.none')) + '</div></div>';
        }
        var rate = pct(r.w, r.n);
        return '<div class="pr-bot-row">' +
          '<div class="pr-bot-top"><span class="pr-bot-lv">' + esc(t('bs.level', { n: r.lv })) + '</span>' +
          (name ? '<span class="pr-bot-name">' + esc(name) + '</span>' : '') +
          '<span class="pr-bot-pct">' + rate + '%</span></div>' +
          '<div class="pr-bot-bar"><i style="width:' + rate + '%"></i></div>' +
          '<div class="pr-bot-meta">' + esc(t('bs.games', { n: r.n }) + ' · ' +
            t('bs.record', { w: r.w, l: r.l, d: r.d }) + ' · ' + t('bs.avgMoves', { n: avgMoves(r) })) + '</div></div>';
      }).join('');

      body = '<div class="pr-cards">' + cards + '</div>' +
        '<div class="pr-bot-list">' + list + '</div>' +
        '<div class="pr-foot">' + esc(t('bs.foot')) + '</div>';
    }
    return '<section class="set-group pr-sec" id="prBots">' + head + body + '</section>';
  }

  /* ---------- 2. one rating per time control ---------- */
  var TIME_CATS = ['open', '5', '10', '15'];

  function catOf(clock) {
    if (!clock || !clock.base) return 'open';
    var m = Math.round(clock.base / 60);
    return (m === 5 || m === 10 || m === 15) ? String(m) : ('c' + m);
  }
  function catLabel(k) {
    if (k === 'open') return t('tr.open');
    if (k.charAt(0) === 'c') return t('tr.min', { n: k.slice(1) });
    return t('tr.min', { n: k });
  }
  function botRating(level) {
    var l = Math.min(6, Math.max(1, +level || 3));
    return 800 + (l - 1) * 200;
  }
  function oppRating(rec) {
    if (rec.mode === 'open' || rec.mode === 'stage') return botRating(rec.level);
    return (window.Points ? Points.START : 1000);
  }

  /* same Points.elo maths, one stored number per time control */
  function syncRatings() {
    var st = readObj('timeRatings', { cats: {}, seen: {} });
    if (!st.cats || typeof st.cats !== 'object') st.cats = {};
    if (!st.seen || typeof st.seen !== 'object') st.seen = {};
    var start = window.Points ? Points.START : 1000;
    var list = allGames().slice().reverse();          // oldest first
    var changed = false;
    for (var i = 0; i < list.length; i++) {
      var rec = list[i];
      if (!rec || !rec.id || st.seen[rec.id]) continue;
      st.seen[rec.id] = 1;
      changed = true;
      var cat = catOf(rec.clock);
      var c = st.cats[cat] || (st.cats[cat] = { r: start, n: 0, w: 0 });
      var score = window.Points ? Points.scoreOf(rec.outcome) : (isWin(rec) ? 1 : 0.5);
      var d = window.Points ? Points.elo(c.r, oppRating(rec), score, 24) : 0;
      c.r = Math.max(100, Math.round(c.r + d));
      c.n++;
      if (score === 1) c.w++;
    }
    if (changed) Store.set('timeRatings', st);
    return st;
  }

  function ratingsHtml() {
    var st = syncRatings();
    var start = window.Points ? Points.START : 1000;
    var cats = TIME_CATS.slice();
    Object.keys(st.cats).forEach(function (k) { if (cats.indexOf(k) < 0) cats.push(k); });
    var cards = cats.map(function (k) {
      var c = st.cats[k];
      var r = c ? c.r : start;
      var note = c && c.n ? t('tr.games', { n: c.n }) : t('tr.none');
      return '<div class="pr-card pr-rate' + (c && c.n ? '' : ' off') + '">' +
        '<span class="pr-lab">' + esc(catLabel(k)) + '</span>' +
        '<span class="pr-val">' + num(r) + '</span>' +
        '<span class="pr-note">' + esc(note) + '</span></div>';
    }).join('');
    return '<section class="set-group pr-sec" id="prRatings">' +
      '<div class="pr-head"><h3>' + esc(t('tr.title')) + '</h3>' +
      '<p>' + esc(t('tr.sub')) + '</p></div>' +
      '<div class="pr-cards pr-cards-4">' + cards + '</div>' +
      '</section>';
  }

  /* ---------- 3. daily streak + the week board ---------- */
  function dayKey(d) {
    d = d || new Date();
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }
  function daysBack(n) {
    var now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate() - n);
  }
  function playDays() { return readObj('playDays', {}); }

  function markDay(kind) {
    var m = playDays();
    var k = dayKey();
    var e = m[k];
    if (!e || typeof e !== 'object') e = { g: 0, p: 0, daily: 0 };
    if (kind === 'daily') e.daily = (e.daily || 0) + 1;
    else if (kind === 'p') e.p = (e.p || 0) + 1;
    else e.g = (e.g || 0) + 1;
    m[k] = e;
    // keep the map small: a year of activity is plenty for the week board
    var keys = Object.keys(m).sort();
    while (keys.length > 400) { delete m[keys.shift()]; }
    Store.set('playDays', m);
  }

  function streakNow() {
    var d = Store.get('daily');
    if (!d || typeof d !== 'object') return 0;
    var last = d.lastDone || '';
    if (last !== dayKey() && last !== dayKey(daysBack(1))) return 0;
    return d.streak || 0;
  }
  function streakBest() {
    var best = Number(Store.get('streakBest')) || 0;
    var now = streakNow();
    if (now > best) { best = now; Store.set('streakBest', best); }
    return best;
  }
  function week() {
    var m = playDays(), out = [];
    for (var i = 6; i >= 0; i--) {
      var d = daysBack(i);
      var k = dayKey(d);
      var e = m[k];
      out.push({
        key: k, wd: d.getDay(), today: i === 0,
        played: !!(e && (e.g || e.p || e.daily)),
        daily: !!(e && e.daily)
      });
    }
    return out;
  }
  var WD = {
    ar: ['حد', 'اتن', 'ثلا', 'أرب', 'خمي', 'جمع', 'سبت'],
    en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
  };
  function wdName(i) { return (WD[lang()] || WD.en)[i] || ''; }

  function streakHtml() {
    var st = streakNow(), best = streakBest();
    var w = week();
    var todayDone = !!(Store.get('daily') && Store.get('daily').lastDone === dayKey());
    var boxes = w.map(function (d) {
      return '<div class="pr-day' + (d.played ? ' on' : '') + (d.today ? ' today' : '') + (d.daily ? ' daily' : '') + '" ' +
        'title="' + esc(d.key) + '">' +
        '<span class="pr-wd">' + esc(wdName(d.wd)) + '</span>' +
        '<span class="pr-mark">' + (d.played ? (d.daily ? '★' : '•') : '') + '</span></div>';
    }).join('');
    var streakText = st === 0 ? t('home.streakNone') : (st === 1 ? t('st.streakOne') : t('st.streak', dayArgs(st)));
    return '<section class="set-group pr-sec" id="prStreak">' +
      '<div class="pr-head"><h3>' + esc(t('st.title')) + '</h3>' +
      '<p>' + esc(t('st.sub')) + '</p></div>' +
      '<div class="pr-streak-top">' +
      '  <div class="pr-flame"><span class="pr-flame-ico">' + icon('flame') + '</span><b>' + num(st) + '</b>' +
      '  <span class="pr-flame-lab">' + esc(streakText) + '</span></div>' +
      '  <div class="pr-streak-side">' +
      '    <span class="pr-ok">' + esc(todayDone ? t('st.done') : t('st.todo')) + '</span>' +
      '    <span class="pr-note">' + esc(t('st.best', dayArgs(best))) + '</span>' +
      '    <button class="btn ghost pr-mini-btn" id="prStreakGo">' + esc(t('st.go')) + '</button>' +
      '  </div>' +
      '</div>' +
      '<div class="pr-week-lab">' + esc(t('st.week')) + '</div>' +
      '<div class="pr-week">' + boxes + '</div>' +
      '</section>';
  }

  /* ---------- 4. badges ---------- */
  function winCounts() {
    var out = { all: 0, open: 0, online: 0, byLevel: {} };
    allGames().forEach(function (rec) {
      if (!rec || !isWin(rec)) return;
      out.all++;
      if (rec.mode === 'online') out.online++;
      if (rec.mode === 'open' || rec.mode === 'stage') {
        out.open++;
        var l = +rec.level || 0;
        out.byLevel[l] = (out.byLevel[l] || 0) + 1;
      }
    });
    return out;
  }
  function medalCount() {
    var list = Store.get('tournaments');
    if (!Array.isArray(list)) return 0;
    return list.filter(function (x) { return x && x.medal; }).length;
  }
  function badgeCtx() {
    var games = allGames();
    var wins = winCounts();
    var maxWon = 0, mateWins = 0, fastWins = 0, online = 0;
    Object.keys(wins.byLevel).forEach(function (k) {
      if (wins.byLevel[k] > 0) maxWon = Math.max(maxWon, +k || 0);
    });
    games.forEach(function (r) {
      if (!r) return;
      if (r.mode === 'online') online++;
      if (!isWin(r)) return;
      if (r.reason === 'checkmate') mateWins++;
      var mv = Math.ceil(((r.moves || []).length) / 2);
      if (mv && mv <= 20) fastWins++;
    });
    return {
      games: games.length,
      wins: wins.all,
      online: online,
      maxWonLevel: maxWon,
      mateWins: mateWins,
      fastWins: fastWins,
      puzzles: Store.puzzlesSolved ? Store.puzzlesSolved() : 0,
      streak: Math.max(streakNow(), streakBest()),
      stages: Store.stagesDone ? Store.stagesDone() : 0,
      points: window.Points ? Points.get() : 0,
      medals: medalCount(),
      styles: unlockedStyleCount(),
      stars: starsTotal()
    };
  }

  function unlockedStyleCount() {
    var n = 0;
    styles().forEach(function (k) {
      if (FREE_STYLES.indexOf(k) < 0 && isUnlocked(k)) n++;
    });
    return n;
  }

  /* one simple SVG per badge shape */
  var SHAPES = {
    star: '<path d="M12 2.4l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5-5.8-3.1-5.8 3.1 1.1-6.5L2.6 9.2l6.5-.9z"/>',
    medal: '<path d="M12 2.4a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11zm0 3.1a2.4 2.4 0 1 1 0 4.8 2.4 2.4 0 0 1 0-4.8z"/>' +
      '<path d="M8.7 12.7 6.6 21.6l5.4-2.7 5.4 2.7-2.1-8.9-2.1 1.2.8 4.1-2-.95-2 .95.8-4.1z"/>',
    trophy: '<path d="M7 2.8h10v5.4a5 5 0 0 1-10 0zM5 4.4h2.2v1.9H5a1.9 1.9 0 0 0 1.9 1.9h.5v1.9h-.5A3.8 3.8 0 0 1 3.1 6.3V5.2c0-.4.4-.8.9-.8zM19 4.4h-2.2v1.9H19a1.9 1.9 0 0 1-1.9 1.9h-.5v1.9h.5a3.8 3.8 0 0 0 3.8-3.8V5.2c0-.4-.4-.8-.9-.8zM11 13.3h2v3.4h-2zM8.2 16.9h7.6l.9 4.3H7.3z"/>',
    shield: '<path d="M12 2.2 20.4 5v6.6c0 5.1-3.5 8.4-8.4 10.2-4.9-1.8-8.4-5.1-8.4-10.2V5z"/>',
    flame: '<path d="M12 2.2c3.6 3.6 6.2 6.2 6.2 10.1A6.2 6.2 0 0 1 12 21.8a6.2 6.2 0 0 1-6.2-9.5c.7 1.7 1.9 2.6 3.4 2.8-.8-3-.4-6 2.8-12.9z"/>',
    crown: '<path d="M2.6 7.2 7 10.4 12 3.8l5 6.6 4.4-3.2-2 11.4H4.6z"/>',
    target: '<path d="M12 2.4a9.6 9.6 0 1 0 0 19.2 9.6 9.6 0 0 0 0-19.2zm0 3a6.6 6.6 0 1 1 0 13.2 6.6 6.6 0 0 1 0-13.2z"/><circle cx="12" cy="12" r="2.6"/>',
    bolt: '<path d="M13.6 1.8 4 13.8h6.4l-1 8.4 9.6-12h-6.4z"/>',
    gem: '<path d="M7.4 2.6h9.2L21.4 9 12 21.6 2.6 9z"/>',
    book: '<path d="M4 5.4A2.8 2.8 0 0 1 6.8 2.6h12.6v15.2H6.8A2.8 2.8 0 0 0 4 20.6z"/>' +
      '<path d="M6.8 17.8h12.6v3.6H6.8A2.8 2.8 0 0 1 4 18.6v-.8a2.8 2.8 0 0 1 2.8-2.8z"/>',
    flag: '<path d="M5.6 2.4h1.9v19.2H5.6z"/><path d="M7.5 3.6h11.9l-1.8 4.3 1.8 4.3H7.5z"/>',
    hand: '<path d="M2.4 12.9 6.9 8.4l3.5 2.5 2-1.9a2.1 2.1 0 0 1 3 3l-3.4 3.4 3.7 1.2a2.1 2.1 0 0 1-.6 4.1l-5.8.4-4.9-3.4z"/>',
    chess: '<path d="M12 2.2a2.8 2.8 0 0 1 1.8 4.9c.9.7 1.5 1.7 1.5 2.9H8.7c0-1.2.6-2.2 1.5-2.9A2.8 2.8 0 0 1 12 2.2zM8.1 11.5h7.8l-1.2 3.3H9.3zM6.4 16.7h11.2l1.5 4.6H4.9z"/>',
    spark: '<path d="M11 1.6l1.9 6.6 6.6 1.9-6.6 1.9L11 18.6l-1.9-6.6L2.5 10.1l6.6-1.9z"/><path d="M18.4 14.6l1 3.4 3.4 1-3.4 1-1 3.4-1-3.4-3.4-1 3.4-1z"/>',
    rocket: '<path d="M12 1.8c3.7 2.3 5.9 6.3 5.9 10.6L12 18.2l-5.9-5.8C6.1 8.1 8.3 4.1 12 1.8z"/><circle cx="12" cy="8.6" r="1.9" fill="rgba(0,0,0,.55)"/>' +
      '<path d="M8.6 15.2 6 21.8l3.6-1.9L12 21.6l2.4-1.7 3.6 1.9-2.6-6.6z"/>',
    heart: '<path d="M12 21.2S3 15.4 3 9.4a5 5 0 0 1 9-2.9 5 5 0 0 1 9 2.9c0 6-9 11.8-9 11.8z"/>'
  };
  function shapeSvg(shape) {
    return '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + (SHAPES[shape] || SHAPES.star) + '</svg>';
  }

  var ICONS = {
    flame: SHAPES.flame,
    star: SHAPES.star,
    medal: SHAPES.medal,
    lock: '<path d="M7.4 10.4V8a4.6 4.6 0 0 1 9.2 0v2.4h.6a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H6.8a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2zM9.4 8v2.4h5.2V8a2.6 2.6 0 0 0-5.2 0z"/>'
  };
  function icon(name) {
    return '<svg class="pr-ic" viewBox="0 0 24 24" aria-hidden="true">' + (ICONS[name] || '') + '</svg>';
  }

  /* 25 badges: each one has its own colour, its own shape and a progress rule */
  var BADGES = [
    { id: 'firstGame', shape: 'star', color: '#f59e0b', prog: function (c) { return [c.games, 1]; } },
    { id: 'firstWin', shape: 'medal', color: '#22c55e', prog: function (c) { return [c.wins, 1]; } },
    { id: 'bot3', shape: 'shield', color: '#38bdf8', prog: function (c) { return [c.maxWonLevel, 3]; } },
    { id: 'bot5', shape: 'shield', color: '#818cf8', prog: function (c) { return [c.maxWonLevel, 5]; } },
    { id: 'puzzles10', shape: 'target', color: '#a78bfa', prog: function (c) { return [c.puzzles, 10]; } },
    { id: 'puzzles25', shape: 'flame', color: '#fb923c', prog: function (c) { return [c.puzzles, 25]; } },
    { id: 'puzzles50', shape: 'trophy', color: '#facc15', prog: function (c) { return [c.puzzles, 50]; } },
    { id: 'streak5', shape: 'heart', color: '#f472b6', prog: function (c) { return [c.streak, 5]; } },
    { id: 'streak7', shape: 'crown', color: '#fbbf24', prog: function (c) { return [c.streak, 7]; } },
    { id: 'friend1', shape: 'hand', color: '#34d399', prog: function (c) { return [c.online, 1]; } },
    { id: 'friend5', shape: 'gem', color: '#22d3ee', prog: function (c) { return [c.online, 5]; } },
    { id: 'games10', shape: 'book', color: '#60a5fa', prog: function (c) { return [c.games, 10]; } },
    { id: 'games50', shape: 'trophy', color: '#94a3b8', prog: function (c) { return [c.games, 50]; } },
    { id: 'wins10', shape: 'bolt', color: '#ef4444', prog: function (c) { return [c.wins, 10]; } },
    { id: 'mate5', shape: 'chess', color: '#c084fc', prog: function (c) { return [c.mateWins, 5]; } },
    { id: 'fastMate', shape: 'bolt', color: '#fde047', prog: function (c) { return [c.fastWins, 1]; } },
    { id: 'medal', shape: 'medal', color: '#f59e0b', prog: function (c) { return [c.medals, 1]; } },
    { id: 'medal3', shape: 'crown', color: '#fb923c', prog: function (c) { return [c.medals, 3]; } },
    { id: 'stages20', shape: 'flag', color: '#4ade80', prog: function (c) { return [c.stages, 20]; } },
    { id: 'stages100', shape: 'gem', color: '#8b5cf6', prog: function (c) { return [c.stages, 100]; } },
    { id: 'points1200', shape: 'spark', color: '#a3e635', prog: function (c) { return [c.points, 1200]; } },
    { id: 'points1500', shape: 'rocket', color: '#2dd4bf', prog: function (c) { return [c.points, 1500]; } },
    { id: 'style1', shape: 'spark', color: '#f472b6', prog: function (c) { return [c.styles, 1]; } },
    { id: 'styles5', shape: 'gem', color: '#38bdf8', prog: function (c) { return [c.styles, 5]; } },
    { id: 'stars10', shape: 'star', color: '#facc15', prog: function (c) { return [c.stars, 10]; } }
  ];

  function unlockedBadges() { return readObj('badges', {}); }

  function badgeState(b, c) {
    var p = [0, 1];
    try { p = b.prog(c) || [0, 1]; } catch (e) { p = [0, 1]; }
    var cur = Number(p[0]) || 0, goal = Number(p[1]) || 1;
    return { cur: cur, goal: goal };
  }

  /* quiet = do not toast (used when the stats page opens) */
  function evalBadges(quiet) {
    var got = unlockedBadges();
    var c = badgeCtx();
    var fresh = [];
    BADGES.forEach(function (b) {
      if (got[b.id]) return;
      var st = badgeState(b, c);
      if (st.cur >= st.goal) { got[b.id] = Date.now(); fresh.push(b); }
    });
    if (fresh.length) Store.set('badges', got);
    if (!quiet && fresh.length) {
      fresh.forEach(function (b, i) {
        setTimeout(function () {
          if (window.App) App.toast(t('bd.newToast', { name: t('bd.' + b.id) }), 3200);
        }, i * 700);
      });
    }
    return fresh;
  }

  function badgesHtml() {
    var got = unlockedBadges();
    var c = badgeCtx();
    var open = BADGES.filter(function (b) { return got[b.id]; }).length;
    var tiles = BADGES.map(function (b) {
      var on = !!got[b.id];
      var st = badgeState(b, c);
      var shown = Math.min(st.cur, st.goal);
      return '<button type="button" class="pr-badge' + (on ? ' on' : '') + '" data-badge="' + b.id + '" ' +
        'style="--bc:' + b.color + '" title="' + esc(t('bd.' + b.id)) + '">' +
        '<span class="pr-bico">' + shapeSvg(b.shape) + '</span>' +
        '<span class="pr-bname">' + esc(t('bd.' + b.id)) + '</span>' +
        '<span class="pr-bprog">' + (on ? '✓' : shown + '/' + st.goal) + '</span>' +
        '</button>';
    }).join('');
    return '<section class="set-group pr-sec" id="prBadges">' +
      '<div class="pr-head"><h3>' + esc(t('bd.title')) + '</h3>' +
      '<p>' + esc(t('bd.sub', { n: open, t: BADGES.length })) + '</p></div>' +
      '<div class="pr-badges">' + tiles + '</div>' +
      '<div class="pr-foot">' + esc(t('bd.hint')) + '</div>' +
      '</section>';
  }

  /* tapping a badge: its condition and how far along it is */
  function badgeModal(id) {
    var b = null;
    BADGES.forEach(function (x) { if (x.id === id) b = x; });
    if (!b) return;
    Sound.click();
    var c = badgeCtx();
    var st = badgeState(b, c);
    var got = unlockedBadges()[id];
    var shown = Math.min(st.cur, st.goal);
    var pctv = Math.max(3, Math.min(100, Math.round(shown * 100 / st.goal)));
    var when = '';
    if (got) {
      var d = new Date(got);
      when = d.getDate() + '/' + (d.getMonth() + 1) + '/' + d.getFullYear();
    }
    var html = '<div class="pr-bm" style="--bc:' + b.color + '">' +
      '<div class="pr-bm-ico">' + shapeSvg(b.shape) + '</div>' +
      '<div class="pr-bm-body">' +
      '<div class="pr-bm-name">' + esc(t('bd.' + id)) + '</div>' +
      '<div class="pr-bm-desc">' + esc(t('bd.' + id + 'D')) + '</div>' +
      '<div class="pr-bm-bar"><i style="width:' + pctv + '%"></i></div>' +
      '<div class="pr-bm-num">' + esc(t('bd.progress', { a: shown, b: st.goal })) +
      (when ? ' · ' + esc(t('bd.doneAt', { d: when })) : '') + '</div>' +
      '</div></div>';
    App.modal({
      title: t(got ? 'bd.titleOpen' : 'bd.titleLocked'),
      html: html,
      actions: [{ label: t('common.close'), kind: 'ghost' }]
    });
  }

  /* ---------- 5. the mini tournament ---------- */
  var TOUR_LEVELS = [1, 2, 3];

  function tourState() {
    var s = readObj('tournament', null);
    if (!s) s = { active: false, idx: 0, wins: 0, results: [], ts: 0 };
    if (!Array.isArray(s.results)) s.results = [];
    if (typeof s.idx !== 'number') s.idx = 0;
    if (typeof s.wins !== 'number') s.wins = 0;
    return s;
  }
  function tourHistory() {
    var list = Store.get('tournaments');
    return Array.isArray(list) ? list : [];
  }

  function launchMatch() {
    var s = tourState();
    var idx = Math.min(Math.max(s.idx, 0), 2);
    var min = Store.get('openClock');
    if (min == null) min = 10;
    var cfg = {
      mode: 'open',
      level: TOUR_LEVELS[idx],
      playerColor: 'w',
      clock: min ? { base: min * 60, inc: 0 } : null,
      tournament: true,
      tournamentMatch: idx + 1
    };
    if (window.Play) Play.pending = cfg;
    if (window.App) App.go('#/game/open');
  }

  function startTournament() {
    Store.set('tournament', { active: true, idx: 0, wins: 0, results: [], ts: Date.now() });
    Sound.click();
    launchMatch();
  }
  function cancelTournament() {
    var s = tourState();
    s.active = false;
    Store.set('tournament', s);
    Sound.click();
  }

  function tourHtml() {
    var s = tourState();
    var list = tourHistory();
    var medals = medalCount();
    var body;
    if (s.active) {
      var shown = Math.min(s.idx + 1, 3);
      body = '<div class="pr-tour-live">' +
        '<span class="pr-tour-badge">' + esc(t('tn.matchOf', { n: shown })) + '</span>' +
        '<span class="pr-tour-wins">' + esc(t('tn.wins', { n: s.wins })) + '</span>' +
        '<div class="pr-tour-dots">' + TOUR_LEVELS.map(function (lv, i) {
          var r = s.results[i];
          var cls = r === 'win' ? ' win' : r ? ' lose' : (i === s.idx ? ' now' : '');
          return '<span class="pr-dot' + cls + '" title="' + esc(i18('bot.' + lv + '.name')) + '">' + (i + 1) + '</span>';
        }).join('') + '</div>' +
        '<button class="btn primary" id="prTourBtn">' + esc(t('tn.cont')) + '</button>' +
        '<button class="btn ghost pr-mini-btn" id="prTourQuit">' + esc(t('tn.quit')) + '</button>' +
        '</div>';
    } else {
      body = '<div class="pr-tour-idle">' +
        '<span class="pr-note">' + esc(list.length ? t('tn.medals', { n: medals }) : t('tn.none')) + '</span>' +
        '<button class="btn primary" id="prTourBtn">' + esc(t('tn.start')) + '</button>' +
        '</div>';
    }
    var recent = '';
    if (list.length) {
      recent = '<div class="pr-tour-recent"><span class="pr-week-lab">' + esc(t('tn.recent')) + '</span>' +
        list.slice(0, 5).map(function (r) {
          return '<div class="pr-tour-row">' +
            '<span>' + esc((window.History ? History.stamp(r.ts) : '') || '') + '</span>' +
            '<span class="' + (r.medal ? 'pr-gold' : 'pr-mute') + '">' + (r.medal ? icon('medal') + ' ' : '') + esc(t('tn.wins', { n: r.wins })) + '</span>' +
            '</div>';
        }).join('') + '</div>';
    }
    return '<section class="set-group pr-sec" id="prTour">' +
      '<div class="pr-head"><h3>' + esc(t('tn.title')) + '</h3>' +
      '<p>' + esc(t('tn.sub')) + '</p></div>' + body + recent +
      '</section>';
  }

  /* ---------- 6. rewards: the XP ladder ---------- */
  /* Looks are never bought and no level gates them.  One rule:
       unlocked = the starting set ∪ every look whose XP step is already reached
     so an unlock only ever goes one way, and nothing closes a look again. */
  var RARITY = {
    common: { ar: 'عادي',      en: 'Common' },
    rare:   { ar: 'نادر',      en: 'Rare' },
    epic:   { ar: 'نادر جدًا', en: 'Very rare' }
  };

  /* the starting set, open from the very first launch: the light and the dark
     site themes (they live in the settings rows, which the ladder never gates),
     the Palestine theme, and the plain classic board the site falls back to */
  var FREE_STYLES = ['classic', 'palestine', 'christmas'];

  /* everything else climbs this ladder, in XP */
  var STYLE_XP = {
    /* the plain looks: small steps, so something opens while he plays */
    wood: 10,
    marble: 20,
    woodlight: 30,
    wooddark: 40,
    round: 60,
    flat: 70,
    outline: 80,
    soft: 90,
    stone: 100,
    felt: 110,
    /* the ones that actually look special: the milestones */
    glass: 50,
    metal: 150,
    water: 150,
    ice: 250,
    desert: 250,
    fire: 350,
    /* the three that feel almost out of reach, all of them at the last step */
    pharaoh: 500,
    islamic: 500,
    night: 500,
    terminal: 500,
    lab: 350,
    deep: 250,
    galaxy: 500,
    kids: 110,
    paper: 90,
    desert: 350,
    crystal: 500,
    script: 250,
    neon: 500,
    hero: 250,
    knightcity: 500,
    web: 150,
    wizard: 350,
    toon: 110,
    mono: 90,
    /* الدفعة التانية: ١٢ ثيم */
    candy: 60,
    bamboo: 80,
    origami: 100,
    inkbrush: 150,
    circuit: 200,
    stained: 250,
    steel: 300,
    coralreef: 350,
    sandstorm: 400,
    marblegold: 450,
    aurora: 500,
    obsidian: 500,
    /* كريسماس: مفتوح من الأول */
    christmas: 0
  };
  var RARITY_OF = {
    wood: 'common', marble: 'common', woodlight: 'common', wooddark: 'common', round: 'common',
    flat: 'common', outline: 'common', soft: 'common', stone: 'common', felt: 'common',
    glass: 'rare', metal: 'rare', water: 'rare', ice: 'rare', desert: 'rare', fire: 'rare',
    pharaoh: 'epic', islamic: 'epic', night: 'epic',
    terminal: 'epic', galaxy: 'epic', deep: 'rare', lab: 'rare',
    kids: 'common', paper: 'common', desert: 'rare', crystal: 'epic',
    script: 'rare', neon: 'epic',
    hero: 'rare', knightcity: 'epic', web: 'rare', wizard: 'rare',
    toon: 'common', mono: 'common',
    candy: 'common', bamboo: 'common', origami: 'common',
    inkbrush: 'rare', circuit: 'rare', stained: 'rare', steel: 'rare', coralreef: 'rare', sandstorm: 'rare',
    marblegold: 'epic', aurora: 'epic', obsidian: 'epic',
    christmas: 'common'
  };
  /* a level is 100 XP: levels advance every 100 XP, all the way up */
  var XP_PER_LEVEL = 100;

  /* the grid shows the fifteen base looks plus the basic skins that only exist
     as a board (marble, the two woods) and the round piece set */
  var SHOP_EXTRA = ['marble', 'woodlight', 'wooddark', 'felt', 'round', 'palestine', 'terminal', 'galaxy', 'deep', 'lab', 'kids', 'desert', 'paper', 'crystal', 'script', 'neon', 'hero', 'knightcity', 'web', 'wizard', 'toon', 'mono',
    'candy', 'bamboo', 'origami', 'inkbrush', 'circuit', 'stained', 'steel', 'coralreef', 'sandstorm', 'marblegold', 'aurora', 'obsidian', 'christmas'];

  function xpNeed(k) {
    var v = STYLE_XP[k];
    return typeof v === 'number' ? v : 0;
  }
  function rarityOf(k) { return RARITY_OF[k] || 'common'; }
  function rarityName(k) {
    var r = RARITY[rarityOf(k)] || RARITY.common;
    return lang() === 'ar' ? r.ar : r.en;
  }
  function rarityChip(k) {
    return '<i class="pr-rar pr-rar-' + rarityOf(k) + '">' + esc(rarityName(k)) + '</i>';
  }

  /* the styles are read from App.themes and never written to */
  function styles() {
    var base = (window.App && App.themes) ? App.themes.slice() : Object.keys(STYLE_XP);
    var list = base.concat(SHOP_EXTRA);
    var seen = {};
    var out = list.filter(function (k) {
      if (!k || seen[k]) return false;
      seen[k] = 1;
      return true;
    });
    /* the starting set leads, then the ladder climbs to the rarest look */
    out.sort(function (a, b) { return xpNeed(a) - xpNeed(b); });
    return out;
  }
  /* the few looks that have no name in i18n.js */
  var STYLE_LABEL = {
    palestine: { ar: 'فلسطين', en: 'Palestine' },
    terminal: { ar: 'طرفية', en: 'Terminal' },
    galaxy: { ar: 'مجرّة', en: 'Galaxy' },
    deep: { ar: 'أعماق البحر', en: 'Deep sea' },
    lab: { ar: 'مختبر', en: 'Lab' },
    kids: { ar: 'أطفال', en: 'Kids' },
    desert: { ar: 'صحراء', en: 'Desert' },
    paper: { ar: 'ورق مقصوص', en: 'Papercut' },
    crystal: { ar: 'كريستال', en: 'Crystal' },
    script: { ar: 'خط عربي', en: 'Arabic script' },
    neon: { ar: 'نيون', en: 'Neon' },
    hero: { ar: 'بطل خارق', en: 'Hero' },
    knightcity: { ar: 'بطل المدينة', en: 'City knight' },
    web: { ar: 'شبكة', en: 'Web' },
    wizard: { ar: 'عالم السحرة', en: 'Wizard world' },
    toon: { ar: 'كرتون', en: 'Cartoon' },
    mono: { ar: 'أبيض وأسود', en: 'Black and white' },
    candy: { ar: 'حلوى', en: 'Candy' },
    bamboo: { ar: 'خيزران', en: 'Bamboo' },
    origami: { ar: 'أوريغامي', en: 'Origami' },
    inkbrush: { ar: 'حبر', en: 'Ink' },
    circuit: { ar: 'دوائر إلكترونية', en: 'Circuit' },
    stained: { ar: 'زجاج معشق', en: 'Stained glass' },
    steel: { ar: 'فولاذ', en: 'Steel' },
    coralreef: { ar: 'شعاب', en: 'Coral reef' },
    sandstorm: { ar: 'رمل', en: 'Sandstorm' },
    marblegold: { ar: 'رخام وذهب', en: 'Marble & gold' },
    aurora: { ar: 'شفق', en: 'Aurora' },
    obsidian: { ar: 'سبج', en: 'Obsidian' },
    christmas: { ar: 'كريسماس', en: 'Christmas' }
  };
  function styleName(k) {
    var lab = STYLE_LABEL[k];
    if (lab) return lang() === 'ar' ? lab.ar : lab.en;
    var s = '';
    try { s = (window.I18N && I18N.t) ? I18N.t('th.' + k) : ''; } catch (e) { s = ''; }
    if (!s || s === 'th.' + k) s = k.charAt(0).toUpperCase() + k.slice(1);
    return s;
  }
  function unlocks() {
    var u = readObj('unlocks', {});
    if (!u.classic) u.classic = true;
    return u;
  }
  /* the looks the first-run card handed over: a gift, so it stays open */
  function gifts() {
    return readObj('styleGifts', {});
  }
  /* the XP the player already earned: the XP tree keeps it in its own key */
  function xpNow() {
    try {
      var raw = localStorage.getItem('shab7maser_xptree_v1');
      var o = raw ? JSON.parse(raw) : null;
      var v = Number(o && o.xp);
      if (isFinite(v)) return Math.max(0, v);
    } catch (e) {}
    try {
      var st = (window.XPTree && XPTree.state) ? XPTree.state() : null;
      var n = Number(st && st.xp);
      if (isFinite(n)) return Math.max(0, n);
    } catch (e2) {}
    return 0;
  }
  function xpLevel(xp) {
    xp = (typeof xp === 'number') ? xp : xpNow();
    return Math.floor(Math.max(0, xp) / XP_PER_LEVEL) + 1;
  }
  function xpIntoLevel(xp) {
    xp = (typeof xp === 'number') ? xp : xpNow();
    return Math.max(0, xp) % XP_PER_LEVEL;
  }
  /* The one gate the whole site reads: the padlock in the settings rows, the
     pick guard, the "locked look pulled back to classic" heal and the grid. */
  function isUnlocked(k) {
    if (!k) return false;
    if (FREE_STYLES.indexOf(k) >= 0) return true;   // the starting set
    if (!xpNeed(k)) return true;                    // a pack style the ladder does not count
    if (gifts()[k]) return true;                    // a gift from the first-run card
    return xpNow() >= xpNeed(k);                    // earned by XP, and it stays earned
  }

  /* stars stay as the running count of the points earned (the badges read it);
     nothing is sold for them any more */
  var POINTS_PER_STAR = 10;
  function earnedPoints() {
    var cache = Number(Store.get('earnedPoints')) || 0;
    var log = (window.Points ? Points.history() : []) || [];
    var sum = 0, prev = null;
    for (var i = 0; i < log.length; i++) {
      var v = Number(log[i] && log[i].v);
      if (!isFinite(v)) continue;
      if (prev != null && v > prev) sum += v - prev;
      prev = v;
    }
    var earned = Math.max(cache, sum);
    if (earned !== cache) Store.set('earnedPoints', earned);
    return earned;
  }
  function starsTotal() { return Math.floor(earnedPoints() / POINTS_PER_STAR); }
  function starsSpent() { return Number(Store.get('starsSpent')) || 0; }
  function stars() { return Math.max(0, starsTotal() - starsSpent()); }

  function applyStyle(k) {
    Store.patch({ boardStyle: k, pieceStyle: k });
    if (window.App && App.fadeThemes) App.fadeThemes();
    if (window.App && App.applyTheme) App.applyTheme();
  }

  function miniBoard(k) {
    var cells = '', r, c;
    for (r = 0; r < 4; r++) for (c = 0; c < 4; c++) cells += '<i class="' + ((r + c) % 2 ? 'd' : 'l') + '"></i>';
    var set = [['K', 'w', 0, 0], ['R', 'b', 2, 1], ['P', 'w', 1, 2], ['N', 'b', 3, 3]];
    var pcs = set.map(function (p) {
      var svg = (window.PIECE_SVG && window.PIECE_SVG[p[1] + p[0]]) || '';
      return '<span class="pc pc-' + p[1] + '" style="transform:translate(' + (p[2] * 100) + '%,' + (p[3] * 100) + '%)">' +
        '<svg viewBox="0 0 45 45" aria-hidden="true">' + svg + '</svg></span>';
    }).join('');
    return '<span class="th-mini pr-mini" data-board="' + k + '" data-pieces="' + k + '">' + cells + pcs + '</span>';
  }

  /* the next step he is walking towards */
  function nextStep() {
    var xp = xpNow(), best = null;
    styles().forEach(function (k) {
      var need = xpNeed(k);
      if (!need || xp >= need) return;
      if (!best || need < best.need) best = { k: k, need: need };
    });
    return best;
  }

  function stepsHtml() {
    var xp = xpNow();
    var byNeed = {};
    styles().forEach(function (k) {
      var need = xpNeed(k);
      if (!need) return;
      if (!byNeed[need]) byNeed[need] = [];
      byNeed[need].push(k);
    });
    var needs = Object.keys(byNeed).map(Number).sort(function (a, b) { return a - b; });
    return needs.map(function (n) {
      var keys = byNeed[n];
      var done = xp >= n;
      var names = keys.map(function (k) { return '<b>' + esc(styleName(k)) + '</b>'; }).join(' · ');
      return '<div class="pr-step' + (done ? ' done' : '') + '">' +
        '<span class="pr-step-xp">XP ' + num(n) + '</span>' +
        '<span class="pr-step-name">' + names + rarityChip(keys[0]) + '</span>' +
        '<span class="pr-step-state">' + esc(done ? t('rw.done') : t('rw.left', { n: n - xp })) + '</span>' +
        '</div>';
    }).join('');
  }

  /* «المملوك»: a view filter, not a replacement — off, the grid stays as it is */
  var ownedFirst = false;

  function cardHtml(k, xp, cur, curP) {
    var own = isUnlocked(k);
    var need = xpNeed(k);
    var active = own && cur === k && curP === k;
    var bottom;
    if (active) bottom = '<button class="pr-use on" disabled>' + esc(t('sh.inUse')) + '</button>';
    else if (own) bottom = '<button class="pr-use" data-k="' + k + '">' + esc(t('sh.use')) + '</button>';
    else bottom = '<span class="pr-need">' + esc(t('rw.left', { n: need - xp })) + '</span>';
    return '<div class="pr-item' + (own ? '' : ' locked') + (active ? ' active' : '') + '">' +
      (own ? '' : '<span class="pr-item-lock">' + icon('lock') + '</span>') +
      miniBoard(k) +
      '<span class="pr-iname">' + esc(styleName(k)) + '</span>' +
      rarityChip(k) +
      '<span class="pr-price">' + (own ? esc(t('sh.own')) : 'XP ' + num(need)) + '</span>' +
      bottom + '</div>';
  }

  function rewardsHtml() {
    var xp = xpNow();
    var cur = Store.get('boardStyle') || 'classic';
    var curP = Store.get('pieceStyle') || 'classic';
    var all = styles();
    var open = all.filter(function (k) { return isUnlocked(k); }).length;
    var next = nextStep();
    var ownKeys = all.filter(function (k) { return isUnlocked(k); });
    var lockKeys = all.filter(function (k) { return !isUnlocked(k); });
    var grid;
    if (ownedFirst) {
      grid = '<div class="pr-grouplab">' + esc(t('rw.ownedN', { n: ownKeys.length })) + '</div>' +
        '<div class="pr-shop-grid" id="prShop">' + ownKeys.map(function (k) { return cardHtml(k, xp, cur, curP); }).join('') + '</div>' +
        '<div class="pr-grouplab">' + esc(t('rw.lockedN', { n: lockKeys.length })) + '</div>' +
        '<div class="pr-shop-grid">' + lockKeys.map(function (k) { return cardHtml(k, xp, cur, curP); }).join('') + '</div>';
    } else {
      grid = '<div class="pr-shop-grid" id="prShop">' + all.map(function (k) { return cardHtml(k, xp, cur, curP); }).join('') + '</div>';
    }
    var nextLine = next
      ? '<div class="pr-next">' +
        '<span class="pr-next-lab">' + esc(t('rw.nextLab')) + '</span>' +
        '<b>' + esc(styleName(next.k)) + '</b>' + rarityChip(next.k) +
        '<span class="pr-next-xp">' + esc(t('rw.nextLine', { n: next.need, d: next.need - xp })) + '</span>' +
        '</div>'
      : '<div class="pr-next all"><span class="pr-next-lab">' + esc(t('rw.allOpen')) + '</span></div>';
    return '<section class="set-group pr-sec" id="prRewards">' +
      '<div class="pr-head"><h3>' + esc(t('rw.title')) + '</h3>' +
      '<p>' + esc(t('rw.sub')) + '</p></div>' +
      '<div class="pr-tools">' +
      '  <button type="button" class="pr-toggle' + (ownedFirst ? ' on' : '') + '" id="prOwnedToggle">' +
      '    ' + icon('star') + ' ' + esc(t('rw.owned')) + '</button>' +
      '</div>' +
      '<div class="pr-level">' +
      '  <span class="pr-level-num">' + esc(t('rw.levelN', { n: xpLevel(xp) })) + '</span>' +
      '  <span class="pr-level-bar"><i style="width:' + Math.round(xpIntoLevel(xp) * 100 / XP_PER_LEVEL) + '%"></i></span>' +
      '  <span class="pr-level-xp">' + esc(t('rw.levelNext', { n: XP_PER_LEVEL - xpIntoLevel(xp), l: xpLevel(xp) + 1 })) + '</span>' +
      '</div>' +
      '<div class="pr-wallet">' +
      '  <div class="pr-w-cell hot"><span class="pr-w-num">' + num(xp) + '</span>' +
      '  <span class="pr-w-lab">' + esc(t('rw.xpNow')) + '</span></div>' +
      '  <div class="pr-w-cell"><span class="pr-w-num">' + num(window.Points ? Points.get() : 0) + '</span>' +
      '  <span class="pr-w-lab">' + esc(t('sh.points')) + '</span></div>' +
      '  <div class="pr-w-cell"><span class="pr-w-num">' + num(open) + ' / ' + num(all.length) + '</span>' +
      '  <span class="pr-w-lab">' + esc(t('rw.openNow')) + '</span></div>' +
      '  <div class="pr-w-cell"><span class="pr-w-num">' + (next ? 'XP ' + num(next.need) : '—') + '</span>' +
      '  <span class="pr-w-lab">' + esc(t('rw.nextXp')) + '</span></div>' +
      '</div>' +
      nextLine +
      '<div class="pr-week-lab">' + esc(t('rw.steps')) + '</div>' +
      '<div class="pr-steps">' + stepsHtml() + '</div>' +
      '<div class="pr-week-lab">' + esc(t('rw.styles')) + '</div>' +
      grid +
      '</section>';
  }

  /* ---------- the stats page ---------- */
  var lastWrap = null;

  function renderInto(wrap) {
    wrap = wrap || lastWrap;
    if (!wrap || !wrap.parentNode) return;
    lastWrap = wrap;
    var root = wrap.querySelector('#prRoot');
    if (!root) {
      root = el('<div class="pr-root" id="prRoot"></div>');
      if (!root) return;
      wrap.appendChild(root);
    }
    root.innerHTML = insightsHtml() + botStatsHtml() + ratingsHtml() + streakHtml() + badgesHtml() + tourHtml() + rewardsHtml();
    bind(root);
  }

  function bind(root) {
    var go = root.querySelector('#prStreakGo');
    if (go) go.addEventListener('click', function () { Sound.click(); App.go('#/daily'); });

    var bg = root.querySelector('#prBotGo');
    if (bg) bg.addEventListener('click', function () { Sound.click(); App.go('#/play'); });

    var tb = root.querySelector('#prTourBtn');
    if (tb) tb.addEventListener('click', function () {
      var s = tourState();
      if (s.active) { Sound.click(); launchMatch(); }
      else startTournament();
    });

    var qb = root.querySelector('#prTourQuit');
    if (qb) qb.addEventListener('click', function () {
      Sound.click();
      App.modal({
        title: t('tn.quit'),
        html: '<p>' + esc(t('tn.quitConfirm')) + '</p>',
        actions: [
          { label: t('common.cancel'), kind: 'ghost' },
          { label: t('tn.quit'), kind: 'danger', onClick: function () { cancelTournament(); renderInto(); } }
        ]
      });
    });

    root.querySelectorAll('.pr-badge').forEach(function (btn) {
      btn.addEventListener('click', function () { badgeModal(btn.dataset.badge); });
    });

    var tg = root.querySelector('#prOwnedToggle');
    if (tg) tg.addEventListener('click', function () {
      Sound.click();
      ownedFirst = !ownedFirst;
      renderInto();
    });

    root.querySelectorAll('.pr-use').forEach(function (b) {
      b.addEventListener('click', function () {
        Sound.click();
        applyStyle(b.dataset.k);
        App.toast(t('sh.applied', { name: styleName(b.dataset.k) }));
        renderInto();
      });
    });

  }

  function onStats(wrap) {
    if (!wrap) return;
    evalBadges(true);
    syncRatings();
    streakBest();
    renderInto(wrap);
  }

  /* the streak badge on the home page */
  function onHome(wrap) {
    if (!wrap) return;
    var acts = wrap.querySelector('.hero-actions');
    if (!acts || acts.querySelector('.pr-pill')) return;
    var st = streakNow();
    var label = st === 0 ? t('home.streakNone') : (st === 1 ? t('home.streakOne') : t('home.streak', dayArgs(st)));
    var pill = el('<button type="button" class="pr-pill' + (st ? ' on' : '') + '">' +
      '<span class="pr-pill-ico">' + icon('flame') + '</span><span>' + esc(label) + '</span>' +
      (xpNow() > 0 ? '<span class="pr-pill-star">' + icon('star') + ' XP ' + num(xpNow()) + '</span>' : '') +
      '</button>');
    if (!pill) return;
    pill.addEventListener('click', function () { Sound.click(); App.go('#/daily'); });
    acts.appendChild(pill);
  }

  /* ---------- tournament result: the "كمّل البطولة" button ---------- */
  function handleTourResult(res, cfg, body, acts) {
    var s = tourState();
    if (!s.active) return;
    if (+cfg.tournamentMatch !== s.idx + 1) return;      // a replay outside the run
    var score = window.Points ? Points.scoreOf(res.outcome) : (res.outcome === 'win' ? 1 : 0);
    s.results.push(res.outcome);
    if (score === 1) s.wins++;
    s.idx++;
    var finished = s.idx >= 3;
    if (!finished) {
      Store.set('tournament', s);
      if (body) body.insertAdjacentHTML('beforeend',
        '<p class="pr-tour-line">' + esc(t('tn.line', { n: s.idx, w: s.wins })) + '</p>');
      if (acts) {
        var btn = el('<button class="btn primary">' + esc(t('tn.cont')) + '</button>');
        btn.addEventListener('click', function () {
          Sound.click();
          var ov = btn.closest ? btn.closest('.overlay') : null;
          if (ov) App.closeModal(ov);
          launchMatch();
        });
        acts.insertBefore(btn, acts.firstChild);
      }
      return;
    }
    s.active = false;
    s.done = true;
    s.medal = s.wins >= 2;
    s.finishedAt = Date.now();
    Store.set('tournament', s);
    var list = tourHistory().slice();
    list.unshift({ ts: s.finishedAt, wins: s.wins, medal: !!s.medal });
    if (list.length > 20) list.length = 20;
    Store.set('tournaments', list);
    if (body) {
      body.insertAdjacentHTML('beforeend',
        '<p class="pr-tour-line' + (s.medal ? ' gold' : '') + '">' + (s.medal ? icon('medal') + ' ' : '') +
        esc(t('tn.done') + ' · ' + t('tn.wins', { n: s.wins })) + ' — ' +
        esc(s.medal ? t('tn.medal') : t('tn.noMedal')) + '</p>' +
        '<p class="pr-tour-saved">' + esc(t('tn.saved')) + '</p>');
    }
  }

  function onResult(res, cfg, overlay) {
    try { markDay('g'); } catch (e) {}
    syncRatings();
    if (cfg && cfg.tournament) {
      var body = overlay ? overlay.querySelector('.modal-body') : null;
      var acts = overlay ? overlay.querySelector('.modal-actions') : null;
      handleTourResult(res, cfg, body, acts);
    }
    evalBadges(false);
  }

  /* ---------- locked styles in settings ---------- */
  function lockedModal(k) {
    Sound.click();
    App.modal({
      title: styleName(k),
      html: '<p>' + esc(t('rw.lockedHint')) + '</p>' +
        '<p class="pr-note">' + esc(t('rw.xpNeed', { n: xpNeed(k) })) +
        ' · ' + esc(t('rw.haveXp', { n: xpNow() })) + '</p>',
      actions: [
        { label: t('common.close'), kind: 'ghost' },
        { label: t('rw.go'), kind: 'primary', onClick: function () { goShop(); } }
      ]
    });
  }

  function goShop() {
    if (location.hash === '#/stats') {
      var hit = document.getElementById('prRewards');
      if (hit && hit.scrollIntoView) hit.scrollIntoView({ block: 'start' });
      return;
    }
    App.go('#/stats');
    setTimeout(function () {
      var hit = document.getElementById('prRewards');
      if (hit && hit.scrollIntoView) hit.scrollIntoView({ block: 'start' });
    }, 260);
  }

  function decorateSettings() {
    ['board', 'pieces'].forEach(function (kind) {
      var row = document.getElementById(kind + 'Row');
      if (!row) return;
      row.querySelectorAll('.th-opt').forEach(function (btn) {
        var k = btn.dataset.k;
        if (!k) return;
        var locked = !isUnlocked(k);
        btn.classList.toggle('pr-locked', locked);
        var tag = btn.querySelector('.pr-lock');
        if (locked) {
          if (!tag) {
            tag = document.createElement('span');
            tag.className = 'pr-lock';
            btn.appendChild(tag);
          }
          tag.innerHTML = icon('lock') + (xpNeed(k) ? ' XP ' + xpNeed(k) : '');
        } else if (tag && tag.parentNode) {
          tag.parentNode.removeChild(tag);
        }
      });
    });
  }

  /* ---------- wiring into the shell (no edits inside app.js beyond the hooks) ---------- */
  function i18(key) {
    try { return (window.I18N && I18N.t) ? I18N.t(key) : key; } catch (e) { return key; }
  }

  function migrate() {
    var d = Store.get('daily');
    if (d && d.lastDone) {
      var m = playDays();
      if (!m[d.lastDone]) {
        m[d.lastDone] = { g: 0, p: 0, daily: 1 };
        Store.set('playDays', m);
      }
    }
    if (Store.get('unlocksMigrated')) return;
    var u = unlocks();
    u.classic = true;
    var b = Store.get('boardStyle'), p = Store.get('pieceStyle');
    if (b) u[b] = true;
    if (p) u[p] = true;
    Store.set('unlocks', u);
    Store.set('unlocksMigrated', true);
  }

  /* a look picked on the first-run card is a gift: it opens for good */
  function giftStyle(k) {
    if (!k) return;
    var g = gifts();
    if (g[k]) return;
    g[k] = true;
    Store.set('styleGifts', g);
  }

  function install() {
    var App = window.App;
    if (!App || App.__progressInstalled) return;
    App.__progressInstalled = true;
    migrate();

    /* the settings page paints its theme rows itself: mark the locked ones after it */
    var origRender = App.render;
    App.render = function () {
      var out = origRender.apply(App, arguments);
      try {
        var route = (location.hash || '#/home').replace(/^#\/?/, '').split('/')[0];
        if (route === 'settings') decorateSettings();
      } catch (e) {}
      return out;
    };

    /* a locked style must never end up on the board (old saves, random rotation) */
    var origApply = App.applyTheme;
    App.applyTheme = function () {
      var fix = {};
      if (!isUnlocked(Store.get('boardStyle'))) fix.boardStyle = 'classic';
      if (!isUnlocked(Store.get('pieceStyle'))) fix.pieceStyle = 'classic';
      if (Object.keys(fix).length) Store.patch(fix);
      return origApply.apply(App, arguments);
    };

    var origRotate = App.rotateThemes;
    App.rotateThemes = function () {
      var b = Store.get('boardStyle'), p = Store.get('pieceStyle');
      var out = origRotate.apply(App, arguments);
      var fix = {};
      if (!isUnlocked(Store.get('boardStyle'))) fix.boardStyle = b;
      if (!isUnlocked(Store.get('pieceStyle'))) fix.pieceStyle = p;
      if (Object.keys(fix).length) { Store.patch(fix); App.applyTheme(); }
      return out;
    };

    /* the daily exercise and the puzzles feed the streak and the week board */
    var origDaily = App.dailyComplete;
    App.dailyComplete = function () {
      var out = origDaily.apply(App, arguments);
      try { markDay('daily'); streakBest(); evalBadges(false); } catch (e) {}
      return out;
    };

    if (window.Training && typeof Training.markSolved === 'function') {
      var origMark = Training.markSolved;
      Training.markSolved = function () {
        var out = origMark.apply(Training, arguments);
        try { markDay('p'); evalBadges(false); } catch (e) {}
        return out;
      };
    }

    /* a locked style in the settings grid: block the pick and explain it */
    document.addEventListener('click', function (e) {
      var target = e.target;
      var onb = (target && target.closest) ? target.closest('#onbBoards .onb-board') : null;
      if (onb && onb.dataset.board) giftStyle(onb.dataset.board);
      var btn = (target && target.closest) ? target.closest('#boardRow .th-opt, #piecesRow .th-opt') : null;
      if (!btn || !btn.dataset.k) return;
      if (isUnlocked(btn.dataset.k)) return;
      e.preventDefault();
      e.stopPropagation();
      lockedModal(btn.dataset.k);
    }, true);
  }

  window.Progress = {
    version: 1,
    onStats: onStats,
    onHome: onHome,
    onResult: onResult,
    stars: stars,
    starsTotal: starsTotal,
    earnedPoints: earnedPoints,
    isUnlocked: isUnlocked,
    xpNeed: xpNeed,
    xp: xpNow,
    applyStyle: applyStyle,
    badges: function () { return unlockedBadges(); },
    badgeList: BADGES,
    streak: streakNow,
    week: week,
    ratings: function () { return syncRatings().cats; },
    insights: function () { return { openings: openings(), firstMistake: firstBigMistake(), after20: afterMove20() }; },
    tournament: tourState,
    startTournament: startTournament,
    goShop: goShop,
    refresh: function () { renderInto(); }
  };

  install();
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', install);
  }
})();
