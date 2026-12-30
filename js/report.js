/* The analysis report: accuracy, the five verdict counts, the moves that went
   wrong with the move that was better, and the biggest turning points.
   Rendered by js/analysis.js; the strings live here so no i18n table has to be
   touched for a language to work. Keys already in js/i18n.js win when present. */
(function () {
  var KEYS = [
    'an.acc', 'an.accYou', 'an.accOpp', 'an.v.excellent', 'an.opp',
    'an.wrong', 'an.wrongNone', 'an.turning', 'an.turnNone', 'an.best',
    'an.played', 'an.swing', 'an.moveNo', 'an.depth', 'an.depth.fast',
    'an.depth.normal', 'an.depth.deep', 'an.redo', 'an.savedAt', 'an.movesN',
    'an.stillRunning', 'an.result', 'an.jumpHint', 'an.counts', 'an.none'
  ];

  var L = {
    ar: ['الدقة', 'دقتك', 'دقة الخصم', 'ممتاز', 'الخصم',
      'النقلات التي أخطأت فيها', 'لا توجد أخطاء واضحة، لعب نظيف', 'أكبر نقاط التحول', 'مباراة متوازنة بلا تحولات كبيرة', 'الأفضل',
      'لعبت', 'الفارق', 'النقلة', 'عمق التحليل', 'سريع',
      'متوسط', 'دقيق', 'حلّل من جديد', 'التحليل محفوظ مع المباراة', '{n} نقلة محللة',
      'التحليل يعمل…', 'النتيجة', 'اضغط على أي نقلة لعرضها على الرقعة', 'توزيع النقلات', '—'],

    eg: ['الدقة', 'دقتك', 'دقة الخصم', 'ممتاز', 'الخصم',
      'النقلات اللي غلطت فيها', 'مفيش غلطات واضحة، لعب نظيف', 'أكبر نقاط التحول', 'ماتش متوازن من غير تحولات كبيرة', 'الأفضل',
      'لعبت', 'الفرق', 'النقلة', 'عمق التحليل', 'سريع',
      'متوسط', 'دقيق', 'حلّل تاني', 'التحليل محفوظ مع الماتش', '{n} نقلة محللة',
      'التحليل شغال…', 'النتيجة', 'دوس على أي نقلة تشوفها على الرقعة', 'توزيع النقلات', '—'],

    en: ['Accuracy', 'Your accuracy', 'Opponent accuracy', 'Excellent', 'Opponent',
      'Moves that went wrong', 'No clear mistakes, clean play', 'Biggest turning points', 'An even game with no big swings', 'Best',
      'You played', 'Swing', 'Move', 'Analysis depth', 'Fast',
      'Normal', 'Deep', 'Analyse again', 'Saved with the game', '{n} moves analysed',
      'Analysing...', 'Result', 'Tap a move to see it on the board', 'Move breakdown', '—'],

    ru: ['Точность', 'Ваша точность', 'Точность соперника', 'Отлично', 'Соперник',
      'Ошибочные ходы', 'Явных ошибок нет, чистая игра', 'Главные переломные моменты', 'Ровная партия без больших переломов', 'Лучший',
      'Вы сыграли', 'Перепад', 'Ход', 'Глубина анализа', 'Быстро',
      'Обычно', 'Глубоко', 'Проверить заново', 'Сохранено вместе с партией', '{n} ходов проверено',
      'Идёт анализ…', 'Результат', 'Нажмите на ход, чтобы увидеть его на доске', 'Разбор ходов', '—'],

    tr: ['Doğruluk', 'Senin doğruluğun', 'Rakip doğruluğu', 'Mükemmel', 'Rakip',
      'Hatalı hamleler', 'Belirgin hata yok, temiz oyun', 'En büyük dönüm noktaları', 'Büyük dönüşü olmayan dengeli bir oyun', 'En iyi',
      'Oynadın', 'Fark', 'Hamle', 'Analiz derinliği', 'Hızlı',
      'Normal', 'Derin', 'Yeniden analiz et', 'Oyunla birlikte kaydedildi', '{n} hamle analiz edildi',
      'Analiz sürüyor…', 'Sonuç', 'Bir hamleye dokun, tahtada gör', 'Hamle dağılımı', '—'],

    ja: ['精度', 'あなたの精度', '相手の精度', '秀逸', '相手',
      'ミスした手', '目立つミスはありません、クリーンな指し回し', '最大の分岐点', '大きな揺れのない互角の一局', '最善',
      '指した手', '変動', '手', '解析の深さ', '速い',
      '標準', '深い', 'もう一度解析', '対局と一緒に保存されます', '{n} 手を解析',
      '解析中…', '結果', '手をタップすると盤面に表示されます', '手の内訳', '—'],

    zh: ['准确率', '你的准确率', '对手准确率', '优秀', '对手',
      '走错的棋', '没有明显失误，下得干净', '最大的转折点', '势均力敌，没有大的转折', '最佳',
      '你走了', '落差', '着', '分析深度', '快速',
      '标准', '深入', '重新分析', '已随对局保存', '已分析 {n} 步',
      '分析中…', '结果', '点击任意一步在棋盘上查看', '走子分布', '—'],

    ko: ['정확도', '내 정확도', '상대 정확도', '훌륭함', '상대',
      '실수한 수', '뚜렷한 실수가 없습니다, 깔끔한 플레이', '가장 큰 전환점', '큰 변화가 없는 팽팽한 대국', '최선',
      '둔 수', '차이', '수', '분석 깊이', '빠르게',
      '보통', '깊게', '다시 분석', '대국과 함께 저장됨', '{n}수 분석함',
      '분석 중…', '결과', '수를 누르면 보드에 표시됩니다', '수 분포', '—'],

    es: ['Precisión', 'Tu precisión', 'Precisión del rival', 'Excelente', 'Rival',
      'Jugadas que fallaste', 'Sin errores claros, juego limpio', 'Mayores puntos de giro', 'Una partida igualada sin grandes giros', 'Mejor',
      'Jugaste', 'Diferencia', 'Jugada', 'Profundidad del análisis', 'Rápido',
      'Normal', 'Profundo', 'Analizar de nuevo', 'Guardado con la partida', '{n} jugadas analizadas',
      'Analizando…', 'Resultado', 'Toca una jugada para verla en el tablero', 'Reparto de jugadas', '—'],

    de: ['Genauigkeit', 'Deine Genauigkeit', 'Genauigkeit des Gegners', 'Ausgezeichnet', 'Gegner',
      'Fehlerhafte Züge', 'Keine klaren Fehler, sauberes Spiel', 'Größte Wendepunkte', 'Ein ausgeglichenes Spiel ohne große Wendungen', 'Bester',
      'Du spieltest', 'Abweichung', 'Zug', 'Analysetiefe', 'Schnell',
      'Normal', 'Tief', 'Neu analysieren', 'Mit der Partie gespeichert', '{n} Züge analysiert',
      'Analyse läuft…', 'Ergebnis', 'Tippe einen Zug an, um ihn auf dem Brett zu sehen', 'Zugverteilung', '—'],

    fr: ['Précision', 'Ta précision', 'Précision de l’adversaire', 'Excellent', 'Adversaire',
      'Coups manqués', 'Aucune faute nette, jeu propre', 'Principaux tournants', 'Une partie équilibrée sans grands tournants', 'Meilleur',
      'Tu as joué', 'Écart', 'Coup', 'Profondeur d’analyse', 'Rapide',
      'Normale', 'Profonde', 'Réanalyser', 'Enregistré avec la partie', '{n} coups analysés',
      'Analyse en cours…', 'Résultat', 'Touche un coup pour le voir sur l’échiquier', 'Répartition des coups', '—'],

    it: ['Precisione', 'La tua precisione', 'Precisione dell’avversario', 'Eccellente', 'Avversario',
      'Mosse sbagliate', 'Nessun errore evidente, gioco pulito', 'I punti di svolta più importanti', 'Una partita equilibrata senza grandi svolte', 'Migliore',
      'Hai giocato', 'Differenza', 'Mossa', 'Profondità dell’analisi', 'Veloce',
      'Normale', 'Profonda', 'Analizza di nuovo', 'Salvato con la partita', '{n} mosse analizzate',
      'Analisi in corso…', 'Risultato', 'Tocca una mossa per vederla sulla scacchiera', 'Distribuzione delle mosse', '—'],

    pt: ['Precisão', 'Sua precisão', 'Precisão do adversário', 'Excelente', 'Adversário',
      'Lances em que erraste', 'Sem erros claros, jogo limpo', 'Maiores pontos de viragem', 'Um jogo equilibrado sem grandes viragens', 'Melhor',
      'Jogaste', 'Diferença', 'Lance', 'Profundidade da análise', 'Rápido',
      'Normal', 'Profunda', 'Analisar de novo', 'Guardado com o jogo', '{n} lances analisados',
      'A analisar…', 'Resultado', 'Toca num lance para o ver no tabuleiro', 'Distribuição dos lances', '—'],

    hi: ['सटीकता', 'आपकी सटीकता', 'प्रतिद्वंद्वी की सटीकता', 'बेहतरीन', 'प्रतिद्वंद्वी',
      'जिन चालों में गलती हुई', 'कोई साफ गलती नहीं, साफ खेल', 'सबसे बड़े मोड़', 'बिना बड़े मोड़ का बराबरी का खेल', 'सर्वश्रेष्ठ',
      'आपने चली', 'अंतर', 'चाल', 'विश्लेषण की गहराई', 'तेज़',
      'सामान्य', 'गहरा', 'फिर से विश्लेषण करें', 'खेल के साथ सहेजा गया', '{n} चालों का विश्लेषण',
      'विश्लेषण चल रहा है…', 'नतीजा', 'किसी चाल को छूकर बोर्ड पर देखें', 'चालों का बँटवारा', '—'],

    id: ['Akurasi', 'Akurasimu', 'Akurasi lawan', 'Sangat baik', 'Lawan',
      'Langkah yang salah', 'Tidak ada kesalahan jelas, permainan bersih', 'Titik balik terbesar', 'Permainan seimbang tanpa perubahan besar', 'Terbaik',
      'Kamu memainkan', 'Selisih', 'Langkah', 'Kedalaman analisis', 'Cepat',
      'Normal', 'Mendalam', 'Analisis ulang', 'Tersimpan bersama permainan', '{n} langkah dianalisis',
      'Sedang menganalisis…', 'Hasil', 'Ketuk langkah untuk melihatnya di papan', 'Sebaran langkah', '—']
  };


  /* ---------- the plain-language half ----------
     Everything a beginner needs beyond the score: why the engine wanted
     another move, what the played move broke, three moments and one tip.
     Arabic (standard and Egyptian) and English are written out; the other
     languages fall back to English so nothing ever shows a raw key. */
  var EXTRA = {
    ar: {
      'an.showBest': '⤴ وريني الأحسن',
      'an.stop': 'وقف التحليل',
      'an.stopped': 'التحليل وقف',
      'an.sumTitle': 'ملخص الماتش',
      'an.moments': 'أهم ثلاث لحظات',
      'an.noMoments': 'ما فيش لحظات حاسمة، الماتش كان متوازن',
      'an.tip': 'نصيحة للتمرين الجاي',
      'an.whyFmt': 'كان الأحسن {act} عشان {why}',
      'an.faultFmt': 'ونقلتك {fault}',
      'an.whyNone': 'الوضع كان متوازن، والنقلة دي أهدى',
      'an.bestHere': 'الأحسن هنا',
      'an.better': 'كان فيه أحسن',

      'anx.k.excellent': 'ممتازة',
      'anx.k.good': 'جيدة',
      'anx.k.inaccuracy': 'عادية',
      'anx.k.mistake': 'خطأ',
      'anx.k.blunder': 'خطأ فادح',
      'anx.start': 'هذه بداية المباراة — اضغط «تقدّم» أو اختر نقلة من القائمة',
      'anx.title': 'المستكشف',
      'anx.run': 'حلّل الوضع',
      'anx.loading': 'جارٍ الحساب…',
      'anx.wait': 'التحليل ما زال يعمل — سيعمل المستكشف وحده عند انتهائه',
      'anx.failed': 'المحرك لم يستجب، حاول مرة أخرى',
      'anx.none': 'لا توجد نقلات هنا',
      'anx.over': 'انتهى الوضع، لا توجد نقلات',
      'anx.where': 'الوضع بعد {n}',
      'anx.whereStart': 'الوضع الابتدائي',
      'anx.preview': 'معاينة',
      'anx.back': 'رجوع إلى المباراة',
      'anx.depth': 'عمق {n}',
      'anx.eval': 'تقييم الوضع لصالح الأبيض',
      'anx.approx': 'تقييم تقريبي حتى ينتهي المحرك',
      'anx.first': 'أول نقلة',
      'anx.prev': 'رجوع',
      'anx.next': 'تقدّم',
      'anx.last': 'آخر نقلة',
      'anx.kbd': 'على الكيبورد: ← رجوع، → تقدّم',
      'anx.legendBest': 'الأفضل',
      'anx.legendPlayed': 'التي لعبتها',
      'anx.tipTitle': 'تلميح',
      'anx.tip.hang': 'قبل أي نقلة انظر إلى قطعك: هل هناك قطعة مكشوفة بلا حماية؟',
      'anx.tip.misscapture': 'ابحث عن أكل مجاني أولًا: قطعة للخصم بلا حماية.',
      'anx.tip.lose': 'إذا أخذت قطعة، تأكد أن الذي سيأخذها منك أرخص منها.',
      'anx.tip.generic': 'توقف لحظة قبل النقلة: ماذا يهددني به الخصم؟',
      'anx.train': 'تدرّب على هذه',
      'anx.repeat': 'أكثر نوع خطأ يتكرر عندك',
      'anx.repeatNone': 'لا يوجد نوع خطأ متكرر',
      'an.tip.hang': 'قبل أي نقلة، بص على قطعك: هل فيه قطعة مكشوفة من غير حماية؟',
      'an.tip.capture': 'في كل نقلة، دوّر الأول على أكل مجاني: قطعة للخصم مش محمية.',
      'an.tip.careful': 'خد وقتك في النقلات الصعبة: أي نقلة بتحس إنها خطر، فكر فيها تاني.',
      'an.tip.king': 'أمّن الملك بالتبييت بدري، قبل ما تبدأ أي هجوم.',
      'an.tip.develop': 'في أول عشر نقلات: طلّع الحصنة والفيلة، وبلاش تطلع الوزير بدري.',
      'an.tip.good': 'لعبك نضيف. جرّب ماتش أطول شوية وفضل مركز لآخره.',
      'an.piece.p': 'البيدق', 'an.piece.n': 'الحصان', 'an.piece.b': 'الفيل',
      'an.piece.r': 'الرخ', 'an.piece.q': 'الوزير', 'an.piece.k': 'الملك',
      'an.act.mate': 'تعمل مات في {n} نقلة',
      'an.why.mate': 'ده أسرع طريق للفوز',
      'an.act.win': 'تاخد {p} اللي في {s}',
      'an.why.win': 'الخصم ما عندوش رد عليها',
      'an.act.castle': 'تأمّن الملك بالتبييت',
      'an.why.castle': 'الملك يبقى محمي والرخ تطلع تلعب',
      'an.act.save': 'تنقذ {p}',
      'an.why.save': 'كان مكشوف للخصم وممكن يتاكل',
      'an.act.protect': 'تطلّع {p} على {s}',
      'an.why.protect': 'يحمي {p2} اللي كان مكشوف',
      'an.act.develop': 'تطلّع {p} على {s}',
      'an.why.develop': 'يشارك في اللعب بدل ما يقعد في الأول',
      'an.act.center': 'تحط {p} في وسط الرقعة',
      'an.why.center': 'القطع في الوسط بتحرك أكتر',
      'an.act.check': 'تعمل كش',
      'an.why.check': 'الخصم يضيع وقت يدافع',
      'an.act.block': 'توقف الكش',
      'an.why.block': 'الملك يبقى في أمان',
      'an.act.lost': 'تلعب أحسن نقلة متاحة',
      'an.why.lost': 'الوضع كان صعب خلاص، والنقلة دي أقل خطر',
      'an.act.promote': 'تطلّع البيدق وزير',
      'an.why.promote': 'الوزير أقوى قطعة على الرقعة',
      'an.act.threat': 'تهدد {p}',
      'an.why.threat': 'الخصم يبقى مضغوط ويدافع',
      'an.act.openfile': 'تطلع الرخ على عمود فاضي',
      'an.why.openfile': 'الرخ بيبقى شغال',
      'an.act.safe': 'تلعب نقلة أهدى',
      'an.why.safe': 'تحافظ على وضعك من غير مخاطرة',
      'an.fault.hang': 'سيبت {p} من غير حماية',
      'an.fault.misscapture': 'فاتك تاخد {p}',
      'an.fault.lose': 'خسرت {p} في مقايضة غلط',
      'an.act.big': 'تلعب نقلة تانية',
      'an.why.big': 'النقلة دي خلت وضعك أسوأ بكتير',
      'an.fullReview': 'المراجعة الكاملة',
      'an.miniTitle': 'تقرير سريع',
      'an.miniWait': 'بيحلل الماتش… ثانية واحدة',
      'an.miniAcc': 'دقتك',
      'an.miniBig': 'غلطات كبيرة',
      'an.miniMist': 'غلطات',
      'an.miniWorst': 'أهم غلطة',
      'an.miniNone': 'مفيش',
      'an.reviewSec': 'مراجعة المباريات',
      'an.reviewSub': 'الماتشات اللي اتحللت — افتح أي واحدة تشوف التحليل كامل',
      'an.reviewOpen': 'افتح'
    },

    eg: {
      'an.showBest': '⤴ وريني الأحسن',
      'an.stop': 'وقف التحليل',
      'an.stopped': 'التحليل وقف',
      'an.sumTitle': 'ملخص الماتش',
      'an.moments': 'أهم تلات لحظات',
      'an.noMoments': 'مفيش لحظات حاسمة، الماتش كان متوازن',
      'an.tip': 'نصيحة للتمرين الجاي',
      'an.whyFmt': 'كان الأحسن {act} عشان {why}',
      'an.faultFmt': 'ونقلتك {fault}',
      'an.whyNone': 'الوضع كان متوازن، والنقلة دي أهدى',
      'an.bestHere': 'الأحسن هنا',
      'an.better': 'كان فيه أحسن',

      'anx.k.excellent': 'ممتازة',
      'anx.k.good': 'جيدة',
      'anx.k.inaccuracy': 'عادية',
      'anx.k.mistake': 'غلطة',
      'anx.k.blunder': 'غلطة فادحة',
      'anx.start': 'دي بداية المباراة — دوس «تقدّم» أو اختار نقلة من الليستة',
      'anx.title': 'المستكشف',
      'anx.run': 'حلّل الوضع',
      'anx.loading': 'بيحسب…',
      'anx.wait': 'التحليل لسه شغال — المستكشف هيتحسب لوحده أول ما يخلص',
      'anx.failed': 'المحرك ما ردّش، دوس تاني',
      'anx.none': 'مفيش نقلات هنا',
      'anx.over': 'الوضع خلص، مفيش نقلات',
      'anx.where': 'الوضع بعد {n}',
      'anx.whereStart': 'الوضع الابتدائي',
      'anx.preview': 'معاينة',
      'anx.back': 'رجوع للمباراة',
      'anx.depth': 'عمق {n}',
      'anx.eval': 'تقييم الوضع لصالح الأبيض',
      'anx.approx': 'تقييم تقريبي لحد ما المحرك يخلص',
      'anx.first': 'أول نقلة',
      'anx.prev': 'رجوع',
      'anx.next': 'تقدّم',
      'anx.last': 'آخر نقلة',
      'anx.kbd': 'على الكيبورد: ← رجوع، → تقدّم',
      'anx.legendBest': 'الأحسن',
      'anx.legendPlayed': 'اللي لعبت',
      'anx.tipTitle': 'تلميح',
      'anx.tip.hang': 'قبل أي نقلة بص على قطعك: فيه حاجة مكشوفة من غير حماية؟',
      'anx.tip.misscapture': 'دوّر على أكل مجاني قبل أي حاجة: قطعة للخصم مش محمية.',
      'anx.tip.lose': 'لو هتاخد قطعة، اتأكد إن اللي هياخدها منك أرخص منها.',
      'anx.tip.generic': 'قف ثانية قبل النقلة: إيه اللي الخصم بيهددني بيه؟',
      'anx.train': 'اتمرّن على دي',
      'anx.repeat': 'أكتر نوع غلط بيتكرر عندك',
      'anx.repeatNone': 'مفيش نوع غلط متكرر',
      'an.tip.hang': 'قبل أي نقلة بص على قطعك: فيه حاجة مكشوفة من غير حماية؟',
      'an.tip.capture': 'كل نقلة دوّر الأول على أكل مجاني: قطعة للخصم مش محمية.',
      'an.tip.careful': 'خد وقتك في النقلات الصعبة: أي نقلة بتحس إنها خطر، فكر فيها تاني.',
      'an.tip.king': 'أمّن الملك بالتبييت بدري، قبل ما تبدأ هجوم.',
      'an.tip.develop': 'في أول عشر نقلات: طلّع الحصنة والفيلة، وبلاش تطلع الوزير بدري.',
      'an.tip.good': 'لعبك نضيف. جرّب ماتش أطول شوية وفضل مركز لآخره.',
      'an.piece.p': 'البيدق', 'an.piece.n': 'الحصان', 'an.piece.b': 'الفيل',
      'an.piece.r': 'الرخ', 'an.piece.q': 'الوزير', 'an.piece.k': 'الملك',
      'an.act.mate': 'تعمل مات في {n} نقلة',
      'an.why.mate': 'ده أسرع طريق للفوز',
      'an.act.win': 'تاخد {p} اللي في {s}',
      'an.why.win': 'الخصم ما عندوش رد عليها',
      'an.act.castle': 'تأمّن الملك بالتبييت',
      'an.why.castle': 'الملك يبقى محمي والرخ تطلع تلعب',
      'an.act.save': 'تنقذ {p}',
      'an.why.save': 'كان مكشوف للخصم وممكن يتاكل',
      'an.act.protect': 'تطلّع {p} على {s}',
      'an.why.protect': 'يحمي {p2} اللي كان مكشوف',
      'an.act.develop': 'تطلّع {p} على {s}',
      'an.why.develop': 'يشارك في اللعب بدل ما يقعد في الأول',
      'an.act.center': 'تحط {p} في وسط الرقعة',
      'an.why.center': 'القطع في وسط الرقعة بتحرك أكتر',
      'an.act.check': 'تعمل كش',
      'an.why.check': 'الخصم يضيع وقت يدافع',
      'an.act.block': 'توقف الكش',
      'an.why.block': 'الملك يبقى في أمان',
      'an.act.lost': 'تلعب أحسن نقلة متاحة',
      'an.why.lost': 'الوضع كان صعب خلاص، والنقلة دي أقل خطر',
      'an.act.promote': 'تطلّع البيدق وزير',
      'an.why.promote': 'الوزير أقوى قطعة على الرقعة',
      'an.act.threat': 'تهدد {p}',
      'an.why.threat': 'الخصم يبقى مضغوط ويدافع',
      'an.act.openfile': 'تطلع الرخ على عمود فاضي',
      'an.why.openfile': 'الرخ بيبقى شغال',
      'an.act.safe': 'تلعب نقلة أهدى',
      'an.why.safe': 'تحافظ على وضعك من غير مخاطرة',
      'an.fault.hang': 'سيبت {p} من غير حماية',
      'an.fault.misscapture': 'فاتك تاخد {p}',
      'an.fault.lose': 'خسرت {p} في مقايضة غلط',
      'an.act.big': 'تلعب نقلة تانية',
      'an.why.big': 'النقلة دي خلت وضعك وحش أوي',
      'an.fullReview': 'المراجعة الكاملة',
      'an.miniTitle': 'تقرير سريع',
      'an.miniWait': 'بيحلل الماتش… استنى ثانية',
      'an.miniAcc': 'دقتك',
      'an.miniBig': 'غلطات كبيرة',
      'an.miniMist': 'غلطات',
      'an.miniWorst': 'أهم غلطة',
      'an.miniNone': 'مفيش',
      'an.reviewSec': 'مراجعة المباريات',
      'an.reviewSub': 'الماتشات اللي اتحللت — افتح أي واحدة تشوف التحليل كامل',
      'an.reviewOpen': 'افتح'
    },

    en: {
      'an.showBest': '⤴ Show me the best',
      'an.stop': 'Stop the analysis',
      'an.stopped': 'Analysis stopped',
      'an.sumTitle': 'Game summary',
      'an.moments': 'Three key moments',
      'an.noMoments': 'No big swings, the game stayed even',
      'an.tip': 'One tip for next time',
      'an.whyFmt': 'The best move was {act} because {why}',
      'an.faultFmt': 'Your move {fault}',
      'an.whyNone': 'The position was even, this move was calmer',
      'an.bestHere': 'Best here',
      'an.better': 'A better move existed',

      'anx.k.excellent': 'Excellent',
      'anx.k.good': 'Good',
      'anx.k.inaccuracy': 'Ordinary',
      'anx.k.mistake': 'Mistake',
      'anx.k.blunder': 'Blunder',
      'anx.start': 'This is the starting position - press forward or pick a move from the list',
      'anx.title': 'Explorer',
      'anx.run': 'Check this position',
      'anx.loading': 'Working it out...',
      'anx.wait': 'The review is still running - the explorer starts on its own when it ends',
      'anx.failed': 'The engine did not answer, tap again',
      'anx.none': 'No moves here',
      'anx.over': 'The position is over, no moves',
      'anx.where': 'Position after {n}',
      'anx.whereStart': 'Starting position',
      'anx.preview': 'Preview',
      'anx.back': 'Back to the game',
      'anx.depth': 'depth {n}',
      'anx.eval': 'Position score, White positive',
      'anx.approx': 'Rough score until the engine finishes',
      'anx.first': 'First move',
      'anx.prev': 'Back',
      'anx.next': 'Forward',
      'anx.last': 'Last move',
      'anx.kbd': 'On a keyboard: left arrow back, right arrow forward',
      'anx.legendBest': 'Best',
      'anx.legendPlayed': 'You played',
      'anx.tipTitle': 'Tip',
      'anx.tip.hang': 'Before every move check your pieces: is one loose with no defender?',
      'anx.tip.misscapture': 'Look for a free capture first: an undefended piece of theirs.',
      'anx.tip.lose': 'If you take a piece, make sure what takes yours back is cheaper.',
      'anx.tip.generic': 'Stop for a second: what is the opponent threatening?',
      'anx.train': 'Train this',
      'anx.repeat': 'Your most repeated mistake',
      'anx.repeatNone': 'No repeated mistake type',
      'an.tip.hang': 'Before every move, check your pieces: is one of them loose with no defender?',
      'an.tip.capture': 'Each turn, look for a free capture first: an undefended piece of theirs.',
      'an.tip.careful': 'Slow down on hard moves: if a move feels risky, look at it twice.',
      'an.tip.king': 'Castle early, before you start any attack.',
      'an.tip.develop': 'In the first ten moves: bring out knights and bishops, and leave the queen at home.',
      'an.tip.good': 'Clean play. Try a slightly longer game and stay sharp to the end.',
      'an.piece.p': 'the pawn', 'an.piece.n': 'the knight', 'an.piece.b': 'the bishop',
      'an.piece.r': 'the rook', 'an.piece.q': 'the queen', 'an.piece.k': 'the king',
      'an.act.mate': 'to mate in {n}',
      'an.why.mate': 'that is the fastest way to win',
      'an.act.win': 'to take {p} on {s}',
      'an.why.win': 'nothing can take back',
      'an.act.castle': 'to castle',
      'an.why.castle': 'the king is safe and the rook joins in',
      'an.act.save': 'to rescue {p}',
      'an.why.save': 'it was exposed and could be taken',
      'an.act.protect': 'to bring {p} to {s}',
      'an.why.protect': 'it guards {p2}, which was hanging',
      'an.act.develop': 'to bring {p} to {s}',
      'an.why.develop': 'it joins the game instead of sitting at home',
      'an.act.center': 'to put {p} in the centre',
      'an.why.center': 'pieces in the centre reach more squares',
      'an.act.check': 'to give check',
      'an.why.check': 'they have to spend a move defending',
      'an.act.block': 'to block the check',
      'an.why.block': 'the king stays safe',
      'an.act.lost': 'to play the best move left',
      'an.why.lost': 'the position was already lost, this is the least risky',
      'an.act.promote': 'to promote the pawn to a queen',
      'an.why.promote': 'the queen is the strongest piece',
      'an.act.threat': 'to threaten {p}',
      'an.why.threat': 'they have to answer it',
      'an.act.openfile': 'to put the rook on an open file',
      'an.why.openfile': 'the rook finally does some work',
      'an.act.safe': 'to play a calmer move',
      'an.why.safe': 'it keeps your position without risk',
      'an.fault.hang': 'left {p} with no defender',
      'an.fault.misscapture': 'missed taking {p}',
      'an.fault.lose': 'lost {p} in a bad trade',
      'an.act.big': 'to play something else',
      'an.why.big': 'that move made your position much worse',
      'an.fullReview': 'Full review',
      'an.miniTitle': 'Quick report',
      'an.miniWait': 'Analysing the game... one moment',
      'an.miniAcc': 'Your accuracy',
      'an.miniBig': 'Big mistakes',
      'an.miniMist': 'Mistakes',
      'an.miniWorst': 'Worst move',
      'an.miniNone': 'none',
      'an.reviewSec': 'Game reviews',
      'an.reviewSub': 'Analysed games - open any one for the full review',
      'an.reviewOpen': 'Open'
    }
  };

  function fill(s, p) {
    if (!s) return '';
    if (!p) return s;
    return s.replace(/\{(\w+)\}/g, function (m, k) { return p[k] != null ? p[k] : m; });
  }

  var KINDS = ['excellent', 'good', 'inaccuracy', 'mistake', 'blunder'];
  var HINT = { hang: 'anx.tip.hang', misscapture: 'anx.tip.misscapture', lose: 'anx.tip.lose', generic: 'anx.tip.generic' };
  function kindLabel(k) { return tr('anx.k.' + k); }
  /* the report's quick switcher: the same five analysis levels the settings
     page offers (js/anlevel.js), so the two never disagree */
  var DEPTHS = (window.AnLevel
    ? window.AnLevel.LEVELS.map(function (l) { return [l.id, l.depth]; })
    : [['fast', 12], ['normal', 16], ['deep', 20]]);

  function sameMove(a, b) {
    if (!a || !b) return false;
    return a.from === b.from && a.to === b.to && (a.promotion || '') === (b.promotion || '');
  }

  function lang() {
    try { return (window.I18N && window.I18N.getLang && window.I18N.getLang()) || 'ar'; } catch (e) { return 'ar'; }
  }

  function tr(k, p) {
    var s = window.I18N ? window.I18N.t(k, p) : k;
    if (s === k) {
      var code = lang();
      var ex = EXTRA[code] || null;
      if (ex && ex[k] != null) return fill(ex[k], p);
      if (EXTRA.en[k] != null) return fill(EXTRA.en[k], p);
      var i = KEYS.indexOf(k);
      var row = L[code] || L.en;
      s = i > -1 && row[i] != null ? row[i] : (i > -1 ? L.en[i] : k);
      if (p) s = fill(s, p);
    }
    return s;
  }

  /* the sentence a beginner reads: what was better, why, and what the move
     on the board actually did */
  function sentence(p) {
    if (!p || !p.kind) return '';
    if (!p.reason && !p.fault) return '';
    var rp = {};
    if (p.reasonP) {
      rp.n = p.reasonP.n;
      rp.s = p.reasonP.s || '';
      rp.p = p.reasonP.p ? tr('an.piece.' + p.reasonP.p) : '';
      rp.p2 = p.reasonP.p2 ? tr('an.piece.' + p.reasonP.p2) : '';
    }
    var act = p.reason ? tr('an.act.' + p.reason, rp) : '';
    var why = p.reason ? tr('an.why.' + p.reason, rp) : '';
    if (!act || act.indexOf('an.act.') === 0) return '';
    var out = tr('an.whyFmt', { act: act, why: why });
    if (p.fault) {
      var fp = { p: p.faultP && p.faultP.p ? tr('an.piece.' + p.faultP.p) : '' };
      var f = tr('an.fault.' + p.fault, fp);
      if (f && f.indexOf('an.fault.') !== 0) out += '. ' + tr('an.faultFmt', { fault: f });
    }
    return out + '.';
  }

  /* LRI/PDI keep "82%" and "-8%" reading correctly inside Arabic RTL text */
  function pct(n) { return n == null ? tr('an.none') : '\u2066' + Math.round(n) + '%\u2069'; }

  function resultText(rec) {
    if (rec.outcome === 'white') return tr('open.white');
    if (rec.outcome === 'black') return tr('open.black');
    return tr('hist.' + History.resultKey(rec.outcome));
  }

  var Report = {
    /* cheap update while the engine is working: never rebuilds the report */
    progress: function (host, pctDone, text) {
      if (!host) return;
      var bar = host.querySelector('[data-rp="bar"] i');
      if (bar) bar.style.width = Math.max(0, Math.min(100, pctDone || 0)) + '%';
      var st = host.querySelector('[data-rp="status"]');
      if (st) st.textContent = text || '';
    },

    render: function (host, c) {
      if (!host || !c) return;
      var App = window.App;
      var rec = c.rec, list = c.plies || [], data = c.data;
      var me = c.me || 'w';
      var side = (c.side === 'w' || c.side === 'b') ? c.side : me;
      var other = side === 'w' ? 'b' : 'w';
      var acc = (data && data.acc) || {};
      var cnt = (data && data.cnt && data.cnt[side]) || {};
      function N(k) { return cnt[k] || 0; }
      var total = 0;
      KINDS.forEach(function (k) { total += N(k); });

      var wrong = [];
      list.forEach(function (p, i) {
        if (!p.kind || p.color !== side) return;
        if (p.kind === 'inaccuracy' || p.kind === 'mistake' || p.kind === 'blunder') wrong.push({ p: p, i: i });
      });

      var sum = (data && data.sum) || null;
      var moments = [];
      if (sum && sum.moments) {
        sum.moments.forEach(function (i) {
          if (list[i]) moments.push({ p: list[i], i: i });
        });
      }

      function hasBetter(p) { return !!(p && p.best && !sameMove(p.best, p)); }

      function rowHtml(x, rank) {
        var p = x.p;
        var best = hasBetter(p) ? c.sanOf(p) : '';
        var why = sentence(p);
        return '<button type="button" class="rp-row ' + p.kind + '" data-i="' + x.i + '"' +
          (hasBetter(p) ? ' data-before="1"' : '') + '>' +
          (rank ? '<span class="rp-rank">' + rank + '</span>' : '') +
          '<span class="rp-num">' + (Math.floor(x.i / 2) + 1) + (x.i % 2 ? '…' : '.') + '</span>' +
          '<span class="rp-san">' + App.esc(p.san) + '</span>' +
          (best ? '<span class="rp-best"><i>' + App.esc(tr('an.best')) + '</i>' + App.esc(best) + '</span>'
                : '<span class="rp-best"></span>') +
          '<span class="rp-drop">\u2066−' + Math.round(p.drop) + '%\u2069</span>' +
          (why ? '<span class="rp-why">' + App.esc(why) + '</span>' : '') +
          (p.kind === 'blunder'
            ? '<span class="rp-hint2"><i>' + App.esc(tr('anx.tipTitle')) + '</i>' +
              App.esc(tr(HINT[p.fault] || HINT.generic)) + '</span>'
            : '') +
          '</button>';
      }

      var seg = '<div class="rp-seg">' +
        '<button type="button" data-side="' + me + '" class="' + (side === me ? 'on' : '') + '">' + App.esc(tr('game.you')) + '</button>' +
        '<button type="button" data-side="' + other + '" class="' + (side === me ? '' : 'on') + '">' + App.esc(tr('an.opp')) + '</button>' +
        '</div>';

      var depths = '<div class="rp-depths" style="flex-wrap:wrap;border-radius:14px;justify-content:flex-start"><span class="rp-lab">' + App.esc(tr('an.depth')) + '</span>' +
        DEPTHS.map(function (d) {
          var on = (data && data.pref === d[0]) || (!data && c.depth === d[0]) ||
                   (data && !data.pref && data.depth === d[1]);
          return '<button type="button" class="rp-chip ' + (on ? 'on' : '') + '" data-depth="' + d[0] + '">' +
            App.esc((window.AnLevel && AnLevel.label(d[0])) || tr('an.depth.' + d[0])) + '</button>';
        }).join('') + '</div>';

      var tiles = KINDS.map(function (k) {
        return '<div class="rp-cat ' + k + '"><b>\u2066' + N(k) + '\u2069</b><span>' + App.esc(kindLabel(k)) + '</span></div>';
      }).join('');

      var dist = KINDS.map(function (k) {
        var w = total ? (N(k) / total * 100) : 0;
        return '<i class="' + k + '" style="width:' + w.toFixed(2) + '%"></i>';
      }).join('');

      var running = c.state === 'running' || c.state === 'queued';
      var runStrip = running
        ? '<div class="rp-run"><div class="rp-run-bar" data-rp="bar"><i style="width:' + (c.pct || 0) + '%"></i></div>' +
          '<span class="rp-run-txt" data-rp="status">' + App.esc(c.text || tr('an.stillRunning')) + '</span></div>'
        : '';

      var sumCard = '<section class="rp-card rp-sum">' +
        '  <div class="rp-card-head"><h3>' + App.esc(tr('an.sumTitle')) + '</h3>' +
        '    <span class="rp-hint">' + App.esc(tr('an.moments')) + '</span></div>' +
        (moments.length
          ? '<div class="rp-rows rp-moments">' + moments.map(function (x, k) { return rowHtml(x, k + 1); }).join('') + '</div>'
          : '<div class="rp-empty">' + App.esc(tr('an.noMoments')) + '</div>') +
        (data && sum && sum.tip
          ? '<div class="rp-tip"><b>' + App.esc(tr('an.tip')) + '</b><span>' + App.esc(tr('an.tip.' + sum.tip)) + '</span></div>'
          : '') +
        (data && sum
          ? '<div class="rp-repeat"><b>' + App.esc(tr('anx.repeat')) + '</b><span>' +
            (sum.repeat && sum.repeat.n
              ? App.esc(kindLabel(sum.repeat.k)) + ' \u00d7 \u2066' + sum.repeat.n + '\u2069'
              : App.esc(tr('anx.repeatNone'))) + '</span></div>'
          : '') +
        '</section>';

      var html = '<section class="rp-head">' +
        '<div class="rp-acc">' +
        '  <div class="rp-acc-lab">' + App.esc(side === me ? tr('an.accYou') : tr('an.accOpp')) + '</div>' +
        '  <div class="rp-acc-num' + (acc[side] == null ? ' none' : '') + '">' + pct(acc[side]) + '</div>' +
        '  <div class="rp-acc-bar"><i style="width:' + (acc[side] || 0) + '%"></i></div>' +
        '  <div class="rp-acc-alt">' + App.esc(side === me ? tr('an.accOpp') : tr('an.accYou')) + ' <b>' + pct(acc[other]) + '</b></div>' +
        '</div>' +
        '<div class="rp-meta">' +
        '  <div class="rp-res ' + History.resultKey(rec.outcome) + '">' + App.esc(resultText(rec)) + '</div>' +
        '  <div class="rp-opp">' + App.esc(History.opponentText(rec)) + '</div>' +
        '  <div class="rp-sub">' + App.esc(History.stamp(rec.ts)) +
          (rec.clock ? ' · ' + App.esc(History.clockText(rec.clock)) : '') + '</div>' +
        '  <div class="rp-sub">' + App.esc(tr('an.movesN', { n: data ? Math.max(0, data.n - (data.bad || 0)) : list.length })) +
          (data ? ' · ' + App.esc(tr('an.depth')) + ' \u2066' + data.depth + '\u2069' : '') + '</div>' +
        '</div>' +
        '<div class="rp-tools">' + depths +
        '  <button type="button" class="btn ghost rp-redo" data-rp="redo">' + App.esc(tr('an.redo')) + '</button>' +
        '</div>' +
        '</section>' +
        runStrip +
        sumCard +
        '<section class="rp-card">' +
        '  <div class="rp-card-head"><h3>' + App.esc(tr('an.counts')) + '</h3>' + seg + '</div>' +
        '  <div class="rp-dist">' + dist + '</div>' +
        '  <div class="rp-cats">' + tiles + '</div>' +
        '</section>' +
        '<section class="rp-card">' +
        '  <div class="rp-card-head"><h3>' + App.esc(tr('an.wrong')) + '</h3>' +
        '    <span class="rp-hint">' + App.esc(tr('an.jumpHint')) + '</span></div>' +
        (wrong.length
          ? '<div class="rp-rows">' + wrong.slice(0, 40).map(function (x) { return rowHtml(x); }).join('') + '</div>'
          : '<div class="rp-empty">' + App.esc(tr('an.wrongNone')) + '</div>') +
        '</section>' +
        (data ? '<div class="rp-note">' + App.esc(tr('an.savedAt')) + '</div>' : '');

      host.innerHTML = html;

      host.querySelectorAll('[data-i]').forEach(function (b) {
        b.addEventListener('click', function () {
          var i = +b.dataset.i;
          if (b.dataset.before && c.onBefore) c.onBefore(i);
          else if (c.onJump) c.onJump(i);
        });
      });
      host.querySelectorAll('[data-side]').forEach(function (b) {
        b.addEventListener('click', function () { if (c.onSide) c.onSide(b.dataset.side); });
      });
      host.querySelectorAll('[data-depth]').forEach(function (b) {
        b.addEventListener('click', function () { if (c.onDepth) c.onDepth(b.dataset.depth); });
      });
      var redo = host.querySelector('[data-rp="redo"]');
      if (redo) redo.addEventListener('click', function () { if (c.onRedo) c.onRedo(); });
    }
  };

  /* the shortest honest line about a move: what it broke, or what was better */
  function shortWhy(p) {
    if (!p) return '';
    if (p.fault) {
      var fp = { p: p.faultP && p.faultP.p ? tr('an.piece.' + p.faultP.p) : '' };
      var f = tr('an.fault.' + p.fault, fp);
      if (f && f.indexOf('an.fault.') !== 0) return f;
    }
    if (p.reason) {
      var rp = {};
      if (p.reasonP) {
        rp.n = p.reasonP.n;
        rp.s = p.reasonP.s || '';
        rp.p = p.reasonP.p ? tr('an.piece.' + p.reasonP.p) : '';
        rp.p2 = p.reasonP.p2 ? tr('an.piece.' + p.reasonP.p2) : '';
      }
      var a = tr('an.act.' + p.reason, rp);
      if (a && a.indexOf('an.act.') !== 0) return a;
    }
    return '';
  }

  Report.t = tr;
  Report.kind = kindLabel;
  Report.why = sentence;
  Report.short = shortWhy;
  window.Report = Report;
})();
