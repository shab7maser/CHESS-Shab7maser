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

  var KINDS = ['excellent', 'good', 'inaccuracy', 'mistake', 'blunder'];
  var DEPTHS = [['fast', 10], ['normal', 12], ['deep', 16]];

  function lang() {
    try { return (window.I18N && window.I18N.getLang && window.I18N.getLang()) || 'ar'; } catch (e) { return 'ar'; }
  }

  function tr(k, p) {
    var s = window.I18N ? window.I18N.t(k, p) : k;
    if (s === k) {
      var i = KEYS.indexOf(k);
      var row = L[lang()] || L.en;
      s = i > -1 && row[i] != null ? row[i] : (i > -1 ? L.en[i] : k);
      if (p) s = s.replace(/\{(\w+)\}/g, function (m, n) { return p[n] != null ? p[n] : m; });
    }
    return s;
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
      var turns = list.map(function (p, i) { return { p: p, i: i }; })
        .filter(function (x) { return x.p.kind && x.p.drop >= 8; })
        .sort(function (a, b) { return b.p.drop - a.p.drop; })
        .slice(0, 4)
        .sort(function (a, b) { return a.i - b.i; });

      function rowHtml(x, rank) {
        var p = x.p;
        var best = p.best ? c.sanOf(p) : '';
        return '<button class="rp-row ' + p.kind + '" data-i="' + x.i + '">' +
          (rank ? '<span class="rp-rank">' + rank + '</span>' : '') +
          '<span class="rp-num">' + (Math.floor(x.i / 2) + 1) + (x.i % 2 ? '…' : '.') + '</span>' +
          '<span class="rp-san">' + App.esc(p.san) + '</span>' +
          (best ? '<span class="rp-best"><i>' + App.esc(tr('an.best')) + '</i>' + App.esc(best) + '</span>'
                : '<span class="rp-best"></span>') +
          '<span class="rp-drop">\u2066−' + Math.round(p.drop) + '%\u2069</span>' +
          '</button>';
      }

      var seg = '<div class="rp-seg">' +
        '<button data-side="' + me + '" class="' + (side === me ? 'on' : '') + '">' + App.esc(tr('game.you')) + '</button>' +
        '<button data-side="' + other + '" class="' + (side === me ? '' : 'on') + '">' + App.esc(tr('an.opp')) + '</button>' +
        '</div>';

      var depths = '<div class="rp-depths"><span class="rp-lab">' + App.esc(tr('an.depth')) + '</span>' +
        DEPTHS.map(function (d) {
          var on = data && data.depth === d[1];
          return '<button class="rp-chip ' + (on ? 'on' : '') + '" data-depth="' + d[0] + '">' +
            App.esc(tr('an.depth.' + d[0])) + '</button>';
        }).join('') + '</div>';

      var tiles = KINDS.map(function (k) {
        return '<div class="rp-cat ' + k + '"><b>' + N(k) + '</b><span>' + App.esc(tr('an.v.' + k)) + '</span></div>';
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
          (data ? ' · ' + App.esc(tr('an.depth')) + ' ' + data.depth : '') + '</div>' +
        '</div>' +
        '<div class="rp-tools">' + depths +
        '  <button class="btn ghost rp-redo" data-rp="redo">' + App.esc(tr('an.redo')) + '</button>' +
        '</div>' +
        '</section>' +
        runStrip +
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
        '<section class="rp-card">' +
        '  <div class="rp-card-head"><h3>' + App.esc(tr('an.turning')) + '</h3></div>' +
        (turns.length
          ? '<div class="rp-rows">' + turns.map(function (x, k) { return rowHtml(x, k + 1); }).join('') + '</div>'
          : '<div class="rp-empty">' + App.esc(tr('an.turnNone')) + '</div>') +
        '</section>' +
        (data ? '<div class="rp-note">' + App.esc(tr('an.savedAt')) + '</div>' : '');

      host.innerHTML = html;

      host.querySelectorAll('[data-i]').forEach(function (b) {
        b.addEventListener('click', function () { if (c.onJump) c.onJump(+b.dataset.i); });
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

  Report.t = tr;
  window.Report = Report;
})();
