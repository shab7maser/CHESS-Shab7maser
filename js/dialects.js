/* ============================================================================
   DIALECTS (v44) — «فلاحي» (fl) and «صعيدي» (sd).
   The two new languages ride on top of the Egyptian table: the site keeps
   running on 'eg', and this file only swaps the wording (plus its own two
   names in the language list).  Every existing language is untouched.
   Nothing here needs the network: plain strings and inline SVG.
   ============================================================================ */
(function () {
  'use strict';

  var DICT = {};

  /* ---------------------------------------------------------------- فلاحي */
  DICT.fl = {
    'app.name': 'شطرنج',
    'app.tagline': 'العب واتمرن، واطلع مرحلة ورا مرحلة',
    'nav.home': 'الرئيسية',
    'nav.stages': 'المراحل',
    'nav.training': 'التمرين',
    'nav.settings': 'الإعدادات',
    'common.back': 'ارجع',
    'common.close': 'اقفل',
    'common.cancel': 'بلاش',
    'common.ok': 'ماشي',
    'common.yes': 'أيوه',
    'common.no': 'لأ',
    'common.loading': 'بيحضّر…',
    'common.saved': 'اتحفظ',
    'common.start': 'يلا بينا',
    'common.next': 'اللي بعده',
    'common.again': 'من تاني',
    'common.copy': 'انقل',
    'common.copied': 'اتنقل',
    'common.level': 'المستوى',
    'common.stage': 'المرحلة',
    'common.moves': 'نقلة',
    'common.of': 'من',
    'common.locked': 'مقفول',
    'common.newGame': 'لعبة جديدة',
    'home.greeting': 'نوّرت يا بطل',
    'home.subtitle': 'كمّل من مكانك، ولا ابدأ ماتش جديد.',
    'home.continueStage': 'كمّل المرحلة {n}',
    'home.startStage': 'ابدأ المرحلة {n}',
    'onb.title': 'ظبطة على السريع',
    'onb.sub': 'اختار الشكل والصوت اللي يريحك، وتقدر تغيّر أي حاجة بعدين من الإعدادات.',
    'onb.all': 'كل الأشكال',
    'onb.go': 'ماشي، يلا بينا',
    'onb.firstDone': 'دي أول ماتش ليك. نرجع للرئيسية؟',
    'home.continueGame': 'كمّل لعبتك',
    'home.playBot': 'لعب حر',
    'home.playBotDesc': 'اختار مستوى البوت والوقت على راحتك',
    'home.stagesTitle': 'المراحل',
    'home.stagesDesc': 'عشرة آلاف مرحلة على التدريج',
    'home.friendTitle': 'العب مع صاحبك',
    'home.friendDesc': 'بكود — على نفس الجهاز ولا أونلاين',
    'home.trainTitle': 'التمرين',
    'home.trainDesc': 'ألغاز كش مات وتكتيك',
    'home.wins': 'كسبت',
    'home.losses': 'خسرت',
    'home.draws': 'تعادل',
    'home.progress': 'اللي وصلته',
    'home.stagesDone': '{n} مرحلة خلصت',
    'home.puzzlesDone': '{n} لغز محلول',
    'home.yourLevel': 'مستواك دلوقت',
    'level.1': 'سهل خالص',
    'level.2': 'سهل',
    'level.3': 'نص نص',
    'level.4': 'صعب',
    'level.5': 'صعب خالص',
    'level.6': 'مستحيل',
    'level.1.desc': 'بوت لسه بيتعلم، بيلعب بسرعة وبيغلط كتير',
    'level.2.desc': 'بيعرف افتتاحيات بسيطة وبيغلط ساعات',
    'level.3.desc': 'بيلعب بترتيب وبيستغل غلطاتك الواضحة',
    'level.4.desc': 'بيحسب أعمق وغلطاته قليلة',
    'level.5.desc': 'قوي خالص — ركّز في كل نقلة',
    'level.6.desc': 'المحرك بأقصى قوته، ومفيش رجوع خالص',
    'takebacks': 'الرجوع: {n}',
    'open.pickLevel': 'اختار مستوى البوت',
    'open.pickTime': 'اختار وقت الماتش',
    'open.customTime': 'وقت على كيفك',
    'open.noClock': 'وقت مفتوح',
    'open.increment': 'زيادة على كل نقلة',
    'open.yourColor': 'لونك',
    'open.white': 'أبيض',
    'open.black': 'أسود',
    'open.randomColor': 'عشوائي',
    'open.start': 'يلا نبدأ',
    'game.you': 'أنت',
    'game.thinking': 'بيفكر…',
    'game.yourTurn': 'دورك',
    'game.oppTurn': 'دور الخصم',
    'game.undo': 'رجّع نقلة',
    'game.resign': 'استسلام',
    'game.hint': 'دلّني',
    'game.moveList': 'النقلات',
    'game.noMovesYet': 'لسه مفيش نقلات',
    'game.takebacksLeft': 'الرجوع اللي فاضل: {n}',
    'game.takebacksNone': 'مفيش رجوع في المستوى ده',
    'game.check': 'كش',
    'game.choosePiece': 'اختار قطعة الترقية',
    'game.resignConfirm': 'ناوي تستسلم؟',
    'game.newGameConfirm': 'نبدأ لعبة جديدة؟ اللعبة اللي في إيدك هتضيع.',
    'game.flip': 'اقلب اللوحة',
    'game.noUndoLeft': 'خلصت مرات الرجوع في المستوى ده',
    'game.stageBadge': 'مرحلة {n}',
    'result.win': 'كسبت!',
    'result.lose': 'خسرت',
    'result.draw': 'تعادل',
    'result.byCheckmate': 'بالكش مات',
    'result.byStalemate': 'بالجمود (مفيش نقلة)',
    'result.byRepetition': 'بتكرار الوضع تلات مرات',
    'result.byInsufficient': 'مفيش قطع كفاية',
    'result.byFifty': 'بقاعدة الخمسين نقلة',
    'result.byTimeout': 'الوقت خلص',
    'result.byResign': 'بالاستسلام',
    'result.goalWin': 'تكسب الماتش',
    'result.goalDraw': 'تتعادل ولا تكسب',
    'result.goalMate': 'كش مات في {n} نقلة أو أقل',
    'result.goalReached': 'الهدف اتم',
    'result.goalFailed': 'الهدف متمّش',
    'result.stageClear': 'خلصت المرحلة {n}',
    'result.stars': 'النجوم',
    'result.nextStage': 'المرحلة اللي بعدها',
    'result.replay': 'جرّب من تاني',
    'result.backToStages': 'للمراحل',
    'stages.title': 'المراحل',
    'stages.subtitle': 'عشرة آلاف مرحلة — من المبتدئ للمستحيل',
    'stages.chapters': 'الفصول',
    'stages.chapter': 'الفصل {n}',
    'stages.chapterRange': 'المراحل {a} – {b}',
    'stages.needPrev': 'خلّص المرحلة اللي قبلها الأول',
    'stages.continue': 'كمّل من المرحلة {n}',
    'stages.progress': '{n} / {t}',
    'stages.reward': 'الرجوع: {n} نقلة',
    'stages.goal': 'الهدف',
    'stages.start': 'ابدأ المرحلة',
    'stages.lockedNote': 'خلّص المراحل اللي قبلها عشان تفتح الفصل ده',
    'stages.starsTotal': 'مجموع النجوم: {n}',
    'train.title': 'التمرين',
    'train.subtitle': 'ألغاز متأكدين منها بالمحرك',
    'train.mate1': 'كش مات في نقلة',
    'train.mate2': 'كش مات في نقلتين',
    'train.mate3': 'كش مات في تلات نقلات',
    'train.yourMove': 'دورك — لاقي الحل',
    'train.correct': 'صح!',
    'train.wrong': 'دي مش أحسن نقلة — جرّب من تاني',
    'train.hint': 'دلّني',
    'train.solution': 'الحل',
    'train.next': 'اللغز اللي بعده',
    'train.solved': '{n} / {t} محلول',
    'train.allSolved': 'خلصت القسم ده',
    'train.showSolution': 'وريني الحل',
    'train.backToList': 'لليستة الألغاز',
    'settings.title': 'الإعدادات',
    'settings.language': 'اللغة',
    'settings.theme': 'الشكل',
    'settings.light': 'فاتح',
    'settings.dark': 'غامق',
    'settings.sound': 'الصوت',
    'settings.volume': 'علو الصوت',
    'settings.sfx': 'المؤثرات الصوتية',
    'settings.sfxVolume': 'علو المؤثرات',
    'settings.voiceVolume': 'علو صوت الحكم',
    'settings.music': 'الموسيقى في الخلفية',
    'settings.musicHint': 'بتشتغل هادية وانت بتلعب، وبتقف لو التاب مقفول ولا الصوت مكتوم',
    'settings.musicVolume': 'علو الموسيقى',
    'settings.muteAll': 'اكتم الصوت كله',
    'settings.mute': 'اكتم',
    'settings.unmute': 'شغّل الصوت',
    'settings.soundTest': 'جرّب الأصوات',
    'settings.soundTestHint': 'دوس على أي صوت تسمعه',
    'music.off': 'من غير موسيقى',
    'music.calm': 'هادية',
    'music.focus': 'تركيز',
    'music.epic': 'حماسية',
    'music.oriental': 'شرقية',
    'sfx.move': 'نقلة',
    'sfx.capture': 'أكل',
    'sfx.check': 'كش',
    'sfx.castle': 'تبييت',
    'sfx.promote': 'ترقية',
    'sfx.win': 'فوز',
    'sfx.lose': 'خسارة',
    'sfx.click': 'ضغط زرار',
    'set.haptics': 'الاهتزاز',
    'set.hapticsHint': 'اهتزاز خفيف مع النقلات — على الموبايل بس',
    'keys.title': 'اختصارات الكيبورد',
    'keys.hint': 'على الكمبيوتر، وانت جوه صفحة اللعب',
    'keys.nav': 'لف في النقلات',
    'keys.undo': 'رجوع نقلة',
    'keys.flip': 'اقلب اللوحة',
    'keys.newGame': 'ماتش جديد',
    'keys.esc': 'اقفل النافذة ولا اخرج من المعاينة',
    'keys.newConfirm': 'الماتش اللي في إيدك هيتقفل ونبدأ من الأول. ماشي؟',
    'stats.title': 'الإحصائيات',
    'stats.subtitle': 'كل ماتشاتك المحفوظة محسوبة من السجل',
    'stats.games': 'عدد الماتشات',
    'stats.winRate': 'نسبة الفوز',
    'stats.white': 'فوز بالأبيض',
    'stats.black': 'فوز بالأسود',
    'stats.avgLength': 'متوسط طول الماتش',
    'stats.opening': 'أكتر افتتاحية بتلعبها',
    'stats.streak': 'انتصارات ورا بعض',
    'stats.empty': 'لسه مفيش ماتشات محفوظة',
    'daily.title': 'تمرين النهاردة',
    'daily.subtitle': 'لغز كل يوم — نفسه للكل',
    'daily.streakText': '{n} يوم ورا بعض',
    'daily.done': 'خلصت تمرين النهاردة',
    'daily.start': 'ابدأ تمرين النهاردة',
    'daily.solvedToast': 'تمرين النهاردة خلص ✓',
    'hist.pgn': 'نزّل الماتش PGN',
    'hist.pgnDone': 'ملف الـPGN نزل',
    'set.themeMode': 'الوضع',
    'set.modeAuto': 'تلقائي',
    'set.modeHint': 'التلقائي بيمشي على إعداد الجهاز (فاتح/غامق)',
    'set.randomTheme': 'تغيير الشكل لوحده',
    'rand.off': 'مقفول',
    'rand.2m': 'كل دقيقتين',
    'rand.3m': 'كل 3 دقايق',
    'rand.match': 'كل ماتش',
    'rand.2match': 'كل ماتشين',
    'set.randomThemeHint': 'بيغيّر شكل الموقع واللوحة والقطع مع بعض',
    'bot.1.name': 'بيبا',
    'bot.2.name': 'سامي',
    'bot.3.name': 'نادية',
    'bot.4.name': 'فيكتور',
    'bot.5.name': 'راشد',
    'bot.6.name': 'زارا',
    'settings.defaultLevel': 'مستوى البوت الافتراضي',
    'settings.defaultLevelHint': 'بيتستخدم في اللعب الحر',
    'settings.coords': 'وريني إحداثيات اللوحة',
    'settings.resetProgress': 'امسح التقدم',
    'settings.resetConfirm': 'ده هيمسح كل المراحل والألغاز. متأكد؟',
    'settings.about': 'عن الموقع',
    'settings.aboutBody': 'موقع شطرنج تلعب فيه ضد بوتات بمستويات مختلفة، مع مراحل وتمرين. كله بيشتغل جوه المتصفح، وتقدمك بيتحفظ على جهازك.',
    'settings.credits': 'المحرك: Stockfish (GPLv3) — قطع الشطرنج: Cburnett (CC BY-SA 3.0)',
    'settings.version': 'الإصدار 1.0',
    'settings.reset': 'التقدم اتمسح',
    'friend.title': 'العب مع صاحبك',
    'friend.subtitle': 'اعمل كود وابعته لصاحبك، ولا اكتب الكود اللي جالك.',
    'friend.create': 'اعمل كود',
    'friend.join': 'ادخل بكود',
    'friend.code': 'الكود',
    'friend.waiting': 'مستنيين صاحبك يدخل…',
    'friend.connected': 'اتوصلتوا',
    'friend.enterCode': 'اكتب الكود',
    'friend.needNet': 'اللعب مع صاحبك أونلاين محتاج إنترنت.',
    'friend.fail': 'مقدرناش نوصل. راجع الكود والإنترنت.',
    'friend.timeout': 'مفيش رد من صاحبك. اتأكد إن الكود صح والنت شغال، وجرب تاني.',
    'points.title': 'نقاطك',
    'points.gift': 'ابعت نقاط',
    'points.giftAmount': 'كام نقطة تبعت؟',
    'points.giftSent': 'بعتت {n} نقطة لصاحبك',
    'points.giftGot': 'وصلتك {n} نقطة من صاحبك',
    'points.notEnough': 'نقاطك مش كفاية',
    'friend.retry': 'حاول تاني',
    'friend.local': 'على نفس الجهاز',
    'friend.localDesc': 'العبوا بالتناوب على الجهاز ده من غير كود',
    'friend.startLocal': 'ابدأ اللعب المحلي',
    'friend.shareCode': 'ابعت الكود ده لصاحبك',
    'first.welcome': 'أهلًا بيك في موقع الشطرنج',
    'first.subtitle': 'اختار لغة الموقع. تقدر تغيرها بعدين من الإعدادات.',
    'first.go': 'يلا نلعب',
    'online.online': '{n} لاعب أونلاين دلوقت',
    'online.visitors': '{n} زيارة',
    'online.offline': 'مش متصل',
    'footer.made': 'إعداد Shab7maser',
    'footer.ask': 'عندك اقتراح ولا ملاحظة؟ ولا حابب تدعم المشروع؟ كلمني على أي منصة من دول.',
    'footer.contact': 'تواصل ودعم',
    'toast.engineLoading': 'بيحمّل المحرك…',
    'toast.engineReady': 'المحرك جاهز',
    'toast.progressReset': 'التقدم اتمسح',
    'toast.codeCopied': 'الكود اتنقل',
    'set.siteTheme': 'ثيم الموقع',
    'set.boardStyle': 'شكل الرقعة',
    'set.pieceStyle': 'شكل القطع',
    'th.dark': 'داكن',
    'th.light': 'فاتح',
    'set.save': 'احفظ',
    'set.themeHint': 'الشكل بيتطبق على طول وبيتحفظ لوحده — مش محتاج تدوس احفظ.',
    'set.theme2': 'ثيم الرقعة والقطع',
    'th.classic': 'كلاسيك',
    'th.flat': 'مسطح',
    'th.outline': 'محدد',
    'th.soft': 'ثلاثي الأبعاد',
    'th.stone': 'حجري',
    'th.glass': 'زجاج',
    'th.wood': 'خشب',
    'th.metal': 'معدن',
    'th.water': 'مايه',
    'th.ice': 'تلج',
    'th.fire': 'نار',
    'th.desert': 'صحرا',
    'th.pharaoh': 'فرعوني',
    'th.islamic': 'إسلامي',
    'th.night': 'ليل',
    'th.round': 'مدوّر',
    'th.sky': 'سماوي',
    'th.line': 'خطوط',
    'th.marble': 'رخام',
    'th.carved': 'محفور',
    'th.felt': 'جوخ',
    'th.wooddark': 'خشب غامق',
    'th.woodlight': 'خشب فاتح',
    'th.marbleblack': 'رخام أسود',
    'th.neon': 'نيون',
    'th.violet': 'بنفسجي',
    'th.sand': 'رملي',
    'th.pixel': 'بكسل',
    'th.kids': 'أطفال',
    'th.modern': 'عصري',
    'nav.history': 'السجل',
    'hist.title': 'سجل الماتشات',
    'hist.subtitle': 'كل ماتش خلصته محفوظ هنا، الجديد الأول',
    'hist.empty': 'لسه مفيش ماتشات محفوظة — العب أول ماتش',
    'hist.clear': 'امسح السجل',
    'hist.clearConfirm': 'هتمسح كل الماتشات المحفوظة. متأكد؟',
    'hist.win': 'كسبت',
    'hist.lose': 'خسرت',
    'hist.draw': 'تعادل',
    'hist.pgnAll': 'نزّل الكل PGN',
    'hist.pgnAllDone': 'كل الماتشات نزلت في ملف واحد',
    'hist.import': 'استورد PGN',
    'hist.importHint': 'اختار ملف PGN من جهازك — ملفات lichess وchess.com بتتقرا زي ما هي.',
    'hist.importDone': 'اتضافت {n} ماتش للسجل',
    'hist.importNone': 'مفيش ماتشات مفهومة في الملف ده',
    'hist.importError': 'مش قادر اقرا الملف',
    'hist.imported': 'ماتش مستورد',
    'settings.inc': 'الزيادة بعد كل نقلة',
    'settings.incOff': 'من غير زيادة',
    'settings.incHint': 'بتتزود للساعة بعد كل نقلة في أي ماتش فيه وقت: البوت والمراحل ولعب الأصحاب. مثال: 5+3 يعني ٥ دقايق و٣ ثواني زيادة كل نقلة.',
    'time.sec': 'ث',
    'an.title': 'تحليل الماتش',
    'an.open': 'حلّل الماتش',
    'an.starting': 'بيبدأ التحليل…',
    'an.loading': 'بيحمّل المحرك…',
    'an.working': 'بيحلل النقلة {n} من {t}',
    'an.done': 'التحليل خلص',
    'an.failed': 'التحليل وقف — المحرك مش متاح',
    'an.bestWas': 'الأحسن كان',
    'an.v.best': 'أحسن',
    'an.v.good': 'تمام',
    'an.v.inaccuracy': 'استعجال',
    'an.v.mistake': 'غلطة',
    'an.v.blunder': 'غلطة كبيرة',
    '_old_set.pieces': 'شكل القطع',
    '_old_set.board': 'شكل الرقعة',
    '_old_set.p.classic': 'كلاسيك',
    '_old_set.p.flat': 'مسطح',
    '_old_set.p.outline': 'محدد',
    '_old_set.p.soft': 'ثلاثي الأبعاد',
    '_old_set.p.stone': 'حجري',
    '_old_set.b.green': 'أخضر',
    '_old_set.b.wood': 'خشب',
    '_old_set.b.blue': 'بحر',
    '_old_set.b.gray': 'رخام',
    '_old_set.b.night': 'ليل',
    'time.unit': 'د',
    'time.custom': 'على كيفك',
    'time.open': 'وقت مفتوح',
    'stage.timeMode': 'وقت المراحل',
    'stage.timeStage': 'وقت المرحلة',
    'friend.timeTitle': 'وقت الماتش',
    'friend.timeNote': 'الوقت اللي تختاره هو اللي بيمشي على الطرفين',
    'friend.yourColor': 'لونك: {c}',
    'friend.copyLink': 'انقل لينك الدعوة',
    'friend.linkCopied': 'اللينك اتنقل — ابعته لصاحبك',
    'friend.disconnected': 'النت قطع',
    'friend.rematch': 'ماتش جديد',
    'friend.rematchAsked': 'صاحبك بدأ ماتش جديد',
    'friend.starting': 'يلا بينا — بالتوفيق',
    'friend.hostChooses': 'صاحبك هو اللي بيختار الوقت',
    'friend.joinAgain': 'ارجع للصفحة وجرب تاني',
    'fs.enter': 'ملء الشاشة',
    'fs.exit': 'خروج من ملء الشاشة',
    'fs.unsupported': 'المتصفح ده مش بيسمح بملء الشاشة',
    'result.rematch': 'ماتش جديد',
    'game.onlineNoUndo': 'الرجوع مش متاح في اللعب مع صاحبك',
    'name.ask': 'نناديك إيه؟',
    'name.askSub': 'اختياري — تقدر تغيّره بعدين من الإعدادات.',
    'name.label': 'اسمك',
    'name.placeholder': 'اكتب اسمك',
    'home.hello': 'أهلًا يا {name}',
    'friend.opponent': 'الخصم',
    'friend.codeLen': 'الكود ٦ حروف أو أرقام، زي ABC123',
    'friend.badCode': 'مفيش مباراة بالكود ده. اتأكد من الكود ولا اطلب من صاحبك كود جديد.',
    'friend.idTaken': 'الكود ده مستخدم دلوقت — بنجرب كود تاني.',
    'friend.noWebrtc': 'المتصفح ده مش بيدعم اللعب المباشر. جرب Chrome ولا Safari.',
    'friend.reconnecting': 'النت قطع — بنحاول نوصل من تاني…',
    'friend.oppLeft': 'الخصم خرج من المباراة',
    'friend.oppThinking': 'الخصم بيفكر…',
    'friend.netYou': 'النت عندك واقف',
    'friend.giveUp': 'مقدرناش نوصل من تاني. المباراة محفوظة عندك.',
    'friend.liveTitle': 'عندك مباراة مفتوحة',
    'friend.liveSub': 'مع {n} · {m} نقلة',
    'friend.liveBack': 'ارجع للمباراة',
    'friend.liveEnd': 'اقفل المباراة',
    'friend.leaveQ': 'هتسيب المباراة؟ الخصم هيلاقيها خلصت.',
    'friend.noInc': 'بدون زيادة',
    'friend.incTitle': 'الزيادة لكل نقلة',
    'friend.back': 'ارجع',
    'set.logo': 'شعار الموقع',
    'set.logoHint': 'اختار الشعار اللي يبان في الهيدر وفي التطبيق.'
  };

  /* --------------------------------------------------------------- صعيدي */
  /* Saidi Arabic: ج and ق are spoken گ, so the everyday words are written
     with گ, and the wording follows how people talk in Upper Egypt.  Chess
     terms stay as they are (كش مات، رخ، فيل، بيدق، كش، تعادل). */
  DICT.sd = {
    'app.name': 'شطرنج',
    'app.tagline': 'العب واتمرّن، واطلع مرحلة ورا مرحلة',
    'nav.home': 'الرئيسية',
    'nav.stages': 'المراحل',
    'nav.training': 'التمرين',
    'nav.settings': 'الإعدادات',
    'common.back': 'ارجع',
    'common.close': 'سكّر',
    'common.cancel': 'بلاش',
    'common.ok': 'تمام',
    'common.yes': 'أيوه',
    'common.no': 'لأ',
    'common.loading': 'بيحضّر…',
    'common.saved': 'اتحفظ',
    'common.start': 'يلا بينا',
    'common.next': 'اللي بعده',
    'common.again': 'من تاني',
    'common.copy': 'انقل',
    'common.copied': 'اتنقل',
    'common.level': 'المستوى',
    'common.stage': 'المرحلة',
    'common.moves': 'نقلة',
    'common.of': 'من',
    'common.locked': 'مگفول',
    'common.newGame': 'لعبة گديدة',
    'home.greeting': 'نوّرت يا ابن العم',
    'home.subtitle': 'كمّل من مكانك، ولا ابدأ ماتش گديد.',
    'home.continueStage': 'كمّل المرحلة {n}',
    'home.startStage': 'ابدأ المرحلة {n}',
    'onb.title': 'ظبطة سريعة',
    'onb.sub': 'اختار الشكل والصوت اللي يريحك، وتقدر تغيّر أي حاگة بعدين من الإعدادات.',
    'onb.all': 'كل الأشكال',
    'onb.go': 'تمام، يلا بينا',
    'onb.firstDone': 'دي أول ماتش ليك. تحب نرجع للرئيسية؟',
    'home.continueGame': 'كمّل لعبتك',
    'home.playBot': 'لعب حر',
    'home.playBotDesc': 'اختار مستوى البوت والوقت اللي يريحك',
    'home.stagesTitle': 'المراحل',
    'home.stagesDesc': 'عشرة آلاف مرحلة على التدريگ',
    'home.friendTitle': 'العب مع صاحبك',
    'home.friendDesc': 'بكود — على نفس الجهاز ولا على النت',
    'home.trainTitle': 'التمرين',
    'home.trainDesc': 'ألغاز كش مات وتكتيك',
    'home.wins': 'كسبت',
    'home.losses': 'خسرت',
    'home.draws': 'تعادل',
    'home.progress': 'اللي وصلته',
    'home.stagesDone': '{n} مرحلة خلصت',
    'home.puzzlesDone': '{n} لغز محلول',
    'home.yourLevel': 'مستواك دلوقت',
    'level.1': 'سهل خالص',
    'level.2': 'سهل',
    'level.3': 'نص نص',
    'level.4': 'صعب',
    'level.5': 'گوي خالص',
    'level.6': 'مستحيل',
    'level.1.desc': 'بوت لسه بياخد دروسه، بيلعب بسرعة وبيغلط كتير',
    'level.2.desc': 'يعرف افتتاحيات بسيطة وبيغلط بعض المرات',
    'level.3.desc': 'بيلعب على مهل وبيستغل الغلطة اللي تبان منك',
    'level.4.desc': 'بيحسب بعيد وغلطاته گليلة',
    'level.5.desc': 'گوي خالص — ركّز في كل نقلة',
    'level.6.desc': 'المحرك بأقصى قوته، ومافيش رجوع خالص',
    'takebacks': 'الرجوع: {n}',
    'open.pickLevel': 'اختار مستوى البوت اللي تلعب معاه',
    'open.pickTime': 'اختار وقت الماتش',
    'open.customTime': 'وقت على كيفك',
    'open.noClock': 'وقت مفتوح',
    'open.increment': 'زيادة مع كل نقلة',
    'open.yourColor': 'لونك',
    'open.white': 'أبيض',
    'open.black': 'أسود',
    'open.randomColor': 'عشوائي',
    'open.start': 'يلا نبدأ',
    'game.you': 'أنت',
    'game.thinking': 'بيفكر…',
    'game.yourTurn': 'دورك',
    'game.oppTurn': 'دور الخصم',
    'game.undo': 'رگّع نقلة',
    'game.resign': 'استسلام',
    'game.hint': 'دلّني',
    'game.moveList': 'النقلات',
    'game.noMovesYet': 'لسه مافيش نقلات',
    'game.takebacksLeft': 'الرجوع اللي باقي: {n}',
    'game.takebacksNone': 'مافيش رجوع في المستوى ده',
    'game.check': 'كش',
    'game.choosePiece': 'اختار القطعة اللي تترقّى بيها',
    'game.resignConfirm': 'ناوي تستسلم؟',
    'game.newGameConfirm': 'نبدأ لعبة گديدة؟ اللي في إيدك هتضيع.',
    'game.flip': 'اقلب اللوحة',
    'game.noUndoLeft': 'مافيش رجوع تاني في المستوى ده',
    'game.stageBadge': 'مرحلة {n}',
    'result.win': 'كسبت!',
    'result.lose': 'خسرت',
    'result.draw': 'تعادل',
    'result.byCheckmate': 'بالكش مات',
    'result.byStalemate': 'بالجمود (مافيش نقلة)',
    'result.byRepetition': 'بتكرار الوضع تلات مرات',
    'result.byInsufficient': 'مافيش قطع كفاية',
    'result.byFifty': 'بگاعدة الخمسين نقلة',
    'result.byTimeout': 'الوقت خلص',
    'result.byResign': 'بالاستسلام',
    'result.goalWin': 'تكسب الماتش',
    'result.goalDraw': 'تتعادل ولا تكسب',
    'result.goalMate': 'كش مات في {n} نقلة أو أقل',
    'result.goalReached': 'الهدف اتم',
    'result.goalFailed': 'الهدف متمّش',
    'result.stageClear': 'خلصت المرحلة {n}',
    'result.stars': 'النگوم',
    'result.nextStage': 'المرحلة اللي بعدها',
    'result.replay': 'گرّب من تاني',
    'result.backToStages': 'للمراحل',
    'stages.title': 'المراحل',
    'stages.subtitle': 'عشرة آلاف مرحلة — من المبتدئ للمستحيل',
    'stages.chapters': 'الفصول',
    'stages.chapter': 'الفصل {n}',
    'stages.chapterRange': 'المراحل {a} – {b}',
    'stages.needPrev': 'خلّص المرحلة اللي گبلها الأول',
    'stages.continue': 'كمّل من المرحلة {n}',
    'stages.progress': '{n} / {t}',
    'stages.reward': 'الرجوع: {n} نقلة',
    'stages.goal': 'الهدف',
    'stages.start': 'ابدأ المرحلة',
    'stages.lockedNote': 'خلّص المراحل اللي گبلها علشان تفتح الفصل ده',
    'stages.starsTotal': 'مگموع النگوم: {n}',
    'train.title': 'التمرين',
    'train.subtitle': 'ألغاز متأكدين منها بالمحرك',
    'train.mate1': 'كش مات في نقلة',
    'train.mate2': 'كش مات في نقلتين',
    'train.mate3': 'كش مات في تلات نقلات',
    'train.yourMove': 'دورك — دوّر على الحل',
    'train.correct': 'صح!',
    'train.wrong': 'دي مش أحسن نقلة — گرّب من تاني',
    'train.hint': 'دلّني',
    'train.solution': 'الحل',
    'train.next': 'اللغز اللي بعده',
    'train.solved': '{n} / {t} محلول',
    'train.allSolved': 'خلصت الگسم ده',
    'train.showSolution': 'وريني الحل',
    'train.backToList': 'لليستة الألغاز',
    'settings.title': 'الإعدادات',
    'settings.language': 'اللغة',
    'settings.theme': 'الشكل',
    'settings.light': 'فاتح',
    'settings.dark': 'غامق',
    'settings.sound': 'الصوت',
    'settings.volume': 'علو الصوت',
    'settings.sfx': 'المؤثرات الصوتية',
    'settings.sfxVolume': 'علو المؤثرات',
    'settings.voiceVolume': 'علو صوت الحكم',
    'settings.music': 'الموسيقى في الخلفية',
    'settings.musicHint': 'بتشتغل هادية وانت بتلعب، وبتقف لو التاب مقفول ولا الصوت اتكتم',
    'settings.musicVolume': 'علو الموسيقى',
    'settings.muteAll': 'اكتم الصوت كله',
    'settings.mute': 'اكتم',
    'settings.unmute': 'شغّل الصوت',
    'settings.soundTest': 'گرّب الأصوات',
    'settings.soundTestHint': 'دوس على أي صوت تسمعه',
    'music.off': 'من غير موسيقى',
    'music.calm': 'هادية',
    'music.focus': 'تركيز',
    'music.epic': 'حماسية',
    'music.oriental': 'صعيدية',
    'sfx.move': 'نقلة',
    'sfx.capture': 'أكل',
    'sfx.check': 'كش',
    'sfx.castle': 'تبييت',
    'sfx.promote': 'ترقية',
    'sfx.win': 'فوز',
    'sfx.lose': 'خسارة',
    'sfx.click': 'ضغط زرار',
    'set.haptics': 'الاهتزاز',
    'set.hapticsHint': 'اهتزاز خفيف مع النقلات — على الموبايل بس',
    'keys.title': 'اختصارات الكيبورد',
    'keys.hint': 'على الكمبيوتر، وانت گوه صفحة اللعب',
    'keys.nav': 'لف في النقلات',
    'keys.undo': 'رجوع نقلة',
    'keys.flip': 'اقلب اللوحة',
    'keys.newGame': 'ماتش گديد',
    'keys.esc': 'سكّر النافذة ولا اخرگ من المعاينة',
    'keys.newConfirm': 'الماتش اللي في إيدك هيتقفل ونبدأ من الأول. تمام؟',
    'stats.title': 'الإحصائيات',
    'stats.subtitle': 'كل ماتشاتك المحفوظة بتتحسب من السجل',
    'stats.games': 'عدد الماتشات',
    'stats.winRate': 'نسبة الفوز',
    'stats.white': 'فوز بالأبيض',
    'stats.black': 'فوز بالأسود',
    'stats.avgLength': 'متوسط طول الماتش',
    'stats.opening': 'أكتر افتتاحية بتلعبها',
    'stats.streak': 'انتصارات ورا بعض',
    'stats.empty': 'لسه مافيش ماتشات محفوظة',
    'daily.title': 'تمرين النهاردة',
    'daily.subtitle': 'لغز كل يوم — نفسه للكل',
    'daily.streakText': '{n} يوم ورا بعض',
    'daily.done': 'خلصت تمرين النهاردة',
    'daily.start': 'ابدأ تمرين النهاردة',
    'daily.solvedToast': 'تمرين النهاردة خلص ✓',
    'hist.pgn': 'نزّل الماتش PGN',
    'hist.pgnDone': 'ملف الـPGN نزل',
    'set.themeMode': 'الوضع',
    'set.modeAuto': 'تلقائي',
    'set.modeHint': 'التلقائي بيمشي على ظبط الجهاز (فاتح/غامق)',
    'set.randomTheme': 'تغيير الشكل لوحده',
    'rand.off': 'مگفول',
    'rand.2m': 'كل دگيقتين',
    'rand.3m': 'كل 3 دگايق',
    'rand.match': 'كل ماتش',
    'rand.2match': 'كل ماتشين',
    'set.randomThemeHint': 'بيغيّر شكل الموقع واللوحة والقطع مع بعض',
    'bot.1.name': 'بيبا',
    'bot.2.name': 'سامي',
    'bot.3.name': 'نادية',
    'bot.4.name': 'فيكتور',
    'bot.5.name': 'راشد',
    'bot.6.name': 'زارا',
    'settings.defaultLevel': 'مستوى البوت الافتراضي',
    'settings.defaultLevelHint': 'بيتستخدم في اللعب الحر',
    'settings.coords': 'وريني حروف وأرقام اللوحة',
    'settings.resetProgress': 'امسح التقدم',
    'settings.resetConfirm': 'ده هيمسح كل المراحل والألغاز. متأكد؟',
    'settings.about': 'عن الموقع',
    'settings.aboutBody': 'موقع شطرنج تلعب فيه ضد بوتات بمستويات مختلفة، مع مراحل وتمرين. كله بيشتغل گوه المتصفح، وتقدمك بيتحفظ على جهازك.',
    'settings.credits': 'المحرك: Stockfish (GPLv3) — قطع الشطرنج: Cburnett (CC BY-SA 3.0)',
    'settings.version': 'الإصدار 1.0',
    'settings.reset': 'التقدم اتمسح',
    'friend.title': 'العب مع صاحبك',
    'friend.subtitle': 'اعمل كود وابعته لصاحبك، ولا اكتب اللي گالك.',
    'friend.create': 'اعمل كود',
    'friend.join': 'ادخل بكود',
    'friend.code': 'الكود',
    'friend.waiting': 'مستنيين صاحبك يدخل…',
    'friend.connected': 'اتوصلتوا',
    'friend.enterCode': 'اكتب الكود',
    'friend.needNet': 'اللعب مع صاحبك على النت محتاگ إنترنت.',
    'friend.fail': 'ما گدرناش نوصل. راگع الكود والإنترنت.',
    'friend.timeout': 'مافيش رد من صاحبك. اتأكد إن الكود صح والنت شغال، وگرّب تاني.',
    'points.title': 'نقاطك',
    'points.gift': 'ابعت نقاط',
    'points.giftAmount': 'كام نقطة تبعت؟',
    'points.giftSent': 'بعتت {n} نقطة لصاحبك',
    'points.giftGot': 'وصلتك {n} نقطة من صاحبك',
    'points.notEnough': 'نقاطك مش كفاية',
    'friend.retry': 'حاول تاني',
    'friend.local': 'على نفس الجهاز',
    'friend.localDesc': 'العبوا واحد ورا التاني على الجهاز ده من غير كود',
    'friend.startLocal': 'ابدأ اللعب المحلي',
    'friend.shareCode': 'ابعت الكود ده لصاحبك',
    'first.welcome': 'أهلاً بيك في موقع الشطرنج',
    'first.subtitle': 'اختار لغة الموقع. تقدر تغيّرها بعدين من الإعدادات.',
    'first.go': 'يلا نلعب',
    'online.online': '{n} لاعب أونلاين دلوقت',
    'online.visitors': '{n} زيارة',
    'online.offline': 'مش متصل',
    'footer.made': 'إعداد Shab7maser',
    'footer.ask': 'عندك اقتراح ولا ملاحظة؟ ولا ناوي تدعم المشروع؟ كلمني على أي منصة من دول.',
    'footer.contact': 'تواصل ودعم',
    'toast.engineLoading': 'بيحمّل المحرك…',
    'toast.engineReady': 'المحرك جاهز',
    'toast.progressReset': 'التقدم اتمسح',
    'toast.codeCopied': 'الكود اتنقل',
    'set.siteTheme': 'ثيم الموقع',
    'set.boardStyle': 'شكل الرقعة',
    'set.pieceStyle': 'شكل القطع',
    'th.dark': 'داكن',
    'th.light': 'فاتح',
    'set.save': 'احفظ',
    'set.themeHint': 'الشكل بيتطبق على طول وبيتحفظ لوحده — ما تحتاگش تدوس احفظ.',
    'set.theme2': 'ثيم الرقعة والقطع',
    'th.classic': 'كلاسيك',
    'th.flat': 'مسطح',
    'th.outline': 'محدد',
    'th.soft': 'ثلاثي الأبعاد',
    'th.stone': 'حجري',
    'th.glass': 'زجاج',
    'th.wood': 'خشب',
    'th.metal': 'معدن',
    'th.water': 'مايه',
    'th.ice': 'تلج',
    'th.fire': 'نار',
    'th.desert': 'صحرا',
    'th.pharaoh': 'فرعوني',
    'th.islamic': 'إسلامي',
    'th.night': 'ليل',
    'th.round': 'مدوّر',
    'th.sky': 'سماوي',
    'th.line': 'خطوط',
    'th.marble': 'رخام',
    'th.carved': 'محفور',
    'th.felt': 'جوخ',
    'th.wooddark': 'خشب غامق',
    'th.woodlight': 'خشب فاتح',
    'th.marbleblack': 'رخام أسود',
    'th.neon': 'نيون',
    'th.violet': 'بنفسجي',
    'th.sand': 'رملي',
    'th.pixel': 'بكسل',
    'th.kids': 'أطفال',
    'th.modern': 'عصري',
    'nav.history': 'السجل',
    'hist.title': 'سجل الماتشات',
    'hist.subtitle': 'كل ماتش خلصته محفوظ هنا، الگديد الأول',
    'hist.empty': 'لسه مافيش ماتشات محفوظة — العب أول ماتش',
    'hist.clear': 'امسح السجل',
    'hist.clearConfirm': 'هتمسح كل الماتشات المحفوظة. متأكد؟',
    'hist.win': 'كسبت',
    'hist.lose': 'خسرت',
    'hist.draw': 'تعادل',
    'hist.pgnAll': 'نزّل الكل PGN',
    'hist.pgnAllDone': 'كل الماتشات نزلت في ملف واحد',
    'hist.import': 'استورد PGN',
    'hist.importHint': 'اختار ملف PGN من جهازك — ملفات lichess وchess.com بتتقرا زي ما هي.',
    'hist.importDone': 'اتضافت {n} ماتش للسجل',
    'hist.importNone': 'مافيش ماتشات مفهومة في الملف ده',
    'hist.importError': 'ما اقدرتش اقرا الملف',
    'hist.imported': 'ماتش مستورد',
    'settings.inc': 'الزيادة بعد كل نقلة',
    'settings.incOff': 'من غير زيادة',
    'settings.incHint': 'بتتزود للساعة بعد كل نقلة في أي ماتش فيه وقت: البوت والمراحل ولعب الأصحاب. مثال: 5+3 يعني ٥ دگايق و٣ ثواني زيادة كل نقلة.',
    'time.sec': 'ث',
    'an.title': 'تحليل الماتش',
    'an.open': 'حلّل الماتش',
    'an.starting': 'بيبدأ التحليل…',
    'an.loading': 'بيحمّل المحرك…',
    'an.working': 'بيحلل النقلة {n} من {t}',
    'an.done': 'التحليل خلص',
    'an.failed': 'التحليل وقف — المحرك ما يشتغلش',
    'an.bestWas': 'الأحسن كان',
    'an.v.best': 'أحسن',
    'an.v.good': 'تمام',
    'an.v.inaccuracy': 'استعجال',
    'an.v.mistake': 'غلطة',
    'an.v.blunder': 'غلطة كبيرة',
    '_old_set.pieces': 'شكل القطع',
    '_old_set.board': 'شكل الرقعة',
    '_old_set.p.classic': 'كلاسيك',
    '_old_set.p.flat': 'مسطح',
    '_old_set.p.outline': 'محدد',
    '_old_set.p.soft': 'ثلاثي الأبعاد',
    '_old_set.p.stone': 'حجري',
    '_old_set.b.green': 'أخضر',
    '_old_set.b.wood': 'خشب',
    '_old_set.b.blue': 'بحر',
    '_old_set.b.gray': 'رخام',
    '_old_set.b.night': 'ليل',
    'time.unit': 'د',
    'time.custom': 'على كيفك',
    'time.open': 'وقت مفتوح',
    'stage.timeMode': 'وقت المراحل',
    'stage.timeStage': 'وقت المرحلة',
    'friend.timeTitle': 'وقت الماتش',
    'friend.timeNote': 'الوقت اللي تختاره هو اللي بيمشي على الطرفين',
    'friend.yourColor': 'لونك: {c}',
    'friend.copyLink': 'انقل لينك الدعوة',
    'friend.linkCopied': 'اللينك اتنقل — ابعته لصاحبك',
    'friend.disconnected': 'النت قطع',
    'friend.rematch': 'ماتش گديد',
    'friend.rematchAsked': 'صاحبك بدأ ماتش گديد',
    'friend.starting': 'يلا بينا — بالتوفيق',
    'friend.hostChooses': 'صاحبك هو اللي بيختار الوقت',
    'friend.joinAgain': 'ارجع للصفحة وگرّب تاني',
    'fs.enter': 'ملء الشاشة',
    'fs.exit': 'خروج من ملء الشاشة',
    'fs.unsupported': 'المتصفح ده ما يسمحش بملء الشاشة',
    'result.rematch': 'ماتش گديد',
    'game.onlineNoUndo': 'الرجوع ما ينفعش في اللعب مع صاحبك',
    'name.ask': 'نناديك إيه؟',
    'name.askSub': 'اختياري — تقدر تغيّره بعدين من الإعدادات.',
    'name.label': 'اسمك',
    'name.placeholder': 'اكتب اسمك',
    'home.hello': 'أهلاً يا {name}',
    'friend.opponent': 'الخصم',
    'friend.codeLen': 'الكود ٦ حروف أو أرقام، زي ABC123',
    'friend.badCode': 'مافيش مباراة بالكود ده. اتأكد من الكود ولا اطلب من صاحبك كود گديد.',
    'friend.idTaken': 'الكود ده مستخدم دلوقت — بنگرّب كود تاني.',
    'friend.noWebrtc': 'المتصفح ده مش بيدعم اللعب المباشر. گرّب Chrome ولا Safari.',
    'friend.reconnecting': 'النت قطع — بنحاول نوصل من تاني…',
    'friend.oppLeft': 'الخصم خرگ من المباراة',
    'friend.oppThinking': 'الخصم بيفكر…',
    'friend.netYou': 'النت عندك واقف',
    'friend.giveUp': 'ما گدرناش نوصل من تاني. المباراة محفوظة عندك.',
    'friend.liveTitle': 'عندك مباراة مفتوحة',
    'friend.liveSub': 'مع {n} · {m} نقلة',
    'friend.liveBack': 'ارجع للمباراة',
    'friend.liveEnd': 'اقفل المباراة',
    'friend.leaveQ': 'هتسيب المباراة؟ الخصم هيلاقيها خلصت.',
    'friend.noInc': 'بدون زيادة',
    'friend.incTitle': 'الزيادة لكل نقلة',
    'friend.back': 'ارجع',
    'set.logo': 'شعار الموقع',
    'set.logoHint': 'اختار الشعار اللي يبان في الهيدر وفي التطبيق.'
  };

  /* ======================================================================
     wiring: the two codes in the language list, the wording, the look
     ====================================================================== */
  var META = {
    fl: { code: 'fl', name: 'فلاحي', english: 'Fellahi (rural)', dir: 'rtl', flag: 'fl' },
    sd: { code: 'sd', name: 'صعيدي', english: 'Saidi (Upper Egypt)', dir: 'rtl', flag: 'sd' }
  };
  var CODES = ['fl', 'sd'];
  /* each dialect brings its own look; the player can change it again after */
  var LOOK = {
    fl: { boardStyle: 'farm', pieceStyle: 'galabeya' },
    sd: { boardStyle: 'saidi', pieceStyle: 'galabeyasd' }
  };
  /* names for the new looks, in both scripts (they are not in i18n.js) */
  var LOOKS = {
    farm: { ar: 'أرض الفلاحين', en: 'Farmland' },
    saidi: { ar: 'أرض الصعايدة', en: 'Upper Egypt land' },
    galabeya: { ar: 'جلابية', en: 'Galabeya' },
    galabeyasd: { ar: 'جلابية صعيدي', en: 'Galabeya (Saidi)' }
  };

  var preview = null;          /* picked in the first-run card, not saved yet */

  function isCode(v) { return CODES.indexOf(v) > -1; }
  function savedDialect() {
    try { return window.Store ? Store.get('dialect') : null; } catch (e) { return null; }
  }
  function active() {
    var d = savedDialect();
    if (isCode(d)) return d;
    return isCode(preview) ? preview : null;
  }
  function arabicUi() {
    var l = 'ar';
    try { l = window.I18N ? I18N.getLang() : 'ar'; } catch (e) {}
    l = String(l);
    return active() !== null || l === 'ar' || l === 'eg' || l.indexOf('ar') === 0;
  }
  function fill(s, params) {
    if (!params) return s;
    return s.replace(/\{(\w+)\}/g, function (m, k) {
      return params[k] != null ? params[k] : m;
    });
  }
  function lookName(id) {
    var m = LOOKS[id];
    if (!m) return null;
    return arabicUi() ? m.ar : m.en;
  }

  /* ---- 1. the wording ---- */
  var innerT = window.I18N.t;
  window.I18N.t = function (key, params) {
    var d = active();
    if (d) {
      var s = DICT[d][key];
      if (s != null) return fill(s, params);
    }
    var m = /^th\.([a-z]+)$/.exec(key);
    if (m) {
      var lab = lookName(m[1]);
      if (lab) return lab;
    }
    return innerT.call(window.I18N, key, params);
  };

  /* ---- 2. the two names in the language list ---- */
  ['langs', 'list'].forEach(function (k) {
    var arr = window.I18N[k];
    if (!arr) return;
    CODES.forEach(function (c) {
      var there = arr.some(function (e) { return (typeof e === 'string' ? e : e && e.code) === c; });
      if (!there) arr.push(k === 'langs' ? c : META[c]);
    });
  });

  var innerNameOf = window.I18N.nameOf;
  window.I18N.nameOf = function (l) {
    return META[l] ? META[l].name : innerNameOf.call(window.I18N, l);
  };
  var innerDirOf = window.I18N.dirOf;
  window.I18N.dirOf = function (l) {
    return META[l] ? 'rtl' : innerDirOf.call(window.I18N, l);
  };
  var innerMeta = window.I18N.meta;
  window.I18N.meta = function (l) {
    return META[l] || innerMeta.call(window.I18N, l);
  };

  /* ---- 3. the two little icons in the language list ---- */
  var ICON = {
    /* a galabeya: head, wide sleeves, flared hem */
    fl: '<rect x="0" y="0" width="24" height="24" rx="7" fill="#0f7a3d"/>' +
        '<circle cx="12" cy="6.2" r="2.7" fill="#f6f9f1"/>' +
        '<path d="M9.7 9.6h4.6L17.5 19c.2.9-.4 1.6-1.3 1.6H7.8c-.9 0-1.5-.7-1.3-1.6z" fill="#f6f9f1"/>' +
        '<circle cx="8.7" cy="11.1" r="1.5" fill="#f6f9f1"/>' +
        '<circle cx="15.3" cy="11.1" r="1.5" fill="#f6f9f1"/>' +
        '<path d="M8.6 17.4h6.8" stroke="#0f7a3d" stroke-width="1.4" stroke-linecap="round"/>' +
        '<path d="M10.6 9.6 12 11.8l1.4-2.2" fill="none" stroke="#0f7a3d" stroke-width="1.2" stroke-linecap="round"/>',
    /* a Saidi turban: wide dome, a thick wrap band, a peak on top */
    sd: '<rect x="0" y="0" width="24" height="24" rx="7" fill="#a3613a"/>' +
        '<path d="M5.2 13.4c0-3.9 3-6.6 6.8-6.6s6.8 2.7 6.8 6.6c0 1.1-.7 1.8-1.9 1.8H7.1c-1.2 0-1.9-.7-1.9-1.8z" fill="#fbf2e2"/>' +
        '<rect x="4.4" y="13.6" width="15.2" height="3.2" rx="1.6" fill="#fbf2e2"/>' +
        '<path d="M6.1 13.2c1.8-1.2 3.8-1.8 5.9-1.8s4.1.6 5.9 1.8" fill="none" stroke="#a3613a" stroke-width="1.2"/>' +
        '<path d="M11.1 7.2 12 4.2l.9 3-.9 1.2z" fill="#fbf2e2"/>' +
        '<path d="M7.1 15.2h9.8" stroke="#a3613a" stroke-width="1.1" stroke-linecap="round"/>'
  };
  var innerFlag = window.I18N.flag;
  window.I18N.flag = function (l) {
    if (META[l]) {
      return '<span style="display:inline-flex;width:20px;height:20px;flex:0 0 auto" aria-hidden="true">' +
        '<svg viewBox="0 0 24 24" width="20" height="20" style="display:block">' + ICON[l] + '</svg></span>';
    }
    return innerFlag.call(window.I18N, l);
  };

  /* ---- 4. picking a dialect: it rides on the Egyptian table ---- */
  var innerSetLang = window.I18N.setLang;
  window.I18N.setLang = function (l) {
    if (isCode(l)) {
      preview = l;
      innerSetLang.call(window.I18N, 'eg');
      return;
    }
    preview = null;
    innerSetLang.call(window.I18N, l);
  };

  /* ---- 5. remember the pick, and bring its look along ---- */
  function applyLook(code) {
    if (!window.Store || !isCode(code)) return;
    var look = LOOK[code];
    if (!look) return;
    innerSet.call(Store, 'boardStyle', look.boardStyle);
    innerSet.call(Store, 'pieceStyle', look.pieceStyle);
    if (window.App && App.applyTheme) App.applyTheme();
  }
  var innerSet = window.Store.set;
  function adoptLang(v) {
    if (isCode(v)) {
      var was = savedDialect();
      innerSet.call(Store, 'lang', 'eg');
      innerSet.call(Store, 'dialect', v);
      if (was !== v) applyLook(v);
      return v;
    }
    innerSet.call(Store, 'dialect', null);
    innerSet.call(Store, 'lang', v);
    return v;
  }
  window.Store.set = function (k, v) {
    if (k === 'lang') return adoptLang(v);
    return innerSet.call(window.Store, k, v);
  };
  var innerPatch = window.Store.patch;
  window.Store.patch = function (obj) {
    if (obj && Object.prototype.hasOwnProperty.call(obj, 'lang')) {
      var v = obj.lang;
      var copy = {};
      for (var k in obj) if (Object.prototype.hasOwnProperty.call(obj, k)) copy[k] = obj[k];
      delete copy.lang;
      var out = innerPatch.call(window.Store, copy);
      adoptLang(v);
      return out;
    }
    return innerPatch.call(window.Store, obj);
  };

  /* ---- 6. the language grid marks the dialect, not the table under it ---- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function langGrid(current, id) {
    var on0 = active() || current;
    return '<div id="' + id + '" style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:10px;width:100%">' +
      I18N.langs.map(function (l) {
        var on = l === on0;
        return '<button type="button" data-lang="' + l + '" style="display:flex;align-items:center;gap:8px;min-width:0;padding:9px 10px;border-radius:12px;cursor:pointer;font:inherit;font-size:13px;font-weight:600;text-align:start;color:var(--text);border:1px solid ' +
          (on ? 'var(--accent)' : 'var(--line-2)') + ';background:' +
          (on ? 'color-mix(in srgb, var(--accent) 16%, var(--panel-2))' : 'var(--panel-2)') + '">' +
          I18N.flag(l) +
          '<span style="min-width:0;overflow:hidden;line-height:1.18">' + esc(I18N.nameOf(l)) + '</span></button>';
      }).join('') + '</div>';
  }
  /* progress.js keeps a star shop and pulls any style it does not know back to
     'classic'.  The four looks that come with the dialects are not for sale, so
     they are marked as owned before that check runs. */
  function ensureOwned() {
    try {
      var u = innerSet ? Store.get('unlocks') : null;
      if (!u || typeof u !== 'object') u = {};
      var changed = false, ids = ['farm', 'saidi', 'galabeya', 'galabeyasd'];
      for (var i = 0; i < ids.length; i++) if (!u[ids[i]]) { u[ids[i]] = true; changed = true; }
      if (changed) innerSet.call(Store, 'unlocks', u);
    } catch (e) {}
  }
  function hookApp() {
    if (!window.App || !App.langGrid) return false;
    ensureOwned();
    if (!App.__dialectTheme) {
      var innerApply = App.applyTheme;
      App.applyTheme = function () {
        ensureOwned();
        return innerApply.apply(App, arguments);
      };
      App.__dialectTheme = true;
    }
    App.langGrid = langGrid;
    /* the two looks join the board and piece lists in the settings */
    ['farm', 'saidi'].forEach(function (t) {
      if (App.boardThemes.indexOf(t) < 0) App.boardThemes.push(t);
    });
    ['galabeya', 'galabeyasd'].forEach(function (t) {
      if (App.pieceThemes.indexOf(t) < 0) App.pieceThemes.push(t);
    });
    return true;
  }

  /* ======================================================================
     the scene behind the page — one small drawing per look, drawn here so
     it can follow the page colours.  No images, no files, no network.
     ====================================================================== */
  function g(x, y, s, inner) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' + inner + '</g>';
  }
  /* --- animals, drawn in a 100x60 box, feet on y=58, facing right --- */
  function cow() {
    return '<ellipse class="fillsoft" cx="46" cy="30" rx="27" ry="14"/>' +
      '<path class="thin" d="M30 42 L28 58 M40 43 L39 58 M58 43 L57 58 M68 42 L70 58"/>' +
      '<ellipse class="fillsoft" cx="80" cy="26" rx="11" ry="8"/>' +
      '<path class="thin" d="M72 20 C 70 12 76 8 80 13"/>' +
      '<path class="thin" d="M86 18 C 90 10 98 11 98 17"/>' +
      '<path class="thin" d="M20 24 C 13 30 12 44 15 54"/>' +
      '<circle class="thin" cx="54" cy="44" r="3.4"/>';
  }
  function buffalo() {
    return '<ellipse class="fillsoft" cx="46" cy="30" rx="30" ry="15"/>' +
      '<path class="fillsoft" d="M40 17 C 44 10 54 10 58 17"/>' +
      '<path class="thin" d="M26 43 L24 58 M38 44 L37 58 M60 44 L59 58 M72 43 L74 58"/>' +
      '<ellipse class="fillsoft" cx="82" cy="34" rx="11" ry="8"/>' +
      '<path class="thin" d="M74 28 C 66 20 74 12 82 18"/>' +
      '<path class="thin" d="M88 26 C 96 16 108 20 106 30"/>' +
      '<path class="thin" d="M16 24 C 9 32 8 44 11 54"/>';
  }
  function goat() {
    return '<ellipse class="fillsoft" cx="44" cy="30" rx="19" ry="11"/>' +
      '<path class="thin" d="M32 40 L30 58 M42 41 L41 58 M54 41 L53 58"/>' +
      '<ellipse class="fillsoft" cx="66" cy="22" rx="8" ry="6"/>' +
      '<path class="thin" d="M62 16 C 58 8 64 4 68 9"/>' +
      '<path class="thin" d="M69 16 C 66 7 73 4 76 10"/>' +
      '<path class="thin" d="M68 27 L68 33"/>' +
      '<path class="thin" d="M25 26 C 19 30 18 38 21 44"/>';
  }
  function sheep() {
    return '<circle class="fillsoft" cx="38" cy="30" r="13"/>' +
      '<circle class="fillsoft" cx="50" cy="26" r="14"/>' +
      '<circle class="fillsoft" cx="62" cy="30" r="13"/>' +
      '<circle class="fillsoft" cx="50" cy="36" r="12"/>' +
      '<ellipse class="fillsoft" cx="74" cy="30" rx="8" ry="6"/>' +
      '<path class="thin" d="M36 42 L34 58 M48 44 L47 58 M60 43 L61 58"/>';
  }
  function palm(x, y, s) {
    var fronds = '', angles = [186, 210, 234, 258, 272, 296, 320, 344];
    var i, a, rad, len, ex, ey;
    for (i = 0; i < angles.length; i++) {
      a = angles[i];
      len = 30 + (i % 3) * 7;
      rad = a * Math.PI / 180;
      ex = Math.cos(rad) * len;
      ey = Math.sin(rad) * len * 0.5;
      fronds += '<path class="thin" d="M0 0 C ' + (ex * 0.3).toFixed(1) + ' ' + (ey * 0.3 - 11).toFixed(1) +
        ' ' + (ex * 0.75).toFixed(1) + ' ' + (ey * 0.8 - 7).toFixed(1) +
        ' ' + ex.toFixed(1) + ' ' + ey.toFixed(1) + '"/>';
    }
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' +
      '<path class="thin" d="M0 0 C -7 -30 -5 -58 0 -84"/>' +
      '<path class="thin" d="M6 0 C 0 -30 1 -56 5 -82"/>' +
      '<g transform="translate(3 -84)">' + fronds + '</g>' +
      '<circle class="thin" cx="1" cy="-78" r="3.2"/>' +
      '<circle class="thin" cx="5" cy="-72" r="2.6"/>' +
      '</g>';
  }
  function wheat(x, y, s) {
    var out = '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">';
    var i;
    for (i = 0; i < 5; i++) {
      var dx = i * 9;
      out += '<path class="thin" d="M' + dx + ' 0 C ' + (dx - 3) + ' -14 ' + (dx + 1) + ' -24 ' + (dx + 3) + ' -32"/>';
      out += '<path class="thin" d="M' + (dx + 3) + ' -32 l -4 -6 M' + (dx + 3) + ' -32 l 4 -6 M' + (dx + 3) + ' -26 l -4 -5 M' + (dx + 3) + ' -26 l 4 -5"/>';
    }
    return out + '</g>';
  }
  function house(x, y, s, dome) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' +
      '<path class="fillsoft" d="M0 0 L0 -62 L96 -62 L96 0 Z"/>' +
      (dome ? '<path class="fillsoft" d="M22 -62 A26 26 0 0 1 74 -62 Z"/>' : '<path class="thin" d="M-10 -62 L48 -94 L106 -62"/>') +
      '<path class="fillsoft" d="M36 0 L36 -30 A12 12 0 0 1 60 -30 L60 0 Z"/>' +
      '<rect class="thin" x="12" y="-50" width="16" height="14"/>' +
      '<rect class="thin" x="68" y="-50" width="16" height="14"/>' +
      '</g>';
  }
  function silo(x, y, s) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' +
      '<path class="fillsoft" d="M0 0 L0 -56 A17 17 0 0 1 34 -56 L34 0 Z"/>' +
      '<path class="thin" d="M0 -40 L34 -40 M0 -22 L34 -22"/>' +
      '</g>';
  }
  function cane(x, y, s) {
    var out = '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">';
    var i;
    for (i = 0; i < 14; i++) {
      var dx = i * 13, h = 62 + (i % 4) * 16;
      out += '<path class="thin" d="M' + dx + ' 0 C ' + (dx + 2) + ' ' + (-h / 2) + ' ' + (dx - 2) + ' ' + (-h * 0.8) + ' ' + (dx + 3) + ' ' + (-h) + '"/>';
      out += '<path class="thin" d="M' + (dx + 1) + ' ' + (-h * 0.62) + ' l 9 -8 M' + (dx + 2) + ' ' + (-h * 0.8) + ' l -8 -9"/>';
    }
    return out + '</g>';
  }

  function farmScene() {
    var s = '<g id="folkFarm">';
    s += '<circle class="thin" cx="800" cy="58" r="30"/>';
    s += '<path class="thin" d="M-20 300 C 110 268 230 292 350 274 C 470 256 560 292 680 272 C 780 256 860 272 920 262"/>';
    s += '<path class="thin" d="M-20 330 C 140 312 260 326 390 310 C 520 294 640 326 920 302"/>';
    s += house(48, 296, 0.78, false);
    s += silo(150, 296, 0.72);
    s += wheat(210, 300, 0.7);
    s += g(300, 246, 0.95, cow());
    s += g(378, 258, 0.66, sheep());
    s += g(430, 252, 0.72, goat());
    s += palm(470, 296, 1.0);
    s += g(560, 244, 0.9, buffalo());
    s += wheat(650, 302, 0.7);
    s += palm(720, 294, 0.8);
    s += g(760, 262, 0.62, sheep());
    s += wheat(40, 400, 1.0);
    s += wheat(250, 412, 1.05);
    s += wheat(600, 406, 0.95);
    s += wheat(820, 414, 1.0);
    s += '<path class="thin" d="M-20 444 C 160 430 360 448 560 434 C 740 422 850 442 920 432"/>';
    return s + '</g>';
  }

  function saidScene() {
    var s = '<g id="folkSaid">';
    s += '<circle class="thin" cx="790" cy="64" r="32"/>';
    var i, rad;
    for (i = 0; i < 8; i++) {
      rad = i * Math.PI / 4;
      s += '<path class="thin" d="M' + (790 + Math.cos(rad) * 44).toFixed(1) + ' ' + (64 + Math.sin(rad) * 44).toFixed(1) +
        ' L' + (790 + Math.cos(rad) * 58).toFixed(1) + ' ' + (64 + Math.sin(rad) * 58).toFixed(1) + '"/>';
    }
    s += '<path class="thin" d="M-20 292 C 130 258 260 296 390 272 C 520 248 640 296 920 264"/>';
    s += '<path class="thin" d="M-20 334 C 150 314 300 340 440 320 C 590 298 740 340 920 314"/>';
    s += house(70, 296, 0.76, true);
    s += cane(190, 300, 0.5);
    s += g(300, 248, 0.95, buffalo());
    s += g(372, 258, 0.68, goat());
    s += g(422, 262, 0.62, sheep());
    s += palm(466, 296, 1.05);
    s += g(540, 250, 0.85, cow());
    s += palm(620, 292, 0.85);
    s += cane(660, 300, 0.55);
    s += g(740, 262, 0.62, goat());
    s += palm(800, 296, 0.72);
    s += wheat(50, 402, 0.95);
    s += cane(420, 436, 0.62);
    s += wheat(840, 408, 1.0);
    s += '<path class="thin" d="M-20 448 C 180 434 400 452 620 438 C 800 426 880 446 920 436"/>';
    return s + '</g>';
  }

  function sceneSvg() {
    return '<svg class="folk-scene" viewBox="0 0 900 460" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">' +
      farmScene() + saidScene() + '</svg>';
  }
  function mountScene() {
    var deco = document.querySelector('.bg-deco');
    if (!deco) {
      deco = document.createElement('div');
      deco.className = 'bg-deco';
      deco.setAttribute('aria-hidden', 'true');
      document.body.insertBefore(deco, document.body.firstChild);
    }
    if (deco.querySelector('.folk-scene')) return;
    var holder = document.createElement('div');
    holder.innerHTML = sceneSvg();
    deco.appendChild(holder.firstChild);
  }

  /* ---- boot ---- */
  function boot() {
    hookApp();
    mountScene();
    /* a saved dialect must come back on the next open */
    try {
      var l = Store.get('lang');
      if (isCode(l)) { innerSet.call(Store, 'lang', 'eg'); innerSet.call(Store, 'dialect', l); }
    } catch (e) {}
  }
  /* the lists must be complete before the first applyTheme, so the looks are
     registered right now (App/Store/I18N are already loaded at this point) */
  hookApp();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  /* the settings grid is drawn again on every visit: keep ours in place */
  if (window.App && App.renderSettings) {
    var innerRender = App.renderSettings;
    App.renderSettings = function () {
      var r = innerRender.apply(App, arguments);
      return r;
    };
  }
  window.DIALECTS = { codes: CODES, active: active, looks: LOOK };
})();
