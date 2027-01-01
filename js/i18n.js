/* Sixteen language entries: Arabic (فصحى), Egyptian Arabic, English (US), English (UK),
   Russian, Turkish, Japanese, Chinese, Korean, Spanish, German, French, Italian,
   Portuguese, Hindi, Indonesian. Every table has the same keys. */
(function () {
  var DICT = {
    ar: {
      'app.name': 'شطرنج',
      'app.tagline': 'العب، تدرّب، واتقدّم مرحلة بمرحلة',
      'nav.home': 'الرئيسية',
      'nav.more': 'المزيد',
      'ts.less': 'أقل',
      'ts.more': 'باقي العلامات',

      'nav.variants': 'أوضاع',
      'nav.club': 'النادي',
      'nav.stages': 'المراحل',
      'nav.training': 'التدريب',
      'nav.settings': 'الإعدادات',
      'common.back': 'رجوع',
      'common.close': 'إغلاق',
      'common.cancel': 'إلغاء',
      'common.ok': 'حسنًا',
      'common.yes': 'نعم',
      'common.no': 'لا',
      'common.loading': 'جارٍ التحميل…',
      'common.saved': 'تم الحفظ',
      'common.start': 'ابدأ',
      'common.next': 'التالي',
      'common.again': 'من جديد',
      'common.copy': 'نسخ',
      'common.copied': 'تم النسخ',
      'common.level': 'المستوى',
      'common.stage': 'المرحلة',
      'common.moves': 'نقلة',
      'common.of': 'من',
      'common.locked': 'مغلق',
      'common.newGame': 'لعبة جديدة',
      'home.greeting': 'أهلًا بك',
      'home.subtitle': 'أكمل من حيث توقفت، أو ابدأ مباراة جديدة.',
      'home.continueStage': 'أكمل المرحلة {n}',
      'home.startStage': 'ابدأ المرحلة {n}',
      'onb.title': 'إعدادات سريعة',
      'onb.sub': 'اختار الشكل والصوت اللي يريحك، وتقدر تغيّر أي حاجة بعدين من الإعدادات.',
      'onb.all': 'كل الأشكال',
      'onb.go': 'تمام، يلا بينا',
      'onb.firstDone': 'دي كانت أول مباراة ليك. نرجع للرئيسية؟',
      'home.continueGame': 'أكمل مباراتك',
      'home.playBot': 'لعب حر',
      'home.playBotDesc': 'اختر مستوى البوت والوقت بنفسك',
      'home.stagesTitle': 'المراحل',
      'home.stagesDesc': 'عشرة آلاف مرحلة متدرجة',
      'home.friendTitle': 'العب مع صاحبك',
      'home.friendDesc': 'بكود — نفس الجهاز أو عبر الإنترنت',
      'home.trainTitle': 'التدريب',
      'home.trainDesc': 'ألغاز كش مات وتكتيكات',
      'home.wins': 'انتصارات',
      'home.losses': 'خسائر',
      'home.draws': 'تعادلات',
      'home.progress': 'تقدمك',
      'home.stagesDone': '{n} مرحلة مكتملة',
      'home.puzzlesDone': '{n} لغز محلول',
      'home.yourLevel': 'مستواك الحالي',
      'level.1': 'سهل جدًا',
      'level.2': 'سهل',
      'level.3': 'متوسط',
      'level.4': 'صعب',
      'level.5': 'صعب جدًا',
      'level.6': 'مستحيل',
      'level.1.desc': 'بوت مبتدئ يلعب بسرعة ويخطئ كثيرًا',
      'level.2.desc': 'يعرف الافتتاحيات البسيطة ويخطئ أحيانًا',
      'level.3.desc': 'يلعب بترتيب ويستغل أخطاءك الواضحة',
      'level.4.desc': 'حساب أعمق، وقلّة أخطاء',
      'level.5.desc': 'قوي جدًا — ركّز في كل نقلة',
      'level.6.desc': 'المحرك بأقصى قوته، بدون أي رجوع',
      'takebacks': 'الرجوع: {n}',
      'open.pickLevel': 'اختر مستوى البوت',
      'open.pickTime': 'اختر وقت المباراة',
      'open.customTime': 'وقت مخصص',
      'open.noClock': 'وقت مفتوح',
      'open.increment': 'زيادة لكل نقلة',
      'open.yourColor': 'لونك',
      'open.white': 'أبيض',
      'open.black': 'أسود',
      'open.randomColor': 'عشوائي',
      'open.start': 'ابدأ المباراة',
      'game.you': 'أنت',
      'game.thinking': 'يفكّر…',
      'game.yourTurn': 'دورك',
      'game.oppTurn': 'دور الخصم',
      'game.undo': 'رجوع نقلة',
      'game.resign': 'استسلام',
      'game.hint': 'تلميح',
      'game.moveList': 'النقلات',
      'game.noMovesYet': 'لم تبدأ النقلات بعد',
      'game.takebacksLeft': 'الرجوع المتاح: {n}',
      'game.takebacksNone': 'لا يوجد رجوع في هذا المستوى',
      'game.check': 'كش',
      'game.choosePiece': 'اختر قطعة الترقية',
      'game.resignConfirm': 'هل تريد الاستسلام؟',
      'game.newGameConfirm': 'هل تريد بدء لعبة جديدة؟ ستفقد المباراة الحالية.',
      'game.flip': 'اقلب اللوحة',
      'game.noUndoLeft': 'انتهى عدد مرات الرجوع في هذا المستوى',
      'game.stageBadge': 'مرحلة {n}',
      'result.win': 'فزت!',
      'result.lose': 'خسرت',
      'result.draw': 'تعادل',
      'result.byCheckmate': 'بالكش مات',
      'result.byStalemate': 'بالجمود (لا نقلات متاحة)',
      'result.byRepetition': 'بتكرار الوضع ثلاث مرات',
      'result.byInsufficient': 'بعدم كفاية القوة',
      'result.byFifty': 'بقاعدة الخمسين نقلة',
      'result.byTimeout': 'بانتهاء الوقت',
      'result.byResign': 'بالاستسلام',
      'result.goalWin': 'الفوز بالمباراة',
      'result.goalDraw': 'التعادل أو الفوز',
      'result.goalMate': 'كش مات في {n} نقلة أو أقل',
      'result.goalReached': 'تم تحقيق الهدف',
      'result.goalFailed': 'لم يتحقق الهدف',
      'result.stageClear': 'أكملت المرحلة {n}',
      'result.stars': 'النجوم',
      'result.nextStage': 'المرحلة التالية',
      'result.replay': 'أعد المحاولة',
      'result.backToStages': 'إلى المراحل',
      'stages.title': 'المراحل',
      'stages.subtitle': 'عشرة آلاف مرحلة — تتدرج من المبتدئ إلى المستحيل',
      'stages.chapters': 'الفصول',
      'stages.chapter': 'الفصل {n}',
      'stages.chapterRange': 'المراحل {a} – {b}',
      'stages.needPrev': 'أكمل المرحلة السابقة أولًا',
      'stages.continue': 'أكمل من المرحلة {n}',
      'stages.progress': '{n} / {t}',
      'stages.reward': 'الرجوع المتاح: {n} نقلة',
      'stages.goal': 'الهدف',
      'stages.start': 'ابدأ المرحلة',
      'stages.lockedNote': 'أكمل المراحل السابقة لفتح هذا الفصل',
      'stages.starsTotal': 'مجموع النجوم: {n}',
      'train.title': 'التدريب',
      'train.subtitle': 'ألغاز مختارة ومتحقق منها بالمحرك',
      'train.mate1': 'كش مات في نقلة',
      'train.mate2': 'كش مات في نقلتين',
      'train.mate3': 'كش مات في ثلاث نقلات',
      'train.yourMove': 'دورك — جد الحل',
      'train.correct': 'إجابة صحيحة!',
      'train.wrong': 'ليست الأفضل — جرّب مرة أخرى',
      'train.hint': 'تلميح',
      'train.solution': 'الحل',
      'train.next': 'اللغز التالي',
      'train.solved': '{n} / {t} محلول',
      'train.allSolved': 'أتممت هذا القسم',
      'train.showSolution': 'اعرض الحل',
      'train.backToList': 'إلى قائمة الألغاز',
      'settings.title': 'الإعدادات',
      'settings.language': 'اللغة',
      'settings.theme': 'المظهر',
      'settings.light': 'فاتح',
      'settings.dark': 'داكن',
      'settings.sound': 'الصوت',
      'settings.volume': 'مستوى الصوت',
      'settings.sfx': 'المؤثرات الصوتية',
      'settings.sfxVolume': 'مستوى المؤثرات',
      'settings.voiceVolume': 'مستوى صوت الحكم',
      'settings.music': 'الموسيقى الخلفية',
      'settings.musicHint': 'تعمل بهدوء أثناء اللعب، وتتوقف إذا كان التاب مغلقًا أو الصوت مكتومًا',
      'settings.musicVolume': 'مستوى الموسيقى',
      'settings.muteAll': 'كتم كل الصوت',
      'settings.mute': 'كتم',
      'settings.unmute': 'إلغاء الكتم',
      'settings.soundTest': 'جرّب الأصوات',
      'settings.soundTestHint': 'اضغط على أي صوت لتسمعه',
      'music.off': 'بدون موسيقى',
      'music.calm': 'هادية',
      'music.focus': 'تركيز',
      'music.epic': 'حماسية',
      'music.oriental': 'شرقية',
      'music.title': 'الموسيقى',
      'music.hint': 'اختر اللحن الذي يعجبك، واضغط «اسمع» لتسمعه أولًا قبل أن تختاره.',
      'music.listen': 'اسمع',
      'music.stopListen': 'إيقاف',
      'music.nowOff': 'الموسيقى متوقفة',
      'music.nowPlaying': 'تُعزف الآن: {name}',
      'music.previewing': 'تسمع الآن: {name} (معاينة)',
      'music.deep': 'حزينة',
      'music.rush': 'سريعة',
      'music.night': 'ليل',
      'music.m.calm': 'بيانو هادئ وبطيء',
      'music.m.focus': 'نبض ثابت يساعدك على التركيز',
      'music.m.epic': 'أوركسترا ملحمية واسعة',
      'music.m.oriental': 'عود ودرابوكة على مقام حجاز',
      'music.m.deep': 'حزينة وعميقة، بلا إيقاع',
      'music.m.rush': 'سريعة ومندفعة',
      'music.m.night': 'ليل هادئ بلمسة جاز',
      'sfx.move': 'نقلة',
      'sfx.capture': 'أكل',
      'sfx.check': 'كش',
      'sfx.castle': 'تبييت',
      'sfx.promote': 'ترقية',
      'sfx.win': 'فوز',
      'sfx.lose': 'خسارة',
      'sfx.click': 'ضغط زرار',
      'set.haptics': 'الاهتزاز',
      'set.hapticsHint': 'اهتزاز خفيف مع النقلات — على الموبايل فقط',
      'keys.title': 'اختصارات الكيبورد',
      'keys.hint': 'على الكمبيوتر، داخل صفحة اللعب',
      'keys.nav': 'التنقل بين النقلات',
      'keys.undo': 'رجوع نقلة',
      'keys.flip': 'قلب اللوحة',
      'keys.newGame': 'ماتش جديد',
      'keys.esc': 'إغلاق النافذة أو الخروج من المعاينة',
      'keys.newConfirm': 'الماتش الحالي هيتقفل ونبدأ من جديد. تمام؟',
      'stats.title': 'الإحصائيات',
      'stats.subtitle': 'كل ماتشاتك المحفوظة، محسوبة من سجلك',
      'stats.games': 'عدد الماتشات',
      'stats.winRate': 'نسبة الفوز',
      'stats.white': 'فوز بالأبيض',
      'stats.black': 'فوز بالأسود',
      'stats.avgLength': 'متوسط طول الماتش',
      'stats.opening': 'أكثر افتتاحية تلعبها',
      'stats.streak': 'انتصارات متتالية',
      'stats.empty': 'لسه مفيش ماتشات محفوظة',
      'daily.title': 'تمرين اليوم',
      'daily.subtitle': 'لغز واحد كل يوم — نفسه للجميع',
      'daily.streakText': '{n} يوم متتالي',
      'daily.done': 'خلصت تمرين النهاردة',
      'daily.start': 'ابدأ تمرين النهاردة',
      'daily.solvedToast': 'تمرين النهاردة خلص ✓',
      'hist.pgn': 'نزّل الماتش PGN',
      'hist.pgnDone': 'ملف PGN نزل',
      'set.themeMode': 'الوضع',
      'set.modeAuto': 'تلقائي',
      'set.modeHint': 'التلقائي بيتبع إعداد الجهاز (فاتح/غامق)',
      'set.randomTheme': 'تغيير الشكل تلقائيًا',
      'rand.off': 'مقفول',
      'rand.2m': 'كل دقيقتين',
      'rand.3m': 'كل ٣ دقايق',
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
      'settings.defaultLevelHint': 'يُستخدم في اللعب الحر',
      'settings.coords': 'إظهار إحداثيات اللوحة',
      'settings.resetProgress': 'مسح التقدم',
      'settings.resetConfirm': 'سيتم مسح كل المراحل والألغاز المحفوظة. هل أنت متأكد؟',
      'settings.about': 'حول الموقع',
      'settings.aboutBody': 'موقع شطرنج للعب ضد بوتات بمستويات مختلفة، مع مراحل وتدريب. يعمل بالكامل داخل المتصفح، ويُحفظ تقدمك على جهازك.',
      'settings.credits': 'المحرك: Stockfish (GPLv3) — قطع الشطرنج: Cburnett (CC BY-SA 3.0)',
      'settings.version': 'الإصدار 1.0',
      'settings.reset': 'تم مسح التقدم',
      'friend.title': 'العب مع صاحبك',
      'friend.subtitle': 'أنشئ كودًا وأرسله لصاحبك، أو أدخل الكود الذي أرسله لك.',
      'friend.create': 'إنشاء كود',
      'friend.join': 'الانضمام بكود',
      'friend.code': 'الكود',
      'friend.waiting': 'بانتظار انضمام صاحبك…',
      'friend.connected': 'تم الاتصال',
      'friend.enterCode': 'أدخل الكود',
      'friend.needNet': 'اللعب مع صاحبك عن بعد يحتاج اتصالًا بالإنترنت.',
      'friend.fail': 'تعذّر الاتصال. تأكد من الكود وأن الاتصال يعمل.',
      'friend.timeout': 'مفيش رد من صاحبك. اتأكد إن الكود صح وإن النت شغال، وجرب تاني.',
      'points.title': 'نقاطك',
      'points.gift': 'ابعت نقاط',
      'points.giftAmount': 'كام نقطة تبعت؟',
      'points.giftSent': 'بعتت {n} نقطة لصاحبك',
      'points.giftGot': 'وصلتك {n} نقطة من صاحبك',
      'points.notEnough': 'نقاطك مش كفاية',
      'friend.retry': 'حاول تاني',
      'friend.local': 'على نفس الجهاز',
      'friend.localDesc': 'العبا بالتناوب على هذا الجهاز بدون كود',
      'friend.startLocal': 'ابدأ اللعب المحلي',
      'friend.shareCode': 'أرسل هذا الكود لصاحبك',
      'first.welcome': 'أهلًا بك في موقع الشطرنج',
      'first.subtitle': 'اختر لغة الموقع. يمكنك تغييرها لاحقًا من الإعدادات.',
      'first.go': 'ابدأ اللعب',
      'online.online': '{n} لاعب متصل الآن',
      'online.visitors': '{n} زيارة',
      'online.offline': 'غير متصل',
      'footer.made': 'إعداد Shab7maser',
      'footer.ask': 'عندك اقتراح أو ملاحظة؟ أو حابب تدعم المشروع؟ كلمني على أي منصة من دول.',
      'footer.contact': 'تواصل ودعم',
      'toast.engineLoading': 'جارٍ تحميل المحرك…',
      'toast.engineReady': 'المحرك جاهز',
      'toast.progressReset': 'تم مسح التقدم',
      'toast.codeCopied': 'تم نسخ الكود',
      'set.siteTheme': 'ثيم الموقع',
      'set.quality': 'الجودة',
      'set.boardLight': 'إضاءة الرقعة',
      'qual.high': 'عالية', 'qual.med': 'متوسطة', 'qual.low': 'منخفضة',
      'light.calm': 'هادي', 'light.normal': 'عادي', 'light.bright': 'ساطع', 'light.golden': 'وقت الغروب',
      'set.boardStyle': 'شكل الرقعة',
      'set.pieceStyle': 'شكل القطع',
      'th.retro': 'رترو PS1',
      'th.dark': 'داكن',
      'th.light': 'فاتح',
      'set.save': 'حفظ',
      'set.themeHint': 'الشكل بيتطبق على طول وبيتحفظ لوحده — مش محتاج تدوس حفظ.',
      'set.logo': 'اللوجو',
      'set.logoHint': 'اختار شكل اللوجو — بيتغيّر على طول في الهيدر وأيقونة التاب، وبيتحفظ لوحده.',
      'set.theme2': 'ثيم الرقعة والقطع',
      'th.classic': 'كلاسيك',
      'th.flat': 'مسطح',
      'th.outline': 'محدد',
      'th.soft': 'ثلاثي الأبعاد',
      'th.stone': 'حجري',
      'th.glass': 'زجاج',
      'th.wood': 'خشب',
      'th.metal': 'معدن',
      'th.water': 'ماء',
      'th.ice': 'جليد',
      'th.fire': 'نار',
      'th.desert': 'صحراء',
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
      'hist.title': 'سجل المباريات',
      'hist.subtitle': 'كل مباراة خلصتها محفوظة هنا، الأحدث الأول',
      'hist.empty': 'لسه مفيش مباريات محفوظة — العب أول مباراة',
      'hist.clear': 'مسح السجل',
      'hist.clearConfirm': 'هتمسح كل المباريات المحفوظة. متأكد؟',
      'hist.win': 'فوز',
      'hist.lose': 'خسارة',
      'hist.draw': 'تعادل',
      'hist.pgnAll': 'نزّل الكل PGN',
      'hist.pgnAllDone': 'كل المباريات في ملف واحد',
      'hist.import': 'استورد PGN',
      'hist.importHint': 'اختر ملف PGN من جهازك — ملفات lichess وchess.com تُقرأ كما هي.',
      'hist.importDone': 'أُضيفت {n} مباراة إلى السجل',
      'hist.importNone': 'لا توجد مباريات مقروءة في هذا الملف',
      'hist.importError': 'تعذّر قراءة الملف',
      'hist.imported': 'مباراة مستوردة',
      'settings.inc': 'الزيادة بعد كل نقلة',
      'settings.incOff': 'بلا زيادة',
      'settings.incHint': 'تُضاف إلى الساعة بعد كل نقلة في المباريات الموقوتة: البوت والمراحل ولعب الأصحاب. مثال: 5+3 يعني خمس دقائق وثلاث ثوانٍ بعد كل نقلة.',
      'time.sec': 'ث',
      'an.title': 'تحليل المباراة',
      'an.open': 'تحليل المباراة',
      'an.starting': 'بيبدأ التحليل…',
      'an.loading': 'بيحمّل المحرك…',
      'an.working': 'بيحلل النقلة {n} من {t}',
      'an.done': 'التحليل خلص',
      'an.failed': 'التحليل وقف — المحرك مش متاح',
      'an.bestWas': 'الأفضل كان',
      'an.v.best': 'أفضل',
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
      'time.custom': 'مخصص',
      'time.open': 'وقت مفتوح',
      'stage.timeMode': 'وقت المراحل',
      'stage.timeStage': 'وقت المرحلة',
      'friend.timeTitle': 'وقت المباراة',
      'friend.timeNote': 'الوقت اللي تختاره هو اللي بيمشي على الطرفين',
      'friend.yourColor': 'لونك: {c}',
      'friend.copyLink': 'انسخ لينك الدعوة',
      'friend.linkCopied': 'تم نسخ اللينك — ابعته لصاحبك',
      'friend.disconnected': 'الاتصال قطع',
      'friend.rematch': 'مباراة جديدة',
      'friend.rematchAsked': 'صاحبك بدأ مباراة جديدة',
      'friend.starting': 'بدأنا — بالتوفيق',
      'friend.hostChooses': 'صاحبك هو اللي بيختار الوقت',
      'friend.joinAgain': 'ارجع للصفحة وجرب تاني',
      'fs.enter': 'ملء الشاشة',
      'fs.exit': 'خروج من ملء الشاشة',
      'fs.unsupported': 'المتصفح ده مش بيسمح بملء الشاشة',
      'result.rematch': 'مباراة جديدة',
      'game.onlineNoUndo': 'الرجوع مش متاح في اللعب مع صاحبك',
      'name.ask': 'ما اسمك؟',
      'name.askSub': 'اختياري — تقدر تغيّره بعدين من الإعدادات.',
      'name.label': 'اسمك',
      'name.placeholder': 'اكتب اسمك',
      'home.hello': 'أهلًا يا {name}',
      'friend.opponent': 'الخصم',
      'friend.codeLen': 'الكود ٦ حروف أو أرقام، زي ABC123',
      'friend.badCode': 'مفيش مباراة بالكود ده. تأكد من الكود أو اطلب من صاحبك كودًا جديدًا.',
      'friend.idTaken': 'الكود ده مستخدم دلوقتي — بنجرب كود تاني.',
      'friend.noWebrtc': 'المتصفح ده مش بيدعم اللعب المباشر. جرب Chrome أو Safari.',
      'friend.reconnecting': 'النت قطع — بنحاول نوصل تاني…',
      'friend.oppLeft': 'الخصم خرج من المباراة',
      'friend.oppThinking': 'الخصم بيفكر…',
      'friend.netYou': 'النت عندك واقف',
      'friend.giveUp': 'مقدرناش نوصل تاني. المباراة محفوظة عندك.',
      'friend.liveTitle': 'عندك مباراة مفتوحة',
      'friend.liveSub': 'مع {n} · {m} نقلة',
      'friend.liveBack': 'ارجع للمباراة',
      'friend.liveEnd': 'اقفل المباراة',
      'friend.leaveQ': 'هتسيب المباراة؟ الخصم هيلاقيها خلصت.',
      'friend.noInc': 'بدون زيادة',
      'friend.incTitle': 'الزيادة لكل نقلة',
      'friend.back': 'رجوع',
    },

    en: {
      'app.name': 'Chess',
      'app.tagline': 'Play, train, and climb stage by stage',
      'nav.home': 'Home',
      'nav.more': 'More',
      'ts.less': 'Show less',
      'ts.more': 'More marks',

      'nav.variants': 'Variants',
      'nav.club': 'Club',
      'nav.stages': 'Stages',
      'nav.training': 'Training',
      'nav.settings': 'Settings',
      'common.back': 'Back',
      'common.close': 'Close',
      'common.cancel': 'Cancel',
      'common.ok': 'OK',
      'common.yes': 'Yes',
      'common.no': 'No',
      'common.loading': 'Loading…',
      'common.saved': 'Saved',
      'common.start': 'Start',
      'common.next': 'Next',
      'common.again': 'Again',
      'common.copy': 'Copy',
      'common.copied': 'Copied',
      'common.level': 'Level',
      'common.stage': 'Stage',
      'common.moves': 'moves',
      'common.of': 'of',
      'common.locked': 'Locked',
      'common.newGame': 'New game',
      'home.greeting': 'Welcome back',
      'home.subtitle': 'Pick up where you left off, or start a new match.',
      'home.continueStage': 'Continue stage {n}',
      'home.startStage': 'Start stage {n}',
      'onb.title': 'Quick setup',
      'onb.sub': 'Pick the look and the sound you like. You can change everything later in Settings.',
      'onb.all': 'All styles',
      'onb.go': 'All set, let\'s go',
      'onb.firstDone': 'That was your first match. Back to home?',
      'home.continueGame': 'Resume your game',
      'home.playBot': 'Quick play',
      'home.playBotDesc': 'Choose the bot level and clock yourself',
      'home.stagesTitle': 'Stages',
      'home.stagesDesc': 'Ten thousand stages, step by step',
      'home.friendTitle': 'Play a friend',
      'home.friendDesc': 'By code — same device or online',
      'home.trainTitle': 'Training',
      'home.trainDesc': 'Checkmate puzzles and tactics',
      'home.wins': 'Wins',
      'home.losses': 'Losses',
      'home.draws': 'Draws',
      'home.progress': 'Your progress',
      'home.stagesDone': '{n} stages cleared',
      'home.puzzlesDone': '{n} puzzles solved',
      'home.yourLevel': 'Current level',
      'level.1': 'Very easy',
      'level.2': 'Easy',
      'level.3': 'Intermediate',
      'level.4': 'Hard',
      'level.5': 'Very hard',
      'level.6': 'Impossible',
      'level.1.desc': 'A beginner bot that plays fast and blunders a lot',
      'level.2.desc': 'Knows simple openings, slips sometimes',
      'level.3.desc': 'Plays sensibly and punishes clear mistakes',
      'level.4.desc': 'Deeper calculation, few mistakes',
      'level.5.desc': 'Very strong — stay sharp every move',
      'level.6.desc': 'The engine at full strength, no takebacks',
      'takebacks': 'Takebacks: {n}',
      'open.pickLevel': 'Choose the bot level',
      'open.pickTime': 'Choose the clock',
      'open.customTime': 'Custom time',
      'open.noClock': 'Open time',
      'open.increment': 'Increment per move',
      'open.yourColor': 'Your colour',
      'open.white': 'White',
      'open.black': 'Black',
      'open.randomColor': 'Random',
      'open.start': 'Start match',
      'game.you': 'You',
      'game.thinking': 'Thinking…',
      'game.yourTurn': 'Your move',
      'game.oppTurn': 'Opponent to move',
      'game.undo': 'Take back',
      'game.resign': 'Resign',
      'game.hint': 'Hint',
      'game.moveList': 'Moves',
      'game.noMovesYet': 'No moves yet',
      'game.takebacksLeft': 'Takebacks left: {n}',
      'game.takebacksNone': 'No takebacks at this level',
      'game.check': 'Check',
      'game.choosePiece': 'Choose promotion piece',
      'game.resignConfirm': 'Resign this game?',
      'game.newGameConfirm': 'Start a new game? The current one will be lost.',
      'game.flip': 'Flip board',
      'game.noUndoLeft': 'No takebacks left at this level',
      'game.stageBadge': 'Stage {n}',
      'result.win': 'You win!',
      'result.lose': 'You lost',
      'result.draw': 'Draw',
      'result.byCheckmate': 'by checkmate',
      'result.byStalemate': 'by stalemate',
      'result.byRepetition': 'by threefold repetition',
      'result.byInsufficient': 'by insufficient material',
      'result.byFifty': 'by the fifty-move rule',
      'result.byTimeout': 'on time',
      'result.byResign': 'by resignation',
      'result.goalWin': 'Win the game',
      'result.goalDraw': 'Draw or win',
      'result.goalMate': 'Checkmate in {n} moves or fewer',
      'result.goalReached': 'Goal reached',
      'result.goalFailed': 'Goal not reached',
      'result.stageClear': 'Stage {n} cleared',
      'result.stars': 'Stars',
      'result.nextStage': 'Next stage',
      'result.replay': 'Try again',
      'result.backToStages': 'Back to stages',
      'stages.title': 'Stages',
      'stages.subtitle': 'Ten thousand stages, from beginner to impossible',
      'stages.chapters': 'Chapters',
      'stages.chapter': 'Chapter {n}',
      'stages.chapterRange': 'Stages {a} – {b}',
      'stages.needPrev': 'Clear the previous stage first',
      'stages.continue': 'Continue from stage {n}',
      'stages.progress': '{n} / {t}',
      'stages.reward': 'Takebacks: {n}',
      'stages.goal': 'Goal',
      'stages.start': 'Start stage',
      'stages.lockedNote': 'Clear earlier stages to unlock this chapter',
      'stages.starsTotal': 'Stars total: {n}',
      'train.title': 'Training',
      'train.subtitle': 'Hand-picked puzzles, checked by the engine',
      'train.mate1': 'Mate in 1',
      'train.mate2': 'Mate in 2',
      'train.mate3': 'Mate in 3',
      'train.yourMove': 'Your move — find the win',
      'train.correct': 'Correct!',
      'train.wrong': 'Not the best — try again',
      'train.hint': 'Hint',
      'train.solution': 'Solution',
      'train.next': 'Next puzzle',
      'train.solved': '{n} / {t} solved',
      'train.allSolved': 'Section complete',
      'train.showSolution': 'Show solution',
      'train.backToList': 'Back to puzzles',
      'settings.title': 'Settings',
      'settings.language': 'Language',
      'settings.theme': 'Theme',
      'settings.light': 'Light',
      'settings.dark': 'Dark',
      'settings.sound': 'Sound',
      'settings.volume': 'Volume',
      'settings.sfx': 'Sound effects',
      'settings.sfxVolume': 'Effects volume',
      'settings.voiceVolume': 'Verdict voice volume',
      'settings.music': 'Background music',
      'settings.musicHint': 'Plays quietly under the game and stops when the tab is closed or the sound is muted',
      'settings.musicVolume': 'Music volume',
      'settings.muteAll': 'Mute all sound',
      'settings.mute': 'Mute',
      'settings.unmute': 'Unmute',
      'settings.soundTest': 'Test the sounds',
      'settings.soundTestHint': 'Tap a sound to hear it',
      'music.off': 'No music',
      'music.calm': 'Calm',
      'music.focus': 'Focus',
      'music.epic': 'Epic',
      'music.oriental': 'Oriental',
      'music.title': 'Music',
      'music.hint': 'Pick the track you like. Tap Listen to hear it first, then choose it.',
      'music.listen': 'Listen',
      'music.stopListen': 'Stop',
      'music.nowOff': 'Music is off',
      'music.nowPlaying': 'Now playing: {name}',
      'music.previewing': 'Listening: {name} (preview)',
      'music.deep': 'Sad',
      'music.rush': 'Fast',
      'music.night': 'Night',
      'music.m.calm': 'Slow, warm piano',
      'music.m.focus': 'A steady pulse to keep you on task',
      'music.m.epic': 'Wide orchestral build',
      'music.m.oriental': 'Oud and darbuka in hijaz',
      'music.m.deep': 'Deep and sad, no drums',
      'music.m.rush': 'Fast and driving',
      'music.m.night': 'Mellow late-night jazz',
      'sfx.move': 'Move',
      'sfx.capture': 'Capture',
      'sfx.check': 'Check',
      'sfx.castle': 'Castle',
      'sfx.promote': 'Promotion',
      'sfx.win': 'Win',
      'sfx.lose': 'Loss',
      'sfx.click': 'Button',
      'set.haptics': 'Vibration',
      'set.hapticsHint': 'A short buzz on moves — phones only',
      'keys.title': 'Keyboard shortcuts',
      'keys.hint': 'On a computer, inside a game',
      'keys.nav': 'Step through the moves',
      'keys.undo': 'Undo a move',
      'keys.flip': 'Flip the board',
      'keys.newGame': 'New game',
      'keys.esc': 'Close a dialog or leave the preview',
      'keys.newConfirm': 'This game will be closed and a new one started. Sure?',
      'stats.title': 'Statistics',
      'stats.subtitle': 'Everything here is worked out from your saved games',
      'stats.games': 'Games',
      'stats.winRate': 'Win rate',
      'stats.white': 'Wins as white',
      'stats.black': 'Wins as black',
      'stats.avgLength': 'Average game length',
      'stats.opening': 'Most played opening',
      'stats.streak': 'Winning streak',
      'stats.empty': 'No saved games yet',
      'daily.title': 'Today\'s exercise',
      'daily.subtitle': 'One puzzle a day, the same for everyone',
      'daily.streakText': '{n}-day streak',
      'daily.done': 'Today\'s exercise is done',
      'daily.start': 'Start today\'s exercise',
      'daily.solvedToast': 'Today\'s exercise is done ✓',
      'hist.pgn': 'Download this game as PGN',
      'hist.pgnDone': 'PGN file downloaded',
      'set.themeMode': 'Mode',
      'set.modeAuto': 'Auto',
      'set.modeHint': 'Auto follows your device setting (light or dark)',
      'set.randomTheme': 'Change the look automatically',
      'rand.off': 'Off',
      'rand.2m': 'Every 2 minutes',
      'rand.3m': 'Every 3 minutes',
      'rand.match': 'Every game',
      'rand.2match': 'Every 2 games',
      'set.randomThemeHint': 'Changes the site, the board and the pieces together',
      'bot.1.name': 'Pippa',
      'bot.2.name': 'Sami',
      'bot.3.name': 'Nadia',
      'bot.4.name': 'Viktor',
      'bot.5.name': 'Rashid',
      'bot.6.name': 'Zara',
      'settings.defaultLevel': 'Default bot level',
      'settings.defaultLevelHint': 'Used in quick play',
      'settings.coords': 'Show board coordinates',
      'settings.resetProgress': 'Reset progress',
      'settings.resetConfirm': 'This clears every saved stage and puzzle. Are you sure?',
      'settings.about': 'About',
      'settings.aboutBody': 'A chess site for playing bots at six levels, with stages and training. Everything runs in your browser and your progress is saved on this device.',
      'settings.credits': 'Engine: Stockfish (GPLv3) — piece art: Cburnett (CC BY-SA 3.0)',
      'settings.version': 'Version 1.0',
      'settings.reset': 'Progress cleared',
      'friend.title': 'Play a friend',
      'friend.subtitle': 'Create a code and send it, or enter the code you were given.',
      'friend.create': 'Create a code',
      'friend.join': 'Join with a code',
      'friend.code': 'Code',
      'friend.waiting': 'Waiting for your friend to join…',
      'friend.connected': 'Connected',
      'friend.enterCode': 'Enter the code',
      'friend.needNet': 'Playing a friend online needs an internet connection.',
      'friend.fail': 'Could not connect. Check the code and your connection.',
      'friend.timeout': 'No answer from your friend. Check the code and your connection, then try again.',
      'points.title': 'Your points',
      'points.gift': 'Send points',
      'points.giftAmount': 'How many points?',
      'points.giftSent': 'You sent {n} points',
      'points.giftGot': 'You got {n} points',
      'points.notEnough': 'Not enough points',
      'friend.retry': 'Try again',
      'friend.local': 'On this device',
      'friend.localDesc': 'Take turns on this device, no code needed',
      'friend.startLocal': 'Start local game',
      'friend.shareCode': 'Send this code to your friend',
      'first.welcome': 'Welcome to the chess site',
      'first.subtitle': 'Choose the site language. You can change it later in settings.',
      'first.go': 'Start playing',
      'online.online': '{n} players online',
      'online.visitors': '{n} visits',
      'online.offline': 'Offline',
      'footer.made': 'Made by Shab7maser',
      'footer.ask': 'Have a suggestion or a note? Or want to support the project? Reach me on any of these.',
      'footer.contact': 'Contact & support',
      'toast.engineLoading': 'Loading the engine…',
      'toast.engineReady': 'Engine ready',
      'toast.progressReset': 'Progress cleared',
      'toast.codeCopied': 'Code copied',
      'set.siteTheme': 'Site theme',
      'set.quality': 'Quality',
      'set.boardLight': 'Board light',
      'qual.high': 'High', 'qual.med': 'Medium', 'qual.low': 'Low',
      'light.calm': 'Calm', 'light.normal': 'Normal', 'light.bright': 'Bright', 'light.golden': 'Golden hour',
      'set.boardStyle': 'Board style',
      'set.pieceStyle': 'Piece style',
      'th.retro': 'Retro PS1',
      'th.dark': 'Dark',
      'th.light': 'Light',
      'set.save': 'Save',
      'set.themeHint': 'The look applies and saves right away — no need to press Save.',
      'set.logo': 'Logo',
      'set.logoHint': 'Pick a logo — the header and the tab icon change at once, and the choice is saved for you.',
      'set.theme2': 'Board and pieces theme',
      'th.classic': 'Classic',
      'th.flat': 'Flat',
      'th.outline': 'Outline',
      'th.soft': '3D',
      'th.stone': 'Stone',
      'th.glass': 'Glass',
      'th.wood': 'Wood',
      'th.metal': 'Metal',
      'th.water': 'Water',
      'th.ice': 'Ice',
      'th.fire': 'Fire',
      'th.desert': 'Desert',
      'th.pharaoh': 'Pharaonic',
      'th.islamic': 'Islamic',
      'th.night': 'Night',
      'th.round': 'Round',
      'th.sky': 'Sky',
      'th.line': 'Lines',
      'th.marble': 'Marble',
      'th.carved': 'Carved',
      'th.felt': 'Felt',
      'th.wooddark': 'Dark wood',
      'th.woodlight': 'Light wood',
      'th.marbleblack': 'Black marble',
      'th.neon': 'Neon',
      'th.violet': 'Violet',
      'th.sand': 'Sand',
      'th.pixel': 'Pixel',
      'th.kids': 'Kids',
      'th.modern': 'Modern',
      'nav.history': 'History',
      'hist.title': 'Game history',
      'hist.subtitle': 'Every finished game is saved here, newest first',
      'hist.empty': 'No games saved yet - play one',
      'hist.clear': 'Clear history',
      'hist.clearConfirm': 'This removes every saved game. Sure?',
      'hist.win': 'Win',
      'hist.lose': 'Loss',
      'hist.draw': 'Draw',
      'hist.pgnAll': 'Download all (PGN)',
      'hist.pgnAllDone': 'All games saved in one file',
      'hist.import': 'Import PGN',
      'hist.importHint': 'Pick a PGN file from your device - files from lichess and chess.com read as they are.',
      'hist.importDone': '{n} game(s) added to the history',
      'hist.importNone': 'No readable games in that file',
      'hist.importError': 'Cannot read that file',
      'hist.imported': 'Imported game',
      'settings.inc': 'Increment after each move',
      'settings.incOff': 'No increment',
      'settings.incHint': 'Added to the clock after every move in timed games: bot, stages and friends. Example: 5+3 means five minutes plus three seconds a move.',
      'time.sec': 's',
      'an.title': 'Move analysis',
      'an.open': 'Analyse the game',
      'an.starting': 'Starting the analysis...',
      'an.loading': 'Loading the engine...',
      'an.working': 'Checking move {n} of {t}',
      'an.done': 'Analysis finished',
      'an.failed': 'Analysis stopped - engine unavailable',
      'an.bestWas': 'best was',
      'an.v.best': 'Best',
      'an.v.good': 'Fine',
      'an.v.inaccuracy': 'Inaccuracy',
      'an.v.mistake': 'Mistake',
      'an.v.blunder': 'Blunder',
      '_old_set.pieces': 'Piece style',
      '_old_set.board': 'Board style',
      '_old_set.p.classic': 'Classic',
      '_old_set.p.flat': 'Flat',
      '_old_set.p.outline': 'Outline',
      '_old_set.p.soft': '3D',
      '_old_set.p.stone': 'Stone',
      '_old_set.b.green': 'Green',
      '_old_set.b.wood': 'Wood',
      '_old_set.b.blue': 'Ocean',
      '_old_set.b.gray': 'Marble',
      '_old_set.b.night': 'Night',
      'time.unit': 'min',
      'time.custom': 'Custom',
      'time.open': 'Open time',
      'stage.timeMode': 'Stage clock',
      'stage.timeStage': 'Stage default',
      'friend.timeTitle': 'Match clock',
      'friend.timeNote': 'The clock you pick runs for both players',
      'friend.yourColor': 'You play {c}',
      'friend.copyLink': 'Copy invite link',
      'friend.linkCopied': 'Link copied - send it to your friend',
      'friend.disconnected': 'Connection lost',
      'friend.rematch': 'Rematch',
      'friend.rematchAsked': 'Your friend started a new match',
      'friend.starting': 'Game on - good luck',
      'friend.hostChooses': 'Your friend picks the clock',
      'friend.joinAgain': 'Go back and try again',
      'fs.enter': 'Fullscreen',
      'fs.exit': 'Exit fullscreen',
      'fs.unsupported': 'This browser does not allow fullscreen',
      'result.rematch': 'Rematch',
      'game.onlineNoUndo': 'Undo is not available against a friend',
      'name.ask': 'What should we call you?',
      'name.askSub': 'Optional. You can change it later in settings.',
      'name.label': 'Your name',
      'name.placeholder': 'Type your name',
      'home.hello': 'Hi, {name}',
      'friend.opponent': 'Opponent',
      'friend.codeLen': 'The code is 6 letters or digits, like ABC123',
      'friend.badCode': 'No match with that code. Check it, or ask your friend for a new one.',
      'friend.idTaken': 'That code is taken - trying another one.',
      'friend.noWebrtc': 'This browser cannot play directly. Try Chrome or Safari.',
      'friend.reconnecting': 'Connection lost - trying to get back…',
      'friend.oppLeft': 'Your friend left the match',
      'friend.oppThinking': 'Your friend is thinking…',
      'friend.netYou': 'Your internet is down',
      'friend.giveUp': 'Could not get back. The match is saved on your device.',
      'friend.liveTitle': 'You have an open match',
      'friend.liveSub': 'with {n} · {m} moves',
      'friend.liveBack': 'Back to the match',
      'friend.liveEnd': 'Close the match',
      'friend.leaveQ': 'Leave the match? Your friend will see it as over.',
      'friend.noInc': 'No increment',
      'friend.incTitle': 'Increment per move',
      'friend.back': 'Back',
    },

    eg: {
      'app.name': 'شطرنج',
      'app.tagline': 'العب، اتمرن، واطلع مرحلة ورا مرحلة',
      'nav.home': 'الرئيسية',
      'nav.stages': 'المراحل',
      'nav.training': 'التمرين',
      'nav.settings': 'الإعدادات',
      'common.back': 'رجوع',
      'common.close': 'قفل',
      'common.cancel': 'إلغاء',
      'common.ok': 'تمام',
      'common.yes': 'أيوه',
      'common.no': 'لأ',
      'common.loading': 'بيحمّل…',
      'common.saved': 'اتحفظ',
      'common.start': 'يلا بينا',
      'common.next': 'اللي بعده',
      'common.again': 'تاني',
      'common.copy': 'انسخ',
      'common.copied': 'اتنسخ',
      'common.level': 'المستوى',
      'common.stage': 'المرحلة',
      'common.moves': 'نقلة',
      'common.of': 'من',
      'common.locked': 'مقفول',
      'common.newGame': 'لعبة جديدة',
      'home.greeting': 'نوّرت',
      'home.subtitle': 'كمّل من مكانك، أو ابدأ ماتش جديد.',
      'home.continueStage': 'كمّل المرحلة {n}',
      'home.startStage': 'ابدأ المرحلة {n}',
      'onb.title': 'إعدادات سريعة',
      'onb.sub': 'اختار الشكل والصوت اللي يريحك، وتقدر تغيّر أي حاجة بعدين من الإعدادات.',
      'onb.all': 'كل الأشكال',
      'onb.go': 'تمام، يلا بينا',
      'onb.firstDone': 'دي كانت أول ماتش ليك. نرجع للرئيسية؟',
      'home.continueGame': 'كمّل لعبتك',
      'home.playBot': 'لعب حر',
      'home.playBotDesc': 'اختار مستوى البوت والوقت براحتك',
      'home.stagesTitle': 'المراحل',
      'home.stagesDesc': 'عشرة آلاف مرحلة بالتدريج',
      'home.friendTitle': 'العب مع صاحبك',
      'home.friendDesc': 'بكود — على نفس الجهاز أو أونلاين',
      'home.trainTitle': 'التمرين',
      'home.trainDesc': 'ألغاز كش مات وتكتيك',
      'home.wins': 'كسبت',
      'home.losses': 'خسرت',
      'home.draws': 'تعادل',
      'home.progress': 'تقدمك',
      'home.stagesDone': '{n} مرحلة خلصت',
      'home.puzzlesDone': '{n} لغز محلول',
      'home.yourLevel': 'مستواك دلوقتي',
      'level.1': 'سهل جدًا',
      'level.2': 'سهل',
      'level.3': 'متوسط',
      'level.4': 'صعب',
      'level.5': 'صعب جدًا',
      'level.6': 'مستحيل',
      'level.1.desc': 'بوت مبتدئ بيلعب بسرعة وبيغلط كتير',
      'level.2.desc': 'بيعرف افتتاحيات بسيطة وبيغلط أحيانًا',
      'level.3.desc': 'بيلعب بترتيب وبيستغل غلطاتك الواضحة',
      'level.4.desc': 'بيحسب أعمق وغلطاته قليلة',
      'level.5.desc': 'قوي جدًا — ركّز في كل نقلة',
      'level.6.desc': 'المحرك بأقصى قوته، ومفيش رجوع خالص',
      'takebacks': 'الرجوع: {n}',
      'open.pickLevel': 'اختار مستوى البوت',
      'open.pickTime': 'اختار وقت الماتش',
      'open.customTime': 'وقت على مزاجك',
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
      'game.hint': 'تلميح',
      'game.moveList': 'النقلات',
      'game.noMovesYet': 'لسه مفيش نقلات',
      'game.takebacksLeft': 'الرجوع الفاضل: {n}',
      'game.takebacksNone': 'مفيش رجوع في المستوى ده',
      'game.check': 'كش',
      'game.choosePiece': 'اختار قطعة الترقية',
      'game.resignConfirm': 'عايز تستسلم؟',
      'game.newGameConfirm': 'نبدأ لعبة جديدة؟ اللعبة الحالية هتضيع.',
      'game.flip': 'اقلب اللوحة',
      'game.noUndoLeft': 'خلصت مرات الرجوع في المستوى ده',
      'game.stageBadge': 'مرحلة {n}',
      'result.win': 'كسبت!',
      'result.lose': 'خسرت',
      'result.draw': 'تعادل',
      'result.byCheckmate': 'بالكش مات',
      'result.byStalemate': 'بالجمود (مفيش نقلات)',
      'result.byRepetition': 'بتكرار الوضع تلات مرات',
      'result.byInsufficient': 'مفيش قطع كفاية',
      'result.byFifty': 'بقاعدة الخمسين نقلة',
      'result.byTimeout': 'الوقت خلص',
      'result.byResign': 'بالاستسلام',
      'result.goalWin': 'تكسب الماتش',
      'result.goalDraw': 'تتعادل أو تكسب',
      'result.goalMate': 'كش مات في {n} نقلة أو أقل',
      'result.goalReached': 'الهدف اتحقق',
      'result.goalFailed': 'الهدف ما اتحققش',
      'result.stageClear': 'خلصت المرحلة {n}',
      'result.stars': 'النجوم',
      'result.nextStage': 'المرحلة اللي بعدها',
      'result.replay': 'جرّب تاني',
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
      'train.wrong': 'مش أحسن نقلة — جرّب تاني',
      'train.hint': 'تلميح',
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
      'settings.musicHint': 'بتشتغل هادية وانت بتلعب، وبتقف لو التاب مقفول أو الصوت مكتوم',
      'settings.musicVolume': 'علو الموسيقى',
      'settings.muteAll': 'اكتم كل الصوت',
      'settings.mute': 'اكتم',
      'settings.unmute': 'شغّل الصوت',
      'settings.soundTest': 'جرّب الأصوات',
      'settings.soundTestHint': 'دوس على أي صوت تسمعه',
      'music.off': 'من غير موسيقى',
      'music.calm': 'هادية',
      'music.focus': 'تركيز',
      'music.epic': 'حماسية',
      'music.oriental': 'شرقية',
      'music.title': 'الموسيقى',
      'music.hint': 'اختار اللحن اللي يعجبك، ودوس «اسمع» تسمعه الأول قبل ما تختاره.',
      'music.listen': 'اسمع',
      'music.stopListen': 'قف',
      'music.nowOff': 'الموسيقى مقفولة',
      'music.nowPlaying': 'شغالة دلوقتي: {name}',
      'music.previewing': 'بتسمع دلوقتي: {name} (تجربة)',
      'music.deep': 'حزينة',
      'music.rush': 'سريعة',
      'music.night': 'ليل',
      'music.m.calm': 'بيانو هادي وبطيء',
      'music.m.focus': 'نبض ثابت يساعدك تركز',
      'music.m.epic': 'أوركسترا حماسية وكبيرة',
      'music.m.oriental': 'عود ودرابوكة على مقام حجاز',
      'music.m.deep': 'حزينة وعميقة من غير إيقاع',
      'music.m.rush': 'سريعة ومندفعة',
      'music.m.night': 'ليل هادي بلمسة جاز',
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
      'keys.esc': 'اقفل النافذة أو اخرج من المعاينة',
      'keys.newConfirm': 'الماتش الحالي هيتقفل ونبدأ من الأول. تمام؟',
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
      'daily.title': 'تمرين اليوم',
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
      'friend.subtitle': 'اعمل كود وابعته لصاحبك، أو اكتب الكود اللي جالك.',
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
      'online.online': '{n} لاعب أونلاين دلوقتي',
      'online.visitors': '{n} زيارة',
      'online.offline': 'مش متصل',
      'footer.made': 'إعداد Shab7maser',
      'footer.ask': 'عندك اقتراح أو ملاحظة؟ أو حابب تدعم المشروع؟ كلمني على أي منصة من دول.',
      'footer.contact': 'تواصل ودعم',
      'toast.engineLoading': 'بيحمّل المحرك…',
      'toast.engineReady': 'المحرك جاهز',
      'toast.progressReset': 'التقدم اتمسح',
      'toast.codeCopied': 'الكود اتنسخ',
      'set.siteTheme': 'ثيم الموقع',
      'set.quality': 'الجودة',
      'set.boardLight': 'إضاءة الرقعة',
      'qual.high': 'عالية', 'qual.med': 'متوسطة', 'qual.low': 'منخفضة',
      'light.calm': 'هادي', 'light.normal': 'عادي', 'light.bright': 'ساطع', 'light.golden': 'وقت الغروب',
      'set.boardStyle': 'شكل الرقعة',
      'set.pieceStyle': 'شكل القطع',
      'th.retro': 'رترو PS1',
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
      'hist.importHint': 'اختار ملف PGN من جهازك — ملفات lichess وchess.com بتتقرأ زي ما هي.',
      'hist.importDone': 'اتضافت {n} ماتش للسجل',
      'hist.importNone': 'مفيش ماتشات مفهومة في الملف ده',
      'hist.importError': 'مش قادر أقرا الملف',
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
      'time.custom': 'على مزاجك',
      'time.open': 'وقت مفتوح',
      'stage.timeMode': 'وقت المراحل',
      'stage.timeStage': 'وقت المرحلة',
      'friend.timeTitle': 'وقت الماتش',
      'friend.timeNote': 'الوقت اللي تختاره هو اللي بيمشي على الطرفين',
      'friend.yourColor': 'لونك: {c}',
      'friend.copyLink': 'انسخ لينك الدعوة',
      'friend.linkCopied': 'اللينك اتنسخ — ابعته لصاحبك',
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
      'friend.badCode': 'مفيش مباراة بالكود ده. تأكد من الكود أو اطلب من صاحبك كودًا جديدًا.',
      'friend.idTaken': 'الكود ده مستخدم دلوقتي — بنجرب كود تاني.',
      'friend.noWebrtc': 'المتصفح ده مش بيدعم اللعب المباشر. جرب Chrome أو Safari.',
      'friend.reconnecting': 'النت قطع — بنحاول نوصل تاني…',
      'friend.oppLeft': 'الخصم خرج من المباراة',
      'friend.oppThinking': 'الخصم بيفكر…',
      'friend.netYou': 'النت عندك واقف',
      'friend.giveUp': 'مقدرناش نوصل تاني. المباراة محفوظة عندك.',
      'friend.liveTitle': 'عندك مباراة مفتوحة',
      'friend.liveSub': 'مع {n} · {m} نقلة',
      'friend.liveBack': 'ارجع للمباراة',
      'friend.liveEnd': 'اقفل المباراة',
      'friend.leaveQ': 'هتسيب المباراة؟ الخصم هيلاقيها خلصت.',
      'friend.noInc': 'بدون زيادة',
      'friend.incTitle': 'الزيادة لكل نقلة',
      'friend.back': 'رجوع',
    },

  };

  // the two English variants share one table; 'en' stays as an alias for older saves
  /* الأقسام اللي بتتحمّل مع اللغة نفسها (js/i18n-dict.<code>.js) */
  if (window.I18N_DICT) for (var dk in window.I18N_DICT) { if (!DICT[dk]) DICT[dk] = window.I18N_DICT[dk]; }
  DICT['en-US'] = DICT.en;
  DICT['en-GB'] = DICT.en;

  /* ---- language list: code, native name, English name, direction, flag ---- */
  var LANGS = [
    { code: 'ar',    name: 'عربي فصحى',          english: 'Modern Standard Arabic',   dir: 'rtl', flag: 'ar' },
    { code: 'eg',    name: 'مصري',               english: 'Egyptian Arabic',          dir: 'rtl', flag: 'eg' },
    { code: 'en-US', name: 'English (US)',       english: 'English (United States)',  dir: 'ltr', flag: 'us' },
    { code: 'en-GB', name: 'English (UK)',       english: 'English (United Kingdom)', dir: 'ltr', flag: 'gb' },
    { code: 'ru',    name: 'Русский',            english: 'Russian',                  dir: 'ltr', flag: 'ru' },
    { code: 'tr',    name: 'Türkçe',             english: 'Turkish',                  dir: 'ltr', flag: 'tr' },
    { code: 'ja',    name: '日本語',              english: 'Japanese',                 dir: 'ltr', flag: 'jp' },
    { code: 'zh',    name: '中文',                english: 'Chinese',                  dir: 'ltr', flag: 'cn' },
    { code: 'ko',    name: '한국어',              english: 'Korean',                   dir: 'ltr', flag: 'kr' },
    { code: 'es',    name: 'Español',            english: 'Spanish',                  dir: 'ltr', flag: 'es' },
    { code: 'de',    name: 'Deutsch',            english: 'German',                   dir: 'ltr', flag: 'de' },
    { code: 'fr',    name: 'Français',           english: 'French',                   dir: 'ltr', flag: 'fr' },
    { code: 'it',    name: 'Italiano',           english: 'Italian',                  dir: 'ltr', flag: 'it' },
    { code: 'pt',    name: 'Português',          english: 'Portuguese',               dir: 'ltr', flag: 'pt' },
    { code: 'hi',    name: 'हिन्दी',              english: 'Hindi',                    dir: 'ltr', flag: 'in' },
    { code: 'id',    name: 'Bahasa Indonesia',   english: 'Indonesian',               dir: 'ltr', flag: 'id' }
  ];

  var META = {};
  LANGS.forEach(function (l) { META[l.code] = l; });

  /* ---- flags: small inline SVGs, no emoji, no external images ---- */
  function star(cx, cy, r, fill, rot) {
    var pts = [];
    for (var i = 0; i < 10; i++) {
      var rr = (i % 2 === 0) ? r : r * 0.42;
      var a = (rot == null ? -90 : rot) + i * 36;
      var rad = a * Math.PI / 180;
      pts.push((cx + rr * Math.cos(rad)).toFixed(2) + ',' + (cy + rr * Math.sin(rad)).toFixed(2));
    }
    return '<polygon points="' + pts.join(' ') + '" fill="' + fill + '"/>';
  }
  function hstripes(colors) {
    var h = 16 / colors.length, out = '';
    for (var i = 0; i < colors.length; i++) out += '<rect x="0" y="' + (i * h).toFixed(2) + '" width="24" height="' + (h + 0.05).toFixed(2) + '" fill="' + colors[i] + '"/>';
    return out;
  }
  function vstripes(colors) {
    var w = 24 / colors.length, out = '';
    for (var i = 0; i < colors.length; i++) out += '<rect x="' + (i * w).toFixed(2) + '" y="0" width="' + (w + 0.05).toFixed(2) + '" height="16" fill="' + colors[i] + '"/>';
    return out;
  }

  var FLAGS = {
    eg: function () {
      return hstripes(['#ce1126', '#ffffff', '#111111']) +
        '<path d="M12 6.4l.9 1.1 1.5-.3-.8 1.3.8 1.3-1.5-.3-.9 1.1-.9-1.1-1.5.3.8-1.3-.8-1.3 1.5.3z" fill="#c09300"/>';
    },
    us: function () {
      var out = hstripes(['#ffffff', '#b22234', '#ffffff', '#b22234', '#ffffff', '#b22234', '#ffffff', '#b22234', '#ffffff', '#b22234', '#ffffff', '#b22234', '#ffffff']);
      out += '<rect x="0" y="0" width="10.2" height="8.6" fill="#3c3b6e"/>';
      for (var r = 0; r < 3; r++) for (var c = 0; c < 4; c++) {
        out += '<circle cx="' + (1.4 + c * 2.5 + (r % 2) * 1.1) + '" cy="' + (1.5 + r * 2.5) + '" r="0.5" fill="#ffffff"/>';
      }
      return out;
    },
    gb: function () {
      return '<rect width="24" height="16" fill="#012169"/>' +
        '<path d="M0 0l24 16M24 0L0 16" stroke="#ffffff" stroke-width="3.2"/>' +
        '<path d="M0 0l24 16M24 0L0 16" stroke="#c8102e" stroke-width="1.6"/>' +
        '<rect x="9.4" y="0" width="5.2" height="16" fill="#ffffff"/>' +
        '<rect x="0" y="5.4" width="24" height="5.2" fill="#ffffff"/>' +
        '<rect x="10.5" y="0" width="3" height="16" fill="#c8102e"/>' +
        '<rect x="0" y="6.5" width="24" height="3" fill="#c8102e"/>';
    },
    ru: function () { return hstripes(['#ffffff', '#0039a6', '#d52b1e']); },
    tr: function () {
      return '<rect width="24" height="16" fill="#e30a17"/>' +
        '<circle cx="9.2" cy="8" r="4.3" fill="#ffffff"/>' +
        '<circle cx="10.6" cy="8" r="3.4" fill="#e30a17"/>' +
        star(16.2, 8, 2.3, '#ffffff');
    },
    jp: function () {
      return '<rect width="24" height="16" fill="#ffffff"/><circle cx="12" cy="8" r="4.7" fill="#bc002d"/>';
    },
    cn: function () {
      return '<rect width="24" height="16" fill="#de2910"/>' +
        star(5, 4.6, 3.1, '#ffde00') +
        star(10.4, 2.2, 1, '#ffde00') + star(12.2, 4.4, 1, '#ffde00') +
        star(12.2, 7.2, 1, '#ffde00') + star(10.4, 9.4, 1, '#ffde00');
    },
    kr: function () {
      return '<rect width="24" height="16" fill="#ffffff"/>' +
        '<circle cx="12" cy="8" r="3.7" fill="#0047a0"/>' +
        '<path d="M8.3 8a3.7 3.7 0 0 1 7.4 0z" fill="#cd2e3a"/>' +
        '<g fill="#111111">' +
        '<rect x="2.6" y="2.6" width="4" height="0.7"/><rect x="2.6" y="4" width="4" height="0.7"/>' +
        '<rect x="17.4" y="2.6" width="4" height="0.7"/><rect x="17.4" y="4" width="4" height="0.7"/>' +
        '<rect x="2.6" y="11.3" width="4" height="0.7"/><rect x="2.6" y="12.7" width="4" height="0.7"/>' +
        '<rect x="17.4" y="11.3" width="4" height="0.7"/><rect x="17.4" y="12.7" width="4" height="0.7"/>' +
        '</g>';
    },
    es: function () {
      return '<rect width="24" height="16" fill="#f1bf00"/>' +
        '<rect y="0" width="24" height="4" fill="#aa151b"/>' +
        '<rect y="12" width="24" height="4" fill="#aa151b"/>' +
        '<rect x="5" y="6.2" width="2.6" height="3.6" rx="0.5" fill="#aa151b"/>' +
        '<rect x="5.5" y="7.6" width="1.6" height="0.7" fill="#f1bf00"/>';
    },
    de: function () { return hstripes(['#000000', '#dd0000', '#ffce00']); },
    fr: function () { return vstripes(['#0055a4', '#ffffff', '#ef4135']); },
    it: function () { return vstripes(['#009246', '#ffffff', '#ce2b37']); },
    pt: function () {
      return '<rect width="9.6" height="16" fill="#046a38"/><rect x="9.6" width="14.4" height="16" fill="#da291c"/>' +
        '<circle cx="9.6" cy="8" r="3.1" fill="#ffe600"/>' +
        '<rect x="8.4" y="5.6" width="2.4" height="4.8" rx="0.4" fill="#da291c"/>' +
        '<rect x="8.9" y="6.6" width="1.4" height="2.8" fill="#ffffff"/>';
    },
    in: function () {
      var out = hstripes(['#ff9933', '#ffffff', '#138808']);
      out += '<circle cx="12" cy="8" r="2.1" fill="none" stroke="#000080" stroke-width="0.55"/>';
      out += '<circle cx="12" cy="8" r="0.45" fill="#000080"/>';
      for (var i = 0; i < 8; i++) {
        var a = i * Math.PI / 4;
        out += '<line x1="' + (12 + 0.45 * Math.cos(a)).toFixed(2) + '" y1="' + (8 + 0.45 * Math.sin(a)).toFixed(2) +
          '" x2="' + (12 + 2.1 * Math.cos(a)).toFixed(2) + '" y2="' + (8 + 2.1 * Math.sin(a)).toFixed(2) +
          '" stroke="#000080" stroke-width="0.35"/>';
      }
      return out;
    },
    id: function () { return hstripes(['#ce1126', '#ffffff']); }
  };

  /* flag(code): takes a language code ('en-US', 'ja', ...) or a flag code */
  function flag(code) {
    var m = META[code] || META[norm(code)];
    var key = m ? m.flag : code;
    if (key === 'ar') {
      // Modern Standard Arabic: green circle with the letter ع
      return '<span style="display:inline-flex;width:20px;height:20px;flex:0 0 auto" aria-hidden="true">' +
        '<svg viewBox="0 0 24 24" width="20" height="20" style="display:block">' +
        '<circle cx="12" cy="12" r="11" fill="#0f7a3d"/>' +
        '<text x="12" y="12.6" text-anchor="middle" dominant-baseline="middle" font-size="13" font-weight="700" fill="#ffffff" font-family="system-ui,Segoe UI,Arial,sans-serif">ع</text>' +
        '</svg></span>';
    }
    var draw = FLAGS[key];
    return '<span style="display:inline-flex;width:20px;height:13.3px;border-radius:2.5px;overflow:hidden;flex:0 0 auto;box-shadow:inset 0 0 0 1px rgba(127,127,127,.35)" aria-hidden="true">' +
      '<svg viewBox="0 0 24 16" width="20" height="13.3" style="display:block">' + (draw ? draw() : '') + '</svg></span>';
  }

  var lang = 'ar';

  /* اللغات اللي قاموسها في ملف لوحده: بيتحمّل أول مرة تختارها */
  var DICT_CODES = { ru: 1, tr: 1, ja: 1, zh: 1, ko: 1, es: 1, de: 1, fr: 1, it: 1, pt: 1, hi: 1, id: 1 };
  var DICT_LOADING = {};

  function norm(l) {
    if (l === 'en') return 'en-US';
    if (DICT[l]) return l;
    if (window.I18N_DICT && window.I18N_DICT[l]) { DICT[l] = window.I18N_DICT[l]; return l; }
    if (DICT_CODES[l]) return l;
    return 'ar';
  }

  /* يحمّل قاموس اللغة مرة واحدة، وبعدها بينادي done */
  function ensureDict(code, done) {
    if (DICT[code] || !DICT_CODES[code]) { if (done) done(); return; }
    if (DICT_LOADING[code]) { if (done) DICT_LOADING[code].push(done); return; }
    DICT_LOADING[code] = done ? [done] : [];
    var el = document.createElement('script');
    el.src = scriptBase() + 'i18n-dict.' + code + '.js';
    el.async = true;
    el.onload = el.onerror = function () {
      if (window.I18N_DICT && window.I18N_DICT[code] && !DICT[code]) DICT[code] = window.I18N_DICT[code];
      var list = DICT_LOADING[code] || [];
      DICT_LOADING[code] = null;
      for (var i = 0; i < list.length; i++) { try { list[i](); } catch (e) {} }
    };
    document.head.appendChild(el);
  }

  /* قاموس اللغة ممكن يكون لسه بيتحمّل: بنلمّه أول ما يوصل، مهما كان التوقيت */
  function absorb(code) {
    if (!code || DICT[code]) return DICT[code];
    if (window.I18N_DICT && window.I18N_DICT[code]) DICT[code] = window.I18N_DICT[code];
    return DICT[code];
  }

  function t(key, params) {
    absorb(codeOf(lang));
    var table = DICT[lang] || DICT.ar;
    var s = table[key];
    if (s == null) s = DICT.en[key];
    if (s == null) return key;
    if (params) {
      s = s.replace(/\{(\w+)\}/g, function (m, k) {
        return params[k] != null ? params[k] : m;
      });
    }
    return s;
  }

  function setLang(l) {
    lang = norm(l);
    /* قاموس اللغة مش معانا؟ نجيبه وبعدها نعيد الرسم بالكلام الصح */
    var code = codeOf(lang);
    if (DICT_CODES[code] && !DICT[code]) {
      ensureDict(code, function () {
        if (window.App && App.render && !ARABIC_LANGS[lang]) { try { App.render(); } catch (e) {} }
      });
    }
    var m = META[lang];
    document.documentElement.lang = lang;
    /* اللهجات (فلاحي/صعيدي/لبناني/سوري/مغربي/سعودي/كويتي/أردني) مش في LANGS،
       فكانت بتاخد ltr والتخطيط بيتقلب — كل لغة بحروف عربية تبقى rtl */
    document.documentElement.dir = (m && m.dir) || (ARABIC_LANGS[lang] ? 'rtl' : 'ltr');
    PHRASES = null;
    builtFor = null;
    PATS = null;
    patsFor = null;
    SAY_MEMO = {};
    memoCount = 0;
    if (!ARABIC_LANGS[lang]) {
      ensurePhrases(codeOf(lang), function () {
        PHRASES = null;
        builtFor = null;
        PATS = null;
        patsFor = null;
        SAY_MEMO = {};   /* الجدول وصل بعد كده: أي إجابة قديمة اتخزنت بتبقى غلط */
        memoCount = 0;
        if (document.body) localize(document.body);
        if (document.readyState !== 'loading') watch();
        else document.addEventListener('DOMContentLoaded', function () { localize(document.body); watch(); });
      });
    }
  }


  /* ---------- source-text tables: the whole page switches language ----------
     js/i18n-phrases.<lang>.js carries one table per language, keyed by the Arabic
     text a feature prints (anything variable turned into {0}, {1} ... placeholders),
     and is fetched only when that language is picked. localize()
     swaps those strings in place, so text that a feature builds on its own
     switches with the rest of the site instead of staying Arabic. */
  var PHRASES = null, builtFor = null;
  var ARABIC_LANGS = { ar: 1, eg: 1, fl: 1, sd: 1, lb: 1, sy: 1, ma: 1, sa: 1, kw: 1, jo: 1 };
  var AR_TEXT = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/;
  var PROPER = { 'عربي فصحى': 1, 'مصري': 1, 'لبناني': 1, 'سوري': 1, 'مغربي': 1, 'سعودي': 1, 'كويتي': 1, 'أردني': 1, 'فلاحي': 1, 'صعيدي': 1 };
  var SKIP_TAGS = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, NOSCRIPT: 1, SVG: 1 };
  var ATTRS = ['title', 'aria-label', 'placeholder', 'alt', 'value'];

  function codeOf(l) {
    return (l === 'en-US' || l === 'en-GB') ? 'en' : l;
  }

  function phraseTable() {
    if (builtFor === lang && PHRASES) return PHRASES;
    PHRASES = {};
    builtFor = lang;
    var code = codeOf(lang);
    var raw = window.I18N_PHRASES && window.I18N_PHRASES[code];
    if (raw && raw.k && raw.v) {
      for (var i = 0; i < raw.k.length; i++) {
        if (raw.v[i] != null) PHRASES[raw.k[i]] = raw.v[i];
      }
    }
    /* non-Arabic languages borrow the English table for anything their own
       table is missing, so no Arabic is ever left behind on screen */
    var en = window.I18N_PHRASES && window.I18N_PHRASES.en;
    if (en && en.k && en.v && !ARABIC_LANGS[code] && code !== 'en') {
      for (var j = 0; j < en.k.length; j++) {
        if (en.v[j] != null && PHRASES[en.k[j]] == null) PHRASES[en.k[j]] = en.v[j];
      }
    }
    return PHRASES;
  }

  /* one small file per language, fetched the first time that language is picked;
     Arabic is the source text and never fetches anything */
  var LOADING = {};

  function scriptBase() {
    var el = document.querySelector('script[src*="js/i18n.js"]');
    var src = el ? el.getAttribute('src') : 'js/i18n.js';
    return src.replace(/i18n\.js.*$/, '');
  }

  function ensurePhrases(code, done) {
    if (ARABIC_LANGS[code]) { if (done) done(); return; }
    if (window.I18N_PHRASES && window.I18N_PHRASES[code]) { if (done) done(); return; }
    if (LOADING[code]) { if (done) LOADING[code].push(done); return; }
    LOADING[code] = done ? [done] : [];
    var el = document.createElement('script');
    el.src = scriptBase() + 'i18n-phrases.' + code + '.js';
    el.async = true;
    el.onload = el.onerror = function () {
      var list = LOADING[code] || [];
      LOADING[code] = null;
      for (var i = 0; i < list.length; i++) { try { list[i](); } catch (e) {} }
    };
    document.head.appendChild(el);
  }

  function hasTable() {
    var t = phraseTable();
    for (var k in t) { if (Object.prototype.hasOwnProperty.call(t, k)) return true; }
    return false;
  }

  function plain(t) { return t.replace(/\s+/g, ' ').trim(); }

  /* arabic-indic digits read as ordinary digits, so "٧ أيام" and "7 أيام" are one key */
  function digits(s) {
    return s.replace(/[\u0660-\u0669]/g, function (d) { return String(d.charCodeAt(0) - 0x0660); })
            .replace(/[\u06F0-\u06F9]/g, function (d) { return String(d.charCodeAt(0) - 0x06F0); });
  }

  /* the text with every number replaced by a placeholder, plus the numbers themselves */
  function shape(t) {
    var nums = [];
    var key = digits(t).replace(/\d+(?:[.,:\/]\d+)*/g, function (m) {
      nums.push(m);
      return '{' + (nums.length - 1) + '}';
    });
    return { key: key, nums: nums };
  }

  /* patterns carry {0}, {1} ... where a feature prints something of its own;
     they are bucketed by first letter so a page full of text stays cheap */
  var PATS = null, patsFor = null;

  function patterns() {
    if (patsFor === lang && PATS) return PATS;
    patsFor = lang;
    PATS = {};
    var tab = phraseTable();
    for (var k in tab) {
      if (k.indexOf('{') < 0) continue;
      /* مفتاح قصير أوي (زي «م{0}» للعداد) بيعمل مطابقة غلط على أي جملة بتبدأ
         بنفس الحرف، فبيحوّل أول حرف عربي لحرف لاتيني. نتجاهله. */
      if (k.replace(/\{\d+\}/g, '').length < 2) continue;
      var parts = k.split(/\{\d+\}/);
      var re = '';
      for (var i = 0; i < parts.length; i++) {
        if (i) re += '(.+?)';
        re += parts[i].replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      }
      var bucket = PATS[k.charAt(0)] || (PATS[k.charAt(0)] = []);
      try { bucket.push([new RegExp('^' + re + '$'), tab[k]]); } catch (e) {}
    }
    return PATS;
  }

  function fill(tpl, groups) {
    return tpl.replace(/\{(\d+)\}/g, function (m, i) {
      var g = groups[+i];
      return g != null ? g : m;
    });
  }

  var SAY_MEMO = {}, memoCount = 0;
  function say(t) {
    if (Object.prototype.hasOwnProperty.call(SAY_MEMO, t)) return SAY_MEMO[t];
    var _r = sayRaw(t);
    if (memoCount < 40000) { SAY_MEMO[t] = _r; memoCount++; }
    return _r;
  }

  function sayRaw(t) {
    var tab = phraseTable();
    if (tab[t] != null) return tab[t];
    var sh = shape(t);
    if (sh.key !== t) {
      var out = tab[sh.key];
      if (out != null) return fill(out, sh.nums);
    }
    var bucket = patterns()[t.charAt(0)];
    if (!bucket) return null;
    for (var i = 0; i < bucket.length; i++) {
      var m = bucket[i][0].exec(t);
      if (!m) continue;
      return fill(bucket[i][1], Array.prototype.slice.call(m, 1));
    }
    return null;
  }

  function skipEl(el) {
    for (var e = el; e && e.nodeType === 1; e = e.parentElement) {
      var tag = (e.tagName || '').toUpperCase();
      if (SKIP_TAGS[tag]) return true;
      if (e.namespaceURI === 'http://www.w3.org/2000/svg') return true;
      if (e.hasAttribute('data-i18n-skip')) return true;
      if (e.classList && e.classList.contains('lang-grid')) return true;
      if (e.hasAttribute('data-lang')) return true;
    }
    return false;
  }

  function localizeNode(node) {
    var s = node.nodeValue;
    if (!s) return;
    var lead = /^\s*/.exec(s)[0], trail = /\s*$/.exec(s)[0];
    var t = plain(s);
    if (!t || PROPER[t]) return;
    var out = say(t);
    if (out == null) {
      /* no phrase: still show numbers in the language's own numerals */
      if (/[\u0660-\u0669\u06F0-\u06F9]/.test(t)) out = digits(t);
      else return;
    }
    if (out !== t) node.nodeValue = lead + out + trail;
  }

  function localize(root) {
    if (!root || ARABIC_LANGS[lang] || !hasTable()) return;
    if (root.nodeType === 3) { localizeNode(root); return; }
    if (root.nodeType !== 1 && root.nodeType !== 9) return;
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null, false);
    var n, nodes = [];
    while ((n = walker.nextNode())) {
      if (n.nodeValue && AR_TEXT.test(n.nodeValue) && !skipEl(n.parentElement)) nodes.push(n);
    }
    for (var i = 0; i < nodes.length; i++) localizeNode(nodes[i]);
    var els = root.querySelectorAll ? root.querySelectorAll('[title],[aria-label],[placeholder],[alt],[value]') : [];
    if (root.nodeType === 1) els = [root].concat(Array.prototype.slice.call(els));
    for (var j = 0; j < els.length; j++) {
      var el = els[j];
      if (skipEl(el)) continue;
      for (var a = 0; a < ATTRS.length; a++) {
        var v = el.getAttribute(ATTRS[a]);
        if (!v || !AR_TEXT.test(v)) continue;
        var t = plain(v);
        if (PROPER[t]) continue;
        var out = say(t);
        if (out != null) el.setAttribute(ATTRS[a], out);
      }
    }
    var title = document.title;
    if (title && AR_TEXT.test(title)) {
      var tt = plain(title), to = PROPER[tt] ? null : say(tt);
      if (to != null) document.title = to;
    }
  }

  var watcher = null, pending = [], flushing = false;

  function flush() {
    flushing = false;
    var list = pending;
    pending = [];
    for (var i = 0; i < list.length; i++) localize(list[i]);
  }

  function queue(root) {
    if (!root) return;
    pending.push(root);
    if (flushing) return;
    flushing = true;
    /* a microtask, not requestAnimationFrame: a background tab or a headless
       run can leave rAF pending, and then the swap never happens */
    if (window.Promise) Promise.resolve().then(flush);
    else setTimeout(flush, 0);
  }

  /* a page that is drawn after the observer missed it still gets swept on a route change */
  if (window.addEventListener) {
    window.addEventListener('hashchange', function () {
      setTimeout(function () { if (!ARABIC_LANGS[lang]) localize(document.body); }, 60);
    });
    window.addEventListener('load', function () { if (!ARABIC_LANGS[lang]) localize(document.body); });
  }

  /* anything a feature draws later (toasts, dialogs, live counters) goes through here */
  function watch() {
    if (watcher || ARABIC_LANGS[lang] || !window.MutationObserver || !document.body) return;
    watcher = new MutationObserver(function (records) {
      for (var i = 0; i < records.length; i++) {
        var r = records[i];
        if (r.type === 'attributes') { queue(r.target); continue; }
        if (r.type === 'characterData') {
          if (r.target && r.target.nodeValue && AR_TEXT.test(r.target.nodeValue)) queue(r.target.parentElement || r.target);
          continue;
        }
        for (var j = 0; j < r.addedNodes.length; j++) {
          var a = r.addedNodes[j];
          if (a.nodeType === 1) queue(a);
          else if (a.nodeType === 3 && a.nodeValue && AR_TEXT.test(a.nodeValue)) queue(a.parentElement || a);
        }
      }
    });
    watcher.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  }

  window.I18N = {
    t: t,
    setLang: setLang,
    say: say,
    ensurePhrases: ensurePhrases,
    localize: localize,
    watch: watch,
    getLang: function () { return lang; },
    langs: LANGS.map(function (l) { return l.code; }),
    list: LANGS,
    meta: function (l) { return META[norm(l)] || META.ar; },
    nameOf: function (l) { return (META[norm(l)] || META.ar).name; },
    dirOf: function (l) { return (META[norm(l)] || META.ar).dir; },
    flag: flag
  };
})();

