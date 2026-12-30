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
      voiceHint: 'يقرأ الكلمة بصوت من الجهاز، ويختار أفضل صوت عربي متاح (المصري أولًا). وإن لم يكن في الجهاز صوت للغة، يقرأها بصوت المتصفح الافتراضي بدل أن يسكت.' },
    eg: { voiceTitle: 'صوت التقييم', vOff: 'مقفول', vFemale: 'صوت بنت', vMale: 'صوت ولد', vMix: 'الاتنين',
      voiceHint: 'بيقرا الكلمة بصوت من الجهاز، وبيختار أحسن صوت عربي موجود (المصري الأول). ولو الجهاز مش فيه صوت للغة، بيقراها بصوت المتصفح الافتراضي بدل ما يسكت.' },
    'en-US': { voiceTitle: 'Verdict voice', vOff: 'Off', vFemale: 'Female', vMale: 'Male', vMix: 'Alternate',
      voiceHint: 'Reads the word out loud with the best voice on your device for the language. If the device has no voice for that language, the browser default voice reads it instead of staying silent.' },
    'en-GB': { voiceTitle: 'Verdict voice', vOff: 'Off', vFemale: 'Female', vMale: 'Male', vMix: 'Alternate',
      voiceHint: 'Reads the word out loud with the best voice on your device for the language. If the device has no voice for that language, the browser default voice reads it instead of staying silent.' },
    ru: { voiceTitle: 'Голос оценки', vOff: 'Выкл.', vFemale: 'Женский', vMale: 'Мужской', vMix: 'По очереди',
      voiceHint: 'Озвучивает слово лучшим голосом устройства для этого языка. Если голоса для языка нет, слово прочтёт голос браузера по умолчанию, а не останется без звука.' },
    tr: { voiceTitle: 'Değerlendirme sesi', vOff: 'Kapalı', vFemale: 'Kadın', vMale: 'Erkek', vMix: 'Dönüşümlü',
      voiceHint: 'Kelimeyi cihazın o dil için en iyi sesiyle okur. Dil için ses yoksa kelimeyi tarayıcının varsayılan sesi okur, sessiz kalmaz.' },
    ja: { voiceTitle: '評価の読み上げ', vOff: 'オフ', vFemale: '女性', vMale: '男性', vMix: '交互',
      voiceHint: 'その言語に対応する端末の最良の音声で読み上げます。言語の音声がない場合は、無音にせずブラウザの既定の音声で読み上げます。' },
    zh: { voiceTitle: '评价语音', vOff: '关闭', vFemale: '女声', vMale: '男声', vMix: '交替',
      voiceHint: '用设备上该语言最好的语音朗读。设备没有该语言的语音时，用浏览器的默认语音朗读，而不是静音。' },
    ko: { voiceTitle: '평가 음성', vOff: '끔', vFemale: '여성', vMale: '남성', vMix: '번갈아',
      voiceHint: '그 언어에 맞는 기기 음성 중 가장 좋은 것으로 읽습니다. 해당 언어 음성이 없으면 조용히 넘어가지 않고 브라우저 기본 음성으로 읽습니다.' },
    es: { voiceTitle: 'Voz de la valoración', vOff: 'No', vFemale: 'Mujer', vMale: 'Hombre', vMix: 'Alternar',
      voiceHint: 'Lee la palabra con la mejor voz del dispositivo para el idioma. Si no hay voz para ese idioma, la lee la voz predeterminada del navegador en vez de quedarse en silencio.' },
    de: { voiceTitle: 'Stimme zur Bewertung', vOff: 'Aus', vFemale: 'Weiblich', vMale: 'Männlich', vMix: 'Abwechselnd',
      voiceHint: 'Liest das Wort mit der besten Stimme des Geräts für die Sprache vor. Gibt es keine Stimme für die Sprache, liest die Standardstimme des Browsers vor, statt stumm zu bleiben.' },
    fr: { voiceTitle: 'Voix de l’évaluation', vOff: 'Non', vFemale: 'Femme', vMale: 'Homme', vMix: 'Alterner',
      voiceHint: 'Lit le mot avec la meilleure voix de l’appareil pour la langue. Sans voix pour cette langue, la voix par défaut du navigateur le lit au lieu de rester silencieux.' },
    it: { voiceTitle: 'Voce della valutazione', vOff: 'No', vFemale: 'Donna', vMale: 'Uomo', vMix: 'Alterna',
      voiceHint: 'Legge la parola con la migliore voce del dispositivo per la lingua. Se non c’è una voce per quella lingua, la legge la voce predefinita del browser invece di restare in silenzio.' },
    pt: { voiceTitle: 'Voz da avaliação', vOff: 'Não', vFemale: 'Feminina', vMale: 'Masculina', vMix: 'Alternar',
      voiceHint: 'Lê a palavra com a melhor voz do dispositivo para o idioma. Se não houver voz para esse idioma, a voz padrão do navegador lê em vez de ficar em silêncio.' },
    hi: { voiceTitle: 'आकलन की आवाज़', vOff: 'बंद', vFemale: 'स्त्री', vMale: 'पुरुष', vMix: 'बारी-बारी',
      voiceHint: 'शब्द को उस भाषा के लिए डिवाइस की सबसे अच्छी आवाज़ में पढ़ता है। भाषा की आवाज़ न हो तो चुप रहने के बजाय ब्राउज़र की डिफ़ॉल्ट आवाज़ पढ़ती है।' },
    id: { voiceTitle: 'Suara penilaian', vOff: 'Mati', vFemale: 'Perempuan', vMale: 'Laki-laki', vMix: 'Bergantian',
      voiceHint: 'Membacakan kata dengan suara terbaik di perangkat untuk bahasa itu. Kalau tidak ada suara untuk bahasa itu, suara bawaan browser yang membacakannya, bukan diam.' }
  };

  /* the «say a word now» control: [button, "voice:" prefix, no-voice-for-this-language note, browser cannot speak] */
  var SPEAKTEST = {
    ar: ['اسمع صوت الحكم', 'الصوت:', 'مفيش صوت للغة دي على الجهاز، هيتكلم بصوت المتصفح الافتراضي', 'المتصفح ده مش بيدعم الكلام'],
    eg: ['اسمع صوت الحكم', 'الصوت:', 'مفيش صوت للغة دي على الجهاز، هيكلم بصوت المتصفح', 'المتصفح ده مش بيدعم الكلام'],
    'en-US': ['Hear the verdict voice', 'Voice:', 'No voice for this language on this device, the browser default voice reads it', 'This browser cannot speak'],
    'en-GB': ['Hear the verdict voice', 'Voice:', 'No voice for this language on this device, the browser default voice reads it', 'This browser cannot speak'],
    ru: ['Послушать голос', 'Голос:', 'Для этого языка на устройстве нет голоса, прочитает голос браузера по умолчанию', 'Этот браузер не умеет говорить'],
    tr: ['Sesi dinle', 'Ses:', 'Cihazda bu dil için ses yok, tarayıcının varsayılan sesi okuyacak', 'Bu tarayıcı konuşamıyor'],
    ja: ['音声を聞く', '音声:', 'この言語の音声が端末にないため、ブラウザの既定の音声で読み上げます', 'このブラウザは読み上げに対応していません'],
    zh: ['试听语音', '语音：', '设备上没有该语言的语音，将用浏览器默认语音朗读', '此浏览器不支持语音朗读'],
    ko: ['음성 듣기', '음성:', '기기에 이 언어 음성이 없어 브라우저 기본 음성으로 읽습니다', '이 브라우저는 음성을 지원하지 않습니다'],
    es: ['Escuchar la voz', 'Voz:', 'No hay voz para este idioma en el dispositivo, leerá la voz predeterminada del navegador', 'Este navegador no puede hablar'],
    de: ['Stimme anhören', 'Stimme:', 'Keine Stimme für diese Sprache auf dem Gerät, es liest die Standardstimme des Browsers', 'Dieser Browser kann nicht sprechen'],
    fr: ['Écouter la voix', 'Voix :', 'Aucune voix pour cette langue sur l’appareil, la voix par défaut du navigateur lira', 'Ce navigateur ne peut pas parler'],
    it: ['Ascolta la voce', 'Voce:', 'Nessuna voce per questa lingua sul dispositivo, leggerà la voce predefinita del browser', 'Questo browser non può parlare'],
    pt: ['Ouvir a voz', 'Voz:', 'Não há voz para este idioma no dispositivo, a voz padrão do navegador lê', 'Este navegador não fala'],
    hi: ['आवाज़ सुनें', 'आवाज़:', 'इस भाषा की आवाज़ डिवाइस में नहीं है, ब्राउज़र की डिफ़ॉल्ट आवाज़ पढ़ेगी', 'यह ब्राउज़र बोल नहीं सकता'],
    id: ['Dengar suaranya', 'Suara:', 'Tidak ada suara untuk bahasa ini di perangkat, suara bawaan browser yang membaca', 'Browser ini tidak bisa bicara']
  };

  /* the device voice picker: [group label, automatic, listen, looking-for-voices,
     no voices on this device, browser default voice, note under the list] */
  var PICKER = {
    ar: ['صوت الجهاز', 'تلقائي', 'اسمع الصوت', 'بندور على أصوات الجهاز…', 'الجهاز مش بيقول للمتصفح أي صوت، فمفيش صوت تختاره.', 'صوت المتصفح الافتراضي', 'الصوت اللي تختاره هنا هو اللي يقرا كلمة الحكم، واختيار صوت بنت/ولد بيشتغل مع «تلقائي» بس. اختيارك محفوظ.'],
    eg: ['صوت الجهاز', 'تلقائي', 'اسمع الصوت', 'بندور على أصوات الجهاز…', 'الجهاز مش بيقول للمتصفح أصوات، فمفيش صوت تختاره.', 'صوت المتصفح', 'الصوت اللي تختاره هنا هو اللي بيقرا كلمة الحكم، واختيار صوت بنت/ولد بيشتغل مع «تلقائي» بس. واختيارك محفوظ.'],
    'en-US': ['Device voice', 'Automatic', 'Listen to this voice', 'Looking for the voices on this device…', 'This device lists no voices for the browser, so there is nothing to pick.', 'Browser default voice', 'The voice you pick here reads the verdict word; the female/male choice applies to Automatic only. Your pick is saved.'],
    'en-GB': ['Device voice', 'Automatic', 'Listen to this voice', 'Looking for the voices on this device…', 'This device lists no voices for the browser, so there is nothing to pick.', 'Browser default voice', 'The voice you pick here reads the verdict word; the female/male choice applies to Automatic only. Your pick is saved.'],
    ru: ['Голос устройства', 'Автоматически', 'Послушать голос', 'Ищем голоса на этом устройстве…', 'Устройство не передаёт браузеру голоса, выбирать нечего.', 'Голос браузера по умолчанию', 'Выбранный здесь голос читает слово оценки; выбор женского или мужского голоса действует только в режиме «Автоматически». Выбор сохраняется.'],
    tr: ['Cihaz sesi', 'Otomatik', 'Sesi dinle', 'Cihazdaki sesler aranıyor…', 'Cihaz tarayıcıya hiç ses bildirmiyor, seçilecek bir ses yok.', 'Tarayıcının varsayılan sesi', 'Burada seçtiğin ses değerlendirme kelimesini okur; kadın/erkek seçimi yalnızca Otomatik için geçerli. Seçimin kaydedilir.'],
    ja: ['端末の音声', '自動', 'この音声を聞く', '端末の音声を探しています…', 'この端末はブラウザに音声を知らせないため、選べる音声がありません。', 'ブラウザの既定の音声', 'ここで選んだ音声が評価の言葉を読み上げます。女性／男性の選択は「自動」のときだけ効きます。選択は保存されます。'],
    zh: ['设备语音', '自动', '试听这个语音', '正在查找设备上的语音…', '设备没有向浏览器提供任何语音，没有可选的语音。', '浏览器默认语音', '这里选中的语音会朗读评价词；女声／男声只在「自动」时生效。选择会被保存。'],
    ko: ['기기 음성', '자동', '이 음성 듣기', '기기의 음성을 찾는 중…', '이 기기는 브라우저에 음성을 제공하지 않아 선택할 음성이 없습니다.', '브라우저 기본 음성', '여기서 고른 음성이 평가 단어를 읽습니다. 여성/남성 선택은 자동일 때만 적용됩니다. 선택은 저장됩니다.'],
    es: ['Voz del dispositivo', 'Automática', 'Escuchar esta voz', 'Buscando las voces de este dispositivo…', 'Este dispositivo no ofrece voces al navegador, no hay ninguna que elegir.', 'Voz predeterminada del navegador', 'La voz que elijas aquí lee la palabra de la valoración; la opción mujer/hombre solo se aplica a Automática. Tu elección se guarda.'],
    de: ['Gerätestimme', 'Automatisch', 'Stimme anhören', 'Stimmen des Geräts werden gesucht…', 'Dieses Gerät meldet dem Browser keine Stimmen, es gibt nichts auszuwählen.', 'Standardstimme des Browsers', 'Die hier gewählte Stimme liest das Bewertungswort vor; die Auswahl Weiblich/Männlich gilt nur bei Automatisch. Deine Wahl wird gespeichert.'],
    fr: ['Voix de l’appareil', 'Automatique', 'Écouter cette voix', 'Recherche des voix de l’appareil…', 'Cet appareil ne fournit aucune voix au navigateur, il n’y a rien à choisir.', 'Voix par défaut du navigateur', 'La voix choisie ici lit le mot de l’évaluation ; le choix femme/homme ne s’applique qu’en Automatique. Ton choix est enregistré.'],
    it: ['Voce del dispositivo', 'Automatica', 'Ascolta questa voce', 'Cerco le voci di questo dispositivo…', 'Questo dispositivo non fornisce voci al browser, non c’è niente da scegliere.', 'Voce predefinita del browser', 'La voce scelta qui legge la parola della valutazione; la scelta donna/uomo vale solo con Automatica. La scelta viene salvata.'],
    pt: ['Voz do dispositivo', 'Automática', 'Ouvir esta voz', 'Procurando as vozes deste dispositivo…', 'Este dispositivo não informa vozes ao navegador, não há nenhuma para escolher.', 'Voz padrão do navegador', 'A voz escolhida aqui lê a palavra da avaliação; a opção feminina/masculina só vale em Automática. A escolha fica salva.'],
    hi: ['डिवाइस की आवाज़', 'स्वचालित', 'यह आवाज़ सुनें', 'डिवाइस की आवाज़ें खोजी जा रही हैं…', 'यह डिवाइस ब्राउज़र को कोई आवाज़ नहीं देता, चुनने के लिए कुछ नहीं है।', 'ब्राउज़र की डिफ़ॉल्ट आवाज़', 'यहाँ चुनी आवाज़ आकलन का शब्द पढ़ती है; स्त्री/पुरुष विकल्प सिर्फ़ स्वचालित पर लागू होता है। आपकी पसंद सहेजी जाती है।'],
    id: ['Suara perangkat', 'Otomatis', 'Dengar suara ini', 'Mencari suara di perangkat ini…', 'Perangkat ini tidak memberi tahu suara apa pun ke browser, jadi tidak ada yang bisa dipilih.', 'Suara bawaan browser', 'Suara yang dipilih di sini yang membacakan kata penilaian; pilihan perempuan/laki-laki hanya berlaku untuk Otomatis. Pilihanmu disimpan.']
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
    '  .fb-badge{animation:fbFlash .2s ease-out both}}',
    /* the device voice picker in settings: one row per voice, nothing wider than the box */
    '.fb-vlist{display:flex;flex-direction:column;gap:6px;margin:0 0 8px;max-height:44vh;overflow-y:auto;',
    '  overflow-x:hidden;overscroll-behavior:contain;-webkit-overflow-scrolling:touch}',
    '.fb-vrow{display:flex;align-items:center;gap:10px;box-sizing:border-box;width:100%;min-width:0;',
    '  min-height:52px;padding:6px 8px;border:1px solid var(--line-2);border-radius:12px;',
    '  background:var(--panel);color:var(--text);cursor:pointer;text-align:start}',
    '.fb-vrow.on{border-color:var(--accent);background:color-mix(in srgb,var(--accent) 16%,var(--panel));',
    '  box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--accent) 45%,transparent)}',
    '.fb-vmeta{display:flex;flex-direction:column;gap:2px;flex:1 1 auto;min-width:0}',
    '.fb-vname{font-size:13.5px;font-weight:650;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;',
    '  unicode-bidi:plaintext}',
    '.fb-vlang{font-size:11.5px;line-height:1.3;color:var(--muted);overflow:hidden;text-overflow:ellipsis;',
    '  white-space:nowrap;unicode-bidi:plaintext}',
    '.fb-vplay{flex:0 0 auto;display:inline-flex;align-items:center;justify-content:center;',
    '  width:44px;height:44px;padding:0;border-radius:12px;border:1px solid var(--line-2);',
    '  background:var(--panel-3);color:var(--text);font-size:17px;line-height:1;cursor:pointer}',
    '.fb-vplay:hover,.fb-vplay:focus-visible{border-color:var(--accent);color:var(--accent)}',
    'html[dir="rtl"] .fb-vname,html[dir="rtl"] .fb-vlang{text-align:right}',
    'html[dir="ltr"] .fb-vname,html[dir="ltr"] .fb-vlang{text-align:left}',
    '.fb-vempty{font-size:12.5px;line-height:1.5;color:var(--muted);padding:6px 2px}',
    '.fb-vhint{font-size:12px;line-height:1.5;color:var(--muted);margin:0 0 12px}',
    '@media (max-width:430px){.fb-vrow{min-height:54px}.fb-vlist{max-height:50vh}}'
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

     One owner of the speech queue for the whole site. The verdict word below and the
     check/mate callouts in js/audio.js both hand their text to SpeechBus, so the two
     can never cancel each other again, and a device without a voice for the language
     still says the word instead of going quiet. */

  /* which voices sound like a woman and which like a man: used only to honour the
     "female / male" choice, never to choose the language */
  var FEMALE_HINTS = /female|woman|fem\b|zira|hoda|salma|laila|layla|leila|mariam|maryam|zeina|sana|amira|lina|nour|hala|rana|dalia|samantha|karen|moira|tessa|victoria|serena|allison|susan|fiona|amelie|amélie|anna|maria|monica|paulina|helena|kyoko|yuna|tingting|meijia|sinji/i;
  var MALE_HINTS = /\bmale\b|\bman\b|david|mark|george|daniel|fred|thomas|diego|jorge|maged|majed|tarik|tarek|shakir|hamed|hamid|ahmed|mohamed|muhammad|omar|karim|hassan|ali|naayf|otoya|hattori|yuri|nils|klaus|stefan|paul|pierre|henri|luca|paolo|bruno|ricardo|felipe|hemant|ravi|damar|arif/i;
  /* a neural/premium voice sounds human; the joke voices in some browsers do not */
  var GOOD_VOICE = /natural|neural|premium|enhanced|siri|google|wavenet|studio|siri/i;
  var BAD_VOICE = /compact|espeak|novelty|whisper|zarvox|albert|bad news|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|wobble|bahh|deranged|hysterical|pipe organ|ralph|fred/i;

  function normLang(l) { return String(l || '').toLowerCase().replace(/_/g, '-'); }

  /* how one voice is named across runs: the browser's voiceURI, and for the
     browsers that leave it empty the name plus the language */
  function vkey(v) {
    if (!v) return '';
    var u = String(v.voiceURI || '');
    if (u) return u;
    return String(v.name || '') + '|' + String(v.lang || '');
  }

  /* ====================================================================== *
   *  SPEECH BUS (v97) — the one owner of speechSynthesis on the site       *
   * ====================================================================== *
     • one word at a time, in the order asked; a word already handed to the
       platform is never cancelled by another word
     • a word replaces its own tag in the queue, so a stale verdict never speaks
       after a newer one, and a check/mate callout never waits behind a third word
     • a missing voice for the language is not silence: the word goes to the
       platform's own voice, and an utterance that errors is retried once without
       a voice
     • SpeechBus.log() in the console lists every hand-off, end, error and cancel,
       so a phone that stays quiet can be diagnosed on the phone itself
     ====================================================================== */
  var SB = (function () {
    var SS = window.speechSynthesis || null;
    var UTT = window.SpeechSynthesisUtterance || null;
    var T0 = Date.now();
    var MAXLOG = 300;
    var MAXQ = 8;
    var log = [];
    var queue = [];
    var current = null;
    var seq = 0;
    var voices = [];
    var lastVoiceFor = {};        // lang -> the voice used last time for it
    var warmed = false;
    var pollTimer = null, pollTries = 0;
    var voiceSubs = [];           // the settings list redraws when the device answers
    var voiceCount = -1;

    function notifyVoices() {
      for (var i = 0; i < voiceSubs.length; i++) {
        try { voiceSubs[i](voices); } catch (e) {}
      }
    }

    function rec(ev, data) {
      var row = { ms: Date.now() - T0, ev: ev }, k;
      if (data) for (k in data) if (Object.prototype.hasOwnProperty.call(data, k)) row[k] = data[k];
      log.push(row);
      if (log.length > MAXLOG) log.shift();
      return row;
    }

    function loadVoices() {
      if (!SS || !SS.getVoices) return voices;
      try { var l = SS.getVoices() || []; if (l.length) voices = l; } catch (e) {}
      /* Chrome on Android answers with an empty list until voiceschanged fires, so
         the settings list waits on this instead of drawing an empty box once */
      if (voices.length !== voiceCount) { voiceCount = voices.length; notifyVoices(); }
      return voices;
    }

    /* the voice the player picked, found again in the list the device gives now */
    function byKey(key) {
      if (!key) return null;
      var list = loadVoices();
      for (var i = 0; i < list.length; i++) if (vkey(list[i]) === key) return list[i];
      return null;
    }

    function onVoices(fn) {
      if (typeof fn !== 'function') return;
      if (voiceSubs.indexOf(fn) === -1) voiceSubs.push(fn);
    }

    /* Chrome fills the voice list a moment after load; keep asking for a few seconds */
    function pollVoices() {
      if (pollTimer || !SS) return;
      pollTimer = setInterval(function () {
        pollTries++;
        loadVoices();
        if (voices.length || pollTries > 24) { clearInterval(pollTimer); pollTimer = null; }
      }, 250);
    }

    if (SS) {
      try {
        if (SS.addEventListener) SS.addEventListener('voiceschanged', function () {
          loadVoices(); rec('voiceschanged', { n: voices.length });
        });
      } catch (e) {}
      loadVoices();
      if (!voices.length) pollVoices();
    }

    /* anything else on the site that clears the queue is written to the log too,
       with the place it came from, so a cut-off word can be traced */
    if (SS && SS.cancel && !SS.__sbWrapped) {
      try {
        var origCancel = SS.cancel;
        SS.cancel = function () {
          var st = '';
          try { st = String((new Error().stack) || '').split('\n').slice(1, 3).join(' <- ').slice(0, 180); } catch (e) {}
          rec('cancel-call', { from: st });
          return origCancel.apply(SS, arguments);
        };
        SS.__sbWrapped = true;
      } catch (e) {}
    }

    function voiceQuality(v) {
      var n = String(v.name || '');
      var q = 0;
      if (GOOD_VOICE.test(n)) q += 4;
      if (BAD_VOICE.test(n)) q -= 9;
      if (v.localService) q += 2;
      return q;
    }

    /* the best voice this device has for the language, in the gender asked for.
       null means the device has none for this language: the platform picks its own
       voice and the word is still spoken. */
    function pick(lang, gender) {
      var list = loadVoices();
      if (!list.length) return null;
      var want = normLang(lang) || 'en-us';
      var base = want.split('-')[0];
      var exact = [], same = [], i, v, vl;
      for (i = 0; i < list.length; i++) {
        v = list[i]; vl = normLang(v.lang);
        if (!vl) continue;
        if (vl === want) exact.push(v);
        else if (vl.split('-')[0] === base) same.push(v);
      }
      var pool = exact.length ? exact : same;
      if (!pool.length) return null;
      var last = lastVoiceFor[want] || null;
      var best = null, bestScore = -1e9;
      for (i = 0; i < pool.length; i++) {
        v = pool[i];
        var fem = FEMALE_HINTS.test(v.name || '');
        var mas = MALE_HINTS.test(v.name || '');
        var gs = gender === 'female' ? (fem ? 1 : (mas ? -1 : 0)) : (mas ? 1 : (fem ? -1 : 0));
        var s = gs * 100 + voiceQuality(v) * 10 + (normLang(v.lang) === want ? 40 : 0);
        if (last && normLang(v.voiceURI) === normLang(last) && gs >= 0) s += 150;
        if (s > bestScore) { bestScore = s; best = v; }
      }
      return best;
    }

    function vol(v) { v = Number(v); if (!isFinite(v)) return 1; return v < 0 ? 0 : (v > 1 ? 1 : v); }

    function say(opts) {
      opts = opts || {};
      if (!SS || !UTT) return false;
      var text = String(opts.text == null ? '' : opts.text).replace(/\s+/g, ' ').trim();
      if (!text) return false;
      warmed = true;
      var item = {
        id: ++seq,
        text: text,
        lang: opts.lang || 'en-US',
        tag: opts.tag || 'say',
        from: opts.from || '',
        gender: opts.gender || 'male',
        voiceURI: opts.voiceURI ? String(opts.voiceURI) : null,
        volume: vol(opts.volume == null ? 1 : opts.volume),
        rate: opts.rate == null ? 1 : opts.rate,
        pitch: opts.pitch == null ? 1 : opts.pitch,
        forceDefault: false,
        tries: 0
      };
      for (var i = 0; i < queue.length; i++) {
        if (queue[i].tag === item.tag) {
          rec('replace', { tag: item.tag, dropped: queue[i].text, with: text });
          queue.splice(i, 1);
          break;
        }
      }
      if (queue.length >= MAXQ) {
        var gone = queue.shift();
        rec('drop-oldest', { tag: gone.tag, text: gone.text });
      }
      queue.push(item);
      rec('queued', { id: item.id, tag: item.tag, from: item.from, text: text, lang: item.lang, q: queue.length });
      pump();
      return true;
    }

    function pump() {
      if (current || !queue.length || !SS || !UTT) return;
      start(queue.shift());
    }

    function start(item) {
      var v = null;
      if (!item.forceDefault) {
        if (item.voiceURI) v = byKey(item.voiceURI);   // the voice the player picked
        if (!v) v = pick(item.lang, item.gender);      // automatic: best voice for the language
      }
      var u;
      try { u = new UTT(item.text); }
      catch (e) { rec('utterance-failed', { id: item.id, err: String(e) }); setTimeout(pump, 20); return; }
      if (v) {
        u.voice = v;
        u.lang = v.lang || item.lang;
        if (v.voiceURI) lastVoiceFor[normLang(item.lang)] = v.voiceURI;
      } else {
        u.lang = item.lang;            /* platform voice: silence is never the answer */
      }
      u.rate = item.rate; u.pitch = item.pitch; u.volume = item.volume;

      var entry = { item: item, u: u, done: false, guard: null, voice: v ? ((v.name || '?') + ' [' + v.lang + ']') : 'platform-default' };
      current = entry;
      u.onstart = function () {
        rec('start', { id: item.id, tag: item.tag, text: item.text, lang: u.lang, voice: entry.voice, volume: u.volume });
      };
      u.onend = function () {
        rec('end', { id: item.id, tag: item.tag, text: item.text });
        finish(entry, false, '');
      };
      u.onerror = function (ev) {
        var err = (ev && ev.error) || 'unknown';
        rec('error', { id: item.id, tag: item.tag, text: item.text, err: err });
        finish(entry, true, err);
      };
      var ms = Math.max(1800, Math.min(20000, (item.text.length * 140) / Math.max(0.5, item.rate) + 1500));
      entry.guard = setTimeout(function () {
        if (current === entry) {
          rec('watchdog', { id: item.id, tag: item.tag, text: item.text });
          finish(entry, true, 'no-end');
        }
      }, ms);

      try { if (SS.paused && SS.resume) SS.resume(); } catch (e) {}
      try {
        SS.speak(u);
        rec('handoff', { id: item.id, tag: item.tag, from: item.from, text: item.text, lang: u.lang, voice: entry.voice, volume: u.volume });
      } catch (e) {
        rec('speak-threw', { id: item.id, err: String(e) });
        finish(entry, true, 'threw');
      }
    }

    function finish(entry, failed, err) {
      if (!entry || entry.done) return;
      entry.done = true;
      if (entry.guard) { clearTimeout(entry.guard); entry.guard = null; }
      if (current === entry) current = null;
      var item = entry.item;
      /* a voice that is listed but cannot be used is common on phones: one more
         try, this time with the platform's own voice. A cancelled word is not retried. */
      if (failed && item.tries < 1 && err !== 'interrupted' && err !== 'canceled') {
        item.tries++;
        item.forceDefault = true;
        queue.unshift(item);
        rec('retry-default-voice', { id: item.id, text: item.text, lang: item.lang, why: err });
      }
      setTimeout(pump, 30);
    }

    function cancelCurrent(reason) {
      var e = current;
      if (!e) return;
      current = null;
      e.done = true;
      if (e.guard) { clearTimeout(e.guard); e.guard = null; }
      try { if (SS.cancel) SS.cancel(); } catch (err) {}
      rec('cancel', { id: e.item.id, tag: e.item.tag, text: e.item.text, reason: reason });
    }

    /* stop(reason) stops everything; stop(reason, tag) only the words from one
       engine, so switching one voice off never silences the other */
    function stop(reason, tag) {
      var tags = tag == null ? null : (Object.prototype.toString.call(tag) === '[object Array]' ? tag : [tag]);
      if (tags) {
        var keep = [], i;
        for (i = 0; i < queue.length; i++) if (tags.indexOf(queue[i].tag) === -1) keep.push(queue[i]);
        queue = keep;
        if (current && tags.indexOf(current.item.tag) > -1) cancelCurrent(reason || 'stop');
        rec('stop-tag', { reason: reason || 'stop', tags: tags.join(','), q: queue.length });
      } else {
        queue.length = 0;
        if (current) cancelCurrent(reason || 'stop');
        else {
          try { if (SS && SS.cancel) SS.cancel(); } catch (e) {}
          rec('clear', { reason: reason || 'stop' });
        }
      }
      setTimeout(pump, 40);
    }

    /* Chrome on a phone only lets a page speak after a real touch: one silent word
       on the first touch opens that door for every word after it */
    function warm() {
      if (warmed || !SS || !UTT) return;
      warmed = true;
      try {
        var u = new UTT(' ');
        u.volume = 0;
        u.lang = wantLang();
        SS.speak(u);
        rec('warm', { lang: u.lang });
      } catch (e) {}
    }
    if (window.addEventListener) {
      ['pointerdown', 'touchstart', 'keydown'].forEach(function (ev) {
        window.addEventListener(ev, warm, { passive: true, capture: true });
      });
    }
    if (document.addEventListener) {
      document.addEventListener('visibilitychange', function () {
        if (document.hidden) stop('hidden');
      }, false);
    }

    return {
      available: !!(SS && UTT),
      say: say,
      stop: stop,
      voices: loadVoices,
      pick: pick,
      byKey: byKey,
      /* true while the bus is still waiting for the device to answer with its list */
      polling: function () { return !!pollTimer; },
      onVoices: onVoices,
      state: function () { return { speaking: !!current, queued: queue.length, voices: voices.length, lang: wantLang(), warmed: warmed }; },
      log: function () { return log.slice(); },
      clearLog: function () { log.length = 0; }
    };
  })();
  window.SpeechBus = SB;

  /* the language the verdict is read in: Arabic stays Arabic, and Egyptian Arabic
     asks for ar-EG first, then ar-SA, then any Arabic voice */
  function wantLang() {
    var l = lang();
    if (l === 'eg') return 'ar-eg';
    if (l === 'ar') return 'ar';
    return normLang(l) || 'en-us';
  }
  function baseLang() { return wantLang().split('-')[0]; }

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
  function profileFor(code) {
    var b = String(code || '').split('-')[0].toLowerCase();
    return PROFILE[b] || PROFILE.en;
  }
  function voiceProfile(gender) {
    var p = profileFor(baseLang());
    var rate = p.rate + (gender === 'female' ? 0.02 : -0.02);
    var pitch = p.pitch + (gender === 'female' ? 0.16 : -0.14);
    return {
      rate: Math.max(0.6, Math.min(1.3, rate)),
      pitch: Math.max(0.4, Math.min(1.8, pitch))
    };
  }

  /* the voice picked in settings, if the device still has it. A voice that has
     gone away is dropped quietly, so the site falls back to «تلقائي» instead of
     going quiet on a phone whose voices changed. */
  function chosenVoice() {
    if (!state.voiceURI) return null;
    var list = null;
    try { list = SB.voices() || []; } catch (e) {}
    if (!list || !list.length) return null;      // the list has not arrived yet: keep the choice
    var v = null;
    try { v = SB.byKey(state.voiceURI); } catch (e) {}
    if (v) return v;
    state.voiceURI = null;
    save();
    return null;
  }

  /* how a word is read: the picked voice when there is one, otherwise the
     automatic pick for the language and the gender asked for. A picked voice is
     used as it sounds, so the gender pitch shift is left out of it. */
  function speechOpts(gender) {
    var v = chosenVoice();
    if (v) {
      return {
        voiceURI: vkey(v), gender: gender, volume: voiceVol(),
        rate: profileFor(v.lang).rate, pitch: 1, lang: v.lang || wantLang()
      };
    }
    var p = voiceProfile(gender);
    return { voiceURI: null, gender: gender, volume: voiceVol(), rate: p.rate, pitch: p.pitch, lang: wantLang() };
  }

  var lastSay = { text: '', at: 0 };

  /* the verdict word, through the bus. Everything about the queue, the voice and
     the fallback lives in SpeechBus above; this only decides which word and how. */
  function speak(text) {
    if (!enabled()) return;
    var mode = voiceMode();
    if (mode === 'off') return;
    if (!SB.available) return;

    var clean = String(text).replace(/[!！.。?？]/g, '').trim();
    if (!clean) return;

    var nowMs = Date.now();
    if (clean === lastSay.text && nowMs - lastSay.at < 1800) return;   // the same word twice in a row
    lastSay = { text: clean, at: nowMs };

    var gender = mode;
    if (mode === 'mix') {
      mixNext = (mixNext === 'female') ? 'male' : 'female';
      gender = mixNext;
    }
    var o = speechOpts(gender);
    SB.say({
      text: clean, lang: o.lang, tag: 'verdict', from: 'feedback', voiceURI: o.voiceURI,
      gender: o.gender, volume: o.volume, rate: o.rate, pitch: o.pitch
    });
  }

  function stopSpeaking() {
    SB.stop('verdict-off', 'verdict');
  }

  /* the «say a word now» button in settings: the verdict word and then the check
     callout, so both engines' words are heard without playing a game */
  var sayStateEl = null;
  function sayStatus() {
    var st = SPEAKTEST[lang()] || SPEAKTEST.eg;
    if (!SB.available) return st[3];
    var picked = chosenVoice();
    var v = picked || SB.pick(wantLang(), voiceMode() === 'female' ? 'female' : 'male');
    if (v) {
      /* the language code is the useful part: ar-EG here means a real Arabic voice
         was found, and the note below means the browser voice is doing the reading */
      if (sayStateEl) sayStateEl.title = (v.name || '') + ' [' + v.lang + ']';
      return st[1] + ' ' + (picked && v.name ? v.name + ' · ' : '') + (v.lang || wantLang());
    }
    if (sayStateEl) sayStateEl.title = '';
    return st[2];
  }
  function paintSay() { if (sayStateEl) sayStateEl.textContent = sayStatus(); }

  function sayTest() {
    var w = words();
    var gender = voiceMode() === 'female' ? 'female' : 'male';
    var o = speechOpts(gender);
    var said = SB.say({
      text: String(w.excellent || 'Excellent').replace(/[!！.。?？]/g, '').trim(),
      lang: o.lang, tag: 'test', from: 'settings', voiceURI: o.voiceURI,
      gender: o.gender, volume: o.volume, rate: o.rate, pitch: o.pitch
    });
    paintSay();
    setTimeout(function () {
      try { if (window.Sound && Sound.say) Sound.say('check'); } catch (e) {}
      paintSay();
    }, 1100);
    return said;
  }

  /* ---------- the device voices, listed in settings ----------
     One row per voice the device reports, Arabic first, each with its own listen
     button. The row is the choice and the button only plays, so picking a voice
     never depends on hearing it first. Every preview goes through SpeechBus with
     its own tag, so it queues behind a word already being said and never cuts one
     off. */
  var vlistEl = null, vwaitTimer = null, vwaitFrom = 0, vrendering = false;

  function pickerText() { return PICKER[lang()] || PICKER.eg; }

  /* the device list, Arabic first, then the rest by language and name. Voices that
     only differ in an id but look the same to a person are shown once. */
  function voiceRows() {
    var list = [];
    try { list = SB.voices() || []; } catch (e) { list = []; }
    var seen = {}, out = [], i, v, k;
    for (i = 0; i < list.length; i++) {
      v = list[i];
      if (!v || !v.name) continue;
      k = normLang(v.name) + '|' + normLang(v.lang);
      if (seen[k]) continue;
      seen[k] = 1;
      out.push(v);
    }
    function isAr(x) { return /^ar(\b|-)/.test(normLang(x.lang)); }
    out.sort(function (a, b) {
      var aa = isAr(a) ? 0 : 1, bb = isAr(b) ? 0 : 1;
      if (aa !== bb) return aa - bb;
      var al = normLang(a.lang), bl = normLang(b.lang);
      if (al !== bl) return al < bl ? -1 : 1;
      var an = String(a.name), bn = String(b.name);
      return an < bn ? -1 : (an > bn ? 1 : 0);
    });
    return out;
  }

  function rowHtml(key, name, sub, on) {
    return '<div class="fb-vrow' + (on ? ' on' : '') + '" role="radio" aria-checked="' + (on ? 'true' : 'false') +
      '" tabindex="0" data-vk="' + escAttr(key) + '">' +
      '<span class="fb-vmeta"><span class="fb-vname">' + escHtml(name) + '</span>' +
      (sub ? '<span class="fb-vlang">' + escHtml(sub) + '</span>' : '') + '</span>' +
      '<button class="fb-vplay" type="button" data-play="1" aria-label="' + escAttr(pickerText()[2]) + '">🔊</button>' +
      '</div>';
  }

  function escHtml(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function escAttr(s) { return escHtml(s); }

  function renderVoiceList() {
    var box = vlistEl;
    if (!box || !document.contains(box) || vrendering) return;
    vrendering = true;
    try {
      var pk = pickerText();
      var st = SPEAKTEST[lang()] || SPEAKTEST.eg;
      var rows = voiceRows();
      var auto = SB.pick(wantLang(), voiceMode() === 'female' ? 'female' : 'male');
      var autoSub = auto ? ((auto.name || '') + ' · ' + (auto.lang || '')) : pk[5];
      var html = rowHtml('', pk[1], autoSub, !state.voiceURI);
      for (var i = 0; i < rows.length; i++) {
        var v = rows[i];
        var k = vkey(v);
        html += rowHtml(k, v.name, v.lang || '', !!state.voiceURI && k === state.voiceURI);
      }
      if (rows.length) vwaitFrom = 0;
      else {
        var msg;
        if (!SB.available) msg = st[3];
        else {
          /* a phone answers with its voices within a moment; give it a few seconds
             of «looking» before saying the device lists none, and keep looking
             after that too, so a late answer still fills the list */
          if (!vwaitFrom) vwaitFrom = Date.now();
          msg = (Date.now() - vwaitFrom < 4000) ? pk[3] : pk[4];
          scheduleEmptyCheck();
        }
        html += '<div class="fb-vempty">' + escHtml(msg) + '</div>';
      }
      box.innerHTML = html;
    } finally {
      vrendering = false;
    }
  }

  /* the phone fills the list a moment after the page: look again shortly while the
     list is empty, so the box never stays empty and a late answer is still used */
  function scheduleEmptyCheck() {
    if (vwaitTimer) return;
    vwaitTimer = setTimeout(function () { vwaitTimer = null; renderVoiceList(); }, 700);
  }

  /* a preview of one voice: the verdict word, in that voice, through the bus */
  function previewVoice(v) {
    if (!SB.available) { paintSay(); return false; }
    var w = words();
    var text = String(w.excellent || 'Excellent').replace(/[!！.。?？]/g, '').trim();
    var langCode = (v && v.lang) || wantLang();
    var gender = 'male';
    if (v) {
      var n = String(v.name || '');
      if (FEMALE_HINTS.test(n)) gender = 'female';
      else if (MALE_HINTS.test(n)) gender = 'male';
    } else if (voiceMode() === 'female') gender = 'female';
    return SB.say({
      text: text, lang: langCode, tag: 'preview', from: 'settings',
      voiceURI: v ? vkey(v) : null, gender: gender, volume: voiceVol(),
      rate: profileFor(langCode).rate, pitch: 1
    });
  }

  /* picking a voice: saved at once, and it turns the verdict voice back on if it
     was off, because a voice is only worth picking to hear it in the game */
  function selectVoice(key) {
    state.voiceURI = key || null;
    if (state.voiceURI && voiceMode() === 'off') state.voice = 'female';
    save();
    syncVoiceChips();
    renderVoiceList();
    paintSay();
    try { if (window.Sound) Sound.click(); } catch (e) {}
    try { if (window.App && App.toast && window.I18N) App.toast(I18N.t('common.saved')); } catch (e) {}
  }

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
    var st = SPEAKTEST[lang()] || SPEAKTEST.eg;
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
      '  <div class="set-lab" style="margin:0 0 6px">' + escHtml(pickerText()[0]) + '</div>' +
      '  <div class="fb-vlist" id="fbVoiceList" role="radiogroup" aria-label="' + escAttr(pickerText()[0]) + '"></div>' +
      '  <div class="fb-vhint" id="fbVoiceHint">' + escHtml(pickerText()[6]) + '</div>' +
      '  <div style="display:flex;align-items:center;gap:10px;margin:0 0 10px">' +
      '    <span style="flex:1;font-size:13px;color:var(--muted)">' + (window.I18N ? I18N.t('settings.voiceVolume') : 'Verdict volume') + '</span>' +
      '    <input type="range" id="fbVol" min="0" max="100" step="5" value="' + Math.round(voiceVol() * 100) + '">' +
      '  </div>' +
      '  <div style="margin:0 0 10px">' +
      '    <button class="btn" id="fbSay" type="button">🔊 ' + st[0] + '</button>' +
      '    <div id="fbSayState" style="margin-top:6px;font-size:12px;line-height:1.45;color:var(--muted)"></div>' +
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
      paintSay();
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
        paintSay();
        if (voiceMode() !== 'off') speak(words().excellent);
      });
    }
    var sayBtn = group.querySelector('#fbSay');
    sayStateEl = group.querySelector('#fbSayState');
    if (sayBtn) sayBtn.addEventListener('click', function () {
      try { if (window.Sound) Sound.click(); } catch (e) {}
      sayTest();
    });
    paintSay();
    setTimeout(paintSay, 1500);   // the voice list often arrives after the page

    var vrow = group.querySelector('#fbVoiceRow');
    if (vrow) {
      vrow.querySelectorAll('.chip').forEach(function (b) {
        b.addEventListener('click', function () {
          state.voice = VOICES.indexOf(b.dataset.v) > -1 ? b.dataset.v : 'female';
          /* a voice picked by name belongs to the automatic choice: asking for a
             female or male voice again puts the choice back in the browser's hands */
          state.voiceURI = null;
          save();
          vrow.querySelectorAll('.chip').forEach(function (x) { x.classList.toggle('on', x === b); });
          renderVoiceList();
          try { if (window.Sound) Sound.click(); } catch (e) {}
          if (state.voice === 'off') stopSpeaking();
          else speak(words().excellent);   // a quick preview of the chosen voice
          paintSay();
        });
      });
    }

    vlistEl = group.querySelector('#fbVoiceList');
    vwaitFrom = 0;
    if (vlistEl) {
      vlistEl.addEventListener('click', function (e) {
        var row = e.target && e.target.closest ? e.target.closest('.fb-vrow') : null;
        if (!row || !vlistEl.contains(row)) return;
        var play = e.target.closest('.fb-vplay');
        if (play) {
          e.preventDefault();
          e.stopPropagation();
          previewVoice(SB.byKey(row.dataset.vk || '') || null);
          return;
        }
        selectVoice(row.dataset.vk || '');
      });
      vlistEl.addEventListener('keydown', function (e) {
        var row = e.target && e.target.closest ? e.target.closest('.fb-vrow') : null;
        if (!row) return;
        if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') {
          e.preventDefault();
          selectVoice(row.dataset.vk || '');
        }
      });
      renderVoiceList();
    }
  }

  /* the four chips above the list, kept in step with the saved choice */
  function syncVoiceChips() {
    var row = document.getElementById('fbVoiceRow');
    if (!row) return;
    row.querySelectorAll('.chip').forEach(function (x) {
      x.classList.toggle('on', x.dataset.v === voiceMode());
    });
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
    /* the device answers with its voice list a moment after the page, and again
       when it changes: the settings list and the voice note follow it */
    try { SB.onVoices(function () { renderVoiceList(); paintSay(); }); } catch (e) {}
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
    voiceURI: function () { return state.voiceURI || ''; },
    setVoiceURI: function (k) { state.voiceURI = k ? String(k) : null; save(); },
    chosenVoice: chosenVoice,
    previewVoice: previewVoice,
    speakWord: speak,
    sayTest: sayTest,
    bus: function () { return window.SpeechBus; },
    clear: clearAll
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
