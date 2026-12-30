/* «الفتحات» — شرح مبسط لأشهر فتحات الشطرنج: نقلات الفتحة تتنقل على رقعة
   صغيرة خطوة بخطوة مع سبب كل نقلة، وزرار «درّبني» بيخلي اللاعب يلعب نقلات
   الفتحة بنفسه ويتصحح له. ملف مستقل: كل النصوص جواه (فصحى + مصري + إنجليزي)،
   والتقدم بيتحفظ في localStorage بمفتاح خاص بالقسم. الرقعة بتستخدم محرك
   الموقع (chess.min.js) والرسم الموجود (board.js / pieces.js). */
(function () {
  'use strict';

  var KEY = 'shab7maser_openings_v1';

  /* ---------------- النصوص العامة ---------------- */
  var UI = {
    ar: {
      nav: 'الفتحات',
      title: 'الفتحات',
      sub: 'أشهر فتحات الشطرنج، نقلاتها واحدة واحدة وليه كل نقلة بتتلعب، وبعدها تلعبها بنفسك على الرقعة.',
      overall: 'أتممت {n} من {t} فتحة',
      open: 'افتح الفتحة',
      back: 'كل الفتحات',
      learnTab: 'النقلات خطوة بخطوة',
      drillTab: 'درّبني عليها',
      first: 'البداية',
      prev: 'النقلة السابقة',
      next: 'النقلة التالية',
      last: 'آخر نقلة',
      stepOf: 'النقلة {n} من {t}',
      startPos: 'الوضع الابتدائي: كل قطعة في مكانها قبل أي نقلة.',
      white: 'الأبيض',
      black: 'الأسود',
      whyTitle: 'ليه النقلة دي؟',
      tipTitle: 'نصيحة',
      drillIntro: 'هتلعب دور الأبيض. العب نقلات الفتحة بالترتيب، وأنا هرد عن الأسود.',
      drillStart: 'يلا نبدأ',
      drillTurn: 'دورك: العب {m}',
      drillBot: 'الأسود بيلعب…',
      drillWrong: 'نقلة قانونية، بس مش نقلات الفتحة. جرّب تاني.',
      drillIllegal: 'دي مش نقلة قانونية.',
      drillHint: 'القطعة اللي عليها الدور هي اللي في المربع المضيء.',
      drillDone: 'تمام! لعبت الفتحة كلها صح.',
      drillReset: 'من الأول',
      hint: 'تلميح',
      doneTag: 'خلصت',
      nextOpening: 'الفتحة اللي بعدها',
      sideWhite: 'الأبيض',
      sideBlack: 'الأسود',
      movesTitle: 'النقلات'
    },
    eg: {
      nav: 'الفتحات',
      title: 'الفتحات',
      sub: 'أشهر فتحات الشطرنج، نقلاتها واحدة واحدة وليه كل نقلة بتتلعب، وبعدها تلعبها بنفسك على الرقعة.',
      overall: 'خلصت {n} من {t} فتحة',
      open: 'افتح الفتحة',
      back: 'كل الفتحات',
      learnTab: 'النقلات خطوة بخطوة',
      drillTab: 'درّبني عليها',
      first: 'البداية',
      prev: 'النقلة اللي فاتت',
      next: 'النقلة اللي بعدها',
      last: 'آخر نقلة',
      stepOf: 'النقلة {n} من {t}',
      startPos: 'الوضع الابتدائي: كل قطعة في مكانها قبل أي نقلة.',
      white: 'الأبيض',
      black: 'الأسود',
      whyTitle: 'ليه النقلة دي؟',
      tipTitle: 'نصيحة',
      drillIntro: 'هتلعب دور الأبيض. العب نقلات الفتحة بالترتيب، وأنا هرد عن الأسود.',
      drillStart: 'يلا نبدأ',
      drillTurn: 'دورك: العب {m}',
      drillBot: 'الأسود بيلعب…',
      drillWrong: 'دي نقلة قانونية، بس مش نقلات الفتحة. جرّب تاني.',
      drillIllegal: 'دي مش نقلة قانونية.',
      drillHint: 'القطعة اللي عليها الدور هي اللي في المربع المضيء.',
      drillDone: 'تمام! لعبت الفتحة كلها صح.',
      drillReset: 'من الأول',
      hint: 'تلميح',
      doneTag: 'خلصت',
      nextOpening: 'الفتحة اللي بعدها',
      sideWhite: 'الأبيض',
      sideBlack: 'الأسود',
      movesTitle: 'النقلات'
    },
    en: {
      nav: 'Openings',
      title: 'Openings',
      sub: 'The best-known chess openings, move by move, with the reason behind each one — then you play them yourself on the board.',
      overall: '{n} of {t} openings finished',
      open: 'Open the opening',
      back: 'All openings',
      learnTab: 'Move by move',
      drillTab: 'Practise it',
      first: 'Start',
      prev: 'Previous move',
      next: 'Next move',
      last: 'Last move',
      stepOf: 'Move {n} of {t}',
      startPos: 'Starting position: every piece on its home square.',
      white: 'White',
      black: 'Black',
      whyTitle: 'Why this move?',
      tipTitle: 'Tip',
      drillIntro: 'You play White. Play the opening moves in order and I answer for Black.',
      drillStart: 'Let us start',
      drillTurn: 'Your turn: play {m}',
      drillBot: 'Black is moving…',
      drillWrong: 'A legal move, but not part of this opening. Try again.',
      drillIllegal: 'That move is not legal.',
      drillHint: 'The piece to move is the one on the highlighted square.',
      drillDone: 'Done — you played the whole opening correctly.',
      drillReset: 'Start over',
      hint: 'Hint',
      doneTag: 'Done',
      nextOpening: 'Next opening',
      sideWhite: 'White',
      sideBlack: 'Black',
      movesTitle: 'The moves'
    }
  };

  /* ---------------- الفتحات ---------------- */
  /* كل فتحة: الاسم، سطر تعريفي، الفكرة، النقلات (كل نقلة وسببها)، ونصيحة. */
  var OPENINGS = [
    {
      id: 'italian',
      name: ['الفتحة الإيطالية', 'الفتحة الإيطالية', 'Italian Game'],
      tag: ['أشهر فتحة للمبتدئين', 'أشهر فتحة للمبتدئين', 'The classic beginner opening'],
      idea: ['تطوير سريع لكل القطع والضغط على أضعف نقطة عند الخصم: البيدق f7.',
        'بتطلّع قطعك بسرعة وبتضغط على أضعف نقطة عند الخصم: البيدق f7.',
        'Fast development and pressure on Black\'s weakest point: the f7 pawn.'],
      moves: [
        { san: 'e4', why: ['نأخذ وسط الرقعة ونفتح الطريق للوزير والفيل.', 'بناخد وسط الرقعة وبنفتح الطريق للوزير والفيل.', 'Take the centre and open lines for the queen and bishop.'] },
        { san: 'e5', why: ['الأسود يرد بالمثل حتى لا يترك لنا الوسط وحده.', 'الأسود بيرد بنفس الطريقة عشان ميسيبلكش الوسط لوحدك.', 'Black answers the same way so White does not own the centre.'] },
        { san: 'Nf3', why: ['الحصان يخرج ويهدد البيدق e5 مباشرة.', 'الحصان بيطلع ويهدد البيدق e5 على طول.', 'The knight develops and hits the e5 pawn.'] },
        { san: 'Nc6', why: ['الأسود يحمي البيدق ويطوّر حصانه في نقلة واحدة.', 'الأسود بيحمي البيدق ويطلّع حصانه في نقلة واحدة.', 'Black defends the pawn and develops in one move.'] },
        { san: 'Bc4', why: ['الفيل يستهدف f7: أضعف نقطة عند الأسود لأن الملك وحده هو اللي بيحميها.', 'الفيل بيستهدف f7: أضعف نقطة عند الأسود لأن الملك بس اللي بيحميها.', 'The bishop aims at f7 — guarded by the king alone.'] },
        { san: 'Bc5', why: ['الأسود يخرج فيله بنفس الفكرة ويستهدف f2.', 'الأسود بيطلّع فيله بنفس الفكرة وبيستهدف f2.', 'Black mirrors it and eyes f2.'] }
      ],
      tip: ['لو لعب الأسود Nf6 بعد كده، خذ بالك من جامبت الحصان على e5.',
        'لو الأسود لعب Nf6 بعد كده، خد بالك من جامبت الحصان على e5.',
        'If Black plays Nf6 next, watch out for a knight jump on e5.']
    },
    {
      id: 'spanish',
      name: ['الفتحة الإسبانية', 'الفتحة الإسبانية', 'Spanish Game'],
      tag: ['أقدم فتحة مسجّلة', 'أقدم فتحة مسجّلة', 'The oldest recorded opening'],
      idea: ['الضغط على الحصان الذي يحمي البيدق e5 بدل مهاجمة البيدق نفسه.',
        'بنضغط على الحصان اللي بيحمي البيدق e5 بدل ما نهجم على البيدق نفسه.',
        'Pressure the knight that defends e5 instead of attacking the pawn itself.'],
      moves: [
        { san: 'e4', why: ['البداية المعتادة: وسط الرقعة.', 'البداية المعتادة: وسط الرقعة.', 'The usual start: the centre.'] },
        { san: 'e5', why: ['الأسود يرد بالتساوي.', 'الأسود بيرد بالتساوي.', 'Black replies symmetrically.'] },
        { san: 'Nf3', why: ['تهديد مباشر للبيدق e5.', 'تهديد مباشر للبيدق e5.', 'A direct threat to the e5 pawn.'] },
        { san: 'Nc6', why: ['الحصان يحمي البيدق.', 'الحصان بيحمي البيدق.', 'The knight defends the pawn.'] },
        { san: 'Bb5', why: ['الفيل يربط الحصان c6، فيصبح البيدق e5 محميًا بحصان تحت ضغط.', 'الفيل بيربط الحصان c6، فالبيدق e5 بيبقى محمي بحصان تحت ضغط.', 'The bishop pins the c6 knight, so e5 is defended by a pressured piece.'] },
        { san: 'a6', why: ['الأسود يسأل الفيل: إما تبادل أو تراجع، فيكسب وقتًا.', 'الأسود بيسأل الفيل: يا تبدل يا تتراجع، فبيكسب وقت.', 'Black asks the bishop to decide: trade or retreat.'] }
      ],
      tip: ['الفتحة دي بتلعب على المدى الطويل: ضغط بطيء ومتعب للخصم.',
        'الفتحة دي بتلعب على المدى الطويل: ضغط بطيء ومتعب للخصم.',
        'A long-game opening: slow, tiring pressure.']
    },
    {
      id: 'sicilian',
      name: ['الفتحة الصقلية', 'الفتحة الصقلية', 'Sicilian Defence'],
      tag: ['أقوى رد على e4', 'أقوى رد على e4', 'The sharpest answer to e4'],
      idea: ['الأسود لا يوازن الوسط بل يضرب d4 ويلعب على عدم التماثل: هو يهجم على جناح الوزير وأنت على جناح الملك.',
        'الأسود مبيوازنش الوسط، بيضرب d4 ويلعب على عدم التماثل: هو بيهجم على جناح الوزير وإنت على جناح الملك.',
        'Black avoids a symmetrical centre, hits d4, and plays for an unbalanced game.'],
      moves: [
        { san: 'e4', why: ['الأبيض يأخذ الوسط.', 'الأبيض بياخد الوسط.', 'White takes the centre.'] },
        { san: 'c5', why: ['الأسود يضرب d4 بدل e5، فيخلق لعبًا غير متساوٍ من أول نقلة.', 'الأسود بيضرب d4 بدل e5، فبيخلق لعب غير متساوي من أول نقلة.', 'Black hits d4 instead of playing e5, unbalancing the game at once.'] },
        { san: 'Nf3', why: ['تطوير وتهديد للمربع d4 قبل فتحه.', 'تطوير وتهديد لمربع d4 قبل ما يتفتح.', 'Develop and prepare for d4.'] },
        { san: 'd6', why: ['الأسود يفتح الطريق لفيله ويحضّر الحصان على f6.', 'الأسود بيفتح الطريق لفيله وبيحضّر الحصان على f6.', 'Black frees the bishop and prepares Nf6.'] },
        { san: 'd4', why: ['الأبيض يفتح الوسط ويستغل أنه سبق في التطوير.', 'الأبيض بيفتح الوسط وبيستغل إنه سبق في التطوير.', 'White opens the centre while ahead in development.'] },
        { san: 'cxd4', why: ['الأسود يبادل بيدق الجناح ببيدق الوسط، فيبعد حصان الأبيض عن مركز الرقعة.', 'الأسود بيبادل بيدق الجناح ببيدق الوسط، فبيبعد حصان الأبيض عن وسط الرقعة.', 'Black trades a wing pawn for a centre pawn and pulls the white knight away.'] }
      ],
      tip: ['أكتر فتحة بتكسب في المستويات العالية، بس محتاجة حفظ كتير.',
        'أكتر فتحة بتكسب في المستويات العالية، بس محتاجة حفظ كتير.',
        'The highest-scoring reply at the top level, but it needs a lot of study.']
    },
    {
      id: 'french',
      name: ['الفتحة الفرنسية', 'الفتحة الفرنسية', 'French Defence'],
      tag: ['دفاع صلب ومغلق', 'دفاع صلب ومغلق', 'Solid and closed'],
      idea: ['الأسود يبني حصنًا صلبًا ثم يضرب مركز الأبيض بـ d5.',
        'الأسود بيبني حصن صلب وبعدين بيضرب مركز الأبيض بـ d5.',
        'Black builds a solid wall, then strikes at the centre with d5.'],
      moves: [
        { san: 'e4', why: ['الوسط للأبيض.', 'الوسط للأبيض.', 'The centre belongs to White.'] },
        { san: 'e6', why: ['الأسود يفتح الطريق لفيله f8 ويجهّز d5، بس يقفل فيل c8 مؤقتًا.', 'الأسود بيفتح الطريق لفيله f8 وبيجهّز d5، بس بيقفل فيل c8 مؤقتًا.', 'Black frees the f8 bishop and prepares d5, at the cost of the c8 bishop.'] },
        { san: 'd4', why: ['الأبيض يبني وسطًا قويًا.', 'الأبيض بيبني وسط قوي.', 'White builds a strong centre.'] },
        { san: 'd5', why: ['الأسود يضرب قاعدة الوسط على طول.', 'الأسود بيضرب قاعدة الوسط على طول.', 'Black hits the centre base immediately.'] },
        { san: 'e5', why: ['الأبيض يوسّع مساحته ويبعد الحصان عن f6.', 'الأبيض بيوسّع مساحته وبيبعد الحصان عن f6.', 'White gains space and takes f6 from the knight.'] },
        { san: 'c5', why: ['الأسود يضرب سلسلة البيدق من الجناح: أشهر خطة في الفرنسية.', 'الأسود بيضرب سلسلة البيدق من الجناح: أشهر خطة في الفرنسية.', 'Black attacks the pawn chain from the side: the main French plan.'] }
      ],
      tip: ['الفيل c8 بيفضل محبوس، فخطة الأسود بتدور حواليه.',
        'الفيل c8 بيفضل محبوس، فخطة الأسود بتدور حواليه.',
        'The c8 bishop stays locked in, so Black\'s plan is built around it.']
    },
    {
      id: 'queens-gambit',
      name: ['جامبت الوزير', 'جامبت الوزير', 'Queen\'s Gambit'],
      tag: ['فتحة المستوى المتوسط', 'فتحة المستوى المتوسط', 'The next step up'],
      idea: ['عرض بيدق جانبي لكسب الوسط، وليس تضحية حقيقية: البيدق بيرجع.',
        'عرض بيدق جانبي عشان تكسب الوسط، ومش تضحية حقيقية: البيدق بيرجع.',
        'A pawn offer to win the centre — not a real sacrifice, the pawn comes back.'],
      moves: [
        { san: 'd4', why: ['سيطرة على الوسط من ناحية الوزير.', 'سيطرة على الوسط من ناحية الوزير.', 'Control the centre from the queen\'s side.'] },
        { san: 'd5', why: ['الأسود يقفل الوسط ويحجز مكانه.', 'الأسود بيقفل الوسط وبيحجز مكانه.', 'Black blocks the centre and stakes a claim.'] },
        { san: 'c4', why: ['عرض بيدق: لو أخذه الأسود نستعيده ونسيطر على الوسط.', 'عرض بيدق: لو الأسود خده بنستعيده وبنسيطر على الوسط.', 'The gambit: if Black takes, White regains the pawn and owns the centre.'] },
        { san: 'e6', why: ['الأسود يسند d5 ويفتح الطريق لفيله f8.', 'الأسود بيسند d5 ويفتح الطريق لفيله f8.', 'Black supports d5 and frees the f8 bishop.'] },
        { san: 'Nc3', why: ['الحصان يضغط على d5 ويزود السيطرة على الوسط.', 'الحصان بيضغط على d5 وبيزود السيطرة على الوسط.', 'The knight presses d5 and adds to the centre grip.'] },
        { san: 'Nf6', why: ['الأسود يطوّر ويحافظ على التوازن.', 'الأسود بيطوّر وبيحافظ على التوازن.', 'Black develops and keeps the balance.'] }
      ],
      tip: ['لو الأسود مسك البيدق (dxc4) متقلقش، هترجعه بسهولة.',
        'لو الأسود مسك البيدق (dxc4) متقلقش، هترجعه بسهولة.',
        'If Black grabs the pawn (dxc4), do not worry: you win it back easily.']
    },
    {
      id: 'london',
      name: ['الفتحة اللندنية', 'الفتحة اللندنية', 'London System'],
      tag: ['سهلة ومريحة', 'سهلة ومريحة', 'Easy and comfortable'],
      idea: ['شكل واحد تلعبه في كل مباراة تقريبًا، من غير حفظ نظريات.',
        'شكل واحد بتلعبه في كل مباراة تقريبًا، من غير حفظ نظريات.',
        'One setup you can play almost every game, with no theory to memorise.'],
      moves: [
        { san: 'd4', why: ['وسط من ناحية الوزير.', 'وسط من ناحية الوزير.', 'A centre from the queen\'s side.'] },
        { san: 'd5', why: ['رد الأسود المعتاد.', 'رد الأسود المعتاد.', 'Black\'s usual reply.'] },
        { san: 'Nf3', why: ['تطوير طبيعي وبيمنع e5.', 'تطوير طبيعي وبيمنع e5.', 'Natural development that stops e5.'] },
        { san: 'Nf6', why: ['الأسود يطوّر حصانه.', 'الأسود بيطوّر حصانه.', 'Black develops a knight.'] },
        { san: 'Bf4', why: ['الفيل يخرج قبل ما يقفل عليه البيدق، ويضغط على c7 وd6.', 'الفيل بيطلع قبل ما البيدق يقفل عليه، وبيضغط على c7 وd6.', 'The bishop comes out before the pawn chain closes, eyeing c7 and d6.'] },
        { san: 'e6', why: ['الأسود يفتح الطريق لفيله f8 ويحضّر Bd6 لتبادل الفيل.', 'الأسود بيفتح الطريق لفيله f8 وبيحضّر Bd6 عشان يبادل الفيل.', 'Black frees the f8 bishop and prepares Bd6 to trade it off.'] }
      ],
      tip: ['مناسبة لو مش بتحب تحفظ: نفس النقلات تقريبًا في كل مباراة.',
        'مناسبة لو مش بتحب تحفظ: نفس النقلات تقريبًا في كل مباراة.',
        'Great if you dislike memorising: the same moves almost every game.']
    },
    {
      id: 'caro-kann',
      name: ['الفتحة الكارو-كان', 'الفتحة الكارو-كان', 'Caro-Kann Defence'],
      tag: ['صلبة وبتحمي الفيل', 'صلبة وبتحمي الفيل', 'Solid, keeps the bishop free'],
      idea: ['الأسود يسند d5 ببيدق c6 ويحافظ على فيله حرًا، عكس الفرنسية.',
        'الأسود بيسند d5 ببيدق c6 وبيحافظ على فيله حر، عكس الفرنسية.',
        'Black backs d5 with c6 and keeps the light bishop free, unlike the French.'],
      moves: [
        { san: 'e4', why: ['الأبيض يأخذ الوسط.', 'الأبيض بياخد الوسط.', 'White takes the centre.'] },
        { san: 'c6', why: ['الأسود يجهّز d5 من غير ما يقفل فيل c8.', 'الأسود بيجهّز d5 من غير ما يقفل فيل c8.', 'Black prepares d5 without locking in the c8 bishop.'] },
        { san: 'd4', why: ['الأبيض يبني وسطًا كبيرًا.', 'الأبيض بيبني وسط كبير.', 'White builds a big centre.'] },
        { san: 'd5', why: ['الأسود يضرب البيدق e4 ويوازن الوسط.', 'الأسود بيضرب البيدق e4 وبيوازن الوسط.', 'Black challenges e4 and evens the centre.'] },
        { san: 'Nc3', why: ['الأبيض يحمي e4 ويضغط على d5.', 'الأبيض بيحمي e4 وبيضغط على d5.', 'White defends e4 and presses d5.'] },
        { san: 'dxe4', why: ['الأسود يبادل عشان يفتح الطريق لفيله ويبعد بيدق الأبيض.', 'الأسود بيبادل عشان يفتح الطريق لفيله وبيبعد بيدق الأبيض.', 'Black trades to free the bishop and pull the white pawn away.'] }
      ],
      tip: ['الفرق عن الفرنسية: فيل c8 بيطلع حر، بس الأسود بياخد وقت أطول.',
        'الفرق عن الفرنسية: فيل c8 بيطلع حر، بس الأسود بياخد وقت أطول.',
        'Versus the French: the c8 bishop is free, but Black needs more time.']
    },
    {
      id: 'kings-indian',
      name: ['الفتحة الهندية الملكية', 'الفتحة الهندية الملكية', 'King\'s Indian Defence'],
      tag: ['هجوم من الجناح', 'هجوم من الجناح', 'Attack from the wing'],
      idea: ['الأسود يترك الوسط للأبيض مؤقتًا، ثم يضربه بـ e5 أو c5.',
        'الأسود بيسيب الوسط للأبيض مؤقتًا، وبعدين بيضربه بـ e5 أو c5.',
        'Black lets White have the centre for now, then attacks it with e5 or c5.'],
      moves: [
        { san: 'd4', why: ['الأبيض يأخذ الوسط.', 'الأبيض بياخد الوسط.', 'White takes the centre.'] },
        { san: 'Nf6', why: ['الأسود يطوّر من غير ما يشغل وسطًا في الأول.', 'الأسود بيطوّر من غير ما يشغل وسط في الأول.', 'Black develops without committing to the centre yet.'] },
        { san: 'c4', why: ['الأبيض يوسّع سيطرته على الوسط.', 'الأبيض بيوسّع سيطرته على الوسط.', 'White widens the centre grip.'] },
        { san: 'g6', why: ['الأسود يجهّز فيلًا قويًا على g7.', 'الأسود بيجهّز فيل قوي على g7.', 'Black prepares a strong bishop on g7.'] },
        { san: 'Nc3', why: ['تطوير طبيعي وضغط على d5.', 'تطوير طبيعي وضغط على d5.', 'Natural development, pressing d5.'] },
        { san: 'Bg7', why: ['الفيل يقف على القطر الطويل ويضغط على d4.', 'الفيل بيقف على القطر الطويل وبيضغط على d4.', 'The bishop takes the long diagonal and eyes d4.'] }
      ],
      tip: ['بعد كده الأسود بيلعب d6 وe5: يبني مركز ثم يضربه.',
        'بعد كده الأسود بيلعب d6 وe5: يبني مركز وبعدين يضربه.',
        'Next Black plays d6 and e5: build a centre, then hit White\'s.']
    }
  ];

  /* ---------------- أدوات ---------------- */
  function lang() {
    var l = (window.I18N && window.I18N.getLang) ? window.I18N.getLang() : 'ar';
    return (l === 'ar' || l === 'eg') ? l : 'en';
  }
  function t(key, params) {
    var d = UI[lang()] || UI.eg;
    var s = d[key];
    if (s == null) s = UI.en[key];
    if (s == null) return key;
    if (params) s = s.replace(/\{(\w+)\}/g, function (m, k) { return params[k] != null ? params[k] : m; });
    return s;
  }
  function pick(triple) {
    if (triple == null) return '';
    if (typeof triple === 'string') return triple;
    var i = lang() === 'en' ? 2 : (lang() === 'eg' ? 1 : 0);
    return triple[i] || triple[0] || '';
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  function snd(name) {
    if (window.Sound && typeof window.Sound[name] === 'function') {
      try { window.Sound[name](); } catch (e) {}
    }
  }

  /* ---------------- التقدم ---------------- */
  var prog = loadProgress();
  function loadProgress() {
    var empty = { done: {}, v: 1 };
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return empty;
      var d = JSON.parse(raw);
      if (!d || typeof d !== 'object' || !d.done) return empty;
      return { done: d.done, v: 1 };
    } catch (e) { return empty; }
  }
  function saveProgress() {
    try { localStorage.setItem(KEY, JSON.stringify(prog)); } catch (e) {}
  }
  function isDone(id) { return !!prog.done[id]; }
  function markDone(id) {
    if (prog.done[id]) return;
    prog.done[id] = 1;
    saveProgress();
  }
  function doneCount() {
    var n = 0;
    OPENINGS.forEach(function (o) { if (isDone(o.id)) n++; });
    return n;
  }

  /* ---------------- مواضع الفتحة ---------------- */
  /* كل خطوة: الموضع بعد النقلة + النقلة نفسها + مين لعبها */
  function stepsOf(op) {
    var c = new Chess();
    var out = [{ fen: c.fen(), san: null, side: null }];
    for (var i = 0; i < op.moves.length; i++) {
      var mv = null;
      try { mv = c.move(op.moves[i].san); } catch (e) { mv = null; }
      if (!mv) {
        if (window.console) console.warn('openings: bad move', op.id, op.moves[i].san);
        break;
      }
      out.push({ fen: c.fen(), san: mv.san, side: mv.color, move: mv });
    }
    return out;
  }

  /* رقعة صغيرة ساكنة للكارت (بتستخدم نفس رسم القطع) */
  function miniBoard(fen) {
    var rows = String(fen || '').split(' ')[0].split('/');
    var html = '';
    for (var r = 0; r < 8; r++) {
      var row = rows[r] || '8';
      var col = 0;
      for (var i = 0; i < row.length; i++) {
        var ch = row[i];
        if (ch >= '1' && ch <= '8') {
          for (var k = 0; k < +ch; k++) { html += '<span class="op-mc ' + (((r + col) % 2) ? 'd' : 'l') + '"></span>'; col++; }
        } else {
          var white = ch === ch.toUpperCase();
          var key = (white ? 'w' : 'b') + ch.toUpperCase();
          html += '<span class="op-mc ' + (((r + col) % 2) ? 'd' : 'l') + '">' +
            '<svg viewBox="0 0 45 45" aria-hidden="true">' + (window.PIECE_SVG[key] || '') + '</svg></span>';
          col++;
        }
      }
    }
    return '<div class="op-mini" dir="ltr">' + html + '</div>';
  }

  /* ---------------- حالة الصفحة ---------------- */
  var live = { board: null, timers: [], onRoute: false };

  function later(fn, ms) {
    var id = setTimeout(function () {
      var i = live.timers.indexOf(id);
      if (i > -1) live.timers.splice(i, 1);
      fn();
    }, ms);
    live.timers.push(id);
    return id;
  }
  function teardown() {
    live.timers.forEach(function (id) { clearTimeout(id); });
    live.timers = [];
    if (live.board && live.board.destroy) { try { live.board.destroy(); } catch (e) {} }
    live.board = null;
    live.onRoute = false;
  }
  window.addEventListener('hashchange', function () {
    var route = (location.hash || '#/home').replace(/^#\/?/, '').split('/')[0];
    if (route !== 'openings' && live.onRoute) teardown();
  });

  function go(hash) {
    if (location.hash === hash) Openings.render();
    else location.hash = hash;
  }
  function routeId() {
    var parts = (location.hash || '#/home').replace(/^#\/?/, '').split('/');
    return parts[0] === 'openings' ? (parts[1] || '') : '';
  }

  /* ---------------- صفحة القسم ---------------- */
  function renderSection(host) {
    var done = doneCount(), all = OPENINGS.length;
    var pct = all ? Math.round(done / all * 100) : 0;
    var wrap = el('div', 'page op-page');
    var cards = OPENINGS.map(function (op) {
      var st = stepsOf(op);
      var lastFen = st[st.length - 1].fen;
      return '<button class="op-card' + (isDone(op.id) ? ' is-done' : '') + '" data-id="' + op.id + '">' +
        '<span class="op-card-board">' + miniBoard(lastFen) + '</span>' +
        '<span class="op-card-body">' +
        '  <span class="op-card-title">' + esc(pick(op.name)) + '</span>' +
        '  <span class="op-card-tag">' + esc(pick(op.tag)) + '</span>' +
        '  <span class="op-card-moves" dir="ltr">' + esc(op.moves.map(function (m) { return m.san; }).slice(0, 6).join(' ')) + '</span>' +
        '  <span class="op-card-foot">' + (isDone(op.id) ? '<span class="op-done">✓ ' + esc(t('doneTag')) + '</span>' : '<span class="op-open">' + esc(t('open')) + '</span>') + '</span>' +
        '</span>' +
        '</button>';
    }).join('');
    wrap.innerHTML =
      '<section class="op-hero">' +
      '  <h1 class="op-h1">' + esc(t('title')) + '</h1>' +
      '  <p class="op-sub">' + esc(t('sub')) + '</p>' +
      '  <div class="op-progress"><div class="op-bar"><i style="width:' + pct + '%"></i></div>' +
      '    <div class="op-progress-lab">' + esc(t('overall', { n: done, t: all })) + '</div></div>' +
      '</section>' +
      '<div class="op-grid">' + cards + '</div>';
    host.appendChild(wrap);
    wrap.querySelectorAll('.op-card').forEach(function (b) {
      b.addEventListener('click', function () { snd('click'); go('#/openings/' + b.dataset.id); });
    });
  }

  /* ---------------- صفحة الفتحة ---------------- */
  function renderOpening(host, id) {
    var op = null, idx = -1;
    OPENINGS.forEach(function (o, i) { if (o.id === id) { op = o; idx = i; } });
    if (!op) { renderSection(host); return; }

    var steps = stepsOf(op);
    var total = steps.length - 1;
    var mode = 'learn';
    var step = 0;

    var wrap = el('div', 'page op-page op-detail');
    wrap.innerHTML =
      '<div class="op-top"><button class="op-back" id="opBack">← ' + esc(t('back')) + '</button>' +
      '  <span class="op-crumb">' + esc((idx + 1) + ' / ' + OPENINGS.length) + '</span></div>' +
      '<h1 class="op-h1">' + esc(pick(op.name)) + '</h1>' +
      '<p class="op-sub">' + esc(pick(op.idea)) + '</p>' +
      '<div class="op-tabs">' +
      '  <button class="op-tab on" data-mode="learn">' + esc(t('learnTab')) + '</button>' +
      '  <button class="op-tab" data-mode="drill">' + esc(t('drillTab')) + '</button>' +
      '</div>' +
      '<section class="op-card-big" id="opMain"></section>' +
      '<section class="op-tip"><span class="op-tip-lab">' + esc(t('tipTitle')) + '</span><p>' + esc(pick(op.tip)) + '</p></section>' +
      '<div class="op-next" id="opNext"></div>';
    host.appendChild(wrap);
    live.onRoute = true;

    var main = wrap.querySelector('#opMain');
    var nextBox = wrap.querySelector('#opNext');

    wrap.querySelector('#opBack').addEventListener('click', function () { snd('click'); go('#/openings'); });

    function renderNext() {
      if (!isDone(op.id)) { nextBox.innerHTML = ''; return; }
      var nx = OPENINGS[idx + 1];
      nextBox.innerHTML = nx
        ? '<button class="btn primary" id="opNextBtn">' + esc(t('nextOpening')) + ' → ' + esc(pick(nx.name)) + '</button>'
        : '';
      var b = nextBox.querySelector('#opNextBtn');
      if (b) b.addEventListener('click', function () { snd('click'); go('#/openings/' + nx.id); });
    }

    /* ---- تبويب النقلات خطوة بخطوة ---- */
    function buildLearn() {
      destroyBoard();
      main.innerHTML =
        '<div class="op-stage">' +
        '  <div class="op-stage-board">' +
        '    <div class="op-boardwrap"><div class="board-host" id="opBoard"></div></div>' +
        '    <div class="op-controls">' +
        '      <button class="btn ghost" id="opFirst" title="' + esc(t('first')) + '">⏮</button>' +
        '      <button class="btn ghost" id="opPrev" title="' + esc(t('prev')) + '">◀</button>' +
        '      <span class="op-step" id="opStep"></span>' +
        '      <button class="btn ghost" id="opNext2" title="' + esc(t('next')) + '">▶</button>' +
        '      <button class="btn ghost" id="opLast" title="' + esc(t('last')) + '">⏭</button>' +
        '    </div>' +
        '  </div>' +
        '  <div class="op-stage-side">' +
        '    <div class="op-why" id="opWhy"></div>' +
        '    <div class="op-movelist" id="opMoves"></div>' +
        '  </div>' +
        '</div>';

      var chess = new Chess(steps[0].fen);
      var board = new window.Board(main.querySelector('#opBoard'), {
        orientation: 'w',
        interactive: false,
        getMoves: function () { return []; },
        canSelect: function () { return false; },
        onMove: function () {}
      });
      live.board = board;
      board.setPosition(chess);

      var stepEl = main.querySelector('#opStep');
      var whyEl = main.querySelector('#opWhy');
      var mvEl = main.querySelector('#opMoves');

      function paint() {
        var c = new Chess(steps[step].fen);
        board.setPosition(c);
        if (step > 0) board.highlightLast(steps[step].move.from, steps[step].move.to);
        stepEl.textContent = step === 0 ? t('first') : t('stepOf', { n: step, t: total });
        if (step === 0) {
          whyEl.className = 'op-why is-start';
          whyEl.innerHTML = '<p>' + esc(t('startPos')) + '</p>';
        } else {
          var mv = steps[step];
          var why = op.moves[step - 1].why;
          whyEl.className = 'op-why';
          whyEl.innerHTML =
            '<div class="op-why-head">' +
            '<span class="op-side ' + (mv.side === 'w' ? 'w' : 'b') + '">' + esc(t(mv.side === 'w' ? 'sideWhite' : 'sideBlack')) + '</span>' +
            '<span class="op-san" dir="ltr">' + esc(mv.san) + '</span>' +
            '</div>' +
            '<div class="op-why-lab">' + esc(t('whyTitle')) + '</div>' +
            '<p>' + esc(pick(why)) + '</p>';
        }
        var html = '<div class="op-mv-title">' + esc(t('movesTitle')) + '</div><div class="op-mv-row">';
        for (var i = 0; i < op.moves.length; i++) {
          if (i % 2 === 0) html += '<span class="op-mvnum">' + (i / 2 + 1) + '.</span>';
          html += '<button class="op-mv' + (step === i + 1 ? ' on' : '') + '" data-step="' + (i + 1) + '" dir="ltr">' +
            esc(op.moves[i].san) + '</button>';
        }
        html += '</div>';
        mvEl.innerHTML = html;
        mvEl.querySelectorAll('.op-mv').forEach(function (b) {
          b.addEventListener('click', function () {
            snd('click');
            step = +b.dataset.step;
            paint();
          });
        });
        main.querySelector('#opFirst').disabled = step === 0;
        main.querySelector('#opPrev').disabled = step === 0;
        main.querySelector('#opNext2').disabled = step >= total;
        main.querySelector('#opLast').disabled = step >= total;
      }

      main.querySelector('#opFirst').addEventListener('click', function () { snd('click'); step = 0; paint(); });
      main.querySelector('#opPrev').addEventListener('click', function () { snd('click'); step = Math.max(0, step - 1); paint(); });
      main.querySelector('#opNext2').addEventListener('click', function () { snd('click'); step = Math.min(total, step + 1); paint(); });
      main.querySelector('#opLast').addEventListener('click', function () { snd('click'); step = total; paint(); });
      paint();
    }

    /* ---- تبويب التدريب ---- */
    function buildDrill() {
      destroyBoard();
      main.innerHTML =
        '<div class="op-stage">' +
        '  <div class="op-stage-board">' +
        '    <div class="op-boardwrap"><div class="board-host" id="opBoard2"></div></div>' +
        '  </div>' +
        '  <div class="op-stage-side">' +
        '    <div class="op-drill-intro" id="opDrillIntro">' + esc(t('drillIntro')) + '</div>' +
        '    <div class="op-fb" id="opFb" aria-live="polite"></div>' +
        '    <div class="op-drill-actions">' +
        '      <button class="btn primary" id="opDrillGo">' + esc(t('drillStart')) + '</button>' +
        '      <button class="btn ghost" id="opDrillReset">' + esc(t('drillReset')) + '</button>' +
        '      <button class="btn ghost" id="opDrillHint" disabled>' + esc(t('hint')) + '</button>' +
        '    </div>' +
        '  </div>' +
        '</div>';

      var chess = new Chess();
      var board = new window.Board(main.querySelector('#opBoard2'), {
        orientation: 'w',
        getMoves: function (sq) { return running ? chess.moves({ square: sq, verbose: true }) : []; },
        canSelect: function (sq, color) { return running && color === 'w' && chess.turn() === 'w'; },
        onMove: function (from, to, meta) { if (running && !meta.illegal) attempt(from, to); }
      });
      live.board = board;
      board.setPosition(chess);

      var fb = main.querySelector('#opFb');
      var goBtn = main.querySelector('#opDrillGo');
      var resetBtn = main.querySelector('#opDrillReset');
      var hintBtn = main.querySelector('#opDrillHint');
      var ply = 0, running = false, busy = false, wrong = 0;

      function say(msg, kind) {
        fb.textContent = msg || '';
        fb.className = 'op-fb' + (kind ? ' ' + kind : '');
      }

      function prompt() {
        if (ply >= op.moves.length) return;
        say(t('drillTurn', { m: op.moves[ply].san }), '');
      }

      function start() {
        chess = new Chess();
        board.setPosition(chess);
        board.setInteractive(true);
        ply = 0; wrong = 0; running = true; busy = false;
        hintBtn.disabled = true;
        board.markSquare(null);
        goBtn.textContent = t('drillStart');
        goBtn.classList.add('is-hidden');
        prompt();
      }

      function finish() {
        running = false;
        board.setInteractive(false);
        say(t('drillDone'), 'ok');
        snd('win');
        markDone(op.id);
        renderNext();
      }

      function botReply() {
        if (ply >= op.moves.length) { finish(); return; }
        busy = true;
        say(t('drillBot'), '');
        later(function () {
          var exp = op.moves[ply].san;
          var mv = chess.move(exp);
          if (!mv) { busy = false; running = false; say(t('drillIllegal'), 'bad'); return; }
          board.setPosition(chess);
          board.highlightLast(mv.from, mv.to);
          snd(mv.captured ? 'capture' : (chess.inCheck() ? 'check' : 'move'));
          ply++;
          busy = false;
          if (ply >= op.moves.length) finish();
          else prompt();
        }, 560);
      }

      function attempt(from, to) {
        if (busy) return;
        var exp = op.moves[ply].san;
        var mv = chess.move({ from: from, to: to, promotion: 'q' });
        if (!mv) { board.setPosition(chess); board.flashIllegal(); snd('illegal'); say(t('drillIllegal'), 'bad'); return; }
        if (mv.san === exp) {
          board.animateMove(mv);
          snd(mv.captured ? 'capture' : (chess.inCheck() ? 'check' : 'move'));
          board.highlightLast(mv.from, mv.to);
          board.markSquare(null);
          ply++;
          wrong = 0;
          hintBtn.disabled = true;
          if (ply >= op.moves.length) { finish(); return; }
          botReply();
          return;
        }
        chess.undo();
        board.setPosition(chess);
        board.flashIllegal();
        snd('illegal');
        wrong++;
        say(t('drillWrong'), 'bad');
        if (wrong >= 2) hintBtn.disabled = false;
      }

      goBtn.addEventListener('click', function () { snd('click'); start(); });
      resetBtn.addEventListener('click', function () {
        snd('click');
        running = false; busy = false;
        chess = new Chess();
        board.setPosition(chess);
        board.setInteractive(false);
        board.markSquare(null);
        goBtn.classList.remove('is-hidden');
        hintBtn.disabled = true;
        ply = 0; wrong = 0;
        say('');
      });
      hintBtn.addEventListener('click', function () {
        if (!running || busy || ply >= op.moves.length) return;
        snd('click');
        var exp = op.moves[ply].san;
        var probe = new Chess(chess.fen());
        var mv = probe.move(exp);
        if (mv) board.markSquare(mv.from, 'sq-best');
        say(t('drillHint'), 'hint');
      });

      board.setInteractive(false);
    }

    function destroyBoard() {
      if (live.board && live.board.destroy) { try { live.board.destroy(); } catch (e) {} }
      live.board = null;
    }

    function setMode(m) {
      mode = m;
      wrap.querySelectorAll('.op-tab').forEach(function (b) { b.classList.toggle('on', b.dataset.mode === m); });
      if (m === 'drill') buildDrill();
      else buildLearn();
    }

    wrap.querySelectorAll('.op-tab').forEach(function (b) {
      b.addEventListener('click', function () { snd('click'); setMode(b.dataset.mode); });
    });

    buildLearn();
    renderNext();
  }

  /* ---------------- التصدير ---------------- */
  var Openings = {
    render: function (id) {
      var host = document.getElementById('view');
      if (!host) return;
      teardown();
      id = id || routeId();
      if (id) renderOpening(host, id);
      else renderSection(host);
      live.onRoute = true;
    },
    teardown: teardown,
    list: OPENINGS
  };

  window.Openings = Openings;
})();
