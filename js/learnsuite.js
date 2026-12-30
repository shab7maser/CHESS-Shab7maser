/* حزمة التعلّم — الخطط، الدروس التفاعلية، ورقة الأخطائي، تحليل FEN، وألغاز بمستويات.
   ملف مستقل: كل النصوص والبيانات جواه، والتقدم بيتحفظ في localStorage بمفتاح خاص
   بالقسم (shab7maser_learn_v1) — مش بنلمس مفتاح الموقع الأساسي.
   الربط بالواجهة بيحصل وقت التشغيل عن طريق لفّ Extras.owns / Extras.render،
   والرئيسية بتاخد كارت زيادة بعد ما ترسم. الرقعة والقطع من الموقع نفسه،
   والتحليل على المحرك المحلي (window.Engine) — مفيش أي طلب نت. */
(function () {
  'use strict';

  var KEY = 'shab7maser_learn_v1';
  var START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
  var ROUTES = { learnhub: 1, plans: 1, lessons: 1, mistakesheet: 1, fenlab: 1, puzzleset: 1 };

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
  function view() { return document.getElementById('view'); }
  function go(hash) { if (window.App && App.go) App.go(hash); }
  function toast(m) { if (window.App && App.toast) { try { App.toast(m); } catch (e) {} } }
  function click() { if (window.Sound && Sound.click) { try { Sound.click(); } catch (e) {} } }
  function store(k, v) { try { return window.Store.get(k); } catch (e) { return v; } }
  function findKing(c, color) {
    var rows = c.board();
    for (var r = 0; r < 8; r++) for (var k = 0; k < 8; k++) {
      var cell = rows[r][k];
      if (cell && cell.type === 'k' && cell.color === color) return cell.square;
    }
    return null;
  }
  function newChess(fen) {
    var c = new Chess();
    try { c.load(fen || START); } catch (e) { try { c.load(START); } catch (e2) {} }
    return c;
  }
  /* SAN بيفضل SAN بس من غير علامات الكش والمات، عشان المقارنة تبقى سهلة */
  function plain(san) { return String(san || '').replace(/[+#!?]/g, ''); }

  /* ---------------- الحفظ ---------------- */
  function blank() { return { lessons: {}, plans: {}, puz: {}, streak: { last: '', n: 0 } }; }
  function load() {
    var d = null;
    try { d = JSON.parse(window.localStorage.getItem(KEY) || 'null'); } catch (e) { d = null; }
    if (!d || typeof d !== 'object') return blank();
    if (!d.lessons || typeof d.lessons !== 'object') d.lessons = {};
    if (!d.plans || typeof d.plans !== 'object') d.plans = {};
    if (!d.puz || typeof d.puz !== 'object') d.puz = {};
    if (!d.streak || typeof d.streak !== 'object') d.streak = { last: '', n: 0 };
    return d;
  }
  function save(d) {
    try { window.localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {}
  }
  function ymd(dt) {
    function p2(n) { return (n < 10 ? '0' : '') + n; }
    return dt.getFullYear() + '-' + p2(dt.getMonth() + 1) + '-' + p2(dt.getDate());
  }
  function dayBack(n) { var d = new Date(); d.setDate(d.getDate() - n); return ymd(d); }
  /* الستريك اليومي: يوم ورا يوم، ومش بيتصفر غير لو فات يوم كامل من غير حل */
  function streakNow() {
    var s = load().streak;
    if (s.last === ymd(new Date()) || s.last === dayBack(1)) return s.n || 0;
    return 0;
  }
  function streakHit() {
    var d = load(), t = ymd(new Date());
    if (d.streak.last === t) return d.streak.n || 0;
    d.streak.n = (d.streak.last === dayBack(1) ? (d.streak.n || 0) : 0) + 1;
    d.streak.last = t;
    save(d);
    return d.streak.n;
  }

  /* ---------------- ١) الخطط والافتتاحيات ---------------- */
  var OPENINGS = [
    { id: 'italian', ar: 'الإيطالي', en: 'Italian Game',
      idea: 'أقدم فتحة وأوضحها: الفيل بيراقب f7 أضعف خانة عند الأسود، والعساكر في النص بسرعة.',
      plan: 'حضّر c3 وd4 تكسب النص، وطلّع الحصان والفيل واربط الأبراج قبل ما تبدأ هجوم على الجناح.',
      moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Bc5', 'c3', 'Nf6'] },
    { id: 'spanish', ar: 'الإسباني', en: 'Ruy Lopez',
      idea: 'الفيل بيضغط على الحصان اللي بيحمي e5، فالأسود بيتلخبط في الدفاع عن العسكري.',
      plan: 'العب d3 وc3 بهدوء، وطلّع الحصان من b1 لـd2، وبعدها d4 — الضغط بييجي من العمود المفتوح.',
      moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bb5', 'a6', 'Ba4', 'Nf6'] },
    { id: 'sicilian', ar: 'الصقلي', en: 'Sicilian Defence',
      idea: 'الأسود ما بيوازيش النص، بيلعب على العمود c ويبادل عسكري الجناح، وده أخطر رد على e4.',
      plan: 'طلع الحصان لـc6، والفيل لـe7، واعمل هجوم على الجناح الملكي بالعساكر، والأبراج على العمود c.',
      moves: ['e4', 'c5', 'Nf3', 'd6', 'd4', 'cxd4', 'Nxd4', 'Nf6'] },
    { id: 'french', ar: 'الفرنسي', en: 'French Defence',
      idea: 'الأسود بيبني حصن بعساكر e6 وd5، وبعدها يهجم على الجناح الملكي.',
      plan: 'طلع الفيل من c8 قبل ما تقفل السلسلة، والعب c5 على الوزير الأبيض، واستهدف e5 بضغط مباشر.',
      moves: ['e4', 'e6', 'd4', 'd5', 'Nc3', 'Nf6', 'e5', 'Nfd7'] },
    { id: 'carokann', ar: 'كارو-كان', en: 'Caro-Kann',
      idea: 'زي الفرنسي بس الفيل بيطلع بره السلسلة الأول (Bf5) قبل ما تقفل، فدفاعك أنضف.',
      plan: 'طلع الحصان لـf6 والفيل لـf5، والعب e6 بهدوء، وبعدها c5 على الجناح الوزيري.',
      moves: ['e4', 'c6', 'd4', 'd5', 'Nc3', 'dxe4', 'Nxe4', 'Bf5'] },
    { id: 'london', ar: 'اللندن', en: 'London System',
      idea: 'منظومة سهلة للأبيض: فيل بره السلسلة على f4، وعساكر في النص، وخطة واحدة كل مرة.',
      plan: 'اعمل مثلث c3 وe3، طلّع الفيل لـd3 ووجّهه على h7، والعب Ne5 وبعدها هجوم على الجناح.',
      moves: ['d4', 'd5', 'Bf4', 'Nf6', 'e3', 'e6', 'Nf3', 'c5'] },
    { id: 'qgambit', ar: 'جامبيت الوزير', en: "Queen's Gambit",
      idea: 'الأبيض بيقدّم عسكري c4 عشان يسحب عسكري d5 من النص ويفتح العمود للوزير.',
      plan: 'رجّع العسكري لما يكون مناسب، والعب e4 بعدها تكسب النص، وحافظ على الفيل في c1 يهجم.',
      moves: ['d4', 'd5', 'c4', 'e6', 'Nc3', 'Nf6', 'Bg5', 'Be7'] },
    { id: 'kid', ar: 'الهندي الملكي', en: "King's Indian",
      idea: 'الأسود بيسيب الأبيض يبني النص، وهو بيبني قلعة ويهجم عليها من الجناح الملكي.',
      plan: 'العب e5 وبعدها f5، حط الأبراج على f وg، وضغط بالعساكر على الجناح — الهجوم هو الرد.',
      moves: ['d4', 'Nf6', 'c4', 'g6', 'Nc3', 'Bg7', 'e4', 'd6'] },
    { id: 'nimzo', ar: 'نيمزوفيتش الهندي', en: 'Nimzo-Indian',
      idea: 'الأسود بيضغط على الحصان c3 بالفيل، وبيخلي الأبيض يختار بين عساكر مزدوجة أو تراجع.',
      plan: 'بادل بالفيل على c3 لو ده بيكسر النص، والعب d5 وc5، وضغط على الخانات البيضا (e4 وc4).',
      moves: ['d4', 'Nf6', 'c4', 'e6', 'Nc3', 'Bb4', 'e3', 'O-O'] },
    { id: 'scandi', ar: 'الإسكندنافي', en: 'Scandinavian',
      idea: 'الأسود بيبادل عسكري النص فورًا: 1...d5 وبيطلع الوزير بعد كده لمربع آمن.',
      plan: 'رجّع الوزير لـa5، طلّع الحصان لـf6، وضغط على d4 — ولو الأبيض لعب c4 خد العسكري بالحصان.',
      moves: ['e4', 'd5', 'exd5', 'Qxd5', 'Nc3', 'Qa5', 'd4', 'Nf6'] },
    { id: 'english', ar: 'الإنجليزي', en: 'English Opening',
      idea: 'الأبيض بيبدأ بعسكري c4 ويبني الضغط على العمود c من غير ما يفتح النص بسرعة.',
      plan: 'طلع الفيل لـg2، حصان لـc3، والعب e4 بعدها — بتقلب الفتحة لصقلي بألوان مقلوبة.',
      moves: ['c4', 'e5', 'Nc3', 'Nf6', 'g3', 'd5', 'cxd5', 'Nxd5'] },
    { id: 'vienna', ar: 'الفيني', en: 'Vienna Game',
      idea: 'الأبيض بيطلع الحصان قبل الفيل وبيجهّز f4 بدري لهجوم سريع على النقطة f7.',
      plan: 'العب f4 وطوّل بالحصان، ولو الأسود لعب d5 خد العسكري وكمّل الهجوم بالوزير على h5.',
      moves: ['e4', 'e5', 'Nc3', 'Nf6', 'f4', 'd5', 'fxe5', 'Nxe4'] },
    { id: 'dutch', ar: 'الهولندي', en: 'Dutch Defence',
      idea: 'الأسود بيحط عسكري على f5 وبيحاصر e4، وبيلعب على هجوم على الجناح الملكي.',
      plan: 'طلع الفيل لـb7 أو d6، وحصان لـf6، والعب e5 في الوقت الصح عشان تفتح خط الفيل.',
      moves: ['d4', 'f5', 'g3', 'Nf6', 'Bg2', 'e6', 'Nf3', 'Be7'] },
    { id: 'scotch', ar: 'الإسكتلندي', en: 'Scotch Game',
      idea: 'الأبيض بيفتح النص بسرعة (d4) وبيبادل عساكر، فاللعبة بتبقى واضحة من النقلة التالتة.',
      plan: 'طلع الحصان لـb5 أو c3، والعب على الخانات الضعيفة، وحافظ على الفيلين للوسط.',
      moves: ['e4', 'e5', 'Nf3', 'Nc6', 'd4', 'exd4', 'Nxd4', 'Bc5'] },
    { id: 'catalan', ar: 'الكتالوني', en: 'Catalan Opening',
      idea: 'الأبيض بيجمع بين جامبيت الوزير والفيل الكبير على g2، فبيضغط على الجناح الوزيري.',
      plan: 'العب على العمود c والقطر الطويل، وبادّل قطع عشان توصل لنهاية أحسن بفيل قوي.',
      moves: ['d4', 'Nf6', 'c4', 'e6', 'g3', 'd5', 'Bg2', 'Be7'] },
    { id: 'pirc', ar: 'بيرتس', en: 'Pirc Defence',
      idea: 'الأسود بيدّي الأبيض النص كله وبيحضّر ضربة على المركز بالفيل والحصان.',
      plan: 'استنى الأبيض يوسّع، وبعدها اضرب النص بـc5 أو e5، وطلّع الأبراج على العمودين المفتوحين.',
      moves: ['e4', 'd6', 'd4', 'Nf6', 'Nc3', 'g6', 'f4', 'Bg7'] }
  ];

  /* ---------------- ٢) الدروس التفاعلية ---------------- */
  var LESSONS = [
    { id: 'queenrook', ar: 'كش مات بالوزير والرخ', sub: 'أقرب مات لازم تعرفه',
      text: 'المات بيحصل لما الشاه مالقهاش خانة. الوزير أو الرخ لوحدهم بيغطّوا صف كامل — المطلوب بس إنك تسدّ خانات الهروب بعتادك.',
      steps: [
        { fen: '6k1/5ppp/8/8/8/8/5PPP/1Q4K1 w - - 0 1', need: 'Qb8#', say: 'الوزير على b8 بيكش على الصف التامن، والعساكر سدّت الصف السابع. لعبها.', hint: 'الوزير بيروح آخر الصف من غير ما يقرّب من الشاه.' },
        { fen: '6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1', need: 'Ra8#', say: 'نفس الفكرة بالرخ: الصف التامن فاضي للرخ.', hint: 'الرخ على a1 — الصف التامن مفتوح.' }
      ] },
    { id: 'promo', ar: 'الترقية', sub: 'العسكري اللي بيبقى وزير',
      text: 'العسكري اللي يوصل آخر صف بيترقّى. أغلب الوقت الوزير هو الاختيار الصح — إلا لو الحصان بيعمل مات.',
      steps: [
        { fen: '8/2P5/8/8/8/8/8/K6k w - - 0 1', need: 'c8=Q', say: 'العسكري على c7 خطوة واحدة من الترقية. رقّيه لوزير.', hint: 'حرّك العسكري لـc8 واختار الوزير.' },
        { fen: '8/1P6/8/8/8/8/8/K6k w - - 0 1', need: 'b8=Q', say: 'نفس الحكاية على العمود b.', hint: 'العسكري على b7 — خطوة لـb8.' }
      ] },
    { id: 'fork', ar: 'الشوكة', sub: 'قطعة واحدة تهدّد اتنين',
      text: 'الشوكة إن قطعة واحدة تهدّد حاجتين في نفس الوقت. الحصان أشهر واحد فيها لأن تهديده مش بيتشاف بسهولة.',
      steps: [
        { fen: '2r1k3/8/8/5N2/8/8/8/4K3 w - - 0 1', need: 'Nd6+', say: 'الحصان بيروح d6: كش على الشاه في e8 وشوكة على الرخ في c8. الأسود هيحرّك الشاه والرخ هيقع.', hint: 'دوّر على خانة الحصان اللي بتضرب الشاه والرخ مع بعض.' }
      ] },
    { id: 'pin', ar: 'التثبيت', sub: 'قطعة مش قادرة تتحرك',
      text: 'التثبيت إن قطعة تتعلّق قدام قطعة أهم منها. لو القطعة اللي ورا هي الشاه، القطعة اللي قدام بتبقى مش قادرة تتحرك خالص — وساعتها أكلها مجاني.',
      steps: [
        { fen: '4k3/8/2n5/1B6/8/8/8/4K3 w - - 0 1', need: 'Bxc6+', say: 'الحصان في c6 مثبّت على الشاه، فمش قادر يهرب. الفيل بياخده بكش والشاه مش قادرة تاخد الفيل.', hint: 'الفيل على b5 — الحصان قدامه على نفس القطر.' }
      ] },
    { id: 'battery', ar: 'الدبابة', sub: 'رخين على نفس الخط',
      text: 'لما الرخين يبقوا على نفس الصف أو العمود، التاني بيحمي الأول وبيضاعف قوّته. دي أسرع طريقة لمات على الصف الأخير.',
      steps: [
        { fen: '7k/R7/8/8/8/8/8/KR6 w - - 0 1', need: 'Rb8#', say: 'الرخ اللي في a7 قافل الصف السابع، فمكانش للشاه هروب. الرخ التاني بيروح b8 ويقفل الصف التامن.', hint: 'الرخ على b1 — اطلع بيه لآخر صف.' }
      ] },
    { id: 'sacrifice', ar: 'التضحية', sub: 'قدّم قطعة تكسب المات',
      text: 'التضحية إنك تدي قطعة عشان تفتح طريق للمات. القاعدة: متضحّيش غير لما تشوف المات بعينك قبل النقلة.',
      steps: [
        { fen: '5r1k/6pp/8/4N3/8/3Q4/B7/K2R4 w - - 0 1', need: 'Qxh7+', reply: 'Kxh7',
          say: 'الوزير بياخد العسكري في h7 بكش. الأسود مجبر ياخده — والرقعة بتفتح للرخ.', hint: 'الوزير على d3 — القطر بيوصّل لـh7.' },
        { fen: '', need: 'mate', say: 'دلوقتي الشاه بره والحصان بيغطي g6 والفيل بيغطي g8. اقفل بالرخ.', hint: 'الرخ على d1 — الصف الأول مفتوح لحد h1.' }
      ] },
    { id: 'knightmate', ar: 'المات بالحصان', sub: 'الحصان بيكمّل الشغل',
      text: 'الحصان لوحده مش بيعمل مات، بس لما شاهك ياخد خانات الهروب والحصان يغطي الباقي، المات بييجي من غير كش قوي.',
      steps: [
        { fen: '7k/8/6K1/4N3/8/8/8/8 w - - 0 1', need: 'Nf7#', say: 'شاهك في g6 قافلة g7 وh7. الحصان بيروح f7 فيقفل g8 — مفيش خانة والشاه في كش.', hint: 'الحصان على e5 — الخانة اللي بتضرب h8 هي f7.' }
      ] }
  ];

  /* ---------------- ٥) الألغاز بمستويات ---------------- */
  var LEVELS = [
    { id: 'easy', ar: 'سهل', hint: 'مات في نقلة واحدة — بص على خانات هروب الشاه الأول.' },
    { id: 'mid', ar: 'متوسط', hint: 'اكسب مادة: شوكة أو تعليق، مش كل كش مفيد.' },
    { id: 'hard', ar: 'صعب', hint: 'المات هنا مخفي في نقلة واحدة — عُدّ خانات الهروب.' },
    { id: 'expert', ar: 'خبير', hint: 'أول نقلة بس هي المطلوبة — الباقي بيتحسب لوحده.' }
  ];
  var PUZZLES = [
    { id: 'e1', lv: 'easy', fen: '4R3/8/8/2Rb4/8/8/k1K5/8 w - - 0 1', sol: 'Ra5#', why: 'الرخين بيقفلوا كل خانات الهروب.' },
    { id: 'e2', lv: 'easy', fen: '2k5/Q7/8/2B2R2/5p2/8/K7/8 w - - 0 1', sol: 'Rf8#', why: 'الفيل قافل a6 وb6، والرخ بيكش.' },
    { id: 'e3', lv: 'easy', fen: '6k1/8/2b1N2K/4Q3/P7/4p3/8/8 w - - 0 1', sol: 'Qg7#', why: 'الوزير جنب الشاه والحصان بيغطي g8.' },
    { id: 'e4', lv: 'easy', fen: '2k1n1Q1/8/2K5/1N6/8/8/4n3/8 w - - 0 1', sol: 'Qxe8#', why: 'خد الحصان والكش مالوش هروب.' },
    { id: 'm1', lv: 'mid', fen: 'k7/8/N7/1b2K3/8/8/8/8 w - - 0 1', sol: 'Nc7+', why: 'شوكة على الشاه والفيل.' },
    { id: 'm2', lv: 'mid', fen: '8/5N2/7K/8/8/3q1k2/8/8 w - - 0 1', sol: 'Ne5+', why: 'كش وشوكة على الوزير في نفس الوقت.' },
    { id: 'm3', lv: 'mid', fen: '5r2/4k3/8/4K3/7N/8/8/8 w - - 0 1', sol: 'Ng6+', why: 'الحصان بياخد الرخ بعد حركة الشاه.' },
    { id: 'm4', lv: 'mid', fen: '3k3b/8/3N4/8/7p/8/8/2K5 w - - 0 1', sol: 'Nf7+', why: 'شوكة: الشاه والفيل على نفس الحركة.' },
    { id: 'h1', lv: 'hard', fen: '7k/3B1K2/8/1N5r/7R/6p1/8/8 w - - 0 1', sol: 'Rxh5#', why: 'الرخ بياخد الرخ والحصان والفيل بيسدّوا الهروب.' },
    { id: 'h2', lv: 'hard', fen: '1k6/3Q4/8/2N5/7p/4nK2/8/7B w - - 0 1', sol: 'Qb7#', why: 'الوزير على b7 والحصان قافل a6 وc6.' },
    { id: 'h3', lv: 'hard', fen: '8/8/2R2K2/5p2/8/4Q3/8/3k4 w - - 0 1', sol: 'Rc1#', why: 'الرخ ينزل على الصف الأول والوزير بيغطي.' },
    { id: 'h4', lv: 'hard', fen: 'k7/2Q1q3/8/7K/6R1/8/8/8 w - - 0 1', sol: 'Ra4#', why: 'الرخ بيكش من a4 والوزير قافل كل حاجة.' },
    { id: 'x1', lv: 'expert', fen: '8/8/5p2/2b5/1R6/1KN5/8/k7 w - - 0 1', sol: 'Ra4+', why: 'كش بيجبر الشاه، وبعدها المات جاهز.' },
    { id: 'x2', lv: 'expert', fen: 'k6B/2P2r2/8/1K6/8/8/N7/8 w - - 0 1', sol: 'c8=Q+', why: 'الترقية بكش بتفتح الطريق للمات.' },
    { id: 'x3', lv: 'expert', fen: '2N5/8/8/8/1R6/1B5k/8/6K1 w - - 0 1', sol: 'Kf2', why: 'نقلة هادية بتقفل h2 وبعدها المات.' },
    { id: 'x4', lv: 'expert', fen: '7k/8/6p1/4KBQ1/8/8/8/8 w - - 0 1', sol: 'Qh6+', why: 'الوزير بيطلع بكش وبيفتح طريق المات.' }
  ];

  /* ---------------- أسماء القطع (للشرح) ---------------- */
  var PIECE_AR = { p: 'عسكري', n: 'حصان', b: 'فيل', r: 'رخ', q: 'وزير', k: 'شاه' };
  var KIND_AR = { blunder: 'غلطة كبيرة', mistake: 'غلطة', inaccuracy: 'نقلة مش دقيقة' };

  /* أسباب التحليل زي ما هي محفوظة مع المباراة (مفاتيح js/analysis.js) */
  var REASON = {
    mate: 'كان فيه مات أقرب',
    block: 'كان لازم تصدّ الكش',
    castle: 'كان فيه تحصين أحسن',
    promote: 'كان فيه ترقية',
    win: 'كان فيه أكل مضمون',
    save: 'كانت قطعة منك هتقع',
    protect: 'كانت قطعة محتاجة حماية',
    check: 'كان فيه كش أقوى',
    develop: 'كانت قطعة لسه ما طلعتش',
    center: 'كان في تحكم في النص',
    threat: 'كانت فيه تهديد مش مسدود',
    openfile: 'كان فيه عمود مفتوح للرخ',
    lost: 'الوضع كان صعب خلاص',
    big: 'الغلطة كانت كبيرة',
    safe: 'الوضع كان محتاج هدوء',
    hang: 'قطعة كانت هتقع من غير حماية',
    misscapture: 'كان فيه أكل مضمون فايتك',
    lose: 'كانت قطعة هتضيع'
  };
  function reasonText(key, params) {
    var base = REASON[key] || PHRASE('كان فيه بديل أحسن');
    var p = params && params.p ? (PIECE_AR[params.p] || '') : '';
    if (p && (key === 'win' || key === 'save' || key === 'protect' || key === 'develop' || key === 'center' || key === 'block')) {
      return base.replace('قطعة', p);
    }
    return base;
  }

  /* ---------------- رقعة مشتركة ---------------- */
  function boardFor(host, getChess, opts) {
    opts = opts || {};
    var b = new Board(host, {
      orientation: opts.orientation || 'w',
      canSelect: function (sq, color) {
        var c = getChess();
        if (!c) return false;
        if (opts.locked) return false;
        if (opts.oneSide && color !== opts.oneSide) return false;
        return c.turn() === color;
      },
      getMoves: function (sq) {
        var c = getChess();
        return c ? c.moves({ square: sq, verbose: true }) : [];
      },
      onMove: function (from, to) { if (opts.onMove) opts.onMove(from, to); }
    });
    return b;
  }
  function paintBoard(b, c) {
    b.setPosition(c);
    b.setCheck(c.inCheck() ? findKing(c, c.turn()) : null);
  }
  /* رقعة بتعرض وضع ثابت (بدون لعب) */
  function staticBoard(host, fen) {
    var c = newChess(fen);
    var b = boardFor(host, function () { return c; }, { locked: true });
    paintBoard(b, c);
    return b;
  }

  /* ---------------- الهَب ---------------- */
  function renderHub() {
    var d = load();
    var solvedPuz = Object.keys(d.puz).length;
    var doneLessons = Object.keys(d.lessons).length;
    var triedPlans = Object.keys(d.plans).length;
    var wrap = h('<div class="page ls-page" dir="rtl">' +
      '<div class="page-head"><h2 class="page-title">التعلّم</h2>' +
      '<p class="page-sub">حزمة واحدة تجمّع الخطط والدروس وورقة أخطائك وتحليل أي وضع وألغاز بمستويات — كلها أوفلاين على المحرك اللي جوه الموقع.</p></div>' +
      '<div class="ls-streakbar">' +
      '  <span class="ls-streaknum">' + streakNow() + '</span>' +
      '  <span class="ls-streaklab">يوم متواصل في الألغاز</span>' +
      '</div>' +
      '<div class="ls-cards">' +
      card('♟', 'الخطط والافتتاحيات', '١٦ افتتاح مشهور: الفكرة، النقلات، وخطة وسط المباراة.', '#/plans') +
      card('🎓', 'دروس تفاعلية', doneLessons + ' من ' + LESSONS.length + ' درس خلصتهم — العب النقلة الصح على الرقعة.', '#/lessons') +
      card('📄', 'ورقة أخطائي', 'أكبر ١٠ أخطاء من مبارياتك المحللة — قابلة للطباعة والتنزيل.', '#/mistakesheet') +
      card('🔍', 'حلّل وضع', 'الصق FEN أو PGN قصير، والمحرك يقولك أفضل ٣ نقلات.', '#/fenlab') +
      card('🧩', 'ألغاز بمستويات', solvedPuz + ' لغز محلول من ' + PUZZLES.length + ' — أربع مستويات وستريك يومي.', '#/puzzleset') +
      '</div>' +
      '<p class="ls-note">' + (triedPlans ? 'جرّبت ' + triedPlans + ' افتتاح على اللوحة.' : 'ابدأ بالخطط لو لسه بتتعرف على الافتتاحيات.') + '</p>' +
      '</div>');
    view().appendChild(wrap);
    wireGo(wrap);
  }
  function card(glyph, title, desc, hash) {
    return '<button class="mode-card ls-card" data-go="' + hash + '">' +
      '<span class="mode-glyph">' + glyph + '</span>' +
      '<span class="mode-title">' + esc(title) + '</span>' +
      '<span class="mode-desc">' + esc(desc) + '</span></button>';
  }
  function wireGo(wrap) {
    wrap.querySelectorAll('[data-go]').forEach(function (b) {
      b.addEventListener('click', function () { click(); go(b.getAttribute('data-go')); });
    });
  }

  /* ---------------- ١) صفحة الخطط ---------------- */
  function renderPlans() {
    var d = load();
    var wrap = h('<div class="page ls-page" dir="rtl">' +
      '<div class="page-head"><h2 class="page-title">الخطط والافتتاحيات</h2>' +
      '<p class="page-sub">اختار افتتاح، اقرا فكرته وخطته، وبعدها دوس «جرّبه» تلاقي الوضع على اللوحة وتكمّل لعب من عندك.</p></div>' +
      '<div class="ls-plans" id="plansList"></div></div>');
    view().appendChild(wrap);
    var host = wrap.querySelector('#plansList');
    OPENINGS.forEach(function (o) {
      var done = !!d.plans[o.id];
      var el = h('<article class="ls-plan' + (done ? ' done' : '') + '">' +
        '<div class="ls-plan-head">' +
        '  <div><h3 class="ls-plan-t">' + esc(o.ar) + '</h3>' +
        '  <span class="ls-plan-en" dir="ltr">' + esc(o.en) + '</span></div>' +
        (done ? '<span class="ls-tag">جرّبته</span>' : '') +
        '</div>' +
        '<p class="ls-plan-idea">' + esc(o.idea) + '</p>' +
        '<div class="ls-moves" dir="ltr">' + o.moves.map(function (m, i) {
          return '<span class="ls-mv">' + (i % 2 === 0 ? '<i>' + (i / 2 + 1) + '.</i>' : '') + esc(m) + '</span>';
        }).join('') + '</div>' +
        '<p class="ls-plan-plan"><b>خطة الوسط:</b> ' + esc(o.plan) + '</p>' +
        '<div class="ls-plan-actions">' +
        '  <button class="btn primary" data-try="' + esc(o.id) + '">جرّبه على اللوحة</button>' +
        '</div></article>');
      el.querySelector('[data-try]').addEventListener('click', function () {
        click();
        var dd = load(); dd.plans[o.id] = true; save(dd);
        go('#/plans/' + o.id);
      });
      host.appendChild(el);
    });
  }

  /* لوحة الافتتاح: نقلات واحدة واحدة، وفي الآخر لعب حر */
  function renderPlanBoard(id) {
    var o = null;
    for (var i = 0; i < OPENINGS.length; i++) if (OPENINGS[i].id === id) o = OPENINGS[i];
    if (!o) { go('#/plans'); return; }
    var wrap = h('<div class="page ls-page" dir="rtl">' +
      '<button class="btn ghost ls-back" data-go="#/plans">→ كل الخطط</button>' +
      '<div class="page-head"><h2 class="page-title">' + esc(o.ar) + ' <span class="ls-plan-en" dir="ltr">' + esc(o.en) + '</span></h2>' +
      '<p class="page-sub">' + esc(o.idea) + '</p></div>' +
      '<div class="ls-split">' +
      '  <div class="ls-boardbox"><div class="ls-board" id="pbHost"></div></div>' +
      '  <aside class="ls-side">' +
      '    <div class="ls-card"><div class="ls-card-t">النقلات</div><div class="ls-movelist" id="pbMoves" dir="ltr"></div></div>' +
      '    <div class="ls-card"><div class="ls-card-t">خطة الوسط</div><p class="ls-note">' + esc(o.plan) + '</p></div>' +
      '    <div class="ls-card"><div class="ls-card-t">على اللوحة</div>' +
      '      <div class="ls-btnrow">' +
      '        <button class="btn" id="pbPrev">النقلة اللي فاتت</button>' +
      '        <button class="btn primary" id="pbNext">النقلة اللي بعدها</button>' +
      '      </div>' +
      '      <div class="ls-btnrow">' +
      '        <button class="btn ghost" id="pbFirst">من الأول</button>' +
      '        <button class="btn ghost" id="pbLast">آخر الوضع</button>' +
      '        <button class="btn ghost" id="pbFlip">اقلب</button>' +
      '      </div>' +
      '      <p class="ls-note" id="pbState">وصلت لآخر نقلات الافتتاح — تقدر تكمّل لعب من هنا بحرية.</p>' +
      '    </div>' +
      '  </aside></div></div>');
    view().appendChild(wrap);
    wireGo(wrap);

    var start = newChess(START);
    var fens = [start.fen()];
    var sans = [];
    var cur = newChess(START);
    var pos = 0;
    var free = false;
    var chess = newChess(START);
    var last = null;

    o.moves.forEach(function (san) {
      var mv = null;
      try { mv = cur.move(san); } catch (e) { mv = null; }
      if (mv) { sans.push(mv.san); last = mv; fens.push(cur.fen()); }
    });
    chess = newChess(fens[0]);

    var host = wrap.querySelector('#pbHost');
    var b = boardFor(host, function () { return chess; }, {
      locked: false,
      onMove: function (from, to) {
        if (!free) { toast('لسه في نقلات الافتتاح — دوس «آخر الوضع» وتكمّل لعب.'); paint(); return; }
        var mv = null;
        try { mv = chess.move({ from: from, to: to, promotion: 'q' }); } catch (e) { mv = null; }
        if (!mv) { b.flashIllegal(); paint(); return; }
        paint();
        if (chess.isGameOver()) toast(chess.isCheckmate() ? 'كش مات!' : 'انتهت المباراة.');
      }
    });

    function paint() {
      paintBoard(b, chess);
      if (last && !free) b.highlightLast(last.from, last.to);
      var html = sans.map(function (s, i) {
        return '<span class="ls-mv' + (i + 1 === pos ? ' on' : '') + '">' + (i % 2 === 0 ? '<i>' + (i / 2 + 1) + '.</i>' : '') + esc(s) + '</span>';
      }).join('');
      wrap.querySelector('#pbMoves').innerHTML = html || '<span class="ls-muted">—</span>';
      wrap.querySelector('#pbState').textContent = free
        ? 'تقدر تكمّل لعب من هنا بحرية (أي لون).'
        : 'النقلة ' + pos + ' من ' + sans.length + ' — كمّل لآخر الوضع عشان تلعب بحرية.';
    }
    function showAt(n) {
      pos = Math.max(0, Math.min(sans.length, n));
      free = pos >= sans.length;
      chess = newChess(fens[pos]);
      var c2 = newChess(START);
      for (var i = 0; i < pos; i++) { try { last = c2.move(sans[i]); } catch (e) {} }
      if (pos === 0) last = null;
      paint();
    }
    wrap.querySelector('#pbPrev').addEventListener('click', function () { click(); showAt(pos - 1); });
    wrap.querySelector('#pbNext').addEventListener('click', function () { click(); showAt(pos + 1); });
    wrap.querySelector('#pbFirst').addEventListener('click', function () { click(); showAt(0); });
    wrap.querySelector('#pbLast').addEventListener('click', function () { click(); showAt(sans.length); });
    wrap.querySelector('#pbFlip').addEventListener('click', function () {
      click();
      b.setOrientation(b.orientation === 'w' ? 'b' : 'w');
    });
    showAt(sans.length);
  }

  /* ---------------- ٢) الدروس ---------------- */
  function renderLessons() {
    var d = load();
    var wrap = h('<div class="page ls-page" dir="rtl">' +
      '<div class="page-head"><h2 class="page-title">دروس تفاعلية</h2>' +
      '<p class="page-sub">كل درس: شرح قصير ووضع على الرقعة، وتلعب النقلة الصح بنفسك. لو غلطت أقولك ليه وأرجّعك تجرّب تاني.</p></div>' +
      '<div class="ls-lessons">' + LESSONS.map(function (l, i) {
        var done = !!d.lessons[l.id];
        return '<button class="ls-lesson' + (done ? ' done' : '') + '" data-go="#/lessons/' + esc(l.id) + '">' +
          '<span class="ls-lesson-num">' + (done ? '✓' : (i + 1)) + '</span>' +
          '<span class="ls-lesson-body"><b>' + esc(l.ar) + '</b><small>' + esc(l.sub) + '</small></span>' +
          '<span class="ls-lesson-go">›</span></button>';
      }).join('') + '</div></div>');
    view().appendChild(wrap);
    wireGo(wrap);
  }

  function renderLesson(id) {
    var L = null;
    for (var i = 0; i < LESSONS.length; i++) if (LESSONS[i].id === id) L = LESSONS[i];
    if (!L) { go('#/lessons'); return; }
    var wrap = h('<div class="page ls-page" dir="rtl">' +
      '<button class="btn ghost ls-back" data-go="#/lessons">→ كل الدروس</button>' +
      '<div class="page-head"><h2 class="page-title">' + esc(L.ar) + '</h2>' +
      '<p class="page-sub">' + esc(L.text) + '</p></div>' +
      '<div class="ls-split">' +
      '  <div class="ls-boardbox"><div class="ls-board" id="lsHost"></div></div>' +
      '  <aside class="ls-side">' +
      '    <div class="ls-card"><div class="ls-card-t" id="lsStepT">النقلة ١</div>' +
      '      <p class="ls-ask" id="lsAsk"></p>' +
      '      <div class="ls-msg" id="lsMsg"></div>' +
      '      <div class="ls-btnrow">' +
      '        <button class="btn" id="lsHint">تلميح</button>' +
      '        <button class="btn ghost" id="lsReset">من الأول</button>' +
      '      </div>' +
      '    </div>' +
      '    <div class="ls-card"><div class="ls-card-t">الخطوة</div><div class="ls-progress" id="lsProg"></div></div>' +
      '  </aside></div></div>');
    view().appendChild(wrap);
    wireGo(wrap);

    var step = 0, tries = 0, solvedAll = false;
    var chess = newChess(L.steps[0].fen || START);
    var needMove = null, replyMove = null, wantMate = false;
    var host = wrap.querySelector('#lsHost');
    var askEl = wrap.querySelector('#lsAsk');
    var msgEl = wrap.querySelector('#lsMsg');
    var stepT = wrap.querySelector('#lsStepT');
    var progEl = wrap.querySelector('#lsProg');

    var b = boardFor(host, function () { return chess; }, {
      oneSide: 'w',
      onMove: function (from, to) { play(from, to); }
    });

    function prep() {
      var s = L.steps[step];
      wantMate = s.need === 'mate';
      needMove = null;
      replyMove = null;
      var probe = newChess(chess.fen());
      if (!wantMate && s.need) {
        try { needMove = probe.move(s.need); } catch (e) { needMove = null; }
      }
      stepT.textContent = 'النقلة ' + (step + 1) + ' من ' + L.steps.length;
      askEl.textContent = wantMate ? 'العب كش مات دلوقتي.' : 'دورك: العب النقلة الصح للأبيض.';
      progEl.innerHTML = L.steps.map(function (s, i) {
        return '<i class="' + (i < step ? 'ok' : i === step ? 'on' : '') + '"></i>';
      }).join('');
      msgEl.textContent = '';
      msgEl.className = 'ls-msg';
      paintBoard(b, chess);
      b.setInteractive(true);
    }

    function say(text, kind) {
      msgEl.textContent = text;
      msgEl.className = 'ls-msg ' + (kind || '');
    }

    function play(from, to) {
      if (solvedAll) return;
      var mv = null;
      try { mv = chess.move({ from: from, to: to, promotion: 'q' }); } catch (e) { mv = null; }
      if (!mv) { b.flashIllegal(); paintBoard(b, chess); return; }
      var ok = wantMate ? chess.isCheckmate() : (needMove && mv.from === needMove.from && mv.to === needMove.to &&
        (mv.promotion || '') === (needMove.promotion || ''));
      if (!ok) {
        try { chess.undo(); } catch (e) {}
        tries++;
        paintBoard(b, chess);
        b.flashIllegal();
        say(tries >= 2 ? 'لسه مش هي — دوس «تلميح» لو محتاج.' : 'نقلة قانونية بس مش هي الصح. جرّب تاني.', 'bad');
        return;
      }
      tries = 0;
      paintBoard(b, chess);
      var s = L.steps[step];
      say('تمام! ' + (s.say || ''), 'good');
      if (s.reply) {
        setTimeout(function () {
          try { chess.move(s.reply); } catch (e) {}
          paintBoard(b, chess);
        }, 420);
      }
      setTimeout(function () { next(); }, 900);
    }

    function next() {
      step++;
      if (step >= L.steps.length) {
        solvedAll = true;
        var d = load();
        var first = !d.lessons[L.id];
        d.lessons[L.id] = true;
        save(d);
        progEl.innerHTML = L.steps.map(function () { return '<i class="ok"></i>'; }).join('');
        askEl.textContent = 'خلصت الدرس ✔';
        say(first ? 'الدرس اتسجل في تقدمك. جرّب اللي بعده.' : 'تمام، الدرس ده خلصته قبل كده كمان.', 'good');
        b.setInteractive(false);
        var btn = h('<button class="btn primary" id="lsNextLesson">الدرس اللي بعده</button>');
        btn.addEventListener('click', function () {
          click();
          var idx = LESSONS.indexOf(L);
          var nx = LESSONS[idx + 1];
          go(nx ? '#/lessons/' + nx.id : '#/lessons');
        });
        msgEl.appendChild(document.createElement('br'));
        msgEl.appendChild(btn);
        return;
      }
      var s = L.steps[step];
      if (s.fen) chess = newChess(s.fen);
      else chess = newChess(chess.fen());
      prep();
    }

    wrap.querySelector('#lsHint').addEventListener('click', function () {
      click();
      var s = L.steps[step];
      say('تلميح: ' + (s.hint || PHRASE('بص على خانات هروب الشاه.')), 'hint');
    });
    wrap.querySelector('#lsReset').addEventListener('click', function () {
      click();
      step = 0; tries = 0; solvedAll = false;
      chess = newChess(L.steps[0].fen || START);
      prep();
    });
    prep();
  }

  /* ---------------- ٣) ورقة أخطائي ---------------- */
  function collectMistakes() {
    var out = [];
    if (!window.History || !History.all) return out;
    var list = History.all();
    for (var i = 0; i < list.length; i++) {
      var rec = list[i];
      var a = rec && rec.analysis;
      if (!a || !a.m || !a.m.length) continue;
      var me = rec.playerColor === 'b' ? 'b' : 'w';
      var c = newChess(rec.startFen || START);
      var plies = [];
      (rec.moves || []).forEach(function (m) {
        var before = c.fen(), mv = null;
        try { mv = c.move({ from: m[0], to: m[1], promotion: m[2] || 'q' }); } catch (e) {}
        plies.push(mv ? { san: mv.san, color: mv.color, fen: before } : null);
      });
      for (var j = 0; j < a.m.length; j++) {
        var row = a.m[j];
        if (!row || (row.k !== 'm' && row.k !== 'b')) continue;
        var p = plies[j];
        if (!p || p.color !== me) continue;
        out.push({
          kind: row.k === 'b' ? 'blunder' : 'mistake',
          drop: row.d || 0,
          num: Math.floor(j / 2) + 1,
          played: p.san,
          fen: p.fen,
          best: row.bu ? sanOf(p.fen, row.bu) : '',
          why: reasonText(row.r, row.rp),
          opp: window.History.opponentText ? History.opponentText(rec) : '',
          when: rec.ts || 0,
          id: rec.id
        });
      }
    }
    out.sort(function (x, y) { return (y.drop - x.drop) || ((y.when || 0) - (x.when || 0)); });
    return out;
  }
  function sanOf(fen, uci) {
    if (!uci || uci.length < 4) return '';
    var c = newChess(fen), mv = null;
    try { mv = c.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci.slice(4, 5) || undefined }); } catch (e) {}
    return mv ? mv.san : uci;
  }
  function stamp(ts) {
    if (!ts) return '';
    var d = new Date(ts);
    function p2(n) { return (n < 10 ? '0' : '') + n; }
    return p2(d.getDate()) + '/' + p2(d.getMonth() + 1) + '/' + d.getFullYear();
  }

  function sheetText(rows) {
    var out = ['ورقة أخطائي — Shab7maser', 'أكبر ' + rows.length + ' خطأ من مبارياتي المحللة', ''];
    rows.forEach(function (m, i) {
      out.push((i + 1) + ') النقلة ' + m.num + ' — لعبت ' + m.played + ' (' + (KIND_AR[m.kind] || PHRASE('غلط')) + ')');
      out.push('   الأحسن كان: ' + (m.best || '—') + ' | الوضع قبلها: ' + m.fen);
      out.push('   السبب: ' + m.why + ' | ضيّعت ' + m.drop + '% من فرص الفوز' + (m.opp ? ' | ضد: ' + m.opp : '') + (m.when ? ' | ' + stamp(m.when) : ''));
      out.push('');
    });
    if (!rows.length) out.push('لسه مفيش مباريات محللة. العب مباراة وخلصها، والتحليل بيتحفظ لوحده.');
    return out.join('\n');
  }

  function renderMistakeSheet() {
    var rows = collectMistakes().slice(0, 10);
    var wrap = h('<div class="page ls-page ls-sheet" dir="rtl">' +
      '<div class="page-head"><h2 class="page-title">ورقة أخطائي</h2>' +
      '<p class="page-sub">أكبر ١٠ أخطاء من كل مبارياتك المحللة — النقلة، والوضع قبلها، والأحسن كان إيه، وليه.</p></div>' +
      '<div class="ls-sheetbar">' +
      '  <button class="btn primary" id="msPrint">اطبع الورقة</button>' +
      '  <button class="btn" id="msTxt">نزّلها نص</button>' +
      '  <span class="ls-muted" id="msCount"></span>' +
      '</div>' +
      '<div id="msList"></div></div>');
    view().appendChild(wrap);
    var list = wrap.querySelector('#msList');
    wrap.querySelector('#msCount').textContent = rows.length ? rows.length + ' خطأ' : '';
    if (!rows.length) {
      list.innerHTML = '<div class="ls-empty">لسه مفيش أخطاء مسجلة.<br>العب مباراة ضد البوت لآخرها — التحليل بيتحفظ مع المباراة، والأخطاء بتظهر هنا لوحدها.</div>';
    } else {
      rows.forEach(function (m, i) {
        var el = h('<article class="ls-err ' + m.kind + '">' +
          '<div class="ls-err-head"><span class="ls-err-num">' + (i + 1) + '</span>' +
          '<span class="ls-err-kind">' + esc(KIND_AR[m.kind] || PHRASE('غلط')) + '</span>' +
          '<span class="ls-err-meta">' + esc('النقلة ' + m.num + ' · ضيّعت ' + m.drop + '%' + (m.opp ? ' · ' + m.opp : '')) + '</span></div>' +
          '<div class="ls-err-body">' +
          '  <div class="ls-err-board"><div class="ls-miniboard" data-fen="' + esc(m.fen) + '"></div></div>' +
          '  <div class="ls-err-rows">' +
          '    <div class="ls-row"><span>لعبت</span><b dir="ltr">' + esc(m.played) + '</b></div>' +
          '    <div class="ls-row good"><span>الأحسن كان</span><b dir="ltr">' + esc(m.best || '—') + '</b></div>' +
          '    <div class="ls-row"><span>السبب</span><b>' + esc(m.why) + '</b></div>' +
          '    <div class="ls-row fen"><span>الوضع (FEN)</span><code dir="ltr">' + esc(m.fen) + '</code></div>' +
          '    <div class="ls-err-actions"><button class="btn ghost" data-rev="' + esc(m.id) + '">افتح المراجعة</button></div>' +
          '  </div></div></article>');
        list.appendChild(el);
      });
      list.querySelectorAll('.ls-miniboard').forEach(function (d) { staticBoard(d, d.getAttribute('data-fen')); });
      list.querySelectorAll('[data-rev]').forEach(function (b) {
        b.addEventListener('click', function () { click(); go('#/analysis/' + b.getAttribute('data-rev')); });
      });
    }
    wrap.querySelector('#msPrint').addEventListener('click', function () {
      click();
      if (!rows.length) { toast('مفيش حاجة تتطبع لسه'); return; }
      window.print();
    });
    wrap.querySelector('#msTxt').addEventListener('click', function () {
      click();
      var text = sheetText(rows);
      try {
        var blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
        var a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'warqat-akhtai.txt';
        document.body.appendChild(a);
        a.click();
        setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1200);
        toast('الورقة اتنزلت');
      } catch (e) { toast('مش قادر أنزّل — جرّب الطباعة'); }
    });
  }

  /* ---------------- ٤) تحليل وضع (FEN / PGN) ---------------- */
  function parsePosition(text) {
    var s = String(text || '').trim();
    if (!s) return { err: 'اكتب FEN أو PGN الأول.' };
    var looksPgn = /\[Event|\d+\s*\.\s*[a-hKQRNBO]/.test(s) || s.split(/\s+/).length > 9;
    if (looksPgn) {
      var pc = new Chess();
      try { pc.load_pgn(s); } catch (e) { return { err: 'الـPGN مش مفهوم — اتأكد من النقلات.' }; }
      if (!pc.history().length) return { err: 'الـPGN مفيهوش نقلات.' };
      return { fen: pc.fen() };
    }
    var parts = s.split(/\s+/);
    if (parts.length === 4) s = s + ' 0 1';
    var t = new Chess();
    try { t.load(s); } catch (e) { return { err: 'الـFEN مش صحيح — جرّب تلصقه كامل.' }; }
    return { fen: t.fen() };
  }
  function evalText(cp, mate, whiteToMove) {
    if (mate != null) {
      var n = Math.abs(mate);
      var side = mate > 0 ? (whiteToMove ? 'الأبيض' : 'الأسود') : (whiteToMove ? 'الأسود' : 'الأبيض');
      return 'مات لـ' + side + ' في ' + n;
    }
    if (cp == null) return '—';
    var v = cp / 100;
    return (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toFixed(2);
  }
  function moveWhy(fen, uci, mate, cp) {
    if (mate != null && mate > 0) return 'بتوصل لمات';
    var c = newChess(fen), mv = null;
    try { mv = c.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci.slice(4, 5) || undefined }); } catch (e) {}
    if (!mv) return 'أحسن نقلة في الوضع';
    if (mv.promotion) return 'بترقّي العسكري';
    if (mv.san.indexOf('#') > -1) return 'كش مات';
    if (mv.captured) return 'بتكسب مادة';
    if (mv.san.indexOf('+') > -1) return 'كش بيكسب وقت';
    if (mv.san === 'O-O' || mv.san === 'O-O-O') return 'بتحصّن الشاه';
    if (cp != null && Math.abs(cp) > 250) return 'بتكبّر الأفضلية';
    return 'بتحسّن ترتيب القطع';
  }

  function renderFenLab() {
    var wrap = h('<div class="page ls-page" dir="rtl">' +
      '<div class="page-head"><h2 class="page-title">حلّل وضع</h2>' +
      '<p class="page-sub">الصق FEN أو PGN قصير، والمحرك المحلي بيرجّع أفضل ٣ نقلات مع التقييم وسبب مختصر.</p></div>' +
      '<div class="ls-split">' +
      '  <div class="ls-boardbox"><div class="ls-board" id="flHost"></div></div>' +
      '  <aside class="ls-side">' +
      '    <div class="ls-card"><div class="ls-card-t">الوضع</div>' +
      '      <textarea class="ls-input" id="flInput" dir="ltr" rows="3" spellcheck="false" placeholder="rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1"></textarea>' +
      '      <div class="ls-btnrow">' +
      '        <button class="btn primary" id="flGo">حلّل</button>' +
      '        <button class="btn ghost" id="flStart">وضع البداية</button>' +
      '        <button class="btn ghost" id="flFlip">اقلب</button>' +
      '      </div>' +
      '      <div class="ls-msg" id="flMsg"></div>' +
      '    </div>' +
      '    <div class="ls-card"><div class="ls-card-t">أفضل النقلات</div><div id="flOut"><span class="ls-muted">لسه محلّتناش.</span></div></div>' +
      '  </aside></div></div>');
    view().appendChild(wrap);
    var host = wrap.querySelector('#flHost');
    var input = wrap.querySelector('#flInput');
    var out = wrap.querySelector('#flOut');
    var msg = wrap.querySelector('#flMsg');
    var cur = newChess(START);
    var b = boardFor(host, function () { return cur; }, { locked: true });
    paintBoard(b, cur);
    input.value = START;

    function say(text, kind) { msg.textContent = text; msg.className = 'ls-msg ' + (kind || ''); }

    function run() {
      var p = parsePosition(input.value);
      if (p.err) { say(p.err, 'bad'); return; }
      cur = newChess(p.fen);
      paintBoard(b, cur);
      var whiteToMove = cur.turn() === 'w';
      say('بحلّل على المحرك المحلي…');
      out.innerHTML = '<span class="ls-muted">شغّال…</span>';
      var goBtn = wrap.querySelector('#flGo');
      goBtn.disabled = true;
      var engine = window.Engine;
      if (!engine) { say('المحرك مش محمّل في الصفحة دي.', 'bad'); goBtn.disabled = false; return; }
      Promise.resolve(engine.load(function () {})).then(function () {
        return engine.bestMove(p.fen, { depth: 14, movetime: 1500, multipv: 3 });
      }).then(function (res) {
        goBtn.disabled = false;
        var rows = (res && res.lines) || [];
        var seen = {}, picks = [];
        rows.forEach(function (r) {
          if (!r.pv || !r.pv.length) return;
          var u = r.pv[0];
          if (seen[u]) return;
          seen[u] = 1;
          picks.push({ uci: u, cp: r.cp, mate: r.mate, depth: r.depth });
        });
        if (!picks.length && res && res.move) {
          picks.push({ uci: res.move.from + res.move.to + (res.move.promotion || ''), cp: res.cp, mate: res.mate, depth: res.depth });
        }
        if (!picks.length) { say('المحرك مردّش بحاجة — جرّب تاني.', 'bad'); out.innerHTML = ''; return; }
        picks = picks.slice(0, 3);
        out.innerHTML = picks.map(function (k, i) {
          var san = sanOf(p.fen, k.uci);
          return '<div class="ls-bestrow">' +
            '<span class="ls-bestnum">' + (i + 1) + '</span>' +
            '<b dir="ltr" class="ls-bestsan">' + esc(san) + '</b>' +
            '<span class="ls-besteval">' + esc(evalText(k.cp, k.mate, whiteToMove)) + '</span>' +
            '<span class="ls-bestwhy">' + esc(moveWhy(p.fen, k.uci, k.mate, k.cp)) + '</span>' +
            '</div>';
        }).join('') + '<p class="ls-note">التقييم من ناحية ' + (whiteToMove ? 'الأبيض' : 'الأسود') +
          ' · عمق ' + (picks[0].depth || '—') + '</p>';
        say('خلص التحليل.', 'good');
      }).catch(function (e) {
        goBtn.disabled = false;
        say('المحرك وقع — جرّب تاني.', 'bad');
      });
    }

    wrap.querySelector('#flGo').addEventListener('click', function () { click(); run(); });
    wrap.querySelector('#flStart').addEventListener('click', function () {
      click(); input.value = START; cur = newChess(START); paintBoard(b, cur); say(''); out.innerHTML = '<span class="ls-muted">لسه محلّتناش.</span>';
    });
    wrap.querySelector('#flFlip').addEventListener('click', function () {
      click(); b.setOrientation(b.orientation === 'w' ? 'b' : 'w');
    });
  }

  /* ---------------- ٥) الألغاز بمستويات ---------------- */
  function renderPuzzles() {
    var wrap = h('<div class="page ls-page" dir="rtl">' +
      '<div class="page-head"><h2 class="page-title">ألغاز بمستويات</h2>' +
      '<p class="page-sub">أربع مستويات: سهل، متوسط، صعب، خبير. حلّ اللغز على الرقعة، والتلميح بيظهر بعد محاولتين.</p></div>' +
      '<div class="ls-streakbar"><span class="ls-streaknum" id="pzStreak">' + streakNow() + '</span>' +
      '<span class="ls-streaklab">يوم متواصل (ستريك الألغاز لوحده، مش لغز اليوم)</span></div>' +
      '<div class="chip-row" id="pzLevels">' + LEVELS.map(function (l) {
        return '<button class="chip" data-lv="' + l.id + '">' + esc(l.ar) + '</button>';
      }).join('') + '</div>' +
      '<div class="ls-split">' +
      '  <div class="ls-boardbox"><div class="ls-board" id="pzHost"></div></div>' +
      '  <aside class="ls-side">' +
      '    <div class="ls-card"><div class="ls-card-t" id="pzT">اللغز</div>' +
      '      <p class="ls-ask" id="pzAsk"></p>' +
      '      <div class="ls-msg" id="pzMsg"></div>' +
      '      <div class="ls-btnrow">' +
      '        <button class="btn" id="pzHint">تلميح</button>' +
      '        <button class="btn ghost" id="pzNext">لغز تاني</button>' +
      '      </div>' +
      '    </div>' +
      '    <div class="ls-card"><div class="ls-card-t">تقدّمك</div><p class="ls-note" id="pzProg"></p></div>' +
      '  </aside></div></div>');
    view().appendChild(wrap);

    var lv = 'easy', idx = 0, tries = 0, done = false;
    var list = PUZZLES.filter(function (p) { return p.lv === lv; });
    var cur = newChess(list[0].fen);
    var host = wrap.querySelector('#pzHost');
    var msg = wrap.querySelector('#pzMsg');
    var ask = wrap.querySelector('#pzAsk');
    var tEl = wrap.querySelector('#pzT');
    var prog = wrap.querySelector('#pzProg');
    var b = boardFor(host, function () { return cur; }, {
      oneSide: 'w',
      onMove: function (from, to) { play(from, to); }
    });

    function say(text, kind) { msg.textContent = text; msg.className = 'ls-msg ' + (kind || ''); }

    function loadPuzzle() {
      list = PUZZLES.filter(function (p) { return p.lv === lv; });
      if (idx >= list.length) idx = 0;
      var p = list[idx];
      cur = newChess(p.fen);
      tries = 0; done = false;
      paintBoard(b, cur);
      b.setInteractive(true);
      var lvo = LEVELS.filter(function (x) { return x.id === lv; })[0];
      tEl.textContent = 'لغز ' + (idx + 1) + ' من ' + list.length + ' — ' + lvo.ar;
      ask.textContent = 'دورك: ' + (p.sol.indexOf('#') > -1 ? 'كش مات في نقلة.' : 'أول نقلة من الحل.');
      say('');
      var d = load();
      var solvedN = PUZZLES.filter(function (x) { return d.puz[x.id]; }).length;
      prog.textContent = 'حليت ' + solvedN + ' من ' + PUZZLES.length + ' لغز · الستريك: ' + streakNow() + ' يوم';
      wrap.querySelector('#pzStreak').textContent = streakNow();
    }

    function play(from, to) {
      if (done) return;
      var p = list[idx];
      var probe = newChess(cur.fen()), want = null;
      try { want = probe.move(p.sol); } catch (e) { want = null; }
      var mv = null;
      try { mv = cur.move({ from: from, to: to, promotion: 'q' }); } catch (e) { mv = null; }
      if (!mv) { b.flashIllegal(); paintBoard(b, cur); return; }
      var ok = want && mv.from === want.from && mv.to === want.to && (mv.promotion || '') === (want.promotion || '');
      if (!ok) {
        try { cur.undo(); } catch (e) {}
        tries++;
        paintBoard(b, cur);
        b.flashIllegal();
        if (tries >= 2) say('مش هي — التلميح ظاهر تحت، جرّب بعده.', 'bad');
        else say('نقلة قانونية بس مش هي. جرّب تاني.', 'bad');
        return;
      }
      done = true;
      paintBoard(b, cur);
      var d = load();
      var first = !d.puz[p.id];
      d.puz[p.id] = true;
      save(d);
      var n = first ? streakHit() : streakNow();
      say('صح! ' + (p.why || '') + (first ? ' · الستريك بقى ' + n + ' يوم' : ''), 'good');
      prog.textContent = 'حليت ' + PUZZLES.filter(function (x) { return load().puz[x.id]; }).length + ' من ' + PUZZLES.length + ' لغز · الستريك: ' + streakNow() + ' يوم';
      wrap.querySelector('#pzStreak').textContent = streakNow();
      var btn = h('<button class="btn primary" id="pzGo">اللغز اللي بعده</button>');
      btn.addEventListener('click', function () { click(); idx++; loadPuzzle(); });
      msg.appendChild(document.createElement('br'));
      msg.appendChild(btn);
      b.setInteractive(false);
    }

    wrap.querySelectorAll('#pzLevels .chip').forEach(function (c) {
      c.addEventListener('click', function () {
        click();
        lv = c.getAttribute('data-lv');
        idx = 0;
        wrap.querySelectorAll('#pzLevels .chip').forEach(function (x) { x.classList.toggle('on', x === c); });
        loadPuzzle();
      });
    });
    wrap.querySelector('#pzHint').addEventListener('click', function () {
      click();
      var p = list[idx];
      if (tries < 2) { say('التلميح بيظهر بعد محاولتين — جرّب كمان مرة.', 'hint'); return; }
      var lvo = LEVELS.filter(function (x) { return x.id === lv; })[0];
      say('تلميح: ' + lvo.hint + ' الحل بيبدأ بـ' + p.sol[0] + '.', 'hint');
    });
    wrap.querySelector('#pzNext').addEventListener('click', function () { click(); idx++; loadPuzzle(); });

    wrap.querySelectorAll('#pzLevels .chip')[0].classList.add('on');
    loadPuzzle();
  }

  /* ---------------- الربط بالواجهة ---------------- */
  function renderRoute(name, parts) {
    if (name === 'learnhub') renderHub();
    else if (name === 'plans') { if (parts && parts[1]) renderPlanBoard(parts[1]); else renderPlans(); }
    else if (name === 'lessons') { if (parts && parts[1]) renderLesson(parts[1]); else renderLessons(); }
    else if (name === 'mistakesheet') renderMistakeSheet();
    else if (name === 'fenlab') renderFenLab();
    else if (name === 'puzzleset') renderPuzzles();
  }

  function injectHome() {
    var home = document.querySelector('#view > .page.home');
    if (!home || home.querySelector('.ls-homesec')) return;
    var sec = h('<section class="modes ls-homesec">' +
      '<button class="mode-card" data-ls="#/learnhub"><span class="mode-glyph">🎓</span>' +
      '<span class="mode-title">التعلّم</span><span class="mode-desc">خطط، دروس، ورقة أخطائي، تحليل وضع، وألغاز بمستويات — كلها أوفلاين.</span></button>' +
      '<button class="mode-card" data-ls="#/plans"><span class="mode-glyph">♟</span>' +
      '<span class="mode-title">الخطط</span><span class="mode-desc">١٦ افتتاح مشهور بفكرتهم وخطة وسط المباراة.</span></button>' +
      '</section>');
    sec.querySelectorAll('[data-ls]').forEach(function (btn) {
      btn.addEventListener('click', function () { click(); go(btn.getAttribute('data-ls')); });
    });
    home.appendChild(sec);
  }

  function install() {
    if (!window.Extras || !window.App) return false;
    var owns = Extras.owns, render = Extras.render;
    Extras.owns = function (name) { return !!ROUTES[name] || owns.apply(this, arguments); };
    Extras.render = function (name, parts) {
      if (ROUTES[name]) { renderRoute(name, parts); return; }
      return render.apply(this, arguments);
    };
    var appRender = App.render;
    App.render = function () {
      var res = appRender.apply(this, arguments);
      try {
        var name = (location.hash || '#/home').replace(/^#\/?/, '').split('/')[0] || 'home';
        if (name === 'home') injectHome();
      } catch (e) {}
      return res;
    };
    return true;
  }

  var LearnSuite = {
    ROUTES: ROUTES,
    OPENINGS: OPENINGS,
    LESSONS: LESSONS,
    PUZZLES: PUZZLES,
    LEVELS: LEVELS,
    collectMistakes: collectMistakes,
    sheetText: sheetText,
    parsePosition: parsePosition,
    streak: streakNow,
    render: renderRoute
  };
  window.LearnSuite = LearnSuite;
  if (!install()) {
    document.addEventListener('DOMContentLoaded', install);
  }
})();
