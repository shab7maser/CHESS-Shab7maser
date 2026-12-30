/* Instant move feedback: one word + a burst of light or a crack of damage
   right after the move you play (bot games, free play, friend games).

   - The verdict comes from the engine that is already on the page (js/engine.js):
     one search on the position before the move (best move + score) and one on
     the position after it, exactly like js/analysis.js, then the drop in the
     player's winning chances decides the word.
   - All the CSS lives here (injected once), all the text lives here for the 16
     site languages, and the on/off switch is saved under its own localStorage
     key so nothing else on the site has to change. */
(function () {
  var KEY = 'shab7maser_feedback_v1';
  var DEPTH = 8;               // same depth as the post-game analysis
  var LATE_MS = 9000;          // a verdict this late is not worth showing

  /* ---------- 16 languages, kept in this file on purpose ---------- */
  var TEXTS = {
    ar: {
      brilliant: 'أحسن نقلة!', excellent: 'ممتاز!', good: 'حلو',
      inacc: 'مقبول', mistake: 'غلطة', blunder: 'غلطة كبيرة!',
      setTitle: 'تقييم الحركات على الشاشة',
      setHint: 'كلمة سريعة بعد كل حركة تلعبها، من المحرك نفسه. أغلقها لو مش عايزها.'
    },
    eg: {
      brilliant: 'أحسن نقلة!', excellent: 'ممتاز!', good: 'حلو',
      inacc: 'مقبول', mistake: 'غلطة', blunder: 'غلطة كبيرة!',
      setTitle: 'تقييم النقلات على الشاشة',
      setHint: 'كلمة سريعة بعد كل نقلة تلعبها، من المحرك نفسه. اقفلها لو مش عايزها.'
    },
    'en-US': {
      brilliant: 'Best move!', excellent: 'Excellent!', good: 'Nice',
      inacc: 'Okay', mistake: 'Mistake', blunder: 'Blunder!',
      setTitle: 'Move feedback on screen',
      setHint: 'A quick word after every move you play, straight from the engine. Turn it off if you would rather not see it.'
    },
    'en-GB': {
      brilliant: 'Best move!', excellent: 'Excellent!', good: 'Nice',
      inacc: 'Okay', mistake: 'Mistake', blunder: 'Blunder!',
      setTitle: 'Move feedback on screen',
      setHint: 'A quick word after every move you play, straight from the engine. Turn it off if you would rather not see it.'
    },
    ru: {
      brilliant: 'Блестяще!', excellent: 'Отлично!', good: 'Хорошо',
      inacc: 'Не лучший ход', mistake: 'Ошибка', blunder: 'Зевок!',
      setTitle: 'Оценка ходов на экране',
      setHint: 'Короткая оценка от движка после каждого вашего хода. Отключите, если не нужно.'
    },
    tr: {
      brilliant: 'Muhteşem!', excellent: 'Harika!', good: 'İyi',
      inacc: 'En iyisi değil', mistake: 'Hata', blunder: 'Büyük hata!',
      setTitle: 'Ekranda hamle değerlendirmesi',
      setHint: 'Her hamlenizden sonra motordan kısa bir değerlendirme. İstemiyorsanız kapatın.'
    },
    ja: {
      brilliant: '素晴らしい！', excellent: 'いい手！', good: '悪くない',
      inacc: '最善手ではない', mistake: 'ミス', blunder: '悪手！',
      setTitle: '手の評価を表示',
      setHint: '指した手をエンジンがすぐに評価します。不要ならオフにしてください。'
    },
    zh: {
      brilliant: '妙手！', excellent: '好棋！', good: '不错',
      inacc: '不是最佳', mistake: '失误', blunder: '漏着！',
      setTitle: '屏幕上的着法评价',
      setHint: '每走一步，引擎都会马上给出一句评价。不需要的话可以关掉。'
    },
    ko: {
      brilliant: '훌륭해요!', excellent: '좋은 수!', good: '괜찮아요',
      inacc: '최선은 아니에요', mistake: '실수', blunder: '큰 실수!',
      setTitle: '화면 수 평가',
      setHint: '둘 때마다 엔진이 한마디로 평가해 줍니다. 필요 없으면 끄세요.'
    },
    es: {
      brilliant: '¡Brillante!', excellent: '¡Excelente!', good: 'Bien',
      inacc: 'No es la mejor', mistake: 'Error', blunder: '¡Error grave!',
      setTitle: 'Valoración en pantalla',
      setHint: 'Una palabra del motor después de cada jugada tuya. Desactívala si no la quieres.'
    },
    de: {
      brilliant: 'Glänzend!', excellent: 'Ausgezeichnet!', good: 'Gut',
      inacc: 'Nicht der beste Zug', mistake: 'Fehler', blunder: 'Patzer!',
      setTitle: 'Zugbewertung auf dem Bildschirm',
      setHint: 'Ein kurzes Wort der Engine nach jedem deiner Züge. Ausschalten, wenn du es nicht willst.'
    },
    fr: {
      brilliant: 'Brillant !', excellent: 'Excellent !', good: 'Bien',
      inacc: 'Pas le meilleur', mistake: 'Erreur', blunder: 'Gaffe !',
      setTitle: 'Évaluation à l’écran',
      setHint: 'Un mot du moteur après chacun de vos coups. Désactivez-le si vous préférez.'
    },
    it: {
      brilliant: 'Brillante!', excellent: 'Ottima!', good: 'Bene',
      inacc: 'Non è la migliore', mistake: 'Errore', blunder: 'Errore grave!',
      setTitle: 'Valutazione sullo schermo',
      setHint: 'Una parola del motore dopo ogni tua mossa. Disattivala se non la vuoi.'
    },
    pt: {
      brilliant: 'Brilhante!', excellent: 'Excelente!', good: 'Boa',
      inacc: 'Não é a melhor', mistake: 'Erro', blunder: 'Erro grave!',
      setTitle: 'Avaliação no ecrã',
      setHint: 'Uma palavra do motor depois de cada lance seu. Desative se não quiser.'
    },
    hi: {
      brilliant: 'शानदार!', excellent: 'बढ़िया!', good: 'अच्छा',
      inacc: 'सबसे अच्छा नहीं', mistake: 'गलती', blunder: 'बड़ी गलती!',
      setTitle: 'स्क्रीन पर चाल का आकलन',
      setHint: 'हर चाल के बाद इंजन से एक छोटा आकलन। न चाहें तो बंद कर दें।'
    },
    id: {
      brilliant: 'Luar biasa!', excellent: 'Bagus sekali!', good: 'Bagus',
      inacc: 'Bukan yang terbaik', mistake: 'Kesalahan', blunder: 'Blunder!',
      setTitle: 'Penilaian langkah di layar',
      setHint: 'Kata singkat dari mesin setelah setiap langkahmu. Matikan kalau tidak mau.'
    }
  };

  /* the spoken verdict: its own words, same 16 languages */
  var VOICE_TEXTS = {
    ar: { voiceTitle: 'صوت التقييم', vOff: 'مغلق', vFemale: 'صوت أنثوي', vMale: 'صوت ذكوري', vMix: 'بالتناوب',
      voiceHint: 'يقرأ نفس الكلمة بصوت من الجهاز، ويختار أفضل صوت عربي متاح (المصري أولًا). إن لم يكن في الجهاز صوت عربي فالكلمة تظهر على الشاشة بدون نطق.' },
    eg: { voiceTitle: 'صوت التقييم', vOff: 'مقفول', vFemale: 'صوت بنت', vMale: 'صوت ولد', vMix: 'الاتنين',
      voiceHint: 'بيقرا نفس الكلمة بصوت من الجهاز، وبيختار أحسن صوت عربي موجود (المصري الأول). لو الجهاز مش فيه صوت عربي، الكلمة بتظهر على الشاشة من غير نطق.' },
    'en-US': { voiceTitle: 'Verdict voice', vOff: 'Off', vFemale: 'Female', vMale: 'Male', vMix: 'Alternate',
      voiceHint: 'Reads the same word out loud with the best voice on your device for the language. If the device has no voice for that language the word stays on screen only.' },
    'en-GB': { voiceTitle: 'Verdict voice', vOff: 'Off', vFemale: 'Female', vMale: 'Male', vMix: 'Alternate',
      voiceHint: 'Reads the same word out loud with the best voice on your device for the language. If the device has no voice for that language the word stays on screen only.' },
    ru: { voiceTitle: 'Голос оценки', vOff: 'Выкл.', vFemale: 'Женский', vMale: 'Мужской', vMix: 'По очереди',
      voiceHint: 'Озвучивает то же слово голосом устройства. Если голоса для языка нет, берётся ближайший.' },
    tr: { voiceTitle: 'Değerlendirme sesi', vOff: 'Kapalı', vFemale: 'Kadın', vMale: 'Erkek', vMix: 'Dönüşümlü',
      voiceHint: 'Aynı kelimeyi cihazın sesiyle okur. Dil için ses yoksa en yakın sesi kullanır.' },
    ja: { voiceTitle: '評価の読み上げ', vOff: 'オフ', vFemale: '女性', vMale: '男性', vMix: '交互',
      voiceHint: '画面と同じ言葉を端末の音声で読み上げます。言語の音声がない場合は近い音声を使います。' },
    zh: { voiceTitle: '评价语音', vOff: '关闭', vFemale: '女声', vMale: '男声', vMix: '交替',
      voiceHint: '用设备语音把同一个词读出来。没有对应语言的语音时使用最接近的一个。' },
    ko: { voiceTitle: '평가 음성', vOff: '끔', vFemale: '여성', vMale: '남성', vMix: '번갈아',
      voiceHint: '화면과 같은 단어를 기기 음성으로 읽어 줍니다. 해당 언어 음성이 없으면 가장 가까운 음성을 씁니다.' },
    es: { voiceTitle: 'Voz de la valoración', vOff: 'No', vFemale: 'Mujer', vMale: 'Hombre', vMix: 'Alternar',
      voiceHint: 'Lee la misma palabra con una voz del dispositivo. Si no hay voz para el idioma, usa la más cercana.' },
    de: { voiceTitle: 'Stimme zur Bewertung', vOff: 'Aus', vFemale: 'Weiblich', vMale: 'Männlich', vMix: 'Abwechselnd',
      voiceHint: 'Liest dasselbe Wort mit einer Stimme des Geräts vor. Gibt es keine Stimme für die Sprache, wird die nächste genommen.' },
    fr: { voiceTitle: 'Voix de l’évaluation', vOff: 'Non', vFemale: 'Femme', vMale: 'Homme', vMix: 'Alterner',
      voiceHint: 'Lit le même mot avec une voix de l’appareil. Sans voix pour la langue, la plus proche est utilisée.' },
    it: { voiceTitle: 'Voce della valutazione', vOff: 'No', vFemale: 'Donna', vMale: 'Uomo', vMix: 'Alterna',
      voiceHint: 'Legge la stessa parola con una voce del dispositivo. Se non c’è una voce per la lingua usa la più vicina.' },
    pt: { voiceTitle: 'Voz da avaliação', vOff: 'Não', vFemale: 'Feminina', vMale: 'Masculina', vMix: 'Alternar',
      voiceHint: 'Lê a mesma palavra com uma voz do dispositivo. Se não houver voz para o idioma, usa a mais próxima.' },
    hi: { voiceTitle: 'आकलन की आवाज़', vOff: 'बंद', vFemale: 'स्त्री', vMale: 'पुरुष', vMix: 'बारी-बारी',
      voiceHint: 'स्क्रीन वाला शब्द डिवाइस की आवाज़ में सुनाएं। भाषा की आवाज़ न हो तो सबसे नज़दीकी आवाज़ लेता है।' },
    id: { voiceTitle: 'Suara penilaian', vOff: 'Mati', vFemale: 'Perempuan', vMale: 'Laki-laki', vMix: 'Bergantian',
      voiceHint: 'Membacakan kata yang sama dengan suara dari perangkat. Kalau tidak ada suara untuk bahasanya, dipakai yang paling dekat.' }
  };

  /* ---------- tiny state ---------- */
  var VOICES = ['off', 'female', 'male', 'mix'];
  function voiceMode() { return VOICES.indexOf(state.voice) > -1 ? state.voice : 'female'; }

  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) {
        var o = JSON.parse(raw);
        if (o && typeof o === 'object') {
          return {
            on: o.on !== false,
            voice: VOICES.indexOf(o.voice) > -1 ? o.voice : 'female',
            voiceURI: typeof o.voiceURI === 'string' ? o.voiceURI : null
          };
        }
      }
    } catch (e) {}
    return { on: true, voice: 'female', voiceURI: null };
  }
  var state = load();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }
  function enabled() { return state.on !== false; }

  function lang() {
    var l = null;
    try { if (window.I18N && window.I18N.getLang) l = window.I18N.getLang(); } catch (e) {}
    if (!l) {
      try {
        var raw = localStorage.getItem('shab7maser_chess_v1');
        if (raw) l = (JSON.parse(raw) || {}).lang;
      } catch (e) {}
    }
    if (l === 'en') l = 'en-US';
    return TEXTS[l] ? l : 'eg';
  }
  function words() { return TEXTS[lang()] || TEXTS.eg; }

  /* ---------- the stylesheet, injected once ---------- */
  var CSS = [
    '.fb-layer{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:30;direction:inherit}',
    '.fb-pop{position:absolute;inset-inline:0;top:22%;display:flex;justify-content:center;align-items:center;pointer-events:none}',
    '.fb-stage{position:relative;display:flex;justify-content:center;align-items:center}',
    '.fb-badge{position:relative;z-index:3;display:inline-flex;align-items:center;gap:8px;',
    '  padding:8px 15px 8px 12px;border-radius:999px;white-space:nowrap;font-weight:800;',
    '  font-size:clamp(15px,4.5vw,19px);line-height:1.2;letter-spacing:.2px;',
    '  color:var(--fb-ink,#04211a);background:var(--fb-bg,#16a34a);',
    '  border:1px solid var(--fb-edge,rgba(255,255,255,.55));',
    '  box-shadow:0 10px 26px rgba(0,0,0,.42),0 0 0 1px rgba(0,0,0,.16),inset 0 1px 0 rgba(255,255,255,.45);',
    '  text-shadow:0 1px 0 rgba(255,255,255,.22);',
    '  animation:fbPop .34s cubic-bezier(.18,1.5,.35,1) both}',
    '.fb-ico{display:inline-flex;width:1.18em;height:1.18em;flex:0 0 auto;color:#fff;',
    '  filter:drop-shadow(0 1px 1.5px rgba(0,0,0,.4))}',
    '.fb-ico svg{width:100%;height:100%;display:block}',
    '.fb-flash{position:absolute;width:128px;height:128px;border-radius:50%;z-index:1;',
    '  background:radial-gradient(circle,rgba(255,255,255,.95),rgba(255,255,255,.5) 38%,rgba(255,255,255,0) 66%);',
    '  animation:fbFlash .34s ease-out both}',
    '.fb-rays{position:absolute;width:176px;height:176px;border-radius:50%;z-index:0;opacity:0;',
    '  background:repeating-conic-gradient(from 0deg,rgba(255,255,255,.95) 0deg 1.6deg,var(--fb-c2,#fbbf24) 1.6deg 4.6deg,rgba(0,0,0,0) 4.6deg 20deg);',
    '  -webkit-mask-image:radial-gradient(circle,rgba(0,0,0,.95) 14%,rgba(0,0,0,.6) 44%,rgba(0,0,0,0) 70%);',
    '  mask-image:radial-gradient(circle,rgba(0,0,0,.95) 14%,rgba(0,0,0,.6) 44%,rgba(0,0,0,0) 70%);',
    '  animation:fbRays .58s cubic-bezier(.15,.9,.25,1) both}',
    '.fb-ring{position:absolute;width:96px;height:96px;border-radius:50%;z-index:1;opacity:0;',
    '  border:3px solid var(--fb-c2,#fbbf24);box-shadow:0 0 16px var(--fb-c2,#fbbf24);',
    '  animation:fbRing .52s cubic-bezier(.2,.85,.3,1) both}',
    '.fb-ring-2{animation-delay:.08s;border-width:1.5px}',
    '.fb-spark{position:absolute;left:50%;top:50%;width:3px;height:12px;border-radius:2px;z-index:2;',
    '  background:var(--fb-c2,#fbbf24);box-shadow:0 0 7px var(--fb-c2,#fbbf24);opacity:0;',
    '  transform:translate(-50%,-50%) rotate(var(--a,0deg)) translateY(0);',
    '  animation:fbSpark .52s cubic-bezier(.2,.8,.3,1) both;animation-delay:var(--dl,0ms)}',
    '.fb-heart{position:absolute;left:50%;top:50%;width:15px;height:15px;z-index:2;opacity:0;',
    '  color:var(--fb-c2,#f9a8d4);filter:drop-shadow(0 0 7px rgba(244,114,182,.9));',
    '  transform:translate(-50%,-50%) rotate(var(--a,0deg)) translateY(0);',
    '  animation:fbHeart .9s cubic-bezier(.2,.8,.3,1) both;animation-delay:var(--dl,0ms)}',
    '.fb-heart svg{width:100%;height:100%;display:block;fill:currentColor}',
    '.fb-cracks{position:absolute;inset:-4px -3px;z-index:4;opacity:0;pointer-events:none;',
    '  animation:fbCracks .3s ease-out .05s both}',
    '.fb-cracks svg{width:100%;height:100%;display:block;overflow:visible}',
    '.fb-cracks path{fill:none;stroke:rgba(255,226,226,.62);stroke-width:1.1;stroke-linecap:round;',
    '  stroke-linejoin:round;stroke-dasharray:1;stroke-dashoffset:1;',
    '  animation:fbCrackDraw .28s ease-out forwards;filter:drop-shadow(0 0 2px rgba(0,0,0,.55))}',
    '.fb-smoke i{position:absolute;left:50%;top:50%;width:58px;height:58px;border-radius:50%;z-index:0;',
    '  background:radial-gradient(circle,rgba(160,160,172,.55),rgba(120,120,132,0) 68%);',
    '  filter:blur(6px);opacity:0;animation:fbSmoke 1s ease-out both;animation-delay:var(--dl,0ms)}',
    '@keyframes fbPop{0%{transform:scale(.32) rotate(-7deg);opacity:0}',
    '  46%{transform:scale(1.15) rotate(2deg);opacity:1}62%{transform:scale(.97) rotate(-1deg)}',
    '  80%{transform:scale(1.03) rotate(0)}100%{transform:scale(1) rotate(0);opacity:1}}',
    '@keyframes fbFlash{0%{transform:scale(.2);opacity:.95}100%{transform:scale(1.55);opacity:0}}',
    '@keyframes fbRays{0%{transform:scale(.2) rotate(-14deg);opacity:0}',
    '  14%{opacity:.95}52%{opacity:.6}100%{transform:scale(1.3) rotate(17deg);opacity:0}}',
    '@keyframes fbRing{0%{transform:scale(.28);opacity:.95}100%{transform:scale(2.1);opacity:0}}',
    '@keyframes fbSpark{0%{opacity:0;transform:translate(-50%,-50%) rotate(var(--a,0deg)) translateY(8px) scale(.5)}',
    '  14%{opacity:1}60%{opacity:.9}100%{opacity:0;transform:translate(-50%,-50%) rotate(var(--a,0deg)) translateY(calc(-1 * var(--d,46px))) scale(1)}}',
    '@keyframes fbHeart{0%{opacity:0;transform:translate(-50%,-50%) rotate(var(--a,0deg)) translateY(6px) scale(.4)}',
    '  25%{opacity:1}100%{opacity:0;transform:translate(-50%,-50%) rotate(var(--a,0deg)) translateY(calc(-1 * var(--d,54px))) scale(1.15)}}',
    '@keyframes fbCracks{0%{opacity:0;transform:scale(.9)}45%{opacity:1}100%{opacity:1;transform:scale(1)}}',
    '@keyframes fbCrackDraw{to{stroke-dashoffset:0}}',
    '@keyframes fbSmoke{0%{opacity:0;transform:translate(-50%,-50%) scale(.5)}',
    '  25%{opacity:.8}100%{opacity:0;transform:translate(calc(-50% + var(--x,0px)),calc(-50% - 44px)) scale(1.7)}}',
    '@keyframes fbJolt{0%{transform:scale(1.24) rotate(-3.5deg);opacity:0}',
    '  16%{transform:scale(1.12) translateX(-7px) rotate(2deg);opacity:1}',
    '  32%{transform:scale(1.07) translateX(6px) rotate(-1.6deg)}',
    '  48%{transform:scale(1.03) translateX(-4px) rotate(1deg)}',
    '  66%{transform:scale(1) translateX(2px) rotate(0)}100%{transform:scale(1) translateX(0);opacity:1}}',
    '@keyframes fbOut{to{opacity:0;transform:translateY(-8px) scale(.94)}}',
    '.fb-brilliant{--fb-bg:linear-gradient(170deg,#fda4cf,#ec4899 62%,#be185d);--fb-ink:#3b0220;',
    '  --fb-c2:#f9a8d4;--fb-edge:rgba(255,255,255,.72)}',
    '.fb-excellent{--fb-bg:linear-gradient(170deg,#6ee7b7,#10b981 60%,#047857);--fb-ink:#022c22;',
    '  --fb-c2:#fcd34d;--fb-edge:rgba(255,255,255,.7)}',
    '.fb-good{--fb-bg:linear-gradient(170deg,#7dd3fc,#0ea5e9 62%,#0369a1);--fb-ink:#03202e;',
    '  --fb-c2:#bae6fd;--fb-edge:rgba(255,255,255,.62)}',
    '.fb-inacc{--fb-bg:linear-gradient(170deg,#fcd34d,#f59e0b 62%,#b45309);--fb-ink:#2b1700;',
    '  --fb-c2:#fde68a;--fb-edge:rgba(255,255,255,.55)}',
    '.fb-mistake{--fb-bg:linear-gradient(170deg,#fb923c,#ea580c 62%,#9a3412);--fb-ink:#2b1100;',
    '  --fb-c2:#fdba74;--fb-edge:rgba(255,255,255,.5)}',
    '.fb-mistake .fb-badge{animation:fbJolt .42s cubic-bezier(.2,.9,.3,1) both}',
    '.fb-blunder{--fb-bg:repeating-linear-gradient(114deg,rgba(255,255,255,.07) 0 1px,rgba(0,0,0,0) 1px 9px),',
    '  linear-gradient(180deg,#452428,#160b0e 78%);--fb-ink:#fff1f1;--fb-c2:#f87171;--fb-edge:rgba(248,113,113,.55)}',
    '.fb-blunder .fb-badge{animation:fbJolt .46s cubic-bezier(.2,.9,.3,1) both;',
    '  box-shadow:0 12px 26px rgba(0,0,0,.62),inset 0 0 16px rgba(0,0,0,.85),0 0 0 1px rgba(248,113,113,.28);',
    '  clip-path:polygon(0% 24%,4% 4%,36% 7%,50% 0%,95% 6%,100% 32%,96% 64%,100% 90%,86% 96%,62% 90%,44% 100%,7% 95%,2% 72%);',
    '  text-shadow:0 1px 3px rgba(0,0,0,.95),0 0 10px rgba(248,113,113,.3)}',
    '.fb-blunder .fb-ico{color:#ffb4b4;filter:drop-shadow(0 0 4px rgba(248,113,113,.6))}',
    '.fb-blunder .fb-flash{display:none}',
    '.fb-blunder .fb-rays{background:radial-gradient(circle,rgba(64,16,20,.9),rgba(30,10,12,.5) 46%,rgba(0,0,0,0) 70%);',
    '  -webkit-mask-image:none;mask-image:none;animation-duration:.72s}',
    '.fb-blunder .fb-ring{border-color:rgba(248,113,113,.75);box-shadow:0 0 12px rgba(248,113,113,.55);animation-duration:.62s}',
    '.fb-blunder .fb-spark{background:#e2564f;box-shadow:0 0 6px rgba(248,113,113,.7);height:8px}',
    '.fb-good .fb-badge,.fb-inacc .fb-badge{box-shadow:0 8px 20px rgba(0,0,0,.35),inset 0 1px 0 rgba(255,255,255,.45)}',
    '.fb-out{animation:fbOut .26s ease-in forwards}',
    '@media (prefers-reduced-motion: reduce){',
    '  .fb-rays,.fb-ring,.fb-spark,.fb-heart,.fb-smoke,.fb-cracks,.fb-flash{display:none}',
    '  .fb-badge{animation:fbFlash .2s ease-out both}}'
  ].join('\n');

  function ensureStyle() {
    if (document.getElementById('fb-style')) return;
    var s = document.createElement('style');
    s.id = 'fb-style';
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  /* ---------- the little drawn marks next to the word ---------- */
  function svg(inner, extra) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" ' +
      'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"' + (extra || '') + '>' + inner + '</svg>';
  }
  var ICON = {
    brilliant: svg('<path d="M12 20.4S4.6 16 4.6 10.8A3.9 3.9 0 0 1 12 8.7a3.9 3.9 0 0 1 7.4 2.1c0 5.2-7.4 9.6-7.4 9.6z" fill="currentColor" stroke="none"/>' +
      '<path d="M9.4 9.9a1.5 1.5 0 0 1 1.3-1" opacity=".55" stroke="#fff" stroke-width="1.4"/>'),
    excellent: svg('<path d="M12 2.6c3.6 3.3 5.7 6.2 5.7 9a5.7 5.7 0 0 1-11.4 0c0-2.8 2.1-5.7 5.7-9z" fill="currentColor" stroke="none"/>' +
      '<path d="M12 12.2c1.6 1.4 2.4 2.5 2.4 3.7a2.4 2.4 0 0 1-4.8 0c0-1.2.8-2.3 2.4-3.7z" fill="#0b3a2b" fill-opacity=".45" stroke="none"/>'),
    good: svg('<circle cx="12" cy="12" r="8.6" opacity=".35"/><path d="M7.7 12.4l3 3 5.6-6.1"/>'),
    inacc: svg('<path d="M12 3.9l8.6 15.2H3.4z" opacity=".9"/><path d="M12 9.6v4.2"/><circle cx="12" cy="16.5" r=".95" fill="currentColor" stroke="none"/>'),
    mistake: svg('<path d="M12 4.4v9.4"/><path d="M8.4 10.2L12 13.8l3.6-3.6"/><path d="M5.6 19.4h12.8" opacity=".6"/>'),
    blunder: svg('<path d="M12 3.4a2.7 2.7 0 0 1 2.5 3.7c1.7.7 2.5 2 2.5 3.3 0 1.3-1 2.5-2.1 3.1.7 1.3 1.2 2.8 1.5 4.4H7.6c.3-1.6.8-3.1 1.5-4.4-1.1-.6-2.1-1.8-2.1-3.1 0-1.3.8-2.6 2.5-3.3A2.7 2.7 0 0 1 12 3.4z" fill="currentColor" fill-opacity=".22"/>' +
      '<path d="M5.9 18.4h12.2l.9 2.7H5z" fill="currentColor" fill-opacity=".22"/>' +
      '<path d="M13.6 3.8l-1.7 3.1 2.1 1.5-1.5 2.5 1.9 1.3-1.3 2.7 1.5 1.1" stroke="#ff9d9d" stroke-width="1.5"/>')
  };

  /* ---------- the little sound that goes with the word ----------
     It is played by js/sound.js, so it follows the effects switch and its own saved
     level instead of opening a second audio context on the page. The small fallback
     below only runs if that file is missing. */
  var FX_FOR = {
    brilliant: 'vBrilliant', excellent: 'vExcellent', good: 'vGood',
    inacc: 'vInacc', mistake: 'vMistake', blunder: 'vBlunder'
  };

  var actx = null;
  function soundOn() {
    try { return window.Store ? Store.get('sound') !== false : true; } catch (e) { return true; }
  }
  function audio() {
    if (actx) return actx;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try { actx = new AC(); } catch (e) { actx = null; }
    return actx;
  }
  function blip(freq, dur, gain, type, delay) {
    var c = audio(); if (!c) return;
    if (c.state === 'suspended') { try { c.resume(); } catch (e) {} }
    var vol = 0.9;
    try { vol = window.Store ? (Store.get('volume') == null ? 0.6 : Store.get('volume')) : 0.6; } catch (e) {}
    var t0 = c.currentTime + (delay || 0);
    var o = c.createOscillator(); o.type = type || 'sine'; o.frequency.value = freq;
    var g = c.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain * vol), t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(c.destination);
    o.start(t0); o.stop(t0 + dur + 0.04);
  }
  function thud(gain) {
    var c = audio(); if (!c) return;
    if (c.state === 'suspended') { try { c.resume(); } catch (e) {} }
    var vol = 0.9;
    try { vol = window.Store ? (Store.get('volume') == null ? 0.6 : Store.get('volume')) : 0.6; } catch (e) {}
    var n = Math.floor(c.sampleRate * 0.16);
    var buf = c.createBuffer(1, n, c.sampleRate);
    var d = buf.getChannelData(0);
    for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 4);
    var src = c.createBufferSource(); src.buffer = buf;
    var f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 620;
    var g = c.createGain(); g.gain.value = gain * vol;
    src.connect(f); f.connect(g); g.connect(c.destination);
    src.start();
  }
  function playSound(kind) {
    if (!soundOn()) return;
    var name = FX_FOR[kind];
    if (name && window.Sound && typeof Sound.fx === 'function') {
      try { Sound.fx(name); return; } catch (e) {}
    }
    if (kind === 'brilliant') { blip(880, 0.1, 0.05, 'triangle'); blip(1320, 0.16, 0.045, 'sine', 0.08); blip(1760, 0.2, 0.03, 'sine', 0.16); }
    else if (kind === 'excellent') { blip(1046, 0.12, 0.05, 'triangle'); blip(1568, 0.14, 0.028, 'sine', 0.07); }
    else if (kind === 'good') { blip(784, 0.1, 0.035, 'sine'); }
    else if (kind === 'inacc') { blip(330, 0.1, 0.03, 'triangle'); }
    else if (kind === 'mistake') { thud(0.10); blip(196, 0.14, 0.035, 'triangle'); }
    else if (kind === 'blunder') { thud(0.16); blip(110, 0.16, 0.05, 'sawtooth', 0.01); }
  }

  /* ---------- the verdict, said out loud (SpeechSynthesis) ----------

     The rule here is simple: a word is only ever read by a voice that speaks its own
     language. Arabic is never handed to an English voice (that is what made it sound
     mangled); if the device has no voice for the language, the word stays on screen. */

  /* which voices sound like a woman and which like a man: used only to honour the
     "female / male" choice, never to choose the language */
  var FEMALE_HINTS = /female|woman|fem\b|zira|hoda|salma|laila|layla|leila|mariam|maryam|zeina|sana|amira|lina|nour|hala|rana|dalia|samantha|karen|moira|tessa|victoria|serena|allison|susan|fiona|amelie|amélie|anna|maria|monica|paulina|helena|kyoko|yuna|tingting|meijia|sinji/i;
  var MALE_HINTS = /\bmale\b|\bman\b|david|mark|george|daniel|fred|thomas|diego|jorge|maged|majed|tarik|tarek|shakir|hamed|hamid|ahmed|mohamed|muhammad|omar|karim|hassan|ali|naayf|otoya|hattori|yuri|nils|klaus|stefan|paul|pierre|henri|luca|paolo|bruno|ricardo|felipe|hemant|ravi|damar|arif/i;
  /* a neural/premium voice sounds human; the joke voices in some browsers do not */
  var GOOD_VOICE = /natural|neural|premium|enhanced|siri|google|wavenet|studio|siri/i;
  var BAD_VOICE = /compact|espeak|novelty|whisper|zarvox|albert|bad news|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|wobble|bahh|deranged|hysterical|pipe organ|ralph|fred/i;

  var voiceCache = [];
  var savedVoice = state.voiceURI || null;   // remembered, so the same voice comes back after a refresh

  function normLang(l) { return String(l || '').toLowerCase().replace(/_/g, '-'); }

  function refreshVoices() {
    try {
      var list = window.speechSynthesis ? window.speechSynthesis.getVoices() : null;
      if (list && list.length) voiceCache = list;
    } catch (e) {}
  }

  /* the language the verdict is read in: Arabic stays Arabic, and Egyptian Arabic
     asks for ar-EG first, then ar-SA, then any Arabic voice */
  function wantLang() {
    var l = lang();
    if (l === 'eg') return 'ar-eg';
    if (l === 'ar') return 'ar';
    return normLang(l) || 'en-us';
  }
  function baseLang() { return wantLang().split('-')[0]; }

  /* how well a voice fits: 0 means it would read another language, and is never used.
     12 = exactly the language asked for, 11 = the same language in another region */
  function langFit(v, want) {
    var vl = normLang(v.lang);
    if (!vl) return 0;
    if (want.indexOf('ar') === 0) {
      if (vl === want) return 12;
      if (vl.indexOf('ar-eg') === 0) return 12;        /* المصري أولًا */
      if (vl.indexOf('ar-') === 0 || vl === 'ar') return 11;
      return 0;
    }
    var wb = want.split('-')[0];
    if (vl === want) return 12;
    if (vl.indexOf(wb + '-') === 0 || vl === wb) return 11;
    return 0;
  }

  function voiceQuality(v) {
    var n = String(v.name || '');
    var q = 0;
    if (GOOD_VOICE.test(n)) q += 4;
    if (BAD_VOICE.test(n)) q -= 9;
    if (v.localService) q += 2;
    return q;
  }

  /* the best voice this device has for this language, in the gender asked for */
  function pickVoice(gender) {
    refreshVoices();
    var list = voiceCache;
    if (!list.length) return null;
    var want = wantLang();
    var best = null, bestScore = -1e9;
    for (var i = 0; i < list.length; i++) {
      var v = list[i];
      var fit = langFit(v, want);
      if (!fit) continue;                   // never a voice from another language
      var fem = FEMALE_HINTS.test(v.name || '');
      var mas = MALE_HINTS.test(v.name || '');
      var gs = gender === 'female' ? (fem ? 1 : (mas ? -1 : 0)) : (mas ? 1 : (fem ? -1 : 0));
      var s = fit * 100 + gs * 100 + voiceQuality(v) * 10;
      /* the voice used last time comes back, unless it is the wrong gender now */
      if (savedVoice && gs >= 0 && normLang(v.voiceURI) === normLang(savedVoice)) s += 150;
      if (s > bestScore) { bestScore = s; best = v; }
    }
    return best;
  }

  var mixNext = 'male';   // flips to female on the first mixed verdict
  var VOL_DEFAULT = 0.7;
  function voiceVol() {
    var v = null;
    try { if (window.Store) v = Store.get('voiceVolume'); } catch (e) {}
    if (v == null) return VOL_DEFAULT;
    v = Number(v);
    if (!isFinite(v)) return VOL_DEFAULT;
    return Math.max(0, Math.min(1, v));
  }

  /* how fast and how high each language is read. Arabic a little slower and lower,
     the others close to a person talking rather than a machine reading a list */
  var PROFILE = {
    ar: { rate: 0.86, pitch: 0.96 },
    en: { rate: 0.98, pitch: 1.00 },
    ru: { rate: 0.94, pitch: 1.00 },
    tr: { rate: 0.95, pitch: 1.00 },
    ja: { rate: 0.96, pitch: 1.00 },
    zh: { rate: 0.94, pitch: 1.00 },
    ko: { rate: 0.96, pitch: 1.00 },
    es: { rate: 0.97, pitch: 1.00 },
    de: { rate: 0.95, pitch: 1.00 },
    fr: { rate: 0.95, pitch: 1.00 },
    it: { rate: 0.97, pitch: 1.00 },
    pt: { rate: 0.96, pitch: 1.00 },
    hi: { rate: 0.92, pitch: 1.00 },
    id: { rate: 0.96, pitch: 1.00 }
  };
  function voiceProfile(gender) {
    var p = PROFILE[baseLang()] || PROFILE.en;
    var rate = p.rate + (gender === 'female' ? 0.02 : -0.02);
    var pitch = p.pitch + (gender === 'female' ? 0.16 : -0.14);
    return {
      rate: Math.max(0.6, Math.min(1.3, rate)),
      pitch: Math.max(0.4, Math.min(1.8, pitch))
    };
  }

  var spoken = null;
  var speakTimer = null;
  var lastSay = { text: '', at: 0 };

  function speak(text) {
    if (!enabled()) return;
    var mode = voiceMode();
    if (mode === 'off') return;
    var synth = window.speechSynthesis;
    if (!synth || !window.SpeechSynthesisUtterance || !text) return;

    var clean = String(text).replace(/[!！.。?？]/g, '').trim();
    if (!clean) return;

    var gender = mode;
    if (mode === 'mix') {
      mixNext = (mixNext === 'female') ? 'male' : 'female';
      gender = mixNext;
    }

    var v = pickVoice(gender);
    if (!v) { refreshVoices(); v = pickVoice(gender); }
    /* the device listed its voices and none of them speaks this language: say nothing
       rather than read it in a foreign voice. An empty list means they are not loaded
       yet, so the utterance carries the language and the platform picks its own voice. */
    if (!v && voiceCache.length) return;

    var nowMs = Date.now();
    var busy = false;
    try { busy = !!synth.speaking || !!synth.pending; } catch (e) {}
    if (busy && nowMs - lastSay.at < 1100) return;                    // still reading the last one
    if (clean === lastSay.text && nowMs - lastSay.at < 2500) return;  // the same word twice in a row
    lastSay = { text: clean, at: nowMs };

    var prof = voiceProfile(gender);
    try {
      var u = new SpeechSynthesisUtterance(clean);
      if (v) {
        u.voice = v;
        u.lang = v.lang;
        if (v.voiceURI && v.voiceURI !== savedVoice) {
          savedVoice = v.voiceURI;
          state.voiceURI = savedVoice;
          save();
        }
      } else {
        u.lang = wantLang();
      }
      u.rate = prof.rate;
      u.pitch = prof.pitch;
      u.volume = voiceVol();
      /* clear the queue first, then speak a beat later: the old word is not cut in
         the middle of a syllable and the new one does not queue behind it */
      try { synth.cancel(); } catch (e) {}
      if (speakTimer) clearTimeout(speakTimer);
      speakTimer = setTimeout(function () {
        speakTimer = null;
        try { synth.speak(u); spoken = u; } catch (e) {}
      }, 60);
    } catch (e) {}
  }

  function stopSpeaking() {
    if (speakTimer) { clearTimeout(speakTimer); speakTimer = null; }
    try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) {}
    spoken = null;
  }

  try {
    if (window.speechSynthesis) {
      refreshVoices();
      window.speechSynthesis.addEventListener('voiceschanged', refreshVoices);
    }
  } catch (e) {}

  /* ---------- draw the pop ---------- */
  var alive = [];

  function sparks(n, spread) {
    var out = '';
    for (var i = 0; i < n; i++) {
      var a = (360 / n) * i + (spread || 0);
      var d = 34 + ((i * 37) % 26);
      out += '<i class="fb-spark" style="--a:' + a + 'deg;--d:' + d + 'px;--dl:' + (i % 3) * 28 + 'ms"></i>';
    }
    return out;
  }

  function hearts(n) {
    var out = '';
    var path = '<svg viewBox="0 0 24 24"><path d="M12 20.6S3.6 15.9 3.6 10.4A4.4 4.4 0 0 1 12 8.2a4.4 4.4 0 0 1 8.4 2.2c0 5.5-8.4 10.2-8.4 10.2z"/></svg>';
    for (var i = 0; i < n; i++) {
      var a = -70 + (140 / Math.max(1, n - 1)) * i;
      out += '<i class="fb-heart" style="--a:' + a + 'deg;--d:' + (46 + (i % 3) * 14) + 'px;--dl:' + (i * 55) + 'ms">' + path + '</i>';
    }
    return out;
  }

  function cracks() {
    return '<div class="fb-cracks"><svg viewBox="0 0 120 44" preserveAspectRatio="none">' +
      '<path d="M8 3L18 14L11 23L22 32L16 43"/>' +
      '<path d="M112 2L104 13L112 22L101 31L108 43"/>' +
      '<path d="M18 14L27 9M11 23L2 27M104 13L96 8M112 22L119 27"/>' +

      '</svg></div>';
  }

  function smoke() {
    return '<div class="fb-smoke">' +
      '<i style="--dl:0ms;--x:-16px"></i><i style="--dl:120ms;--x:10px"></i><i style="--dl:240ms;--x:-4px"></i>' +
      '</div>';
  }

  function hostFor(game) {
    var h = null;
    try { h = game && game.host; } catch (e) {}
    if (!h || !document.contains(h)) {
      var alt = document.querySelector('.game-page .board-host');
      h = (alt && document.contains(alt)) ? alt : null;
    }
    return h;
  }

  function layerFor(host) {
    var layer = host.querySelector('.fb-layer');
    if (!layer) {
      layer = document.createElement('div');
      layer.className = 'fb-layer';
      host.appendChild(layer);
    }
    return layer;
  }

  function clearAll() {
    for (var i = 0; i < alive.length; i++) {
      var n = alive[i];
      if (n && n.parentNode) n.parentNode.removeChild(n);
    }
    alive = [];
  }

  function show(kind, host, opts) {
    if (!kind) return;
    host = host || document.querySelector('.game-page .board-host');
    if (!host || !document.contains(host)) return;
    ensureStyle();
    clearAll();

    var layer = layerFor(host);
    var w = words();
    var text = w[kind] || '';
    if (!text) return;

    var pop = document.createElement('div');
    pop.className = 'fb-pop fb-' + kind;
    if (opts && opts.dir) pop.setAttribute('dir', opts.dir);
    var inner = '<div class="fb-stage">';
    if (kind === 'brilliant' || kind === 'excellent' || kind === 'good') {
      inner += '<div class="fb-flash"></div><div class="fb-rays"></div>' +
        '<div class="fb-ring"></div><div class="fb-ring fb-ring-2"></div>';
    }
    if (kind === 'brilliant') inner += hearts(6);
    else if (kind === 'excellent') inner += sparks(10, 9);
    else if (kind === 'good') inner += sparks(4, 30);
    else if (kind === 'inacc') inner += sparks(4, 22);
    else if (kind === 'mistake') inner += sparks(5, 18);
    if (kind === 'blunder') inner += cracks() + smoke();
    inner += '<div class="fb-badge"><span class="fb-ico">' + (ICON[kind] || '') + '</span>' +
      '<span class="fb-word">' + text + '</span></div></div>';
    pop.innerHTML = inner;
    layer.appendChild(pop);
    alive.push(pop);

    playSound(kind);
    speak(text);
    if (kind === 'blunder') {
      host.classList.add('shake');
      setTimeout(function () { host.classList.remove('shake'); }, 340);
    }

    var hold = opts && opts.hold;
    setTimeout(function () { if (!hold && pop.parentNode) pop.classList.add('fb-out'); }, 880);
    setTimeout(function () {
      if (pop.parentNode) pop.parentNode.removeChild(pop);
      var k = alive.indexOf(pop);
      if (k > -1) alive.splice(k, 1);
    }, hold ? 600000 : 1180);
    return pop;
  }

  /* ---------- the verdict ---------- */
  function sameMove(a, b) {
    if (!a || !b) return false;
    return a.from === b.from && a.to === b.to && (a.promotion || '') === (b.promotion || '');
  }

  /* how likely the side to move is to win, 0..1, from an engine score */
  function winP(res) {
    if (!res) return null;
    if (res.mate != null) return res.mate > 0 ? 1 : 0;
    if (res.cp == null) return null;
    var c = Math.max(-1600, Math.min(1600, res.cp));
    return 1 / (1 + Math.exp(-0.00368208 * c));
  }

  var VAL = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };

  /* best: the engine's answer on the position before the move (player to move)
     after: the engine's answer on the position after it (opponent to move)
     the drop between the two is how much the move gave away */
  function verdictOf(best, after, played, mv) {
    if (!best || !best.move) return null;
    var wb = winP(best), wa = winP(after);
    if (wb == null || wa == null) return null;
    var drop = Math.max(0, wb - (1 - wa));
    if (sameMove(played, best.move)) {
      var san = (mv && mv.san) || '';
      var special = san.indexOf('#') > -1 || !!(mv && mv.promotion) ||
        !!(mv && mv.captured && (VAL[mv.captured] > VAL[mv.piece] || san.indexOf('+') > -1));
      return special ? 'brilliant' : 'excellent';
    }
    if (drop < 0.02) return 'excellent';
    if (drop < 0.05) return 'good';
    if (drop < 0.10) return null;          // an ordinary move: no word at all
    if (drop < 0.18) return 'inacc';       // مقبول
    if (drop < 0.30) return 'mistake';     // غلطة
    return 'blunder';                      // غلطة كبيرة
  }

  function evaluate(fenBefore, fenAfter, played, mv) {
    if (!window.Engine || !Engine.bestMove) return Promise.resolve(null);
    return Engine.bestMove(fenBefore, DEPTH).then(function (best) {
      if (!best || !best.move) return null;
      return Engine.bestMove(fenAfter, DEPTH).then(function (after) {
        return { best: best, after: after, verdict: verdictOf(best, after, played, mv) };
      });
    });
  }

  /* ---------- hook every move the player makes ---------- */
  function afterMove(game, mv, fenBefore, fenAfter, single) {
    if (!mv) return;
    if (!enabled()) return;
    if (game.mode === 'online' && mv.color !== game.playerColor) return;
    if (single) return;                       // the only legal move: nothing to judge
    var host = hostFor(game);
    if (!host) return;

    var gen = (game.__fbGen || 0) + 1;
    game.__fbGen = gen;
    var played = { from: mv.from, to: mv.to, promotion: mv.promotion || null };

    // a mate on the board needs no engine: it is the best move there is
    if (/#/.test(mv.san || '')) { show('brilliant', host); return; }

    var started = Date.now();
    evaluate(fenBefore, fenAfter, played, mv).then(function (res) {
      if (game.__fbGen !== gen) return;       // the board moved on: this one is stale
      if (!res || !res.verdict) return;
      if (Date.now() - started > LATE_MS) return;
      if (!document.contains(host)) return;
      show(res.verdict, host);
    }).catch(function () {});
  }

  function hookGame() {
    var G = window.Game;
    if (!G || !G.prototype || G.prototype.__fbPatched) return;
    var origMove = G.prototype.doMove;
    var origBack = G.prototype.takeback;

    G.prototype.doMove = function (from, to, promotion, byBot) {
      var fenBefore = null, plies = 0, single = false;
      try {
        fenBefore = this.chess.fen();
        plies = this.chess.history().length;
        single = this.chess.moves().length <= 1;
      } catch (e) {}
      var out = origMove.apply(this, arguments);
      if (!byBot && fenBefore) {
        try {
          var hist = this.chess.history({ verbose: true });
          if (hist.length > plies) afterMove(this, hist[hist.length - 1], fenBefore, this.chess.fen(), single);
        } catch (e) {}
      }
      return out;
    };

    if (typeof origBack === 'function') {
      G.prototype.takeback = function () {
        var before = this.chess.history().length;
        var ok = origBack.apply(this, arguments);
        if (ok && this.chess.history().length !== before) this.__fbGen = (this.__fbGen || 0) + 1;
        return ok;
      };
    }
    G.prototype.__fbPatched = true;
  }

  /* ---------- the on/off row in settings ---------- */
  function injectSettings() {
    var page = document.querySelector('#view .page.settings') || document.querySelector('.page.settings');
    if (!page || page.querySelector('#fbSetGroup')) return;
    var w = words();
    var vt = VOICE_TEXTS[lang()] || VOICE_TEXTS.eg;
    var chips = [['off', vt.vOff], ['female', vt.vFemale], ['male', vt.vMale], ['mix', vt.vMix]].map(function (o) {
      return '<button class="chip' + (o[0] === voiceMode() ? ' on' : '') + '" data-v="' + o[0] + '">' + o[1] + '</button>';
    }).join('');
    var group = document.createElement('div');
    group.className = 'set-group';
    group.id = 'fbSetGroup';
    group.innerHTML = '<div class="set-row"><div class="set-lab">' + w.setTitle + '</div>' +
      '<label class="switch"><input type="checkbox" id="fbChk"' + (enabled() ? ' checked' : '') + '><span></span></label></div>' +
      '<div class="set-row col"><div class="set-lab">' + vt.voiceTitle + '</div>' +
      '  <div class="chip-row" id="fbVoiceRow" style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:2px 0 10px">' + chips + '</div>' +
      '  <div style="display:flex;align-items:center;gap:10px;margin:0 0 10px">' +
      '    <span style="flex:1;font-size:13px;color:var(--muted)">' + (window.I18N ? I18N.t('settings.voiceVolume') : 'Verdict volume') + '</span>' +
      '    <input type="range" id="fbVol" min="0" max="100" step="5" value="' + Math.round(voiceVol() * 100) + '">' +
      '  </div>' +
      '  <div class="set-hint">' + vt.voiceHint + '</div></div>' +
      '<div class="set-row col"><div class="set-hint" style="margin-top:0">' + w.setHint + '</div></div>';
    var danger = page.querySelector('.set-group.danger');
    if (danger && danger.parentNode) danger.parentNode.insertBefore(group, danger);
    else page.appendChild(group);
    var chk = group.querySelector('#fbChk');
    chk.addEventListener('change', function () {
      state.on = !!chk.checked;
      save();
      if (!state.on) clearAll();
      try { if (window.Sound) Sound.click(); } catch (e) {}
      try {
        if (window.App && App.toast) App.toast(window.I18N ? I18N.t('common.saved') : '✓');
      } catch (e) {}
    });
    var vrange = group.querySelector('#fbVol');
    if (vrange) {
      vrange.addEventListener('input', function () {
        try { Store.set('voiceVolume', Math.max(0, Math.min(1, Number(vrange.value) / 100))); } catch (e) {}
      });
      vrange.addEventListener('change', function () {
        if (voiceMode() !== 'off') speak(words().excellent);
      });
    }
    var vrow = group.querySelector('#fbVoiceRow');
    if (vrow) {
      vrow.querySelectorAll('.chip').forEach(function (b) {
        b.addEventListener('click', function () {
          state.voice = VOICES.indexOf(b.dataset.v) > -1 ? b.dataset.v : 'female';
          save();
          vrow.querySelectorAll('.chip').forEach(function (x) { x.classList.toggle('on', x === b); });
          try { if (window.Sound) Sound.click(); } catch (e) {}
          if (state.voice === 'off') stopSpeaking();
          else speak(words().excellent);   // a quick preview of the chosen voice
        });
      });
    }
  }

  function hookSettings() {
    if (!window.App || App.__fbSettingsHooked) return;
    var orig = App.renderSettings;
    if (typeof orig !== 'function') return;
    App.renderSettings = function () {
      var out = orig.apply(App, arguments);
      try { injectSettings(); } catch (e) {}
      return out;
    };
    App.__fbSettingsHooked = true;
  }

  function init() {
    try { ensureStyle(); } catch (e) {}
    try { hookGame(); } catch (e) {}
    try { hookSettings(); } catch (e) {}
    try { injectSettings(); } catch (e) {}
  }

  window.MoveFeedback = {
    show: function (kind, opts) { return show(kind, null, opts || { hold: true }); },
    test: evaluate,
    verdictOf: verdictOf,
    on: enabled,
    set: function (v) { state.on = !!v; save(); if (!state.on) { clearAll(); stopSpeaking(); } },
    voice: voiceMode,
    setVoice: function (v) { state.voice = VOICES.indexOf(v) > -1 ? v : 'female'; save(); },
    clear: clearAll
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