/* A handful of modules keep an Arabic word inline as a last-resort fallback.
   In the English UI that word would show up in Arabic, so the same strings are
   mapped here and the modules ask PHRASE() for them. */
(function () {
  var P = {
  "كلاسيك": "Classic",
  "روح": "Soul",
  "قطعة": "Piece",
  "٩٠": "90",
  "ملف": "File",
  "؟": "?",
  "صاحبك": "Your friend",
  "أنا": "Me",
  "اتنسخ": "Copied",
  "<p class=\"ins-note\">لسه مفيش نقلات محللة كفاية.</p>": "<p class=\"ins-note\">Not enough analysed moves yet.</p>",
  "وضع محفوظ": "Saved position",
  "بدون عنوان": "Untitled",
  "ملاحظة": "Note",
  "من البداية": "From the start",
  "كان فيه بديل أحسن": "There was a better move",
  "بص على خانات هروب الشاه.": "Look at the king's escape squares.",
  "غلط": "Wrong",
  "لسه مفيش فوز": "No wins yet",
  "لسه مش واضحة": "Not clear yet",
  "لاعب": "Player",
  "لغز": "Puzzle",
  "خصم": "Opponent",
  "الأبيض": "White",
  "الأسود": "Black",
  "القطعة": "Piece",
  "وزير": "Queen",
  "أقل": "Less",
  "باقي العلامات": "More marks",
  "حد تاني": "Someone else",
  "النهائي": "Final",
  "لاعب شطرنج": "Chess player",
  "وسام أسبوعي: ": "Weekly medal: ",
  "خدت +": "You got +",
  " نقطة": " points",
  "سلسلة الأيام": "Day streak",
  "كل يوم تلعب فيه بيكبّر السلسلة، ولو غبت يوم بترجع من الأول. كل محطة بتديك XP زيادة.": "Every day you play keeps it alive. Miss a day and it starts over. Each milestone pays extra XP.",
  "يوم ورا بعض": "days in a row",
  "أطول سلسلة:": "Best streak:",
  "المحطة الجاية:": "Next milestone:",
  "ناقصك": "You need",
  "يوم": "days",
  "يوم واحد": "day",
  "آخر ٧ أيام": "Last 7 days",
  "ابدأ سلسلتك: العب ماتش أو حل لغز النهاردة": "Start your streak: play a match or solve today's puzzle",
  "النهاردة محسوبة ✓ السلسلة ماشية": "Today counts ✓ streak is alive",
  "لسه محتاج تلعب النهاردة عشان السلسلة تكمّل": "Play today to keep the streak going",
  "وصلت آخر محطة في السلسلة 👑": "Last milestone reached 👑",
  "حد": "Sun",
  "اتن": "Mon",
  "ثلا": "Tue",
  "أرب": "Wed",
  "خمي": "Thu",
  "جمع": "Fri",
  "سبت": "Sat",
  "لغز اليوم": "Today's puzzle",
  "لغز جديد كل يوم، وبيتحسب في مهام اليوم": "A new puzzle every day, and it counts toward your daily quests",
  "حلّيته النهاردة ✓": "Solved today ✓",
  "افتح اللغز": "Open the puzzle",
  "شوف اللغز": "View the puzzle",
  "سلسلة اللغز:": "Puzzle streak:",
  "دقايق اللعب النهاردة:": "Minutes played today:",
  "بتتحسب وأنا فاتح صفحة لعب أو تدريب.": "Counted while a game or training page is open.",
  "نقطة": "points",
  "مهمة اليوم": "Daily quest",
  "مهام اليوم كاملة": "All daily quests",
  "النهاردة فيه": "Today there is",
  "من المهام، وزيادة لو خلّصت التلاتة": "in quests, plus a bonus if you finish all three",
  "العب 10 دقايق": "Play 10 minutes",
  "أي ماتش أو تدريب — الوقت بيتحسب وأنا بلعب": "Any match or training — time counts while you play",
  "اعمل ماتش من غير غلطة كبيرة": "Play a match with no big blunder",
  "ماتش يتحلل ومفيش فيه بلاندر": "An analysed match with no blunder"
};
  function phrase(s) {
    try {
      var l = window.I18N && I18N.getLang ? I18N.getLang() : 'ar';
      if (l === 'ar' || l === 'eg') return s;
      return P[s] || s;
    } catch (e) { return s; }
  }
  window.PHRASE = phrase;
  if (window.I18N) window.I18N.phrase = phrase;
})();
