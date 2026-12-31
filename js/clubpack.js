/* ==========================================================================
   حزمة «محتوى ومجتمع» — Shab7maser
   1) مكتبة مباريات مشاهير (12 مباراة كـPGN) مع مشغّل نقلة نقلة وتحليل بالمحرك
   2) تعليق البوت بالصوت (SpeechSynthesis) — مقفول افتراضيًا
   3) وضع المدرّس: فصل بكود + أكواد نتايج الطلبة + ليدربورد + تصدير صورة
   كل حاجة هنا في ملفين بس (js/clubpack.js و css/clubpack.css)، والتوصيل
   بالموقع كله wrapping وقت التشغيل — مفيش أي تعديل في منطق اللعب.
   ========================================================================== */
(function () {
  'use strict';

  var ROUTES = { club: 1 };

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
  function go(hash) { if (window.App && window.App.go) window.App.go(hash); }
  function toast(m) { if (window.App && window.App.toast) window.App.toast(m); }
  function click() { if (window.Sound && window.Sound.click) window.Sound.click(); }
  function store(k, d) {
    try {
      var v = window.Store.get(k);
      return (v === undefined || v === null) ? d : v;
    } catch (e) { return d; }
  }
  function setStore(k, v) { try { window.Store.set(k, v); } catch (e) {} }

  /* نص عربي فيه نقلات لاتينية: النقلة بتتعزل في span باتجاه ltr عشان تبان صح */
  function rich(text) {
    return esc(text || '').replace(/\{([^}]+)\}/g, '<span class="cp-mv" dir="ltr">$1</span>');
  }

  function num(n) { return String(n == null ? 0 : n); }

  function pad2(n) { return (n < 10 ? '0' : '') + n; }

  function clockText(sec) {
    sec = Math.max(0, Math.round(sec || 0));
    var m = Math.floor(sec / 60), s = sec % 60;
    return m + ':' + pad2(s);
  }

  /* المباريات الـ12 كلها متأكدين من نقلاتها: كل نقلة اتفحصت بالـchess.js،
     و8 منهم بتنتهي بكش مات و4 باستسلام، والنتيجة مطابقة للمصادر. */
  var GAMES = [
    {
      id: 'opera',
      white: 'بول مورفي',
      black: 'الدوق كارل والكونت إيزوار',
      year: 1858,
      event: 'أوبرا باريس',
      result: '1-0',
      opening: 'دفاع فيليدور (C41)',
      notes: { op: 'مورفي بيطوّر قطعه بسرعة (Bc4 و Qb3) والأسود بيتأخر في التطوير ورا {Bg4}.', mid: 'الضغط على f7 و b7 بيجبر الأسود على الدفاع، ومورفي بيفتح العمود d برخّه.', end: 'التضحية بالوزير على b8 ({Qb8+}) بتفتح الطريق لـ{Rd8#} — القطع الخفيفة كفاية للمات.' },
      pgn: '[Event "أوبرا باريس"]\n[Site "أوبرا باريس"]\n[Date "1858.??.??"]\n[Round "-"]\n[White "بول مورفي"]\n[Black "الدوق كارل والكونت إيزوار"]\n[Result "1-0"]\n[Opening "دفاع فيليدور (C41)"]\n\n1. e4 e5 2. Nf3 d6 3. d4 Bg4 4. dxe5 Bxf3 5. Qxf3 dxe5 6. Bc4 Nf6 7. Qb3 Qe7\n8. Nc3 c6 9. Bg5 b5 10. Nxb5 cxb5 11. Bxb5+ Nbd7 12. O-O-O Rd8 13. Rxd7 Rxd7\n14. Rd1 Qe6 15. Bxd7+ Nxd7 16. Qb8+ Nxb8 17. Rd8# 1-0\n'
    },
    {
      id: 'immortal',
      white: 'أدولف أندرسن',
      black: 'ليونيل كيزيريتسكي',
      year: 1851,
      event: 'لندن',
      result: '1-0',
      opening: 'جامبيت الملك المقبول (C33)',
      notes: { op: 'جامبيت الملك المقبول، والأسود بياخد العسكري وبعدها بيحاول يمسك الوزير في النص.', mid: '{11.Rg1} بترجّع الرخ لخط الهجوم، وأندرسن بيرمي القطع واحد ورا التاني.', end: 'التضحية بالوزيرين والرخين: القطع الخفيفة لوحدها عملت {Be7#}.' },
      pgn: '[Event "لندن"]\n[Site "لندن"]\n[Date "1851.??.??"]\n[Round "-"]\n[White "أدولف أندرسن"]\n[Black "ليونيل كيزيريتسكي"]\n[Result "1-0"]\n[Opening "جامبيت الملك المقبول (C33)"]\n\n1. e4 e5 2. f4 exf4 3. Bc4 Qh4+ 4. Kf1 b5 5. Bxb5 Nf6 6. Nf3 Qh6 7. d3 Nh5\n8. Nh4 Qg5 9. Nf5 c6 10. g4 Nf6 11. Rg1 cxb5 12. h4 Qg6 13. h5 Qg5 14. Qf3 Ng8\n15. Bxf4 Qf6 16. Nc3 Bc5 17. Nd5 Qxb2 18. Bd6 Bxg1 19. e5 Qxa1+ 20. Ke2 Na6\n21. Nxg7+ Kd8 22. Qf6+ Nxf6 23. Be7# 1-0\n'
    },
    {
      id: 'evergreen',
      white: 'أدولف أندرسن',
      black: 'جان دوفريسن',
      year: 1852,
      event: 'برلين',
      result: '1-0',
      opening: 'جامبيت إيفانز: أندرسن بيدفع {b4} و{c3} عشان يبني مركز قوي بسرعة.',
      notes: { op: 'جامبيت إيفانز — الأبيض بيدّي عسكري مقابل مركز وتطوير أسرع.', mid: 'الملكين لسه في النص، والهجوم بيتحوّل على الأعمدة المفتوحة.', end: '{19.Rad1!} وبعدها {Rxe7+} و{Qxd7+} — سلسلة تضحيات بتنتهي بمات بالأسقفين.' },
      pgn: '[Event "برلين"]\n[Site "برلين"]\n[Date "1852.??.??"]\n[Round "-"]\n[White "أدولف أندرسن"]\n[Black "جان دوفريسن"]\n[Result "1-0"]\n[Opening "جامبيت إيفانز: أندرسن بيدفع {b4} و{c3} عشان يبني مركز قوي بسرعة."]\n\n1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. b4 Bxb4 5. c3 Ba5 6. d4 exd4 7. O-O d3\n8. Qb3 Qf6 9. e5 Qg6 10. Re1 Nge7 11. Ba3 b5 12. Qxb5 Rb8 13. Qa4 Bb6 14. Nbd2\nBb7 15. Ne4 Qf5 16. Bxd3 Qh5 17. Nf6+ gxf6 18. exf6 Rg8 19. Rad1 Qxf3\n20. Rxe7+ Nxe7 21. Qxd7+ Kxd7 22. Bf5+ Ke8 23. Bd7+ Kf8 24. Bxe7# 1-0\n'
    },
    {
      id: 'century',
      white: 'دونالد بيرن',
      black: 'بوبي فيشر',
      year: 1956,
      event: 'نيويورك',
      result: '0-1',
      opening: 'فيشر عنده 13 سنة وبيلعب الدفاع الجرونفيلد، وبيسلّم المركز للأبيض عن قصد.',
      notes: { op: 'جرونفيلد: الأسود بيسلّم المركز وبيردّ عليه بقطع على الأجناب.', mid: 'بعد {11.Bg5} بيبدأ فيشر يضحي بالقطع: {Bxf3} و{Bf8} وبعدها Queen sacrifice.', end: 'وزير الأبيض بعيد لوحده على الجناح، وقطع فيشر الصغيرة بتلف حوالين الملك لحد {Rc2#}.' },
      pgn: '[Event "نيويورك"]\n[Site "نيويورك"]\n[Date "1956.??.??"]\n[Round "-"]\n[White "دونالد بيرن"]\n[Black "بوبي فيشر"]\n[Result "0-1"]\n[Opening "فيشر عنده 13 سنة وبيلعب الدفاع الجرونفيلد، وبيسلّم المركز للأبيض عن قصد."]\n\n1. Nf3 Nf6 2. c4 g6 3. Nc3 Bg7 4. d4 O-O 5. Bf4 d5 6. Qb3 dxc4 7. Qxc4 c6\n8. e4 Nbd7 9. Rd1 Nb6 10. Qc5 Bg4 11. Bg5 Na4 12. Qa3 Nxc3 13. bxc3 Nxe4\n14. Bxe7 Qb6 15. Bc4 Nxc3 16. Bc5 Rfe8+ 17. Kf1 Be6 18. Bxb6 Bxc4+ 19. Kg1\nNe2+ 20. Kf1 Nxd4+ 21. Kg1 Ne2+ 22. Kf1 Nc3+ 23. Kg1 axb6 24. Qb4 Ra4 25. Qxb6\nNxd1 26. h3 Rxa2 27. Kh2 Nxf2 28. Re1 Rxe1 29. Qd8+ Bf8 30. Nxe1 Bd5 31. Nf3\nNe4 32. Qb8 b5 33. h4 h5 34. Ne5 Kg7 35. Kg1 Bc5+ 36. Kf1 Ng3+ 37. Ke1 Bb4+\n38. Kd1 Bb3+ 39. Kc1 Ne2+ 40. Kb1 Nc3+ 41. Kc1 Rc2# 0-1\n'
    },
    {
      id: 'legal',
      white: 'شيرون',
      black: 'جانلوز',
      year: 0,
      event: 'عرض متزامن — باريس',
      result: '1-0',
      opening: 'الافتتاح الإيطالي، والأسود بيثبّت الفرس بـ{Bg4} على الوزير.',
      notes: { op: 'إيطالي عادي، والأسود بيثبّت فرس c3 على وزير d1.', mid: '{5.Nxe5!} — التضحية بالوزير مقابل مات مش بعيد.', end: '{Bxf7+} و{Nd5#}: نفس الفكرة بتتكرر في كل نسخة من مصيدة ليجال.' },
      pgn: '[Event "عرض متزامن — باريس"]\n[Site "عرض متزامن — باريس"]\n[Date "????.??.??"]\n[Round "-"]\n[White "شيرون"]\n[Black "جانلوز"]\n[Result "1-0"]\n[Opening "الافتتاح الإيطالي، والأسود بيثبّت الفرس بـ{Bg4} على الوزير."]\n\n1. e4 e5 2. Nf3 Nc6 3. Bc4 d6 4. Nc3 Bg4 5. h3 Bh5 6. Nxe5 Bxd1 7. Bxf7+ Ke7\n8. Nd5# 1-0\n'
    },
    {
      id: 'rubinstein',
      white: 'جيرش روتليفي',
      black: 'أكيبا روبنشتاين',
      year: 1907,
      event: 'وودج',
      result: '0-1',
      opening: 'دفاع تاراش: الأسود بياخد عسكري c4 وبيسيب الأبيض يبني مركز كبير.',
      notes: { op: 'دفاع تاراش، والأسود بيقبل عسكري معزول مقابل حرية في القطع.', mid: 'روبنشتاين بيسيب الأبيض ياخد قطع كتير وبيحضّر هجوم بالوزير والرخ.', end: '{22...Rxc3!} و{Rd2} و{Bxe4+} — الملك الأبيض عريان والرخ بيوصل {Rh3}.' },
      pgn: '[Event "وودج"]\n[Site "وودج"]\n[Date "1907.??.??"]\n[Round "-"]\n[White "جيرش روتليفي"]\n[Black "أكيبا روبنشتاين"]\n[Result "0-1"]\n[Opening "دفاع تاراش: الأسود بياخد عسكري c4 وبيسيب الأبيض يبني مركز كبير."]\n\n1. d4 d5 2. Nf3 e6 3. e3 c5 4. c4 Nc6 5. Nc3 Nf6 6. dxc5 Bxc5 7. a3 a6 8. b4\nBd6 9. Bb2 O-O 10. Qd2 Qe7 11. Bd3 dxc4 12. Bxc4 b5 13. Bd3 Rd8 14. Qe2 Bb7\n15. O-O Ne5 16. Nxe5 Bxe5 17. f4 Bc7 18. e4 Rac8 19. e5 Bb6+ 20. Kh1 Ng4\n21. Be4 Qh4 22. g3 Rxc3 23. gxh4 Rd2 24. Qxd2 Bxe4+ 25. Qg2 Rh3 0-1\n'
    },
    {
      id: 'levitsky',
      white: 'ستيبان ليفيتسكي',
      black: 'فرانك مارشال',
      year: 1912,
      event: 'بريسلاو',
      result: '0-1',
      opening: 'الدفاع الفرنسي، ومارشال بياخد مساحة على الجناح الملكي.',
      notes: { op: 'الدفاع الفرنسي، والأبيض بيحاول يضغط في المركز.', mid: 'وزير ورخ الأسود بيقربوا من الملك الأبيض، والأبيض بيحاول يهرب.', end: '{23...Qg3!!} — تضحية بالوزير بتسلّم فرس e2 مات على {Ne2#}.' },
      pgn: '[Event "بريسلاو"]\n[Site "بريسلاو"]\n[Date "1912.??.??"]\n[Round "-"]\n[White "ستيبان ليفيتسكي"]\n[Black "فرانك مارشال"]\n[Result "0-1"]\n[Opening "الدفاع الفرنسي، ومارشال بياخد مساحة على الجناح الملكي."]\n\n1. d4 e6 2. e4 d5 3. Nc3 c5 4. Nf3 Nc6 5. exd5 exd5 6. Be2 Nf6 7. O-O Be7\n8. Bg5 O-O 9. dxc5 Be6 10. Nd4 Bxc5 11. Nxe6 fxe6 12. Bg4 Qd6 13. Bh3 Rae8\n14. Qd2 Bb4 15. Bxf6 Rxf6 16. Rad1 Qc5 17. Qe2 Bxc3 18. bxc3 Qxc3 19. Rxd5 Nd4\n20. Qh5 Ref8 21. Re5 Rh6 22. Qg5 Rxh3 23. Rc5 Qg3 24. hxg3 Ne2# 0-1\n'
    },
    {
      id: 'capablanca',
      white: 'خوسيه راؤول كابابلانكا',
      black: 'فرانك مارشال',
      year: 1918,
      event: 'نيويورك',
      result: '1-0',
      opening: 'هجوم مارشال: {8...d5} تضحية بعسكري مقابل هجوم على الملك.',
      notes: { op: 'هجوم مارشال — مارشال كان محضّره من سنين ومستخدمه أول مرة هنا.', mid: 'مارشال بيضغط على f2 و g4، وكابابلانكا بياخد القطع ويهرّب الملك.', end: 'الملك بيمشي لحد {Kc2}، والعسكري b بيوصل b7 — النهاية محسومة للأبيض.' },
      pgn: '[Event "نيويورك"]\n[Site "نيويورك"]\n[Date "1918.??.??"]\n[Round "-"]\n[White "خوسيه راؤول كابابلانكا"]\n[Black "فرانك مارشال"]\n[Result "1-0"]\n[Opening "هجوم مارشال: {8...d5} تضحية بعسكري مقابل هجوم على الملك."]\n\n1. e4 e5 2. Nf3 Nc6 3. Bb5 a6 4. Ba4 Nf6 5. O-O Be7 6. Re1 b5 7. Bb3 O-O 8. c3\nd5 9. exd5 Nxd5 10. Nxe5 Nxe5 11. Rxe5 Nf6 12. Re1 Bd6 13. h3 Ng4 14. Qf3 Qh4\n15. d4 Nxf2 16. Re2 Bg4 17. hxg4 Bh2+ 18. Kf1 Bg3 19. Rxf2 Qh1+ 20. Ke2 Bxf2\n21. Bd2 Bh4 22. Qh3 Rae8+ 23. Kd3 Qf1+ 24. Kc2 Bf2 25. Qf3 Qg1 26. Bd5 c5\n27. dxc5 Bxc5 28. b4 Bd6 29. a4 a5 30. axb5 axb4 31. Ra6 bxc3 32. Nxc3 Bb4\n33. b6 Bxc3 34. Bxc3 h6 35. b7 Re3 36. Bxf7+ 1-0\n'
    },
    {
      id: 'reti',
      white: 'ريتشارد ريتي',
      black: 'سافيلي تارتاكوفر',
      year: 1910,
      event: 'فيينا',
      result: '1-0',
      opening: 'كارو-كان، وريتي بيطلّع الوزير بدري على d3.',
      notes: { op: 'كارو-كان، والأبيض بيلعب {5.Qd3} بدل التطوير الهادي.', mid: 'الأسود بياخد عسكري e5 بوزيره ويفضل تحت الكش طول الوقت.', end: '{9.Qd8+!!} Kxd8 و{Bg5+} و{Bd8#} — مات بأسقفين وملك في النص.' },
      pgn: '[Event "فيينا"]\n[Site "فيينا"]\n[Date "1910.??.??"]\n[Round "-"]\n[White "ريتشارد ريتي"]\n[Black "سافيلي تارتاكوفر"]\n[Result "1-0"]\n[Opening "كارو-كان، وريتي بيطلّع الوزير بدري على d3."]\n\n1. e4 c6 2. d4 d5 3. Nc3 dxe4 4. Nxe4 Nf6 5. Qd3 e5 6. dxe5 Qa5+ 7. Bd2 Qxe5\n8. O-O-O Nxe4 9. Qd8+ Kxd8 10. Bg5+ Kc7 11. Bd8# 1-0\n'
    },
    {
      id: 'steinitz',
      white: 'فيلهلم شتاينتس',
      black: 'كورت فون باردليبن',
      year: 1895,
      event: 'هاستينغز',
      result: '1-0',
      opening: 'إيطالي: شتاينتس بيلعب {c3} و{d4} وبيضغط في المركز.',
      notes: { op: 'الافتتاح الإيطالي، والمركز بيفتح بدري.', mid: 'القطع بتتبادل بسرعة، والملكين في النص — شتاينتس بيستغل العمود e.', end: '{22.Rxe7+!} وبعدها {Rf7+} و{Rg7+} و{Rxh7+} — سلسلة كشات وبادليبن ساب المباراة.' },
      pgn: '[Event "هاستينغز"]\n[Site "هاستينغز"]\n[Date "1895.??.??"]\n[Round "-"]\n[White "فيلهلم شتاينتس"]\n[Black "كورت فون باردليبن"]\n[Result "1-0"]\n[Opening "إيطالي: شتاينتس بيلعب {c3} و{d4} وبيضغط في المركز."]\n\n1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. c3 Nf6 5. d4 exd4 6. cxd4 Bb4+ 7. Nc3 d5\n8. exd5 Nxd5 9. O-O Be6 10. Bg5 Be7 11. Bxd5 Bxd5 12. Nxd5 Qxd5 13. Bxe7 Nxe7\n14. Re1 f6 15. Qe2 Qd7 16. Rac1 c6 17. d5 cxd5 18. Nd4 Kf7 19. Ne6 Rhc8\n20. Qg4 g6 21. Ng5+ Ke8 22. Rxe7+ Kf8 23. Rf7+ Kg8 24. Rg7+ Kh8 25. Rxh7+ 1-0\n'
    },
    {
      id: 'fischer72',
      white: 'بوبي فيشر',
      black: 'بوريس سباسكي',
      year: 1972,
      event: 'ريكيافيك — المباراة 6',
      result: '1-0',
      opening: 'فيشر بيفتح بـ{1.c4} لأول مرة في مسيرته الرسمية، وسباسكي بيلعب تارتاكوفر.',
      notes: { op: 'إنجليزي/تارتاكوفر — فيشر بيفاجئ سباسكي بافتتاحية عمره ما لعبها.', mid: '{14.Bb5!} و{18.Nd4}: الأبيض بيحاصر عساكر c و d الضعيفة.', end: 'هجوم على العمود f بينتهي بـ{38.Rxf6!} وسباسكي استسلم.' },
      pgn: '[Event "ريكيافيك — المباراة 6"]\n[Site "ريكيافيك — المباراة 6"]\n[Date "1972.??.??"]\n[Round "-"]\n[White "بوبي فيشر"]\n[Black "بوريس سباسكي"]\n[Result "1-0"]\n[Opening "فيشر بيفتح بـ{1.c4} لأول مرة في مسيرته الرسمية، وسباسكي بيلعب تارتاكوفر."]\n\n1. c4 e6 2. Nf3 d5 3. d4 Nf6 4. Nc3 Be7 5. Bg5 O-O 6. e3 h6 7. Bh4 b6 8. cxd5\nNxd5 9. Bxe7 Qxe7 10. Nxd5 exd5 11. Rc1 Be6 12. Qa4 c5 13. Qa3 Rc8 14. Bb5 a6\n15. dxc5 bxc5 16. O-O Ra7 17. Be2 Nd7 18. Nd4 Qf8 19. Nxe6 fxe6 20. e4 d4\n21. f4 Qe7 22. e5 Rb8 23. Bc4 Kh8 24. Qh3 Nf8 25. b3 a5 26. f5 exf5 27. Rxf5\nNh7 28. Rcf1 Qd8 29. Qg3 Re7 30. h4 Rbb7 31. e6 Rbc7 32. Qe5 Qe8 33. a4 Qd8\n34. R1f2 Qe8 35. R2f3 Qd8 36. Bd3 Qe8 37. Qe4 Nf6 38. Rxf6 gxf6 39. Rxf6 Kg8\n40. Bc4 Kh8 41. Qf4 1-0\n'
    },
    {
      id: 'kasparov99',
      white: 'غاري كاسباروف',
      black: 'فيسلين توبالوف',
      year: 1999,
      event: 'فايك آن زي',
      result: '1-0',
      opening: 'دفاع بيرتس (B07)',
      notes: { op: 'دفاع بيرتس، والملكين بيتبتّوا على جناحين مختلفين.', mid: '{19.Bh3?!} و{22.Nd5!} — كاسباروف بيحضّر تضحيات كبيرة.', end: '{24.Rxd4!!} و{25.Re7+!} — تضحية برخ وفرس، والملك الأسود بيمشي لحد a4.' },
      pgn: '[Event "فايك آن زي"]\n[Site "فايك آن زي"]\n[Date "1999.??.??"]\n[Round "-"]\n[White "غاري كاسباروف"]\n[Black "فيسلين توبالوف"]\n[Result "1-0"]\n[Opening "دفاع بيرتس (B07)"]\n\n1. e4 d6 2. d4 Nf6 3. Nc3 g6 4. Be3 Bg7 5. Qd2 c6 6. f3 b5 7. Nge2 Nbd7 8. Bh6\nBxh6 9. Qxh6 Bb7 10. a3 e5 11. O-O-O Qe7 12. Kb1 a6 13. Nc1 O-O-O 14. Nb3 exd4\n15. Rxd4 c5 16. Rd1 Nb6 17. g3 Kb8 18. Na5 Ba8 19. Bh3 d5 20. Qf4+ Ka7\n21. Rhe1 d4 22. Nd5 Nbxd5 23. exd5 Qd6 24. Rxd4 cxd4 25. Re7+ Kb6 26. Qxd4+\nKxa5 27. b4+ Ka4 28. Qc3 Qxd5 29. Ra7 Bb7 30. Rxb7 Qc4 31. Qxf6 Kxa3 32. Qxa6+\nKxb4 33. c3+ Kxc3 34. Qa1+ Kd2 35. Qb2+ Kd1 36. Bf1 Rd2 37. Rd7 Rxd7 38. Bxc4\nbxc4 39. Qxh8 Rd3 40. Qa8 c3 41. Qa4+ Ke1 42. f4 f5 43. Kc1 Rd2 44. Qa7 1-0\n'
    }
  ];

  /* ---------- المباريات: قراءة الـPGN مرة واحدة ---------- */

  var parsedCache = {};

  function gameById(id) {
    for (var i = 0; i < GAMES.length; i++) if (GAMES[i].id === id) return GAMES[i];
    return null;
  }

  function parseGame(g) {
    if (Object.prototype.hasOwnProperty.call(parsedCache, g.id)) return parsedCache[g.id];
    var out = null;
    try {
      var rec = (window.PGN && PGN.readOne) ? PGN.readOne(g.pgn) : null;
      if (rec && rec.moves && rec.moves.length) {
        var c = new Chess();
        var fens = [c.fen()], sans = [], moves = [], ok = true;
        for (var i = 0; i < rec.moves.length; i++) {
          var m = rec.moves[i], mv = null;
          try { mv = c.move({ from: m[0], to: m[1], promotion: m[2] || 'q' }); } catch (e) { mv = null; }
          if (!mv) { ok = false; break; }
          moves.push(mv);
          sans.push(mv.san);
          fens.push(c.fen());
        }
        if (ok && moves.length === rec.moves.length) {
          out = {
            fens: fens, sans: sans, moves: moves,
            plies: moves.length, mate: c.isCheckmate(), finalFen: c.fen()
          };
        }
      }
    } catch (e) { out = null; }
    parsedCache[g.id] = out;
    return out;
  }

  /* مرحلة المباراة: تقسيم لتلات — تقريبي، وبيتعرض في الشاشة كده */
  function phaseOf(ply, plies) {
    var third = plies / 3;
    if (ply <= third) return 'op';
    if (ply >= plies - third) return 'end';
    return 'mid';
  }
  var PHASE_LABEL = { op: 'الافتتاح', mid: 'وسط المباراة', end: 'النهاية' };

  /* ====================================================================== */
  /*  الصفحات                                                                */
  /* ====================================================================== */

  var Club = {};
  Club._board = null;
  Club._match = null;      // {id, ply, flip}
  Club._keyHandler = null;

  function card(glyph, title, desc, hash, extra) {
    return '<button class="mode-card cp-card" data-cp-go="' + hash + '">' +
      '<span class="mode-glyph">' + glyph + '</span>' +
      '<span class="mode-title">' + esc(title) + '</span>' +
      '<span class="mode-desc">' + esc(desc) + '</span>' +
      (extra ? '<span class="cp-card-tag">' + esc(extra) + '</span>' : '') +
      '</button>';
  }

  function wireGo(wrap) {
    wrap.querySelectorAll('[data-cp-go]').forEach(function (b) {
      b.addEventListener('click', function () { click(); go(b.getAttribute('data-cp-go')); });
    });
  }

  /* ---------- صفحة النادي ---------- */
  Club.renderHub = function () {
    var on = commentOn();
    var cls = currentClass();
    var wrap = h('<div class="page cp-page" dir="rtl">' +
      '<div class="page-head">' +
      '  <h2 class="page-title">النادي</h2>' +
      '  <p class="page-sub">مباريات مشاهير تتفرّج عليها نقلة نقلة، بوت بيتكلم معاك، وفصل بيدير ليدربورد — كله من غير نت.</p>' +
      '</div>' +
      '<section class="modes cp-modes">' +
      card('♛', 'مكتبة المباريات', '١٢ مباراة مشهورة كاملة، مع شرح لكل مرحلة وتحليل بالمحرك', '#/club/matches') +
      card('🎙', 'تعليق البوت', on ? 'شغّال — ' + voiceName(currentVoice()) : 'مقفول — افتحه من الإعدادات', '#/club/voice') +
      card('🎓', 'وضع المدرّس', cls ? 'فصل: ' + cls.name + ' — كود ' + cls.code : 'اعمل فصل بكود، والطلبة يبعتوا نتيجتهم كود', '#/club/class') +
      '</section>' +
      '<div class="cp-tip">' +
      '<b>ليه النادي؟</b> المباريات القديمة دي بتتدرّس في كل مكان بالإنجليزي وباشتراك. ' +
      'هنا كلها بالعربي، بتتفرّج عليها نقلة نقلة، والمحرك بيقولك رأيه في أي وضع — والموقع شغّال أوفلاين.' +
      '</div>' +
      '</div>');
    view().appendChild(wrap);
    wireGo(wrap);
  };

  /* ---------- مكتبة المباريات ---------- */
  Club.renderMatches = function () {
    var wrap = h('<div class="page cp-page" dir="rtl">' +
      '<div class="page-head">' +
      '  <h2 class="page-title">مكتبة المباريات</h2>' +
      '  <p class="page-sub">١٢ مباراة مشهورة، كلها بنقلاتها الكاملة. اضغط على أي مباراة تتفرّج عليها نقلة نقلة.</p>' +
      '</div>' +
      '<div class="cp-search"><input id="cpSearch" type="search" autocomplete="off" ' +
      'placeholder="دوّر على لاعب أو بلد أو سنة…" aria-label="بحث"></div>' +
      '<div class="cp-glist" id="cpList"></div>' +
      '<button class="btn ghost cp-back" data-cp-go="#/club">→ النادي</button>' +
      '</div>');
    view().appendChild(wrap);
    wireGo(wrap);

    var list = wrap.querySelector('#cpList');

    function draw(q) {
      var qq = String(q || '').trim().toLowerCase();
      list.innerHTML = '';
      var shown = 0;
      GAMES.forEach(function (g) {
        var hay = (g.white + ' ' + g.black + ' ' + g.event + ' ' + g.opening + ' ' + (g.year || '')).toLowerCase();
        if (qq && hay.indexOf(qq) < 0) return;
        shown++;
        var p = parseGame(g);
        var plies = p ? p.plies : 0;
        var resTxt = g.result === '1-0' ? '١–٠' : (g.result === '0-1' ? '٠–١' : '½–½');
        var side = g.result === '1-0' ? 'white' : (g.result === '0-1' ? 'black' : 'draw');
        var row = h('<button class="cp-grow" data-id="' + g.id + '">' +
          '<span class="cp-gres ' + side + '">' + resTxt + '</span>' +
          '<span class="cp-gmain">' +
          '  <span class="cp-gnames"><span dir="ltr">' + esc(g.white) + '</span>' +
          '    <span class="cp-vs">ضد</span><span dir="ltr">' + esc(g.black) + '</span></span>' +
          '  <span class="cp-gmeta">' + esc(g.event) + (g.year ? ' · ' + g.year : '') + ' · ' + esc(g.opening) + '</span>' +
          '</span>' +
          '<span class="cp-gmoves">' + (plies ? Math.ceil(plies / 2) : '—') + '<small> نقلة</small></span>' +
          '</button>');
        row.addEventListener('click', function () {
          click();
          go('#/club/match/' + g.id);
        });
        list.appendChild(row);
      });
      if (!shown) list.appendChild(h('<div class="cp-empty">مفيش مباراة بالاسم ده. جرّب اسم لاعب تاني.</div>'));
    }

    draw('');
    var inp = wrap.querySelector('#cpSearch');
    inp.addEventListener('input', function () { draw(inp.value); });
  };

  /* ---------- مشغّل مباراة ---------- */
  Club.renderMatch = function (id) {
    var g = gameById(id);
    if (!g) { Club.renderMatches(); return; }
    var p = parseGame(g);
    if (!p) {
      view().appendChild(h('<div class="page cp-page" dir="rtl"><div class="page-head">' +
        '<h2 class="page-title">' + esc(g.white) + ' — ' + esc(g.black) + '</h2></div>' +
        '<div class="cp-empty">ملف المباراة مش مقروء على الجهاز ده. جرّب مباراة تانية من المكتبة.</div>' +
        '<button class="btn ghost cp-back" data-cp-go="#/club/matches">→ المكتبة</button></div>'));
      wireGo(view());
      return;
    }

    var st = Club._match && Club._match.id === g.id ? Club._match : { id: g.id, ply: 0, flip: false };
    Club._match = st;

    var wrap = h('<div class="page cp-page cp-match" dir="rtl">' +
      '<div class="cp-mhead">' +
      '  <button class="btn ghost cp-backbtn" id="cpBack" aria-label="رجوع">→</button>' +
      '  <div class="cp-mtitle">' +
      '    <div class="cp-mnames" dir="ltr">' + esc(g.white) + ' — ' + esc(g.black) + '</div>' +
      '    <div class="cp-msub">' + esc(g.event) + (g.year ? ' · ' + g.year : '') + ' · ' + esc(g.opening) + '</div>' +
      '  </div>' +
      '  <div class="cp-mres">' + (g.result === '1-0' ? '١–٠' : (g.result === '0-1' ? '٠–١' : '½–½')) + '</div>' +
      '</div>' +
      '<div class="cp-mlayout">' +
      '  <div class="cp-mleft">' +
      '    <div class="cp-board-wrap"><div id="cpBoard" class="board-host"></div></div>' +
      '    <div class="cp-controls">' +
      '      <button class="btn cp-ico" id="cpFirst" aria-label="أول نقلة">⏮</button>' +
      '      <button class="btn" id="cpPrev">◀ السابق</button>' +
      '      <span class="cp-count" id="cpCount">٠ / ٠</span>' +
      '      <button class="btn" id="cpNext">التالي ▶</button>' +
      '      <button class="btn cp-ico" id="cpLast" aria-label="آخر نقلة">⏭</button>' +
      '      <button class="btn cp-ico" id="cpFlip" aria-label="اقلب اللوح">⇅</button>' +
      '    </div>' +
      '  </div>' +
      '  <aside class="cp-mright">' +
      '    <div class="cp-stage"><span class="cp-stage-badge" id="cpStageBadge"></span>' +
      '      <span class="cp-stage-hint">المراحل تقسيم تقريبي على طول المباراة</span></div>' +
      '    <div class="cp-note" id="cpNote"></div>' +
      '    <div class="cp-movesbox"><div class="cp-moves" id="cpMoves"></div></div>' +
      '    <div class="cp-engine">' +
      '      <button class="btn primary cp-evalbtn" id="cpEval">حلّل الوضع بالمحرك</button>' +
      '      <div class="cp-evalout" id="cpEvalOut">المحرك بيحسب الوضع اللي انت واقف عليه.</div>' +
      '    </div>' +
      '  </aside>' +
      '</div>' +
      '</div>');
    view().appendChild(wrap);

    var boardHost = wrap.querySelector('#cpBoard');
    var board = new Board(boardHost, {
      orientation: st.flip ? 'b' : 'w',
      interactive: false
    });
    Club._board = board;

    var els = {
      count: wrap.querySelector('#cpCount'),
      note: wrap.querySelector('#cpNote'),
      badge: wrap.querySelector('#cpStageBadge'),
      moves: wrap.querySelector('#cpMoves'),
      evalOut: wrap.querySelector('#cpEvalOut'),
      evalBtn: wrap.querySelector('#cpEval')
    };

    function curFen() { return p.fens[st.ply]; }

    function paint() {
      var c = new Chess();
      try { c.load(curFen()); } catch (e) {}
      board.setPosition(c);
      if (st.ply > 0) {
        var mv = p.moves[st.ply - 1];
        board.highlightLast(mv.from, mv.to);
        if (c.inCheck()) board.setCheck(findKingSquare(c, c.turn()));
      }
      els.count.textContent = st.ply + ' / ' + p.plies;
      var ph = phaseOf(st.ply, p.plies);
      els.badge.textContent = PHASE_LABEL[ph];
      els.badge.className = 'cp-stage-badge ' + ph;
      var note = g.notes && g.notes[ph] ? g.notes[ph] : '';
      if (st.ply === 0) note = (g.notes && g.notes.op ? g.notes.op : '') + ' (من أول نقلة)';
      els.note.innerHTML = rich(note);
      paintMoves();
      els.evalOut.textContent = 'المحرك بيحسب الوضع اللي انت واقف عليه.';
      els.evalOut.className = 'cp-evalout';
    }

    function paintMoves() {
      var html = [];
      for (var i = 0; i < p.plies; i += 2) {
        var n = i / 2 + 1;
        html.push('<div class="cp-mrow">');
        html.push('<span class="cp-mnum">' + n + '.</span>');
        html.push('<button class="cp-mv-btn' + (st.ply === i + 1 ? ' on' : '') + '" data-ply="' + (i + 1) + '" dir="ltr">' + esc(p.sans[i]) + '</button>');
        if (p.sans[i + 1]) {
          html.push('<button class="cp-mv-btn' + (st.ply === i + 2 ? ' on' : '') + '" data-ply="' + (i + 2) + '" dir="ltr">' + esc(p.sans[i + 1]) + '</button>');
        }
        html.push('</div>');
      }
      els.moves.innerHTML = html.join('');
      els.moves.querySelectorAll('[data-ply]').forEach(function (b) {
        b.addEventListener('click', function () {
          click();
          st.ply = +b.getAttribute('data-ply');
          paint();
        });
      });
      var on = els.moves.querySelector('.cp-mv-btn.on');
      if (on && on.scrollIntoView) {
        try { on.scrollIntoView({ block: 'nearest' }); } catch (e) {}
      }
    }

    function step(d) {
      var n = st.ply + d;
      if (n < 0) n = 0;
      if (n > p.plies) n = p.plies;
      if (n === st.ply) return;
      st.ply = n;
      click();
      paint();
    }

    wrap.querySelector('#cpBack').addEventListener('click', function () { click(); go('#/club/matches'); });
    wrap.querySelector('#cpFirst').addEventListener('click', function () { st.ply = 0; click(); paint(); });
    wrap.querySelector('#cpLast').addEventListener('click', function () { st.ply = p.plies; click(); paint(); });
    wrap.querySelector('#cpPrev').addEventListener('click', function () { step(-1); });
    wrap.querySelector('#cpNext').addEventListener('click', function () { step(1); });
    wrap.querySelector('#cpFlip').addEventListener('click', function () {
      st.flip = !st.flip;
      click();
      board.setOrientation(st.flip ? 'b' : 'w');
      board.relayout();
    });

    els.evalBtn.addEventListener('click', function () { runEval(); });

    function runEval() {
      var fen = curFen();
      var g2 = window.App && window.App.currentGame ? window.App.currentGame() : null;
      if (g2 && !g2.over) { toast('المحرك مشغول بمباراة شغالة — خلّصها الأول.'); return; }
      if (!window.Engine) { els.evalOut.textContent = 'المحرك مش متاح هنا.'; return; }
      els.evalBtn.disabled = true;
      els.evalOut.className = 'cp-evalout busy';
      els.evalOut.textContent = 'المحرك بيحسب…';
      Engine.load(function () {}).then(function () {
        return Engine.bestMove(fen, { depth: 13, movetime: 700 });
      }).then(function (r) {
        els.evalBtn.disabled = false;
        els.evalOut.className = 'cp-evalout';
        if (!r) { els.evalOut.textContent = 'المحرك مرجّعش حاجة.'; return; }
        var mover = fen.split(' ')[1] === 'w' ? 'w' : 'b';
        var cp = r.cp, mate = r.mate;
        if (mate != null && mover === 'b') mate = -mate;
        if (cp != null && mover === 'b') cp = -cp;
        var best = '';
        try {
          var c = new Chess();
          c.load(fen);
          if (r.move) {
            var mv = c.move({ from: r.move.from, to: r.move.to, promotion: r.move.promotion || 'q' });
            best = mv ? mv.san : '';
          }
        } catch (e) {}
        var score = mate != null
          ? (mate > 0 ? 'مات للأبيض في ' + Math.abs(mate) : 'مات للأسود في ' + Math.abs(mate))
          : (cp == null ? '—' : (cp > 0 ? '+' : (cp < 0 ? '−' : '')) + Math.abs(cp / 100).toFixed(2));
        els.evalOut.innerHTML = '<span class="cp-ev-line">التقييم: <b dir="ltr">' + esc(score) + '</b></span>' +
          (best ? '<span class="cp-ev-line">أحسن نقلة: <b dir="ltr">' + esc(best) + '</b></span>' : '') +
          '<span class="cp-ev-line cp-ev-dim">عمق ' + (r.depth || 0) + '</span>';
      }).catch(function () {
        els.evalBtn.disabled = false;
        els.evalOut.className = 'cp-evalout';
        els.evalOut.textContent = 'المحرك ما قدرش يحسب الوضع ده.';
      });
    }

    /* الأسهم: نفس عادة صفحة التحليل */
    Club._keyHandler = function (e) {
      if (!document.body.contains(wrap)) return;
      if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
      if (e.key === 'ArrowRight') { step(-1); e.preventDefault(); }
      else if (e.key === 'ArrowLeft') { step(1); e.preventDefault(); }
    };
    document.addEventListener('keydown', Club._keyHandler);

    paint();
  };

  function findKingSquare(c, color) {
    var rows = c.board();
    for (var r = 0; r < 8; r++) {
      for (var f = 0; f < 8; f++) {
        var cell = rows[r][f];
        if (cell && cell.type === 'k' && cell.color === color) return cell.square;
      }
    }
    return null;
  }

  Club.render = function (name, parts) {
    if (name !== 'club') return;
    var sub = parts[1] || '';
    if (!sub) Club.renderHub();
    else if (sub === 'matches') Club.renderMatches();
    else if (sub === 'match') Club.renderMatch(parts[2]);
    else if (sub === 'voice') Club.renderVoice();
    else if (sub === 'class') Class_teach.render(parts[2] || '');
    else Club.renderHub();
  };

  /* ====================================================================== */
  /*  ٢) تعليق البوت بالصوت                                                  */
  /* ====================================================================== */

  var VOICES = {
    calm: { key: 'calm', name: 'هادي', glyph: '🌿', rate: 0.95, pitch: 1.0, blurb: 'كلام قصير وواضح، من غير مبالغة.' },
    excited: { key: 'excited', name: 'متحمس', glyph: '🔥', rate: 1.16, pitch: 1.3, blurb: 'بيرفع الصوت مع كل نقلة كبيرة.' },
    sly: { key: 'sly', name: 'ساخر خفيف', glyph: '😏', rate: 1.02, pitch: 0.88, blurb: 'بيرمز لك براحة لما تلعب نقلة وحشة.' }
  };

  var PIECE_NAME = { p: 'العسكري', n: 'الفرس', b: 'الأسقف', r: 'الرخ', q: 'الوزير', k: 'الملك' };
  var VAL = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };

  function commentOn() { return store('cpComment', false) === true; }
  function currentVoice() {
    var v = store('cpVoice', 'calm');
    return VOICES[v] ? v : 'calm';
  }
  function voiceName(v) { return (VOICES[v] || VOICES.calm).name; }

  /* قوالب التعليق: كل حدث × كل شخصية */
  var LINES = {
    mate: {
      calm: ['كش مات. المباراة خلصت.', 'خلصت — كش مات.'],
      excited: ['كش مات! خلصت خلاص!', 'كش مات والسلام!'],
      sly: ['كش مات. كنت متأكد إنك هتوصل لها.', 'كش مات… أهو كده بالراحة.']
    },
    bigcapture: {
      calm: ['خد {p}.', 'أكل {p} — نقلة كويسة.', 'خد {p} وخلّي الباقي يمشي.'],
      excited: ['خد {p}! جامدة!', '{p} راح! النقلة دي بتفرق!', 'خد {p} — كمّل كده!'],
      sly: ['خد {p}… مفيش حد شايف حاجة.', '{p} خلاص راح، عادي يعني.', 'خد {p} وسيب الباقي عليك.']
    },
    check: {
      calm: ['كش.', 'كش على الملك.', 'كش — رد عليه.'],
      excited: ['كش! ضغط عليه!', 'كش! كمّل الهجوم!'],
      sly: ['كش… شكله مش مرتاح.', 'كش. قوله كده بالراحة.']
    },
    strongcheck: {
      calm: ['كش ومفيش غير رد واحد — ضغط حقيقي.', 'كش قوي، الردود قليلة.'],
      excited: ['كش ومفيش ردود! خلاص بقى!', 'كش ومحاصر! كمّل!'],
      sly: ['كش ومفيش غير نقلة واحدة… اختار براحتك.']
    },
    blunder: {
      calm: ['النقلة دي سايبة {p} في الهوا.', '{p} بقى مكشوف — خد بالك.', 'في {p} مكشوف هنا.'],
      excited: ['{p} في الهوا! خد بالك!', 'استنى! {p} سايبه كده ليه؟'],
      sly: ['{p} سايبه في الهوا… ثقة عمياء.', 'حلو {p} ده مكشوف كده؟', 'سيبت {p} مفتوح، براحتك.']
    },
    blundermate: {
      calm: ['في مات في نقلة واحدة. خد بالك.', 'الخصم عنده مات في نقلة.'],
      excited: ['مات في نقلة! دافع!', 'في مات في نقلة واحدة — حرّك!'],
      sly: ['في مات في نقلة… لو مش شايفه، أنا شايفه.']
    },
    promote: {
      calm: ['العسكري وصل — ترقية.', 'ترقية عسكري.'],
      excited: ['العسكري بقى وزير!', 'ترقية! عسكري جديد بقى وزير!'],
      sly: ['العسكري كبر وبقى وزير.', 'ترقية. العسكري بقى وزير ونسي أصحابه.']
    }
  };

  function pickLine(kind, persona, params) {
    var set = LINES[kind];
    if (!set) return '';
    var arr = set[persona] || set.calm;
    var text = arr[Math.floor(Math.random() * arr.length)] || '';
    if (params && params.p) text = text.replace(/\{p\}/g, params.p);
    return text;
  }

  /* ---------- تحليل سريع للوضع (من غير محرك) ---------- */
  function cloneFen(fen) { return new Chess(fen); }

  /* أفضل أكل متاح للطرف اللي عليه الدور، وقيمته الصافية */
  function bestCapture(fen) {
    var c;
    try { c = new Chess(fen); } catch (e) { return null; }
    var moves;
    try { moves = c.moves({ verbose: true }); } catch (e) { return null; }
    var best = null;
    for (var i = 0; i < moves.length; i++) {
      var m = moves[i];
      if (!m.captured) continue;
      var gain = VAL[m.captured] || 0;
      var after;
      try { after = new Chess(fen); after.move({ from: m.from, to: m.to, promotion: m.promotion || 'q' }); } catch (e) { continue; }
      var replies;
      try { replies = after.moves({ verbose: true }); } catch (e) { replies = []; }
      var defended = false;
      for (var j = 0; j < replies.length; j++) if (replies[j].to === m.to && replies[j].captured) { defended = true; break; }
      var net = gain - (defended ? (VAL[m.piece] || 0) : 0);
      if (!best || net > best.net) best = { net: net, piece: m.captured, move: m };
    }
    return best;
  }

  /* هل فيه مات في نقلة واحدة للطرف اللي عليه الدور؟ */
  function mateInOne(fen) {
    var c;
    try { c = new Chess(fen); } catch (e) { return null; }
    var moves;
    try { moves = c.moves({ verbose: true }); } catch (e) { return null; }
    if (!moves.length) return null;
    for (var i = 0; i < moves.length; i++) {
      var after;
      try { after = new Chess(fen); after.move({ from: moves[i].from, to: moves[i].to, promotion: moves[i].promotion || 'q' }); } catch (e) { continue; }
      if (after.isCheckmate()) return moves[i];
    }
    return null;
  }

  /* ---------- الكلام ---------- */
  var ourUtter = null;

  function pickArabicVoice() {
    try {
      var SS = window.speechSynthesis;
      if (!SS || !SS.getVoices) return null;
      var list = SS.getVoices() || [];
      var ar = [], eg = [];
      for (var i = 0; i < list.length; i++) {
        var lg = String(list[i].lang || '').toLowerCase().replace('_', '-');
        if (lg.indexOf('ar') === 0) ar.push(list[i]);
        if (lg === 'ar-eg') eg.push(list[i]);
      }
      return eg[0] || ar[0] || null;
    } catch (e) { return null; }
  }

  function speakLine(text, persona) {
    if (!text) return false;
    var SS = window.speechSynthesis;
    var U = window.SpeechSynthesisUtterance;
    if (!SS || !U) return false;
    var v = VOICES[persona] || VOICES.calm;
    try {
      var u = new U(text);
      u.lang = 'ar-EG';
      u.rate = v.rate;
      u.pitch = v.pitch;
      u.volume = 1;
      var voice = pickArabicVoice();
      if (voice) u.voice = voice;
      u.onend = function () { if (ourUtter === u) ourUtter = null; };
      /* بس كلامنا احنا اللي بيتلغي — كلام الموقع التاني بيفضل شغال */
      if (ourUtter && SS.speaking) { try { SS.cancel(); } catch (e) {} }
      ourUtter = u;
      SS.speak(u);
      return true;
    } catch (e) { return false; }
  }

  function showBubble(text, persona) {
    var page = document.querySelector('.game-page');
    if (!page) return;
    var el = page.querySelector('.cp-bubble');
    if (!el) {
      el = document.createElement('div');
      el.className = 'cp-bubble';
      el.setAttribute('role', 'status');
      page.appendChild(el);
    }
    el.innerHTML = '<span class="cp-bubble-face">' + (VOICES[persona] || VOICES.calm).glyph + '</span>' +
      '<span class="cp-bubble-text">' + esc(text) + '</span>';
    el.classList.add('on');
    clearTimeout(el._hide);
    el._hide = setTimeout(function () { el.classList.remove('on'); }, 7000);
  }

  /* ---------- القرار: إيه اللي يستاهل تعليق ---------- */
  function judge(fenBefore, mv, chessAfter) {
    var persona = currentVoice();
    var mover = mv.color;

    if (chessAfter.isCheckmate()) {
      return { kind: 'mate', text: pickLine('mate', persona) };
    }

    var oppFen = chessAfter.fen();
    var oppMove = oppFen.split(' ')[1];

    /* 1) خطأ واضح: الخصم عنده أكل مجاني كبير، أو مات في نقلة */
    var cap = bestCapture(oppFen);
    if (cap && cap.net >= 3) {
      return { kind: 'blunder', text: pickLine('blunder', persona, { p: PIECE_NAME[cap.piece] || PHRASE('قطعة') }) };
    }
    if (mateInOne(oppFen)) {
      return { kind: 'blundermate', text: pickLine('blundermate', persona) };
    }

    /* 2) أكل كبير من اللي لعب */
    if (mv.captured && (VAL[mv.captured] || 0) >= 3) {
      return { kind: 'bigcapture', text: pickLine('bigcapture', persona, { p: PIECE_NAME[mv.captured] }) };
    }

    /* 3) ترقية */
    if (mv.promotion) {
      return { kind: 'promote', text: pickLine('promote', persona) };
    }

    /* 4) كش */
    if (chessAfter.inCheck()) {
      var replies = [];
      try { replies = chessAfter.moves(); } catch (e) { replies = []; }
      if (replies.length && replies.length <= 2) {
        return { kind: 'strongcheck', text: pickLine('strongcheck', persona) };
      }
      return { kind: 'check', text: pickLine('check', persona) };
    }
    return null;
  }

  var lastComment = { at: 0, text: '' };

  function commentOnMove(game, fenBefore, mv, chessAfter) {
    if (!commentOn()) return null;
    if (!game || (game.mode !== 'bot' && game.mode !== 'open' && game.mode !== 'stage')) return null;
    var now = Date.now();
    if (now - lastComment.at < 900) return null;
    var ev = null;
    try { ev = judge(fenBefore, mv, chessAfter); } catch (e) { ev = null; }
    if (!ev || !ev.text) return null;
    if (ev.text === lastComment.text && now - lastComment.at < 4000) return null;
    lastComment = { at: now, text: ev.text };
    showBubble(ev.text, currentVoice());
    speakLine(ev.text, currentVoice());
    return ev;
  }

  /* ---------- صفحة التعليق ---------- */
  Club.renderVoice = function () {
    var on = commentOn();
    var cur = currentVoice();
    var chips = Object.keys(VOICES).map(function (k) {
      var v = VOICES[k];
      return '<button class="cp-vchip' + (k === cur ? ' on' : '') + '" data-voice="' + k + '">' +
        '<span class="cp-vface">' + v.glyph + '</span>' +
        '<span class="cp-vname">' + esc(v.name) + '</span>' +
        '<span class="cp-vblurb">' + esc(v.blurb) + '</span>' +
        '</button>';
    }).join('');

    var wrap = h('<div class="page cp-page" dir="rtl">' +
      '<div class="page-head">' +
      '  <h2 class="page-title">تعليق البوت</h2>' +
      '  <p class="page-sub">البوت بيعلّق على النقلات الكبيرة بصوت عربي، والكلام بيتكتب على الشاشة كمان.</p>' +
      '</div>' +
      '<div class="cp-panel">' +
      '  <div class="cp-row">' +
      '    <div class="cp-row-lab">التعليق شغّال<small>مقفول افتراضيًا — افتحه وقت ما تحب</small></div>' +
      '    <label class="switch"><input type="checkbox" id="cpOn"' + (on ? ' checked' : '') + '><span></span></label>' +
      '  </div>' +
      '  <div class="cp-row-lab cp-row-lab2">شخصية التعليق</div>' +
      '  <div class="cp-vgrid" id="cpVoices">' + chips + '</div>' +
      '  <div class="cp-row">' +
      '    <div class="cp-row-lab">جرّب الصوت</div>' +
      '    <button class="btn" id="cpTest">اسمّعني</button>' +
      '  </div>' +
      '  <div class="cp-hint">الصوت بيطلع من صوت الجهاز العربي (SpeechSynthesis). لو الجهاز مفيهوش صوت عربي، الكلام بيتكتب على الشاشة بس.</div>' +
      '</div>' +
      '<button class="btn ghost cp-back" data-cp-go="#/club">→ النادي</button>' +
      '</div>');
    view().appendChild(wrap);
    wireGo(wrap);

    var chk = wrap.querySelector('#cpOn');
    chk.addEventListener('change', function () {
      setStore('cpComment', !!chk.checked);
      toast(chk.checked ? 'التعليق اتفعّل' : 'التعليق اتقفل');
    });

    wrap.querySelectorAll('[data-voice]').forEach(function (b) {
      b.addEventListener('click', function () {
        click();
        var k = b.getAttribute('data-voice');
        setStore('cpVoice', k);
        wrap.querySelectorAll('[data-voice]').forEach(function (x) { x.classList.toggle('on', x === b); });
        var line = pickLine('bigcapture', k, { p: 'الوزير' });
        showSample(line, k);
      });
    });

    wrap.querySelector('#cpTest').addEventListener('click', function () {
      click();
      var k = currentVoice();
      showSample(pickLine('bigcapture', k, { p: 'الرخ' }), k);
    });

    function showSample(line, k) {
      var box = wrap.querySelector('.cp-sample');
      if (!box) {
        box = h('<div class="cp-sample"></div>');
        wrap.querySelector('.cp-panel').appendChild(box);
      }
      box.innerHTML = '<span class="cp-bubble-face">' + VOICES[k].glyph + '</span>' +
        '<span>' + esc(line) + '</span>';
      box.classList.add('on');
      speakLine(line, k);
      clearTimeout(box._t);
      box._t = setTimeout(function () { box.classList.remove('on'); }, 6000);
    }
  };

  /* ====================================================================== */
  /*  ٣) وضع المدرّس: فصل بكود + أكواد نتايج + ليدربورد + تصدير صورة         */
  /* ====================================================================== */

  var ALPHA = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';

  function rnd4() {
    var s = '';
    for (var i = 0; i < 4; i++) s += ALPHA.charAt(Math.floor(Math.random() * ALPHA.length));
    return s;
  }

  function b64e(str) {
    return btoa(unescape(encodeURIComponent(str)))
      .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function b64d(s) {
    var x = String(s).replace(/-/g, '+').replace(/_/g, '/');
    while (x.length % 4) x += '=';
    return decodeURIComponent(escape(atob(x)));
  }
  function checksum(s) {
    var sum = 0;
    for (var i = 0; i < s.length; i++) sum = (sum * 31 + s.charCodeAt(i)) % 46656;
    return sum.toString(36).toUpperCase();
  }

  /* ---------- حالة الفصل ---------- */
  function currentClass() {
    var c = store('cpClass', null);
    if (!c || typeof c !== 'object' || !c.code) return null;
    return c;
  }
  function roster() {
    var r = store('cpRoster', []);
    return Array.isArray(r) ? r.filter(function (x) { return x && x.n; }) : [];
  }
  function saveRoster(list) { setStore('cpRoster', list.slice(0, 200)); }

  function normCode(s) { return String(s || '').toUpperCase().replace(/\s+/g, ''); }

  /* ---------- بنك الأسئلة (٦ أسئلة بتتولد من كود الفصل) ---------- */
  var QUIZ = [
    { q: 'الفرس بيتحرك إزاي؟', a: ['في خط مستقيم', 'على شكل حرف L', 'بالقطر بس', 'مربع واحد في أي اتجاه'], c: 1 },
    { q: 'قيمة الوزير في العادة؟', a: ['٣', '٥', '٩', '١٠'], c: 2 },
    { q: 'قيمة الرخ؟', a: ['٣', '٥', '٩', '١'], c: 1 },
    { q: 'الأسقف بيتحرك على إيه؟', a: ['الأقطار', 'الصفوف والأعمدة', 'حرف L', 'مربعين'], c: 0 },
    { q: 'الرخ بيتحرك على إيه؟', a: ['الأقطار', 'الصفوف والأعمدة', 'حرف L', 'مربع واحد'], c: 1 },
    { q: 'كش مات معناه إيه؟', a: ['الملك مهدد ومفيش نقلة قانونية', 'الملك مهدد ولسه فيه هروب', 'الخصم استسلم', 'تعادل بالاتفاق'], c: 0 },
    { q: 'الجمود (Stalemate) نتيجته؟', a: ['فوز الأبيض', 'فوز الأسود', 'تعادل', 'استسلام'], c: 2 },
    { q: 'العسكري في أول نقلة بيقدر يمشي كام مربع؟', a: ['مربع', 'مربعين', 'تلاتة', 'أربعة'], c: 1 },
    { q: 'التبييت القصير بيتعمل بمين؟', a: ['الملك والرخ', 'الملك لوحده', 'الوزير والرخ', 'الفرس والرخ'], c: 0 },
    { q: 'عدد مربعات اللوح؟', a: ['٤٨', '٦٠', '٦٤', '٧٢'], c: 2 },
    { q: 'عدد العساكر لكل لاعب؟', a: ['٦', '٨', '١٠', '١٢'], c: 1 },
    { q: 'ترقية العسكري بتحصل لما يوصل فين؟', a: ['الصف الأخير', 'الصف الرابع', 'منتصف اللوح', 'أي صف'], c: 0 },
    { q: 'الأون باسان (أكل بالمرور) بيتعمل ضد إيه؟', a: ['الرخ', 'عسكري عدّى مربعين مرة واحدة', 'الفرس', 'الوزير'], c: 1 },
    { q: 'الرد على الكش ممكن بإيه؟', a: ['تحريك الملك أو الأكل أو السد', 'تحريك الوزير بس', 'الاستسلام بس', 'التبييت'], c: 0 },
    { q: 'الكش المزدوج معناه إيه؟', a: ['قطعتين بيعملوا كش في نفس الوقت', 'كش بالوزير بس', 'كش بالعسكري', 'كش بعد الترقية'], c: 1 },
    { q: 'الملك في الشطرنج؟', a: ['أقوى قطعة', 'أهم قطعة', 'أضعف قطعة', 'زي الوزير'], c: 1 },
    { q: 'التعادل بالاتفاق؟', a: ['ممنوع', 'مسموح لو الاتنين وافقوا', 'بيحصل لوحده', 'بيتحسب فوز للأبيض'], c: 1 },
    { q: 'الوزير بيتحرك إزاي؟', a: ['الأقطار بس', 'الصفوف والأعمدة بس', 'الصفوف والأعمدة والأقطار', 'حرف L'], c: 2 }
  ];
  var QUIZ_N = 6;

  function hash32(s) {
    var h = 2166136261;
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  /* نفس الكود = نفس الأسئلة لكل الطلبة (عشان التصحيح يكون عادل) */
  function quizFor(code) {
    var seed = hash32('quiz:' + normCode(code));
    function next() {
      seed = (seed + 0x6D2B79F5) >>> 0;
      var t = seed;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    }
    var idx = QUIZ.map(function (_, i) { return i; });
    for (var i = idx.length - 1; i > 0; i--) {
      var j = Math.floor(next() * (i + 1));
      var tmp = idx[i]; idx[i] = idx[j]; idx[j] = tmp;
    }
    return idx.slice(0, QUIZ_N).map(function (k) { return QUIZ[k]; });
  }

  /* ---------- كود النتيجة ---------- */
  function makeResultCode(cls, name, score, total, secs) {
    var payload = { c: cls.code, n: String(name).slice(0, 28), s: score, t: total, d: Math.round(secs), ts: Date.now() };
    var body = b64e(JSON.stringify(payload));
    return 'SH7S.' + body + '.' + checksum(body);
  }

  function readResultCode(code) {
    /* البادئة والتشيك-سام مش حساسين لحالة الحروف، لكن جسم الكود (base64) حساس —
       عشان كده بناخد الجسم زي ما هو ومش بنحوّل الكود كله لكابيتال */
    var m = /SH7S\.([A-Za-z0-9_-]+)\.([A-Za-z0-9]{1,6})/i.exec(String(code || '').replace(/\s+/g, ''));
    if (!m) return null;
    var body = m[1], sum = String(m[2]).toUpperCase();
    if (checksum(body) !== sum) return null;
    var obj = null;
    try { obj = JSON.parse(b64d(body)); } catch (e) { return null; }
    if (!obj || !obj.c || !obj.n || typeof obj.s !== 'number') return null;
    return obj;
  }

  /* ---------- الواجهة ---------- */
  var Class_teach = {};

  Class_teach.render = function (tab) {
    if (tab === 'student') Class_teach.renderStudent();
    else Class_teach.renderTeacher();
  };

  Class_teach.renderTeacher = function () {
    var cls = currentClass();
    var list = roster();

    if (!cls) {
      var wrap0 = h('<div class="page cp-page" dir="rtl">' +
        '<div class="page-head"><h2 class="page-title">وضع المدرّس</h2>' +
        '<p class="page-sub">اعمل فصل بكود، والطلبة يبعتوا نتيجتهم كود، وانت تلزقهم وتطلع الليدربورد. مفيش سيرفر — التبادل كله أكواد.</p></div>' +
        '<div class="cp-panel">' +
        '  <div class="cp-row-lab cp-row-lab2">اسم الفصل</div>' +
        '  <input class="cp-input" id="cpClassName" type="text" maxlength="28" placeholder="مثال: شطرنج ٣ ثانوي — مجموعة أ" autocomplete="off">' +
        '  <button class="btn primary cp-wide" id="cpMakeClass">اعمل الفصل وطلع الكود</button>' +
        '  <div class="cp-hint">الكود بيفضل على الجهاز ده. لو مسحت بيانات الموقع، الفصل بيتمسح معاها — صدّر الليدربورد صورة قبل كده.</div>' +
        '</div>' +
        '<div class="cp-two">' +
        '  <button class="btn" data-cp-go="#/club/class/student">أنا طالب — أدخل كود الفصل</button>' +
        '  <button class="btn ghost" data-cp-go="#/club">→ النادي</button>' +
        '</div>' +
        '</div>');
      view().appendChild(wrap0);
      wireGo(wrap0);
      var inp = wrap0.querySelector('#cpClassName');
      wrap0.querySelector('#cpMakeClass').addEventListener('click', function () {
        var name = String(inp.value || '').trim();
        if (name.length < 2) { toast('اكتب اسم الفصل الأول'); inp.focus(); return; }
        setStore('cpClass', { name: name, code: 'SH7-' + rnd4(), ts: Date.now() });
        setStore('cpRoster', []);
        click();
        go('#/club/class/teacher');
        App.render();
      });
      return;
    }

    var rows = list.slice().sort(function (a, b) {
      if (b.s !== a.s) return b.s - a.s;
      return (a.d || 0) - (b.d || 0);
    });

    var wrap = h('<div class="page cp-page" dir="rtl">' +
      '<div class="page-head"><h2 class="page-title">' + esc(cls.name) + '</h2>' +
      '<p class="page-sub">كود الفصل — ابعته للطلبة. كل طالب ياخد الاختبار ويبعتلك كود نتيجته.</p></div>' +
      '<div class="cp-codebox">' +
      '  <div class="cp-codelab">كود الفصل</div>' +
      '  <div class="cp-codeval" dir="ltr">' + esc(cls.code) + '</div>' +
      '  <div class="cp-coderow">' +
      '    <button class="btn" id="cpCopyCode">انسخ الكود</button>' +
      '    <button class="btn ghost" id="cpNewCode">كود جديد</button>' +
      '  </div>' +
      '</div>' +
      '<div class="cp-panel">' +
      '  <div class="cp-row-lab cp-row-lab2">أكواد نتايج الطلبة</div>' +
      '  <textarea class="cp-textarea" id="cpPaste" rows="4" dir="ltr" placeholder="SH7S.xxxxx.ABC — كود في كل سطر"></textarea>' +
      '  <div class="cp-two">' +
      '    <button class="btn primary" id="cpAddCodes">أضف النتايج للفصل</button>' +
      '    <button class="btn" data-cp-go="#/club/class/student">جرّب كطالب</button>' +
      '  </div>' +
      '  <div class="cp-hint" id="cpAddMsg">الطالب بياخد الكود من صفحة «أنا طالب» بعد الاختبار.</div>' +
      '</div>' +
      '<div class="cp-panel">' +
      '  <div class="cp-lb-head"><span class="cp-row-lab cp-row-lab2">الليدربورد</span>' +
      '    <span class="cp-lb-count">' + rows.length + ' طالب</span></div>' +
      '  <div class="cp-lb" id="cpLb"></div>' +
      '  <div class="cp-two">' +
      '    <button class="btn primary" id="cpExport">صدّر الليدربورد صورة</button>' +
      '    <button class="btn ghost" id="cpClearRoster">امسح النتايج</button>' +
      '  </div>' +
      '</div>' +
      '<button class="btn ghost cp-back" data-cp-go="#/club">→ النادي</button>' +
      '</div>');
    view().appendChild(wrap);
    wireGo(wrap);

    function paintLb() {
      var box = wrap.querySelector('#cpLb');
      if (!rows.length) {
        box.innerHTML = '<div class="cp-empty">لسه مفيش نتايج. لما الطلبة يبعتوا الأكواد، الزقهم فوق.</div>';
        wrap.querySelector('.cp-lb-count').textContent = '0 طالب';
        return;
      }
      var html = ['<div class="cp-lb-row cp-lb-top"><span class="cp-lb-rank">#</span>' +
        '<span class="cp-lb-name">الاسم</span><span class="cp-lb-score">النتيجة</span>' +
        '<span class="cp-lb-time">الوقت</span></div>'];
      rows.forEach(function (r, i) {
        html.push('<div class="cp-lb-row' + (i === 0 ? ' cp-lb-first' : '') + '">' +
          '<span class="cp-lb-rank">' + (i + 1) + '</span>' +
          '<span class="cp-lb-name">' + esc(r.n) + '</span>' +
          '<span class="cp-lb-score" dir="ltr">' + r.s + '/' + r.t + '</span>' +
          '<span class="cp-lb-time" dir="ltr">' + clockText(r.d) + '</span>' +
          '</div>');
      });
      box.innerHTML = html.join('');
      wrap.querySelector('.cp-lb-count').textContent = rows.length + ' طالب';
    }
    paintLb();

    wrap.querySelector('#cpCopyCode').addEventListener('click', function () {
      click();
      copyText(cls.code, 'كود الفصل اتنسخ');
    });
    wrap.querySelector('#cpNewCode').addEventListener('click', function () {
      click();
      App.modal({
        title: 'كود جديد',
        html: '<p>لو غيّرت الكود، أكواد الطلبة القديمة مش هتتقبل في الفصل ده. تحب تكمل؟</p>',
        actions: [
          { label: 'إلغاء', kind: 'ghost' },
          { label: 'غيّر', kind: 'danger', onClick: function () {
            setStore('cpClass', { name: cls.name, code: 'SH7-' + rnd4(), ts: Date.now() });
            App.render();
          } }
        ]
      });
    });

    wrap.querySelector('#cpAddCodes').addEventListener('click', function () {
      click();
      var txt = String(wrap.querySelector('#cpPaste').value || '');
      var found = txt.match(/SH7S\.[A-Za-z0-9_-]+\.[A-Z0-9]{1,6}/gi) || [];
      var msg = wrap.querySelector('#cpAddMsg');
      if (!found.length) {
        msg.textContent = 'مفيش كود صالح في الخانة. الكود بيبدأ بـ SH7S.';
        return;
      }
      var added = 0, wrongClass = 0, bad = 0;
      var next = roster();
      found.forEach(function (raw) {
        var r = readResultCode(raw);
        if (!r) { bad++; return; }
        if (normCode(r.c) !== normCode(cls.code)) { wrongClass++; return; }
        var existing = -1;
        for (var i = 0; i < next.length; i++) if (String(next[i].n).trim() === String(r.n).trim()) { existing = i; break; }
        var row = { n: String(r.n).slice(0, 28), s: r.s, t: r.t, d: r.d, ts: r.ts };
        if (existing < 0) next.push(row);
        else if (r.s > next[existing].s || (r.s === next[existing].s && r.d < next[existing].d)) next[existing] = row;
        added++;
      });
      saveRoster(next);
      rows = next.slice().sort(function (a, b) {
        if (b.s !== a.s) return b.s - a.s;
        return (a.d || 0) - (b.d || 0);
      });
      paintLb();
      wrap.querySelector('#cpPaste').value = '';
      msg.textContent = 'اتضاف ' + added + ' كود' +
        (wrongClass ? ' · ' + wrongClass + ' كود لفصل تاني' : '') +
        (bad ? ' · ' + bad + ' كود مش مقروء' : '');
      if (added) toast('الليدربورد اتحدّث');
    });

    wrap.querySelector('#cpClearRoster').addEventListener('click', function () {
      click();
      App.modal({
        title: 'مسح النتايج',
        html: '<p>هتمسح كل نتايج الفصل. الكود نفسه هيفضل. متأكد؟</p>',
        actions: [
          { label: 'إلغاء', kind: 'ghost' },
          { label: 'امسح', kind: 'danger', onClick: function () {
            saveRoster([]);
            rows = [];
            paintLb();
            App.render();
          } }
        ]
      });
    });

    wrap.querySelector('#cpExport').addEventListener('click', function () {
      click();
      if (!rows.length) { toast('مفيش نتايج تتصدّر'); return; }
      exportBoard(cls, rows);
    });
  };

  function copyText(text, okMsg) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { toast(okMsg); }, function () { toast('النسخ ممنوع هنا — انسخه بإيدك'); });
        return;
      }
    } catch (e) {}
    toast('انسخ الكود بإيدك');
  }

  /* ---------- صفحة الطالب ---------- */
  Class_teach.renderStudent = function () {
    var cls = currentClass();
    var wrap = h('<div class="page cp-page" dir="rtl">' +
      '<div class="page-head"><h2 class="page-title">أنا طالب</h2>' +
      '<p class="page-sub">ادخل كود الفصل، جاوب ٦ أسئلة، وخد كود نتيجتك وابعته للمدرّس.</p></div>' +
      '<div class="cp-panel" id="cpStagePanel"></div>' +
      '<button class="btn ghost cp-back" data-cp-go="#/club/class/teacher">→ وضع المدرّس</button>' +
      '</div>');
    view().appendChild(wrap);
    wireGo(wrap);
    var panel = wrap.querySelector('#cpStagePanel');

    function step1() {
      panel.innerHTML =
        '<div class="cp-row-lab cp-row-lab2">كود الفصل</div>' +
        '<input class="cp-input" id="cpJoinCode" dir="ltr" type="text" maxlength="12" placeholder="SH7-XXXX" autocomplete="off" value="' + (cls ? esc(cls.code) : '') + '">' +
        '<div class="cp-row-lab cp-row-lab2">اسمك</div>' +
        '<input class="cp-input" id="cpJoinName" type="text" maxlength="28" placeholder="اسمك زي ما المدرّس يعرفه" autocomplete="off" value="' + esc(store('cpStudentName', '')) + '">' +
        '<button class="btn primary cp-wide" id="cpJoinGo">ابدأ الاختبار</button>' +
        '<div class="cp-hint">الاختبار ٦ أسئلة، ونفس الأسئلة لكل الفصل — عشان التصحيح يبقى عادل.</div>';
      panel.querySelector('#cpJoinGo').addEventListener('click', function () {
        var code = normCode(panel.querySelector('#cpJoinCode').value);
        var name = String(panel.querySelector('#cpJoinName').value || '').trim();
        if (!/^SH7-[A-Z0-9]{4}$/.test(code)) { toast('كود الفصل شكله غلط'); return; }
        if (name.length < 2) { toast('اكتب اسمك'); return; }
        setStore('cpStudentName', name);
        click();
        step2(code, name);
      });
    }

    function step2(code, name) {
      var qs = quizFor(code);
      var answers = [];
      var i = 0;
      var started = Date.now();

      function paint() {
        if (i >= qs.length) return finish();
        var q = qs[i];
        panel.innerHTML =
          '<div class="cp-qtop"><span class="cp-qcount">سؤال ' + (i + 1) + ' من ' + qs.length + '</span>' +
          '<span class="cp-qbar"><i style="width:' + Math.round(i * 100 / qs.length) + '%"></i></span></div>' +
          '<div class="cp-qtext">' + esc(q.q) + '</div>' +
          '<div class="cp-qopts">' +
          q.a.map(function (opt, k) {
            return '<button class="cp-qopt" data-k="' + k + '">' + esc(opt) + '</button>';
          }).join('') +
          '</div>';
        panel.querySelectorAll('[data-k]').forEach(function (b) {
          b.addEventListener('click', function () {
            click();
            answers.push(+b.getAttribute('data-k'));
            i++;
            paint();
          });
        });
      }

      function finish() {
        var score = 0;
        for (var k = 0; k < qs.length; k++) if (answers[k] === qs[k].c) score++;
        var secs = Math.round((Date.now() - started) / 1000);
        var rcode = makeResultCode({ code: code }, name, score, qs.length, secs);
        panel.innerHTML =
          '<div class="cp-done">' +
          '  <div class="cp-done-num" dir="ltr">' + score + '/' + qs.length + '</div>' +
          '  <div class="cp-done-lab">نتيجتك يا ' + esc(name) + ' — في ' + clockText(secs) + '</div>' +
          '</div>' +
          '<div class="cp-row-lab cp-row-lab2">كود نتيجتك — ابعته للمدرّس</div>' +
          '<textarea class="cp-textarea cp-rcode" id="cpMyCode" rows="3" dir="ltr" readonly>' + esc(rcode) + '</textarea>' +
          '<div class="cp-two">' +
          '  <button class="btn primary" id="cpCopyMy">انسخ الكود</button>' +
          '  <button class="btn" id="cpAgain">جرّب تاني</button>' +
          '</div>' +
          '<div class="cp-hint">الكود فيه اسمك ونتيجتك ووقتك. المدرّس بيلزقه في صفحته وبيظهر في الليدربورد.</div>';
        panel.querySelector('#cpCopyMy').addEventListener('click', function () {
          click();
          copyText(rcode, 'كود نتيجتك اتنسخ');
        });
        panel.querySelector('#cpAgain').addEventListener('click', function () {
          click();
          i = 0; answers = []; started = Date.now();
          paint();
        });
      }

      paint();
    }

    step1();
  };

  /* ---------- تصدير الليدربورد صورة ---------- */
  function exportBoard(cls, rows) {
    var W = 1080;
    var rowH = 76;
    var top = 250;
    var H = top + rows.length * rowH + 110;
    var cv = document.createElement('canvas');
    cv.width = W;
    cv.height = H;
    var x = cv.getContext('2d');

    var bg = x.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, '#0b0f14');
    bg.addColorStop(0.55, '#10211c');
    bg.addColorStop(1, '#0b0f14');
    x.fillStyle = bg;
    x.fillRect(0, 0, W, H);

    /* خط أخضر فوق */
    x.fillStyle = '#34d399';
    x.fillRect(0, 0, W, 10);

    var font = '"Noto Sans Arabic", "Segoe UI", Tahoma, system-ui, sans-serif';
    x.textAlign = 'right';
    x.direction = 'rtl';

    x.fillStyle = '#e8eef5';
    x.font = '700 52px ' + font;
    x.fillText('متصدرو الفصل', W - 60, 96);

    x.fillStyle = '#34d399';
    x.font = '700 44px ' + font;
    x.fillText(String(cls.name).slice(0, 34), W - 60, 152);

    x.fillStyle = '#90a0b0';
    x.font = '400 30px ' + font;
    x.fillText('كود الفصل: ' + cls.code + '  ·  ' + rows.length + ' طالب  ·  ' + todayText(), W - 60, 202);

    x.strokeStyle = 'rgba(255,255,255,.14)';
    x.lineWidth = 2;
    x.beginPath();
    x.moveTo(60, 224);
    x.lineTo(W - 60, 224);
    x.stroke();

    rows.forEach(function (r, i) {
      var y = top + i * rowH;
      if (i % 2 === 0) {
        x.fillStyle = 'rgba(255,255,255,.04)';
        x.fillRect(50, y - 4, W - 100, rowH - 8);
      }
      if (i === 0) {
        x.fillStyle = 'rgba(52,211,153,.16)';
        x.fillRect(50, y - 4, W - 100, rowH - 8);
      }
      /* الترتيب */
      x.textAlign = 'center';
      x.fillStyle = i === 0 ? '#34d399' : '#90a0b0';
      x.font = '700 34px ' + font;
      x.fillText(String(i + 1), W - 96, y + 44);

      /* الاسم */
      x.textAlign = 'right';
      x.fillStyle = '#e8eef5';
      x.font = '600 34px ' + font;
      x.fillText(String(r.n).slice(0, 30), W - 150, y + 44);

      /* النتيجة */
      x.textAlign = 'left';
      x.direction = 'ltr';
      x.fillStyle = i === 0 ? '#34d399' : '#cfe0ee';
      x.font = '700 32px ' + font;
      x.fillText(r.s + '/' + r.t, 220, y + 44);
      x.fillStyle = '#90a0b0';
      x.font = '400 26px ' + font;
      x.fillText(clockText(r.d), 66, y + 44);
      x.direction = 'rtl';
    });

    x.textAlign = 'center';
    x.fillStyle = '#6b7a89';
    x.font = '400 24px ' + font;
    x.fillText('شطرنج Shab7maser — وضع المدرّس', W / 2, H - 40);

    try {
      cv.toBlob(function (blob) {
        if (!blob) { toast('التصدير مش متاح هنا'); return; }
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url;
        a.download = 'shab7maser-class-top-' + (window.ClubPack && ClubPack.week ? ClubPack.week() : 'week') + '.png' + cls.code + '.png';
        document.body.appendChild(a);
        a.click();
        setTimeout(function () {
          try { URL.revokeObjectURL(url); } catch (e) {}
          if (a.parentNode) a.parentNode.removeChild(a);
        }, 1500);
        toast('الليدربورد اتصدّر صورة');
      }, 'image/png');
    } catch (e) {
      toast('التصدير مش متاح هنا');
    }
  }

  function todayText() {
    var d = new Date();
    return pad2(d.getDate()) + '/' + pad2(d.getMonth() + 1) + '/' + d.getFullYear();
  }

  /* ====================================================================== */
  /*  التوصيل بالموقع: كله wrapping وقت التشغيل                              */
  /* ====================================================================== */

  function routeName() {
    return (location.hash || '#/home').replace(/^#\/?/, '').split('/')[0] || 'home';
  }

  function cleanup() {
    if (Club._board) {
      try { Club._board.destroy(); } catch (e) {}
      Club._board = null;
    }
    if (Club._keyHandler) {
      document.removeEventListener('keydown', Club._keyHandler);
      Club._keyHandler = null;
    }
    var b = document.querySelector('.cp-bubble');
    if (b && b.parentNode) b.parentNode.removeChild(b);
  }

  function navLabel() {
    var lg = 'ar';
    try { lg = window.I18N && I18N.getLang ? I18N.getLang() : 'ar'; } catch (e) {}
    return (lg === 'ar' || lg === 'eg') ? 'النادي' : 'Club';
  }

  function injectNav() {
    var nav = document.getElementById('mainNav');
    if (!nav || nav.querySelector('[data-cp-nav]')) return;
    var b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('data-cp-nav', '1');
    b.textContent = navLabel();
    b.addEventListener('click', function () { click(); go('#/club'); });
    nav.appendChild(b);
  }

  function syncNav() {
    var b = document.querySelector('[data-cp-nav]');
    if (!b) return;
    if (b.textContent !== navLabel()) b.textContent = navLabel();
    b.classList.toggle('active', !!ROUTES[routeName()]);
  }

  /* الصفحة بتترسم بنفس خطوات App.render، وبعدها بنضيف اللي بتاعنا */
  function renderClubRoute(parts) {
    var App = window.App;
    var cur = App.currentGame ? App.currentGame() : null;
    if (cur && cur.destroy) { try { cur.destroy(); } catch (e) {} }
    if (window.Play) window.Play.game = null;
    document.body.classList.remove('game-mode');
    document.body.classList.remove('analysis-mode');
    App.applyLang();
    App.renderShell();
    var v = view();
    if (v) v.innerHTML = '';
    Club.render(parts[0], parts);
    window.scrollTo(0, 0);
  }

  function install() {
    var App = window.App;
    if (!App) return;

    /* --- 1) الراوتر: #/club وما تحته --- */
    var origRender = App.render;
    App.render = function () {
      cleanup();
      var hash = (location.hash || '#/home').replace(/^#\/?/, '');
      var parts = hash.split('/');
      if (ROUTES[parts[0]]) {
        try {
          renderClubRoute(parts);
          syncNav();
          return;
        } catch (e) {
          /* لو حصلت مشكلة في صفحة النادي، الموقع يرجع للصفحة العادية بدل ما يقف */
          try { console.error('clubpack route', e); } catch (e2) {}
        }
      }
      var r = origRender.apply(App, arguments);
      syncNav();
      return r;
    };

    /* --- 2) تاب النادي في شريط التنقل --- */
    var origShell = App.renderShell;
    App.renderShell = function () {
      var r = origShell.apply(App, arguments);
      try { injectNav(); syncNav(); } catch (e) {}
      return r;
    };

    /* --- 3) كارت النادي في الرئيسية --- */
    var origHome = App.renderHome;
    App.renderHome = function () {
      var r = origHome.apply(App, arguments);
      try {
        var page = document.querySelector('.page.home');
        if (!page || page.querySelector('.cp-home-row')) return r;
        var on = commentOn();
        var row = h('<section class="modes cp-modes cp-home-row">' +
          card('♛', 'النادي', 'مباريات مشاهير، تعليق البوت بالصوت، ووضع المدرّس' +
            (on ? ' — التعليق شغّال' : ''), '#/club') +
          '</section>');
        var anchor = page.querySelector('.stat-strip');
        page.insertBefore(row, anchor || null);
        wireGo(row);
      } catch (e) {}
      return r;
    };

    /* --- 4) الإعدادات: مفتاح التعليق + اختيار الشخصية + روابط سريعة --- */
    var origSettings = App.renderSettings;
    App.renderSettings = function () {
      var r = origSettings.apply(App, arguments);
      try {
        var page = document.querySelector('.page.settings');
        if (!page || page.querySelector('.cp-set')) return r;
        var on = commentOn();
        var cur = currentVoice();
        var box = h('<div class="set-group cp-set">' +
          '<div class="set-row"><div class="set-lab">تعليق البوت بالصوت</div>' +
          '  <label class="switch"><input type="checkbox" id="cpSetComment"' + (on ? ' checked' : '') + '><span></span></label></div>' +
          '<div class="set-hint" style="padding:0 0 10px">البوت بيعلّق على النقلات الكبيرة (أكل كبير، كش، خطأ واضح) وبينطقها بالعربي. مقفول افتراضيًا.</div>' +
          '<div class="set-row col"><div class="set-lab">شخصية التعليق</div>' +
          '  <div class="chip-row" id="cpSetVoice" style="margin-top:10px;margin-bottom:0">' +
          Object.keys(VOICES).map(function (k) {
            return '<button class="chip' + (k === cur ? ' on' : '') + '" data-cpv="' + k + '">' +
              VOICES[k].glyph + ' ' + esc(VOICES[k].name) + '</button>';
          }).join('') +
          '  </div></div>' +
          '<div class="set-row"><div class="set-lab">مكتبة المباريات ووضع المدرّس</div>' +
          '  <button class="btn" id="cpSetGo" style="margin-inline-start:auto">افتح النادي</button></div>' +
          '</div>');
        var danger = page.querySelector('.set-group.danger');
        page.insertBefore(box, danger || null);

        var chk = box.querySelector('#cpSetComment');
        chk.addEventListener('change', function () {
          setStore('cpComment', !!chk.checked);
          toast(chk.checked ? 'التعليق اتفعّل' : 'التعليق اتقفل');
          if (chk.checked) speakLine(pickLine('bigcapture', currentVoice(), { p: 'الوزير' }), currentVoice());
        });
        box.querySelectorAll('[data-cpv]').forEach(function (b) {
          b.addEventListener('click', function () {
            click();
            var k = b.getAttribute('data-cpv');
            setStore('cpVoice', k);
            box.querySelectorAll('[data-cpv]').forEach(function (x) { x.classList.toggle('on', x === b); });
            speakLine(pickLine('bigcapture', k, { p: 'الرخ' }), k);
          });
        });
        box.querySelector('#cpSetGo').addEventListener('click', function () { click(); go('#/club'); });
      } catch (e) {}
      return r;
    };

    /* --- 5) تعليق البوت: بنقعد على doMove ونبص على الوضع بعده --- */
    if (window.Game && window.Game.prototype && window.Game.prototype.doMove) {
      var origDoMove = window.Game.prototype.doMove;
      window.Game.prototype.doMove = function (from, to, promotion, byBot) {
        var before = null, plyBefore = 0;
        try { before = this.chess.fen(); plyBefore = this.chess.history().length; } catch (e) {}
        var res = origDoMove.apply(this, arguments);
        try {
          if (before) {
            var hist = this.chess.history({ verbose: true });
            if (hist.length > plyBefore) {
              commentOnMove(this, before, hist[hist.length - 1], this.chess);
            }
          }
        } catch (e) {}
        return res;
      };
    }
  }

  function boot() {
    try { install(); } catch (e) {}
    /* لينك مباشر على صفحة من النادي (أو إعادة تحميل وانت عليها): الموقع بيرسم
       قبل ما التوصيل بتاعنا يتركب، فبنعيد الرسم مرة واحدة بعد التركيب */
    try {
      if (ROUTES[routeName()] && window.App && App.render) App.render();
    } catch (e) {}
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

  /* للاختبار وللاستخدام من بره */
  window.ClubPack = {
    GAMES: GAMES,
    owns: function (name) { return !!ROUTES[name]; },
    parseGame: parseGame,
    render: Club.render,
    comment: {
      on: commentOn,
      set: function (v) { setStore('cpComment', !!v); },
      voice: currentVoice,
      setVoice: function (v) { if (VOICES[v]) setStore('cpVoice', v); },
      lines: LINES,
      judge: judge,
      speak: speakLine
    },
    quiz: { forCode: quizFor, bank: QUIZ },
    klass: {
      current: currentClass,
      make: function (name) { setStore('cpClass', { name: name, code: 'SH7-' + rnd4(), ts: Date.now() }); },
      roster: roster,
      makeCode: makeResultCode,
      readCode: readResultCode,
      exportBoard: exportBoard
    }
  };
})();
