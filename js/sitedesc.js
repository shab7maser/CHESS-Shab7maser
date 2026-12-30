/* «شرح الموقع» — one short line under every page title that does not have one
   yet, and one block in the settings page that lists every section with two
   lines about it and a link that opens it.

   Nothing here touches the game, the storage, the router or the nav bar: the
   file only reads the current route, adds a <p class="page-sub sd-sub"> after
   the page title, and one .set-group inside #/settings. Every text is a key
   with an Arabic (فصحى) and an English entry, and the language follows
   I18N.getLang() the same way the rest of the site does. */
(function () {
  'use strict';

  /* ---------------------------------------------------------------- *
   *  text                                                            *
   * ---------------------------------------------------------------- */
  var GROUPS = [
    { id: 'start', ic: '▶', ar: 'البداية', en: 'Start here' },
    { id: 'play', ic: '♞', ar: 'اللعب', en: 'Play' },
    { id: 'learn', ic: '✎', ar: 'التعلّم والتدريب', en: 'Learn and train' },
    { id: 'analyze', ic: '▤', ar: 'التحليل والتقدّم', en: 'Analysis and progress' },
    { id: 'people', ic: '♟', ar: 'المجتمع والمحتوى', en: 'People and content' },
    { id: 'settings', ic: '⚙', ar: 'الإعدادات والأدوات', en: 'Settings and tools' }
  ];

  var SECS = [
    { id: 'home', g: '♟', route: '#/home', grp: 'start',
      ar: { n: 'الرئيسية', s: 'نقطة البداية: تكمّل من حيث توقفت، أو تفتح قسمًا جديدًا.', d: 'الصفحة الرئيسية تجمع لغز اليوم، ومهام اليوم، وخطة الأسبوع، وكروت كل الأقسام. منها تبدأ أي شيء في الموقع، ومنها تعرف ما الذي يستحق أن تعمله الآن.' },
      en: { n: 'Home', s: 'The starting point: continue where you left off, or open a new section.', d: 'Home gathers the puzzle of the day, the daily quests, the week plan and one card for every section. It is where you start anything on the site, and where you see what is worth doing now.' } },

    { id: 'play', g: '♞', route: '#/play', grp: 'play',
      ar: { n: 'لعب حر ضد البوت', s: 'مباراة كاملة ضد البوت: تختار مستواه ووقتها ولونك.', d: 'ستة مستويات من مبتدئ إلى مستحيل، ووقت مفتوح أو ٥ أو ١٠ أو ١٥ دقيقة أو وقت من عندك، مع زيادة لكل نقلة. وفيها مفتاح شطرنج ٩٦٠ لترتيب قطع مختلف في كل مباراة.' },
      en: { n: 'Free play vs the bot', s: 'A full game against the bot: pick its level, the clock and your colour.', d: 'Six levels, from beginner to impossible, and an open clock or 5, 10, 15 minutes or your own time, with an increment per move. The Chess 960 switch sits here too, for a different starting position every game.' } },

    { id: 'friend', g: '♚', route: '#/friend', grp: 'play',
      ar: { n: 'العب مع صاحبك', s: 'نفس الجهاز، أو كود من ستة حروف ترسله لصاحبك.', d: 'تلعبوا على جهاز واحد، أو تعمل كودًا وتنسخ اللينك وتفتحه مع صاحبك أونلاين. داخل المباراة شات وإيموجي وإيقاف مؤقت وإعادة، ودفتر الصحاب يحفظ حصيلة كل صاحب.' },
      en: { n: 'Play a friend', s: 'The same device, or a six-letter code you send to your friend.', d: 'Play on one device, or make a code, copy the link and open it with your friend online. In the match there is chat, emoji, pause and a rematch, and the friend book keeps your record against each person.' } },

    { id: 'variants', g: '✷', route: '#/variants', grp: 'play',
      ar: { n: 'أوضاع اللعب', s: 'ثلاث قواعد بديلة: ملك التل، وثلاث كشات، وذرّي.', d: 'ملك التل: من يصل بملكه إلى وسط الرقعة يفوز. ثلاث كشات: من يكش ثلاث مرات يفوز. ذرّي: القطعة المأخوذة تنفجر ومعها ما حولها. الثلاثة تعمل على جهازك بالمحرك والبوت.' },
      en: { n: 'Game variants', s: 'Three other rules: King of the Hill, Three-check and Atomic.', d: 'King of the Hill: reach the centre with your king to win. Three-check: give check three times to win. Atomic: the captured piece explodes and takes its neighbours. All three run on your device with the engine and the bot.' } },

    { id: 'stages', g: '♜', route: '#/stages', grp: 'play',
      ar: { n: 'المراحل', s: 'عشرة آلاف مرحلة متدرجة، من أول نقلة إلى وضع صعب.', d: 'المراحل مقسّمة فصولًا، وكل مرحلة لها هدف واضح ونجوم. تفتح ما بعدها لما تخلصها، فالتدرّج محسوب من غير ما تحتاج تختار مستوى بنفسك.' },
      en: { n: 'Stages', s: 'Ten thousand graded stages, from your first move to a hard position.', d: 'The stages come in chapters, each one with a clear goal and stars. Finishing one unlocks the next, so the difficulty climbs without you having to pick a level yourself.' } },

    { id: 'learn', g: '✎', route: '#/learn', grp: 'learn',
      ar: { n: 'اتعلم من الصفر', s: 'كورس كامل من ٣٦ درسًا في أربعة مستويات.', d: 'من أول ما تعرف الرقعة حتى تلعب مباراة كاملة. كل درس شرح قصير ووضع على الرقعة، وتقدمك محفوظ درسًا بدرس.' },
      en: { n: 'Learn from zero', s: 'A full course of 36 lessons in four levels.', d: 'From meeting the board to playing a whole game. Every lesson is a short explanation plus a position on the board, and your progress is kept lesson by lesson.' } },

    { id: 'lessons', g: '✎', route: '#/lessons', grp: 'learn',
      ar: { n: 'دروس تفاعلية', s: 'كل درس شرح قصير، وتلعب النقلة الصح بنفسك.', d: 'لو أخطأت يقول لك السبب ويرجّعك تجرّب من جديد، فالحفظ هنا بالممارسة لا بالقراءة. مناسبة بعد الكورس الأساسي أو لأي موضوع تريد تثبيته.' },
      en: { n: 'Interactive lessons', s: 'A short explanation, then you play the right move yourself.', d: 'A wrong move gets a reason and another try, so the lesson sticks by doing rather than reading. Good after the basic course, or for any topic you want to lock in.' } },

    { id: 'learnhub', g: '▦', route: '#/learnhub', grp: 'learn',
      ar: { n: 'التعلّم', s: 'حزمة واحدة تجمع الخطط والدروس وألغازك بمستويات.', d: 'من هنا تصل إلى الخطط والدروس وورقة أخطائك وتحليل أي وضع وألغاز بمستويات، مع شريط تتابع يوضح كم يومًا وأنت تتعلم دون انقطاع.' },
      en: { n: 'Learn hub', s: 'One pack that gathers the plans, the lessons and levelled puzzles.', d: 'A single door to the opening plans, the lessons, your mistakes sheet, the position analyser and levelled puzzles, with a streak bar that shows how many days in a row you have kept going.' } },

    { id: 'plans', g: '♝', route: '#/plans', grp: 'learn',
      ar: { n: 'الخطط والافتتاحيات', s: 'تختار افتتاحًا، تقرأ فكرته، ثم تجرّبه على الرقعة.', d: 'كل خطة تشرح الفكرة وراء النقلات لا النقلات وحدها، وبعدها زر «جرّبه» يفتح الوضع على اللوحة لتكمل اللعب من عنده.' },
      en: { n: 'Plans and openings', s: 'Pick an opening, read the idea, then try it on the board.', d: 'Every plan explains the idea behind the moves rather than the moves alone, and a try-it button opens the position on the board so you can keep playing from there.' } },

    { id: 'openings', g: '♝', route: '#/openings', grp: 'learn',
      ar: { n: 'الفتحات', s: 'أشهر الفتحات نقلة نقلة، ولماذا تُلعب كل نقلة.', d: 'تتنقل النقلات على رقعة صغيرة مع سبب كل نقلة، ثم زر «درّبني» يجعلك تلعبها بنفسك حتى تثبت.' },
      en: { n: 'Openings', s: 'The main openings move by move, with the reason for each move.', d: 'The moves play out on a small board with the reason for each one, then a practice button has you play the line yourself until it sticks.' } },

    { id: 'training', g: '♛', route: '#/training', grp: 'learn',
      ar: { n: 'التدريب', s: 'ألغاز كش مات وتكتيكات، متحقَّق منها بالمحرك.', d: 'تدريب مركّز على إنهاء المباراة: كش مات في نقلة أو نقلتين أو ثلاث. كل لغز مفحوص بالمحرك، فالحل الصحيح واحد لا أكثر.' },
      en: { n: 'Training', s: 'Mate and tactic puzzles, checked by the engine.', d: 'Focused practice at finishing a game: mate in one, two or three. Every puzzle is verified by the engine, so there is one right answer, not several.' } },

    { id: 'puzzleset', g: '♛', route: '#/puzzleset', grp: 'learn',
      ar: { n: 'ألغاز بمستويات', s: 'أربعة مستويات: سهل، متوسط، صعب، خبير.', d: 'تحل اللغز على الرقعة، والتلميح يظهر بعد محاولتين حتى لا يصبح الحل جاهزًا من أول ضغطة. مناسب لما تريد تحديًا أكبر من ألغاز التدريب.' },
      en: { n: 'Levelled puzzles', s: 'Four levels: easy, medium, hard, expert.', d: 'You solve on the board, and the hint only appears after two tries so the answer is never handed over at the first tap. For when you want more of a fight than the training puzzles.' } },

    { id: 'rush', g: '⏱', route: '#/rush', grp: 'learn',
      ar: { n: 'تحدي الألغاز السريع', s: 'ألغاز متتابعة قبل أن ينتهي الوقت.', d: 'كل لغز صحيح يزيد نقطة، وكل خطأ يخصم ثانية. تمرين على السرعة في الرؤية، وهو أقرب ما يكون لضغط المباراة الحقيقية.' },
      en: { n: 'Puzzle rush', s: 'One puzzle after another before the clock runs out.', d: 'A correct puzzle adds a point, a wrong one costs a second. It trains speed of sight, which is the closest thing here to the pressure of a real game.' } },

    { id: 'vision', g: '◉', route: '#/vision', grp: 'learn',
      ar: { n: 'عينك على الرقعة', s: 'عشرة أسئلة على المربعات، بلا قطع تشتّتك.', d: 'ينظر إليك مربع وتضغط عليه، فيتدرّب حسّك بالإحداثيات والألوان. مهارة صغيرة لكنها تفرق كثيرًا في الحساب الطويل.' },
      en: { n: 'Board vision', s: 'Ten square questions with nothing else on the board.', d: 'A square is named and you tap it, which trains your feel for files, ranks and colours. A small skill that pays off a lot in long calculation.' } },

    { id: 'guess', g: '?', route: '#/guess', grp: 'learn',
      ar: { n: 'خمّن النقلة', s: 'أول نقلتين ظاهرتان، واختر النقلة التالية.', d: 'تمرين على قراءة الخطط: ترى بداية الفكرة وتختار تكملتها. يعلّمك أن تفكر في النقلة القادمة لا في الحالية فقط.' },
      en: { n: 'Guess the move', s: 'The first two moves are shown; pick the next one.', d: 'Practice at reading a plan: you see the start of the idea and choose how it continues. It teaches you to think about the next move, not only the current one.' } },

    { id: 'endgames', g: '♟', route: '#/endgames', grp: 'learn',
      ar: { n: 'نهايات اللعب', s: 'أوضاع كش مات جاهزة تلعبها ضد البوت حتى النهاية.', d: 'تتعلم إنهاء المباراة لا بدايتها: ملك ووزير، ملك ورخّ، وبيدق يترقّى. تلميح متاح إن توقفت، والهدف أن تصل للمات بنفسك.' },
      en: { n: 'Endgames', s: 'Ready mating positions you play out against the bot.', d: 'Learning to finish a game rather than start it: king and queen, king and rook, and a pawn that promotes. A hint is there if you stall, but the goal is the mate yourself.' } },

    { id: 'endtrain', g: '♟', route: '#/endtrain', grp: 'learn',
      ar: { n: 'تدريب إضافي', s: 'نهايات متولّدة، وكوتش يومي على أضعف نقطة عندك.', d: 'مولّد أوضاع نهاية بقلعة أو بيدق أو بيدقين، تلعبها ضد المحرك حتى كش مات. ومعه كوتش يومي يقرأ مبارياتك ويشير إلى أضعف جزء فيها.' },
      en: { n: 'Extra training', s: 'Generated endgames, plus a daily coach on your weakest spot.', d: 'A generator of rook, pawn and two-pawn endgames to play out against the engine to mate, plus a daily coach that reads your games and points at the weakest part of them.' } },

    { id: 'path30', g: '↗', route: '#/path30', grp: 'learn',
      ar: { n: 'مسار ٣٠ يوم', s: 'خطة يومية من الصفر حتى تلعب لوحدك.', d: 'كل يوم مهمة صغيرة ودرس أو لغز مرتبط بها ومقياس يقول هل خلصت. مناسب لمن يريد ترتيبًا بدل أن يفتح الموقع ويحتار من أين يبدأ.' },
      en: { n: '30-day path', s: 'A daily plan from zero until you play on your own.', d: 'Each day has one small task, a lesson or puzzle tied to it, and a marker for whether it is done. For anyone who wants an order to follow instead of opening the site and wondering where to start.' } },

    { id: 'scenarios', g: '⌖', route: '#/scenarios', grp: 'learn',
      ar: { n: 'سيناريوهات تحدي', s: 'أربعة أوضاع جاهزة، لكل واحد هدف ونتيجة تُحفظ.', d: 'بدل مباراة من البداية، تبدأ من وضع له هدف محدد: تصمد، أو تفوز بمادة، أو تصل للمات. النتيجة تُسجّل فتقارن نفسك في كل مرة.' },
      en: { n: 'Challenge scenarios', s: 'Four ready positions, each with a goal and a saved result.', d: 'Instead of a game from move one, you start from a position with a set goal: hold, win material, or reach mate. The result is recorded, so you can compare yourself each time.' } },

    { id: 'school', g: '🏫', route: '#/school', grp: 'learn',
      ar: { n: 'وضع المدرسة', s: 'عشر دروس صغيرة وامتحان، بلا خسارة ولا ضغط.', d: 'من أسماء القطع حتى أول خطة، بخطوات قصيرة ووقت مفتوح. وضع المدرّس يجعل الفصل يتقدّم معًا، والامتحان يقيس ما ثبت فعلًا.' },
      en: { n: 'School mode', s: 'Ten small lessons and an exam, with no losses and no pressure.', d: 'From the names of the pieces to a first plan, in short steps with no clock. The teacher mode moves a class along together, and the exam shows what actually stuck.' } },

    { id: 'study', g: '📖', route: '#/study', grp: 'learn',
      ar: { n: 'المذاكرة', s: 'تقدير تصنيفك، وفلاش كاردز، وقاموس مصطلحات.', d: 'تقدير تصنيف من مبارياتك المحفوظة، وفلاش كاردز للمراجعة السريعة، وقاموس تدور فيه بالعربي أو بالإنجليزي. للمراجعة لا للعب.' },
      en: { n: 'Study', s: 'A rating estimate, flashcards and a glossary.', d: 'A rating estimate from your saved games, flashcards for quick review, and a glossary you can search in Arabic or English. For reviewing, not for playing.' } },

    { id: 'blind', g: '◌', route: '#/blind', grp: 'learn',
      ar: { n: 'الشطرنج الأعمى', s: 'تلعب بلا قطع مرئية، وتكتب النقلة بنفسك.', d: 'الرقعة تظهر بالإحداثيات فقط وأنت تكتب e2e4. تمرين قاسٍ على التخيّل والحفظ، ويقوّي الحساب أكثر من أي تمرين آخر هنا.' },
      en: { n: 'Blindfold chess', s: 'Play with no pieces visible, typing the moves yourself.', d: 'The board shows coordinates only and you type e2e4. A hard drill for visualisation and memory, and it strengthens calculation more than anything else here.' } },

    { id: 'posmem', g: '◍', route: '#/posmem', grp: 'learn',
      ar: { n: 'احفظ الوضع', s: 'وضع يظهر ثواني، ثم تعيد ترتيب قطعه.', d: 'تمرين ذاكرة على الرقعة: ترى وضعًا، يفرغ، ثم ترتّب القطع من لوحة القطع. النتيجة تُحفظ فتتابع تحسّنك.' },
      en: { n: 'Remember the position', s: 'A position shows for a few seconds, then you rebuild it.', d: 'A board memory drill: you see a position, the board empties, and you place the pieces back from the piece tray. The score is kept so you can follow the improvement.' } },

    { id: 'clockrush', g: '⏱', route: '#/clockrush', grp: 'learn',
      ar: { n: 'ضد الساعة', s: 'نقلة قبل أن ينتهي العدّاد، ضد البوت.', d: 'تختار الوقت (٢ أو ٣ أو ٥ أو ١٠ ثوان لكل نقلة) وتلعب ضد البوت. تدريب على اللعب السريع بلا تهور.' },
      en: { n: 'Against the clock', s: 'A move before the timer ends, against the bot.', d: 'Pick the time (2, 3, 5 or 10 seconds a move) and play the bot. Practice at moving fast without moving carelessly.' } },

    { id: 'fenlab', g: '⚗', route: '#/fenlab', grp: 'learn',
      ar: { n: 'حلّل وضع', s: 'الصق FEN أو PGN، والمحرك يرجّع أفضل ثلاث نقلات.', d: 'لما ترى وضعًا في فيديو أو كتاب وتريد رأي المحرك فيه. يعمل على جهازك بلا إنترنت، ومع كل نقلة تقييمها وسببها.' },
      en: { n: 'Analyse a position', s: 'Paste a FEN or a short PGN; the engine returns its top three moves.', d: 'For the position you saw in a video or a book and want the engine’s view of. It runs on your device with no connection, with a score and a short reason for each move.' } },

    { id: 'glossary', g: '📕', route: '#/glossary', grp: 'learn',
      ar: { n: 'قاموس المصطلحات', s: 'كل كلمة شطرنج تقابلها، بمعناها ومثال عليها.', d: 'بحث عربي وإنجليزي في مصطلحات الشطرنج، كل مصطلح بشرح ومثال على الرقعة. يوفّر عليك البحث في المواقع الأجنبية.' },
      en: { n: 'Glossary', s: 'Every chess term you meet, with its meaning and an example.', d: 'Arabic and English search across chess terms, each with an explanation and a board example. It saves you from hunting through foreign sites mid-game.' } },

    { id: 'lab', g: '⚙', route: '#/lab', grp: 'learn',
      ar: { n: 'المعمل', s: 'حرّك القطع بإيدك على أي وضع، واسأل المحرك.', d: 'تحرّك القطع بحرية، تضيف قطعة من الشريط، تسأل البوت عن أفضل نقلة، أو تلعب من الوضع الذي وصلت إليه. ساحة تجريب بلا نتيجة تُحسب عليك.' },
      en: { n: 'The lab', s: 'Move the pieces freely on any position and ask the engine.', d: 'Drag pieces anywhere, drop a piece in from the tray, ask the bot for its best move, or play on from the position you built. A sandbox where nothing counts against you.' } },

    { id: 'history', g: '▤', route: '#/history', grp: 'analyze',
      ar: { n: 'سجل المباريات', s: 'كل مباراة خلصتها محفوظة، الأحدث أولًا.', d: 'من السجل تفتح أي مباراة لتشاهدها نقلة نقلة، أو تحلّلها، أو تبدأ من وضع فيها. وفيه بحث وفلترة بالنتيجة والخصم والتاريخ.' },
      en: { n: 'Game history', s: 'Every game you finished, newest first.', d: 'Open any game to replay it move by move, analyse it, or start from a position inside it. There is search and filtering by result, opponent and date.' } },

    { id: 'archive', g: '🗄', route: '#/archive', grp: 'analyze',
      ar: { n: 'أرشيف بالمقاس', s: 'بحث وفلترة متقدمة في كل مبارياتك.', d: 'تصفّي بالنتيجة والخصم والتاريخ وعدد النقلات وطول المباراة والافتتاحية والوسوم التي تضعها بنفسك، وتحفظ الفلاتر لتعود إليها.' },
      en: { n: 'Tailored archive', s: 'Deep search and filtering across all your games.', d: 'Filter by result, opponent, date, move count, game length, opening and the tags you set yourself, and save a filter so you can come back to it.' } },

    { id: 'stats', g: '▥', route: '#/stats', grp: 'analyze',
      ar: { n: 'الإحصائيات', s: 'حصيلة كل مبارياتك المحفوظة، محسوبة من سجلك.', d: 'الانتصارات والخسائر والتعادلات ونسبة الفوز، مع تقييم لكل نوع وقت. كل رقم هنا مبني على مبارياتك الحقيقية لا على تقدير.' },
      en: { n: 'Statistics', s: 'The tally of every saved game, worked out from your record.', d: 'Wins, losses, draws and win rate, with a rating for each time control. Every number here is built from your real games, not an estimate.' } },

    { id: 'insight', g: '◫', route: '#/insight', grp: 'analyze',
      ar: { n: 'إحصاءات متقدمة', s: 'دقة قطعك، وأخطاؤك لكل عشر نقلات، وتطور مستواك.', d: 'استوديو التحليل: يقرأ تحليل مبارياتك ويحسب دقة كل قطعة، وعدد أخطائك لكل عشر نقلات، وشكل مستواك وهو يتغير، والافتتاحية التي تكسب بها.' },
      en: { n: 'Advanced stats', s: 'Piece accuracy, mistakes per ten moves, and how your level moves.', d: 'The analysis studio: it reads your analysed games and works out the accuracy of each piece, your mistakes per ten moves, the shape of your level over time, and the opening you win with.' } },

    { id: 'notebook', g: '📓', route: '#/notebook', grp: 'analyze',
      ar: { n: 'دفتر ملاحظات', s: 'احفظ أي وضع أو فكرة بملاحظة، وارجع لها لاحقًا.', d: 'تحفظ وضعًا أو مباراة أو فكرة بملاحظة، وتبحث فيها بالكلام أو بالنقلات. مفيد لما تريد أن تتذكر لماذا توقفت عند وضع معين.' },
      en: { n: 'Notebook', s: 'Save any position or idea with a note and come back to it.', d: 'Keep a position, a game or an idea with a note, then search it by words or by moves. Useful for remembering why a certain position mattered to you.' } },

    { id: 'opentree', g: '⑃', route: '#/opentree', grp: 'analyze',
      ar: { n: 'شجرة الافتتاحيات', s: 'شجرة تفتح من الأصل إلى الفروع، وتجرّب أي فرع.', d: 'تبحث عن فتحة وتفتح شجرتها من الأصل إلى الفروع، ترى نقلات كل فرع، وتجرّبها على الرقعة. تصل إلى الفكرة لا إلى قائمة نقلات.' },
      en: { n: 'Opening tree', s: 'A tree from the root to the branches, and you can try any branch.', d: 'Search an opening and open its tree from the root down, see the moves of every branch, and try it on the board. You reach the idea, not just a list of moves.' } },

    { id: 'opstats', g: '▦', route: '#/opstats', grp: 'analyze',
      ar: { n: 'أداؤك في الفتحات', s: 'كل افتتاحية لعبتها: كم مباراة وكسبت فيها قد إيه.', d: 'يحسب من مبارياتك المحفوظة أداءك في كل افتتاحية على حدة، فتترك الافتتاحية التي تخسر بها وتتمسك بالتي تنجح فيها.' },
      en: { n: 'Opening results', s: 'Every opening you played: how many games and how many you won.', d: 'It works out from your saved games how you do in each opening, so you can drop the one you keep losing and hold on to the one that works.' } },

    { id: 'mistakes', g: '⚠', route: '#/mistakes', grp: 'analyze',
      ar: { n: 'أخطائي', s: 'كل خطأ كبير من تحليل مبارياتك، والنقلة الأفضل.', d: 'يعرض الخطأ والوضع قبله والنقلة التي كانت أفضل، ويفتحها على الرقعة لتلعبها. الخطأ الذي تفهمه لا يعود بنفس الشكل.' },
      en: { n: 'My mistakes', s: 'Every big mistake from your analysed games, with the better move.', d: 'It shows the mistake, the position before it and the move that was better, and opens it on the board so you can play it. A mistake you understand stops coming back the same way.' } },

    { id: 'mistakesheet', g: '⚠', route: '#/mistakesheet', grp: 'analyze',
      ar: { n: 'ورقة أخطائي', s: 'أكبر عشرة أخطاء من مبارياتك في ورقة واحدة.', d: 'النقلة والوضع قبلها والأحسن كان إيه وليه، في صفحة واحدة تنزّلها أو تطبعها وتراجعها قبل المباراة.' },
      en: { n: 'Mistakes sheet', s: 'The ten biggest mistakes from your games on one sheet.', d: 'The move, the position before it, what was better and why, on one page you can download or print and look over before a game.' } },

    { id: 'spots', g: '⌖', route: '#/spots', grp: 'analyze',
      ar: { n: 'مواقفي', s: 'كل وضع حفظته من التحليل، تلعب منه تدريبًا.', d: 'تحفظ الوضع من صفحة التحليل بزر واحد، ثم تلعب منه مباراة تدريب وقت ما تريد. ومراجعة مواقفي تعيد عليك الأوضاع بفواصل زمنية.' },
      en: { n: 'My positions', s: 'Every position you saved from analysis, ready to play.', d: 'One button on the analysis page saves the position, and you can play a training game from it whenever you like. The positions review brings them back at spaced intervals.' } },

    { id: 'mastery', g: '★', route: '#/mastery', grp: 'analyze',
      ar: { n: 'تقدمي وشجرة المهارات', s: 'نقاط خبرة وشجرة مهارات وشهادة إنجاز.', d: 'كل ما تلعبه وتتدرب عليه يعطيك نقاط خبرة تفتح فروع شجرة المهارات. فيها جلسة تمرين قصيرة (١٥ دقيقة) وشهادة تجمع حصيلتك.' },
      en: { n: 'Progress and skill tree', s: 'Experience points, a skill tree and a certificate.', d: 'Everything you play and practise earns experience that unlocks branches of the skill tree. There is a short 15-minute practice session and a certificate that gathers your record.' } },

    { id: 'badges', g: '🎖', route: '#/badges', grp: 'analyze',
      ar: { n: 'الأوسمة', s: 'عشرون وسامًا تُحسب من تقدمك الحقيقي على الجهاز.', d: 'كل وسام له شرط واضح، والمقفول يظهر أيضًا لتعرف ما بقي بالضبط. لا يوجد وسام يُشترى أو يُمنح بلا فعل.' },
      en: { n: 'Badges', s: 'Twenty badges worked out from your real progress on the device.', d: 'Every badge has a clear condition, and locked ones still show so you know exactly what is left. None of them can be bought or handed out without the deed.' } },

    { id: 'quests', g: '✓', route: '#/quests', grp: 'analyze',
      ar: { n: 'مهام اليوم', s: 'ثلاث مهام تتغير كل يوم، من تقدّمك الفعلي.', d: 'المهام تُحسب من الذي تفعله فعلًا: انتصارات، تدريبات، مراحل، لعب مع صاحب. تعطيك سببًا لتدخل الموقع كل يوم بشيء محدد.' },
      en: { n: 'Daily quests', s: 'Three quests that change daily, built from what you really do.', d: 'The quests count real activity: wins, puzzles, stages, games with a friend. They give you one concrete reason to open the site each day.' } },

    { id: 'tournament', g: '🏆', route: '#/tournament', grp: 'analyze',
      ar: { n: 'بطولة الأسبوع', s: 'خروج مغلوب ضد البوتات، جدول جديد كل أسبوع.', d: 'ثمانية أماكن: ربع ثم نصف ثم نهائي، ومباراة واحدة في كل دور. الجدول يتغيّر كل أسبوع فتعود للبداية من جديد.' },
      en: { n: 'Weekly tournament', s: 'Knockout against the bots, a new bracket every week.', d: 'Eight places: quarter, semi, final, one match per round. The bracket resets each week, so you start over from the beginning.' } },

    { id: 'weekly', g: '📅', route: '#/weekly', grp: 'analyze',
      ar: { n: 'تقرير أسبوعي', s: 'حصيلة آخر سبعة أو ثلاثين يومًا في صفحة واحدة.', d: 'نسبة الفوز، وأكثر افتتاحية تلعبها، وأكثر ثلاثة أخطاء تتكرر، ونصيحة واحدة. يصلح للطباعة ومراجعة ما تغيّر فعلًا.' },
      en: { n: 'Weekly report', s: 'Your last seven or thirty days on a single page.', d: 'Win rate, the opening you play most, your three most repeated mistakes and one piece of advice. It prints well and shows what actually changed.' } },

    { id: 'me', g: '👤', route: '#/me', grp: 'analyze',
      ar: { n: 'شخصيتي', s: 'الاسم والأفاتار واللقب والإنجازات في مكان واحد.', d: 'تختار اسمك وأفاتارك ولقبك، والألقاب تتغير مع تقدمك. وفيه عشرون إنجازًا بشرط واضح وإشعار صغير عند فتح أي منها.' },
      en: { n: 'My profile', s: 'Name, avatar, title and achievements in one place.', d: 'Pick your name, avatar and title; the titles change as you progress. There are twenty achievements with clear conditions and a small notice when one opens.' } },

    { id: 'backup', g: '💾', route: '#/backup', grp: 'analyze',
      ar: { n: 'نسخة احتياطية', s: 'تصدير كل تقدمك في ملف، واستيراده على جهاز آخر.', d: 'التقدم محفوظ في المتصفح وحده، فمسح بيانات المتصفح يمحوه. صدّر ملفًا واستورده على اللابتوب أو الموبايل لتنقل كل شيء.' },
      en: { n: 'Backup', s: 'Export all your progress to a file and import it on another device.', d: 'Progress lives in the browser alone, so clearing browser data erases it. Export a file and import it on the laptop or the phone to carry everything across.' } },

    { id: 'trainsuite', g: '◈', route: '#/trainsuite', grp: 'analyze',
      ar: { n: 'التدريب الذكي', s: 'تمارين على نوع خطئك أنت، من مبارياتك.', d: 'يقرأ أخطاءك ويبني تمارين على النوع الذي يتكرر عندك، مع ورقة تدريب تنزّلها وتطبعها. التدريب هنا على ضعفك لا على منهج عام.' },
      en: { n: 'Smart training', s: 'Exercises on your own kind of mistake, from your games.', d: 'It reads your mistakes and builds exercises on the kind that repeats, plus a training sheet you can download and print. The practice targets your weakness, not a general syllabus.' } },

    { id: 'club', g: '🏛', route: '#/club', grp: 'people',
      ar: { n: 'النادي', s: 'مكتبة مباريات مشاهير، وبوت يتكلم، وفصل بيدير ليدربورد.', d: 'اثنتا عشرة مباراة لمشاهير تتفرّج عليها نقلة نقلة مع الشرح، وبوت يعلّق على لعبك، ولوحة نتائج لفصلك. كل ذلك على جهازك بلا إنترنت.' },
      en: { n: 'The club', s: 'A library of famous games, a bot that talks, and a class leaderboard.', d: 'Twelve games by famous players you watch move by move with commentary, a bot that talks back, and a leaderboard for your class. All of it on your device with no connection.' } },

    { id: 'friendsuite', g: '🤝', route: '#/friendsuite', grp: 'people',
      ar: { n: 'بطولة الأصحاب', s: 'شجرة مباريات بين أصحابك بكود واحد.', d: 'كل مباراة بكودها ولينكها، والشجرة تتقدم وحدها لما تُسجَّل النتيجة. مع لوحة نتائج محلية وتحدٍّ مباشر بين صاحبين.' },
      en: { n: 'Friends tournament', s: 'A bracket between your friends with a single code.', d: 'Each match has its own code and link, and the bracket advances by itself as results are recorded. With a local leaderboard and a direct challenge between two friends.' } },

    { id: 'league', g: '▤', route: '#/league', grp: 'people',
      ar: { n: 'بطولة الباتش', s: 'دوري أسبوعي بين أصحابك على نفس الجهاز.', d: 'تكتب الأسماء، والموقع يعمل جدول المباريات، وتسجّل النتائج. يصلح لمجموعة تلعب على جهاز واحد أو على عدة أجهزة.' },
      en: { n: 'Friends league', s: 'A weekly league between your friends on the same device.', d: 'You write the names, the site builds the fixtures, and you record the results. It works for a group on one device or across several.' } },

    { id: 'fzp', g: '✉', route: '#/fzp', grp: 'people',
      ar: { n: 'لغز من صاحبك', s: 'لغز يسافر في كود صغير: تعمله، صاحبك يحله.', d: 'تعمل لغزًا من أي وضع أو من FEN، يتحول إلى كود ترسله، وصاحبك يحله ويرجّع لك النتيجة في كود آخر. بلا سيرفر وبلا حساب.' },
      en: { n: 'A puzzle from a friend', s: 'A puzzle that travels in a small code: you make it, a friend solves it.', d: 'You build a puzzle from any position or a FEN, it becomes a code you send, and your friend solves it and sends the result back in another code. No server, no account.' } },

    { id: 'palestine', g: '🇵🇸', route: '#/palestine', grp: 'people',
      ar: { n: 'فلسطين', s: 'شكل كامل للرقعة وصفحة عن الثقافة الفلسطينية.', d: 'حزمة فلسطين تعطي الموقع شكلًا كاملًا: رقعة وقطعًا وشريط دعم في الصفحة الرئيسية، وصفحة تشرح التراث: الزيتون والكوفية والتطريز.' },
      en: { n: 'Palestine', s: 'A whole look for the board and a page about Palestinian culture.', d: 'The Palestine pack gives the site a full look: board, pieces and a support strip on the home page, plus a page on the heritage, the olive, the keffiyeh and the embroidery.' } },

    { id: 'settings', g: '⚙', route: '#/settings', grp: 'settings',
      ar: { n: 'الإعدادات', s: 'كل ما يمكن ضبطه في مكان واحد: الصوت واللغة والشكل واللعب.', d: 'الصوت والموسيقى بمستويات منفصلة، واللغة، والثيم فاتح أو غامق أو تلقائي، والتحكم بالصوت، وتخصيص اللوحة، والنسخة الاحتياطية. وقسم «شرح الموقع» الذي يشرح كل قسم بروابط.' },
      en: { n: 'Settings', s: 'Everything you can tune in one place: sound, language, look and play.', d: 'Sound and music with separate levels, the language, the theme (light, dark or automatic), voice control, board customisation and the backup. Plus this Site guide section, which explains every section and links to it.' } },

    { id: 'tools', g: '🧰', route: '#/tools', grp: 'settings',
      ar: { n: 'أدوات', s: 'أدوات صغيرة تجعل التعلّم أسرع، كلها بلا إنترنت.', d: 'قاموس المصطلحات، والمعمل لتحليل أي وضع، وبنك أخطائك من تحليل المباريات، والنسخة الاحتياطية. باب واحد للأدوات بدل البحث بين الصفحات.' },
      en: { n: 'Tools', s: 'Small tools that speed learning up, all offline.', d: 'The glossary, the lab for any position, your mistake bank from analysed games, and the backup. One door to the tools instead of hunting through pages.' } },

    { id: 'toolsuite', g: '🧩', route: '#/toolsuite', grp: 'settings',
      ar: { n: 'الأدوات', s: 'تصدير PGN، والكيبورد، والإشعارات، ونطق النقلات.', d: 'تصدير واستيراد PGN، واختصارات الكيبورد، وإشعارات الجهاز، ونطق النقلات بالصوت، وأنماط البوت، وإحصاءات كل افتتاح. إعدادات متقدمة لمن يريد التحكم الكامل.' },
      en: { n: 'Toolkit', s: 'PGN export, keyboard, notifications and spoken moves.', d: 'PGN out and in, keyboard shortcuts, device notifications, moves read out loud, bot styles and per-opening stats. Advanced switches for whoever wants full control.' } },

    { id: 'packs', g: '🎨', route: '#/packs', grp: 'settings',
      ar: { n: 'حزم الشكل', s: 'حزم تبدّل شكل الرقعة والقطع بالكامل.', d: 'حزم مدن ومواسم ومهن وأشكال، كل حزمة تبدّل القطع والأرضية والخلفية معًا لا لونًا واحدًا. تعمل أوفلاين وتُحفظ في الإعدادات.' },
      en: { n: 'Look packs', s: 'Packs that replace the look of the board and the pieces.', d: 'City, season, job and shape packs; each one swaps the pieces, the board and the background together rather than one colour. They work offline and are saved in settings.' } },

    { id: 'scan', g: '📷', route: '#/scan', grp: 'settings',
      ar: { n: 'من الصورة للرقعة', s: 'صورة رقعة تتحول إلى وضع تلعب عليه.', d: 'تختار صورة ورقعة، والموقع يقصّ المربعات ويحاول قراءة الوضع. القراءة من صورة حقيقية ليست مضمونة، فتراجع الوضع قبل اللعب.' },
      en: { n: 'Photo to board', s: 'A photo of a board becomes a position you can play.', d: 'You pick a photo and a board, and the site crops the squares and tries to read the position. Reading a real photo is not guaranteed, so check the position before playing.' } },

    { id: 'puzzlerush', g: '⚡', route: '#/puzzlerush', grp: 'settings',
      ar: { n: 'تحدي الوقت', s: 'أكبر عدد ألغاز قبل أن ينتهي الوقت، والخطأ يخصم.', d: 'لغز بعد لغز ضد الساعة، والخطأ يخصم عشر ثوانٍ. أفضل نتيجة تُحفظ لكل مستوى، فتتابع تحسّنك رقمًا برقم.' },
      en: { n: 'Puzzle rush', s: 'As many puzzles as you can before time runs out; a miss costs.', d: 'Puzzle after puzzle against the clock, and a wrong answer costs ten seconds. The best score is kept per level, so you can follow the improvement number by number.' } }
  ];

  /* ---------------------------------------------------------------- *
   *  small helpers                                                   *
   * ---------------------------------------------------------------- */
  var AR_LANGS = { ar: 1, eg: 1, fl: 1, sd: 1, lb: 1, sy: 1, ma: 1, sa: 1 };

  function lang() {
    var l = '';
    try { l = window.I18N ? I18N.getLang() : ''; } catch (e) {}
    return AR_LANGS[l] ? 'ar' : 'en';
  }
  function L(o) { return (o && (o[lang()] || o.en)) || {}; }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function routeName() {
    return (location.hash || '#/home').replace(/^#\/?/, '').split('/')[0] || 'home';
  }
  function secOf(name) {
    for (var i = 0; i < SECS.length; i++) if (SECS[i].id === name) return SECS[i];
    return null;
  }

  /* ---------------------------------------------------------------- *
   *  the line under the page title                                   *
   * ---------------------------------------------------------------- */
  /* a page counts as already described when the block that holds its title
     carries a second line of text: most pages in the site already have one,
     and those are left exactly as they are */
  function hasLine(box, title) {
    var nodes = box.querySelectorAll('p, .page-sub, [class*="-sub"], [class*="Sub"], .xp-head-txt, .st-head-txt, .sm-head-txt, .ps-head-info, .bg-head-top, .wk-head-top, .ins-sub');
    for (var i = 0; i < nodes.length; i++) {
      var t = (nodes[i].textContent || '').replace(/\s+/g, ' ').trim();
      if (!t || t === title) continue;
      if (t.indexOf(title) === 0 && t.length < title.length + 3) continue;
      return true;
    }
    return false;
  }

  function injectSub() {
    var view = document.getElementById('view');
    if (!view) return;
    var page = view.querySelector('.page') || view;
    var old = view.querySelector('.sd-sub');
    if (old && old.parentNode) old.parentNode.removeChild(old);
    var sec = secOf(routeName());
    if (!sec) return;
    var h = page.querySelector('h1, h2, .page-title');
    if (!h) return;
    var box = h;
    while (box.parentElement && box.parentElement !== page) box = box.parentElement;
    if (hasLine(box, (h.textContent || '').replace(/\s+/g, ' ').trim())) return;

    var p = document.createElement('p');
    p.className = 'page-sub sd-sub';
    p.textContent = L(sec).s || '';

    var cs = null;
    try { cs = window.getComputedStyle(box); } catch (e) {}
    var flexRow = cs && cs.display.indexOf('flex') === 0 && cs.flexDirection.indexOf('row') === 0;
    if (box === h || box === page) {
      /* the title is a direct child of the page: the line follows it */
      h.parentNode.insertBefore(p, h.nextSibling);
    } else if (flexRow) {
      /* a title inside a flex row: the line goes under the whole row */
      box.parentNode.insertBefore(p, box.nextSibling);
    } else {
      h.parentNode.insertBefore(p, h.nextSibling);
    }
  }

  /* ---------------------------------------------------------------- *
   *  the settings block                                              *
   * ---------------------------------------------------------------- */
  function blockHtml() {
    var ar = lang() === 'ar';
    var head = '<div class="set-row col sd-head"><div class="set-lab">' +
      esc(ar ? 'شرح الموقع' : 'Site guide') +
      '<span class="set-hint">' + esc(ar
        ? 'كل قسم في الموقع: هو إيه، وبيفيدك في إيه، ولينك يفتحه.'
        : 'Every section: what it is, what it gives you, and a link that opens it.') +
      '</span></div></div>';

    var out = '<div class="set-group sd-group" id="sdGroup">' + head;
    GROUPS.forEach(function (g) {
      var rows = SECS.filter(function (s) { return s.grp === g.id; }).map(function (s) {
        var tx = L(s);
        return '<a class="sd-row" href="' + esc(s.route) + '" data-sd="' + s.id + '">' +
          '<span class="sd-g" aria-hidden="true">' + esc(s.g) + '</span>' +
          '<span class="sd-tx"><b>' + esc(tx.n) + '</b><span>' + esc(tx.d) + '</span></span>' +
          '<span class="sd-go">' + esc(ar ? 'افتح' : 'Open') + '</span></a>';
      }).join('');
      if (!rows) return;
      out += '<details class="sd-grp"' + (g.id === 'start' ? ' open' : '') + '>' +
        '<summary><span class="sd-ic" aria-hidden="true">' + esc(g.ic) + '</span>' +
        '<span>' + esc(ar ? g.ar : g.en) + '</span>' +
        '<span class="sd-n">' + SECS.filter(function (s) { return s.grp === g.id; }).length + '</span></summary>' +
        '<div class="sd-rows">' + rows + '</div></details>';
    });
    return out + '</div>';
  }

  function injectSettings() {
    var page = document.querySelector('#view .page.settings');
    if (!page) return;
    var old = page.querySelector('#sdGroup');
    if (old && old.parentNode) old.parentNode.removeChild(old);
    var wrap = document.createElement('div');
    wrap.innerHTML = blockHtml();
    var box = wrap.firstElementChild;
    var danger = page.querySelector('.set-group.danger');
    if (danger && danger.parentNode) danger.parentNode.insertBefore(box, danger);
    else page.appendChild(box);
  }

  /* ---------------------------------------------------------------- *
   *  install                                                         *
   * ---------------------------------------------------------------- */
  function install() {
    if (!window.App || App.__sdInstalled) return;
    App.__sdInstalled = true;

    var render = App.render;
    App.render = function () {
      var out = render.apply(App, arguments);
      try { injectSub(); } catch (e) {}
      return out;
    };

    var settings = App.renderSettings;
    if (typeof settings === 'function') {
      App.renderSettings = function () {
        var out = settings.apply(App, arguments);
        try { injectSettings(); } catch (e) {}
        return out;
      };
    }

    /* modules that draw a page after App.render (a slow engine, a timer) can
       wipe the line: put it back a moment later, once */
    var hash = '';
    setInterval(function () {
      if (location.hash === hash) return;
      hash = location.hash;
      setTimeout(function () { try { injectSub(); } catch (e) {} }, 350);
    }, 400);

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', function () { try { injectSub(); } catch (e) {} });
    } else {
      try { injectSub(); } catch (e) {}
    }
  }

  window.SiteDesc = {
    sections: function () { return SECS.slice(); },
    groups: function () { return GROUPS.slice(); },
    open: function (id) { var s = secOf(id); if (s) location.hash = s.route; },
    refresh: function () { try { injectSub(); } catch (e) {} try { injectSettings(); } catch (e) {} }
  };

  install();
})();
