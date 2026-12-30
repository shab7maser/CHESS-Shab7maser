/* Friend-match extras: pre-match countdown, in-match chat (quick phrases,
   emoji reactions, free text), pause for both sides, rematch request, match
   link, draw suggestion, and an alert sound when the tab is not focused.

   Everything runs over the PeerJS connection js/play.js already opens, using
   Play.netSend plus one early hook in the incoming-data handler.

   Wire protocol (all types start with "cm-" so they never collide):
     cm-sync         host -> friend, {d}: start the countdown d ms from now
     cm-chat         {k: quick|emoji|text, v: text, n: sender name}
     cm-pause        {n}: the game is paused for both sides
     cm-resume       {}: the game runs again
     cm-rematch-req  {n}: asks for a rematch
     cm-rematch-ok   {}: accepted, both sides reset and count down again
     cm-rematch-no   {}: declined
   The old "rematch" type from play.js is treated as a request, not a restart. */
(function () {
  'use strict';

  /* ---------- 16 languages, kept here on purpose ---------- */
  var T = {
    ar: {
      title: 'الدردشة', ph: 'اكتب رسالة', send: 'إرسال', close: 'إغلاق',
      q1: 'حركة جيدة!', q2: 'انتظر قليلًا', q3: 'مبروك!', q4: 'مباراة ممتعة',
      pause: 'إيقاف مؤقت', resume: 'متابعة',
      pausedBy: 'متوقفة مؤقتًا · {n}', pausedMe: 'أوقفت المباراة مؤقتًا',
      pauseHint: 'الساعة متوقفة للطرفين',
      preReady: 'استعد', preVs: 'تلعب ضد {n}', go: 'هيا نبدأ!',
      rematch: 'ماتش تاني', rematchAsk: '{n} يريد مباراة جديدة',
      drawAsk: 'تعادل — مباراة جديدة؟',
      accept: 'قبول', decline: 'رفض',
      reqSent: 'أُرسل طلب مباراة جديدة', declinedMsg: 'رُفض طلب المباراة الجديدة',
      copyLink: 'انسخ لينك المباراة', copied: 'تم نسخ اللينك',
      copyResult: 'انسخ النتيجة', resultCopied: 'تم نسخ النتيجة',
      saveImage: 'صورة للنتيجة', imageReady: 'الصورة جاهزة',
      friendsTitle: 'الأصحاب', friendsEmpty: 'لسه مفيش ماتشات مع أصحابك. أول ماتش مع صاحبك هيتسجل هنا.', allTab: 'الكل', won: 'كسبت', lost: 'خسرت', drew: 'تعادل', noMatches: 'مفيش ماتشات مع الصاحب ده', matchesN: '{n} ماتش',
      waitingFriend: 'بانتظار صاحبك…'
    },
    eg: {
      title: 'الشات', ph: 'اكتب رسالة', send: 'ابعت', close: 'اقفل',
      q1: 'كويس!', q2: 'استنى', q3: 'مبروك!', q4: 'لعبة حلوة',
      pause: 'وقفة', resume: 'كمّل',
      pausedBy: 'واقفة · {n}', pausedMe: 'وقفت الماتش',
      pauseHint: 'الساعة واقفة على الطرفين',
      preReady: 'استعد', preVs: 'بتلعب ضد {n}', go: 'يلا بينا!',
      rematch: 'ماتش تاني', rematchAsk: '{n} عايز ماتش تاني',
      drawAsk: 'تعادل — نعمل ماتش جديد؟',
      accept: 'موافق', decline: 'لأ',
      reqSent: 'بعتنا طلب ماتش جديد', declinedMsg: 'طلب الماتش الجديد اترفض',
      copyLink: 'انسخ لينك الماتش', copied: 'اللينك اتنسخ',
      copyResult: 'انسخ النتيجة', resultCopied: 'النتيجة اتنسخت',
      saveImage: 'صورة للنتيجة', imageReady: 'الصورة جاهزة',
      friendsTitle: 'الأصحاب', friendsEmpty: 'لسه مفيش ماتشات مع أصحابك. أول ماتش مع صاحبك هيتسجل هنا.', allTab: 'الكل', won: 'كسبت', lost: 'خسرت', drew: 'تعادل', noMatches: 'مفيش ماتشات مع الصاحب ده', matchesN: '{n} ماتش',
      waitingFriend: 'مستنيين صاحبك…'
    },
    'en-US': {
      title: 'Chat', ph: 'Type a message', send: 'Send', close: 'Close',
      q1: 'Nice move!', q2: 'Wait a sec', q3: 'Congrats!', q4: 'Good game',
      pause: 'Pause', resume: 'Resume',
      pausedBy: 'Paused · {n}', pausedMe: 'You paused the game',
      pauseHint: 'The clock is stopped for both of you',
      preReady: 'Get ready', preVs: 'You are playing {n}', go: "Let's go!",
      rematch: 'Rematch', rematchAsk: '{n} wants a rematch',
      drawAsk: 'A draw - rematch?',
      accept: 'Accept', decline: 'Decline',
      reqSent: 'Rematch request sent', declinedMsg: 'Rematch declined',
      copyLink: 'Copy match link', copied: 'Link copied',
      copyResult: 'Copy result', resultCopied: 'Result copied',
      saveImage: 'Result image', imageReady: 'Image saved',
      friendsTitle: 'Friends', friendsEmpty: 'No games with friends yet. Your first game with a friend lands here.', allTab: 'All', won: 'Won', lost: 'Lost', drew: 'Draw', noMatches: 'No games with this friend yet', matchesN: '{n} games',
      waitingFriend: 'Waiting for your friend…'
    },
    'en-GB': {
      title: 'Chat', ph: 'Type a message', send: 'Send', close: 'Close',
      q1: 'Nice move!', q2: 'Wait a sec', q3: 'Congrats!', q4: 'Good game',
      pause: 'Pause', resume: 'Resume',
      pausedBy: 'Paused · {n}', pausedMe: 'You paused the game',
      pauseHint: 'The clock is stopped for both of you',
      preReady: 'Get ready', preVs: 'You are playing {n}', go: "Let's go!",
      rematch: 'Rematch', rematchAsk: '{n} wants a rematch',
      drawAsk: 'A draw - rematch?',
      accept: 'Accept', decline: 'Decline',
      reqSent: 'Rematch request sent', declinedMsg: 'Rematch declined',
      copyLink: 'Copy match link', copied: 'Link copied',
      copyResult: 'Copy result', resultCopied: 'Result copied',
      saveImage: 'Result image', imageReady: 'Image saved',
      friendsTitle: 'Friends', friendsEmpty: 'No games with friends yet. Your first game with a friend lands here.', allTab: 'All', won: 'Won', lost: 'Lost', drew: 'Draw', noMatches: 'No games with this friend yet', matchesN: '{n} games',
      waitingFriend: 'Waiting for your friend…'
    },
    ru: {
      title: 'Чат', ph: 'Напишите сообщение', send: 'Отправить', close: 'Закрыть',
      q1: 'Хороший ход!', q2: 'Секунду', q3: 'Поздравляю!', q4: 'Хорошая партия',
      pause: 'Пауза', resume: 'Продолжить',
      pausedBy: 'Пауза · {n}', pausedMe: 'Вы поставили игру на паузу',
      pauseHint: 'Часы остановлены у обоих',
      preReady: 'Приготовьтесь', preVs: 'Вы играете против {n}', go: 'Поехали!',
      rematch: 'Новая партия', rematchAsk: '{n} хочет новую партию',
      drawAsk: 'Ничья — новая партия?',
      accept: 'Принять', decline: 'Отклонить',
      reqSent: 'Запрос на новую партию отправлен', declinedMsg: 'Запрос отклонён',
      copyLink: 'Скопировать ссылку на партию', copied: 'Ссылка скопирована',
      copyResult: 'Скопировать результат', resultCopied: 'Результат скопирован',
      saveImage: 'Картинка результата', imageReady: 'Картинка сохранена',
      friendsTitle: 'Друзья', friendsEmpty: 'Пока нет партий с друзьями. Первая партия появится здесь.', allTab: 'Все', won: 'Победа', lost: 'Поражение', drew: 'Ничья', noMatches: 'С этим другом партий пока нет', matchesN: 'Партий: {n}',
      waitingFriend: 'Ждём вашего друга…'
    },
    tr: {
      title: 'Sohbet', ph: 'Bir mesaj yazın', send: 'Gönder', close: 'Kapat',
      q1: 'Güzel hamle!', q2: 'Bir saniye', q3: 'Tebrikler!', q4: 'İyi oyun',
      pause: 'Duraklat', resume: 'Devam et',
      pausedBy: 'Duraklatıldı · {n}', pausedMe: 'Oyunu duraklattınız',
      pauseHint: 'Saat ikiniz için de durdu',
      preReady: 'Hazır ol', preVs: '{n} ile oynuyorsun', go: 'Başlıyoruz!',
      rematch: 'Yeni maç', rematchAsk: '{n} yeni maç istiyor',
      drawAsk: 'Berabere - yeni maç?',
      accept: 'Kabul et', decline: 'Reddet',
      reqSent: 'Yeni maç isteği gönderildi', declinedMsg: 'Yeni maç isteği reddedildi',
      copyLink: 'Maç bağlantısını kopyala', copied: 'Bağlantı kopyalandı',
      copyResult: 'Sonucu kopyala', resultCopied: 'Sonuç kopyalandı',
      saveImage: 'Sonuç görseli', imageReady: 'Görsel kaydedildi',
      friendsTitle: 'Arkadaşlar', friendsEmpty: 'Henüz arkadaşlarla maç yok. İlk maçın burada görünecek.', allTab: 'Tümü', won: 'Kazandın', lost: 'Kaybettin', drew: 'Berabere', noMatches: 'Bu arkadaşla henüz maç yok', matchesN: '{n} maç',
      waitingFriend: 'Arkadaşın bekleniyor…'
    },
    ja: {
      title: 'チャット', ph: 'メッセージを入力', send: '送信', close: '閉じる',
      q1: 'いい手！', q2: 'ちょっと待って', q3: 'おめでとう！', q4: 'いい勝負',
      pause: '一時停止', resume: '再開',
      pausedBy: '一時停止 · {n}', pausedMe: 'あなたがゲームを止めました',
      pauseHint: '時計は両者とも止まっています',
      preReady: '準備して', preVs: '{n} と対戦中', go: 'スタート！',
      rematch: 'もう一局', rematchAsk: '{n} がもう一局を希望しています',
      drawAsk: '引き分け — もう一局？',
      accept: '承認', decline: '拒否',
      reqSent: 'もう一局のリクエストを送りました', declinedMsg: 'リクエストは断られました',
      copyLink: '対局リンクをコピー', copied: 'リンクをコピーしました',
      copyResult: '結果をコピー', resultCopied: '結果をコピーしました',
      saveImage: '結果の画像', imageReady: '画像を保存しました',
      friendsTitle: '友だち', friendsEmpty: 'まだ友だちとの対局はありません。最初の一局がここに記録されます。', allTab: 'すべて', won: '勝ち', lost: '負け', drew: '引き分け', noMatches: 'この相手との対局はまだありません', matchesN: '{n}局',
      waitingFriend: '相手を待っています…'
    },
    zh: {
      title: '聊天', ph: '输入消息', send: '发送', close: '关闭',
      q1: '好棋！', q2: '等一下', q3: '恭喜！', q4: '好局',
      pause: '暂停', resume: '继续',
      pausedBy: '已暂停 · {n}', pausedMe: '你暂停了棋局',
      pauseHint: '双方计时都已停止',
      preReady: '准备', preVs: '你正在和 {n} 对局', go: '开始吧！',
      rematch: '再来一局', rematchAsk: '{n} 想再来一局',
      drawAsk: '和棋 — 再来一局？',
      accept: '接受', decline: '拒绝',
      reqSent: '已发送再来一局的请求', declinedMsg: '对方拒绝了',
      copyLink: '复制对局链接', copied: '链接已复制',
      copyResult: '复制结果', resultCopied: '结果已复制',
      saveImage: '结果图片', imageReady: '图片已保存',
      friendsTitle: '朋友', friendsEmpty: '还没有和朋友的棋局。第一局会记录在这里。', allTab: '全部', won: '胜', lost: '负', drew: '和棋', noMatches: '还没有和这位朋友的对局', matchesN: '{n} 局',
      waitingFriend: '正在等待对方…'
    },
    ko: {
      title: '채팅', ph: '메시지 입력', send: '보내기', close: '닫기',
      q1: '좋은 수!', q2: '잠깐만', q3: '축하해!', q4: '좋은 경기였어',
      pause: '일시정지', resume: '계속',
      pausedBy: '일시정지 · {n}', pausedMe: '당신이 대국을 멈췄습니다',
      pauseHint: '양쪽 시계가 모두 멈췄습니다',
      preReady: '준비하세요', preVs: '{n} 님과 대국 중', go: '시작!',
      rematch: '재대국', rematchAsk: '{n} 님이 재대국을 원합니다',
      drawAsk: '무승부 — 재대국?',
      accept: '수락', decline: '거절',
      reqSent: '재대국 요청을 보냈습니다', declinedMsg: '재대국 요청이 거절되었습니다',
      copyLink: '대국 링크 복사', copied: '링크를 복사했습니다',
      copyResult: '결과 복사', resultCopied: '결과를 복사했습니다',
      saveImage: '결과 이미지', imageReady: '이미지를 저장했습니다',
      friendsTitle: '친구', friendsEmpty: '아직 친구와의 대국이 없습니다. 첫 대국이 여기에 기록됩니다.', allTab: '전체', won: '승리', lost: '패배', drew: '무승부', noMatches: '이 친구와의 대국이 아직 없습니다', matchesN: '{n}국',
      waitingFriend: '상대를 기다리는 중…'
    },
    es: {
      title: 'Chat', ph: 'Escribe un mensaje', send: 'Enviar', close: 'Cerrar',
      q1: '¡Buena jugada!', q2: 'Un momento', q3: '¡Felicidades!', q4: 'Buena partida',
      pause: 'Pausar', resume: 'Continuar',
      pausedBy: 'En pausa · {n}', pausedMe: 'Has pausado la partida',
      pauseHint: 'El reloj está parado para los dos',
      preReady: 'Prepárate', preVs: 'Juegas contra {n}', go: '¡Vamos!',
      rematch: 'Revancha', rematchAsk: '{n} quiere la revancha',
      drawAsk: 'Tablas: ¿revancha?',
      accept: 'Aceptar', decline: 'Rechazar',
      reqSent: 'Solicitud de revancha enviada', declinedMsg: 'Revancha rechazada',
      copyLink: 'Copiar enlace de la partida', copied: 'Enlace copiado',
      copyResult: 'Copiar resultado', resultCopied: 'Resultado copiado',
      saveImage: 'Imagen del resultado', imageReady: 'Imagen guardada',
      friendsTitle: 'Amigos', friendsEmpty: 'Aún no hay partidas con amigos. La primera aparecerá aquí.', allTab: 'Todo', won: 'Ganaste', lost: 'Perdiste', drew: 'Tablas', noMatches: 'Aún no hay partidas con este amigo', matchesN: '{n} partidas',
      waitingFriend: 'Esperando a tu amigo…'
    },
    de: {
      title: 'Chat', ph: 'Nachricht schreiben', send: 'Senden', close: 'Schließen',
      q1: 'Guter Zug!', q2: 'Einen Moment', q3: 'Glückwunsch!', q4: 'Gutes Spiel',
      pause: 'Pause', resume: 'Weiter',
      pausedBy: 'Pausiert · {n}', pausedMe: 'Du hast das Spiel pausiert',
      pauseHint: 'Die Uhr steht für beide',
      preReady: 'Mach dich bereit', preVs: 'Du spielst gegen {n}', go: 'Los geht\u2019s!',
      rematch: 'Revanche', rematchAsk: '{n} möchte eine Revanche',
      drawAsk: 'Remis - Revanche?',
      accept: 'Annehmen', decline: 'Ablehnen',
      reqSent: 'Revanche-Anfrage gesendet', declinedMsg: 'Revanche abgelehnt',
      copyLink: 'Partie-Link kopieren', copied: 'Link kopiert',
      copyResult: 'Ergebnis kopieren', resultCopied: 'Ergebnis kopiert',
      saveImage: 'Ergebnisbild', imageReady: 'Bild gespeichert',
      friendsTitle: 'Freunde', friendsEmpty: 'Noch keine Partien mit Freunden. Die erste erscheint hier.', allTab: 'Alle', won: 'Gewonnen', lost: 'Verloren', drew: 'Remis', noMatches: 'Noch keine Partien mit diesem Freund', matchesN: '{n} Partien',
      waitingFriend: 'Warte auf deinen Freund…'
    },
    fr: {
      title: 'Discussion', ph: 'Écris un message', send: 'Envoyer', close: 'Fermer',
      q1: 'Joli coup !', q2: 'Un instant', q3: 'Bravo !', q4: 'Belle partie',
      pause: 'Pause', resume: 'Reprendre',
      pausedBy: 'En pause · {n}', pausedMe: 'Tu as mis la partie en pause',
      pauseHint: 'L\u2019horloge est arrêtée pour vous deux',
      preReady: 'Prépare-toi', preVs: 'Tu joues contre {n}', go: 'C\u2019est parti !',
      rematch: 'Revanche', rematchAsk: '{n} veut une revanche',
      drawAsk: 'Nulle - une revanche ?',
      accept: 'Accepter', decline: 'Refuser',
      reqSent: 'Demande de revanche envoyée', declinedMsg: 'Revanche refusée',
      copyLink: 'Copier le lien de la partie', copied: 'Lien copié',
      copyResult: 'Copier le résultat', resultCopied: 'Résultat copié',
      saveImage: 'Image du résultat', imageReady: 'Image enregistrée',
      friendsTitle: 'Amis', friendsEmpty: 'Pas encore de parties entre amis. La première apparaîtra ici.', allTab: 'Tout', won: 'Gagné', lost: 'Perdu', drew: 'Nulle', noMatches: 'Pas encore de partie avec cet ami', matchesN: '{n} parties',
      waitingFriend: 'En attente de ton ami…'
    },
    it: {
      title: 'Chat', ph: 'Scrivi un messaggio', send: 'Invia', close: 'Chiudi',
      q1: 'Bella mossa!', q2: 'Un attimo', q3: 'Complimenti!', q4: 'Bella partita',
      pause: 'Pausa', resume: 'Riprendi',
      pausedBy: 'In pausa · {n}', pausedMe: 'Hai messo in pausa la partita',
      pauseHint: 'L\u2019orologio è fermo per entrambi',
      preReady: 'Preparati', preVs: 'Stai giocando contro {n}', go: 'Si parte!',
      rematch: 'Rivincita', rematchAsk: '{n} vuole la rivincita',
      drawAsk: 'Patta - rivincita?',
      accept: 'Accetta', decline: 'Rifiuta',
      reqSent: 'Richiesta di rivincita inviata', declinedMsg: 'Rivincita rifiutata',
      copyLink: 'Copia il link della partita', copied: 'Link copiato',
      copyResult: 'Copia il risultato', resultCopied: 'Risultato copiato',
      saveImage: 'Immagine del risultato', imageReady: 'Immagine salvata',
      friendsTitle: 'Amici', friendsEmpty: 'Ancora nessuna partita con amici. La prima apparirà qui.', allTab: 'Tutti', won: 'Vinto', lost: 'Perso', drew: 'Patta', noMatches: 'Ancora nessuna partita con questo amico', matchesN: '{n} partite',
      waitingFriend: 'In attesa del tuo amico…'
    },
    pt: {
      title: 'Conversa', ph: 'Escreve uma mensagem', send: 'Enviar', close: 'Fechar',
      q1: 'Boa jogada!', q2: 'Um momento', q3: 'Parabéns!', q4: 'Bom jogo',
      pause: 'Pausar', resume: 'Continuar',
      pausedBy: 'Em pausa · {n}', pausedMe: 'Pausaste a partida',
      pauseHint: 'O relógio está parado para os dois',
      preReady: 'Prepara-te', preVs: 'Estás a jogar contra {n}', go: 'Vamos!',
      rematch: 'Revanche', rematchAsk: '{n} quer a revanche',
      drawAsk: 'Empate - revanche?',
      accept: 'Aceitar', decline: 'Recusar',
      reqSent: 'Pedido de revanche enviado', declinedMsg: 'Revanche recusada',
      copyLink: 'Copiar link da partida', copied: 'Link copiado',
      copyResult: 'Copiar resultado', resultCopied: 'Resultado copiado',
      saveImage: 'Imagem do resultado', imageReady: 'Imagem guardada',
      friendsTitle: 'Amigos', friendsEmpty: 'Ainda não há partidas com amigos. A primeira aparece aqui.', allTab: 'Tudo', won: 'Ganhaste', lost: 'Perdeste', drew: 'Empate', noMatches: 'Ainda não há partidas com este amigo', matchesN: '{n} partidas',
      waitingFriend: 'À espera do teu amigo…'
    },
    hi: {
      title: 'चैट', ph: 'संदेश लिखें', send: 'भेजें', close: 'बंद करें',
      q1: 'अच्छी चाल!', q2: 'एक सेकंड', q3: 'बधाई!', q4: 'अच्छा खेल',
      pause: 'रोकें', resume: 'जारी रखें',
      pausedBy: 'रुका हुआ · {n}', pausedMe: 'आपने खेल रोक दिया',
      pauseHint: 'दोनों की घड़ी रुकी हुई है',
      preReady: 'तैयार हो जाएँ', preVs: 'आप {n} के साथ खेल रहे हैं', go: 'चलो शुरू करें!',
      rematch: 'फिर से खेलें', rematchAsk: '{n} फिर से खेलना चाहते हैं',
      drawAsk: 'बराबरी - फिर से खेलें?',
      accept: 'स्वीकार', decline: 'अस्वीकार',
      reqSent: 'रीमैच अनुरोध भेजा गया', declinedMsg: 'रीमैच अस्वीकार हुआ',
      copyLink: 'मैच लिंक कॉपी करें', copied: 'लिंक कॉपी हो गया',
      copyResult: 'परिणाम कॉपी करें', resultCopied: 'परिणाम कॉपी हो गया',
      saveImage: 'परिणाम की तस्वीर', imageReady: 'तस्वीर सेव हो गई',
      friendsTitle: 'दोस्त', friendsEmpty: 'अभी दोस्तों के साथ कोई मैच नहीं। पहला मैच यहाँ दिखेगा।', allTab: 'सभी', won: 'जीते', lost: 'हारे', drew: 'बराबरी', noMatches: 'इस दोस्त के साथ अभी कोई मैच नहीं', matchesN: '{n} मैच',
      waitingFriend: 'अपने दोस्त का इंतज़ार…'
    },
    id: {
      title: 'Obrolan', ph: 'Tulis pesan', send: 'Kirim', close: 'Tutup',
      q1: 'Langkah bagus!', q2: 'Tunggu sebentar', q3: 'Selamat!', q4: 'Permainan bagus',
      pause: 'Jeda', resume: 'Lanjutkan',
      pausedBy: 'Dijeda · {n}', pausedMe: 'Kamu menjeda permainan',
      pauseHint: 'Jam berhenti untuk kalian berdua',
      preReady: 'Bersiap', preVs: 'Kamu bermain melawan {n}', go: 'Ayo mulai!',
      rematch: 'Rematch', rematchAsk: '{n} ingin rematch',
      drawAsk: 'Seri - rematch?',
      accept: 'Terima', decline: 'Tolak',
      reqSent: 'Permintaan rematch terkirim', declinedMsg: 'Rematch ditolak',
      copyLink: 'Salin tautan pertandingan', copied: 'Tautan disalin',
      copyResult: 'Salin hasil', resultCopied: 'Hasil disalin',
      saveImage: 'Gambar hasil', imageReady: 'Gambar disimpan',
      friendsTitle: 'Teman', friendsEmpty: 'Belum ada pertandingan dengan teman. Yang pertama akan muncul di sini.', allTab: 'Semua', won: 'Menang', lost: 'Kalah', drew: 'Seri', noMatches: 'Belum ada pertandingan dengan teman ini', matchesN: '{n} pertandingan',
      waitingFriend: 'Menunggu temanmu…'
    }
  };

  var EMOJI = ['👍', '🔥', '😅', '😮', '👏', '💪'];
  var QUICK = ['q1', 'q2', 'q3', 'q4'];

  var state = {
    paused: false, pausedBy: '', open: false, unread: 0,
    pre: null, mounted: false, msgs: [], opp: '',
    helloed: false, helloConn: null, friendUid: '', friendName: ''
  };

  /* ---------- tiny helpers ---------- */
  function lang() {
    var l = null;
    try { if (window.I18N && I18N.getLang) l = I18N.getLang(); } catch (e) {}
    if (!l) {
      try {
        var raw = localStorage.getItem('shab7maser_chess_v1');
        if (raw) l = (JSON.parse(raw) || {}).lang;
      } catch (e) {}
    }
    if (l === 'en') l = 'en-US';
    return T[l] ? l : 'eg';
  }
  function w() { return T[lang()] || T.eg; }
  function fill(s, name) { return String(s == null ? '' : s).replace(/\{n\}/g, name || ''); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function el(html) {
    var d = document.createElement('div');
    d.innerHTML = String(html).trim();
    return d.firstElementChild;
  }
  function t(k, p) { try { return I18N.t(k, p); } catch (e) { return k; } }
  function myName() {
    var n = null;
    try { n = window.Store && Store.get('playerName'); } catch (e) {}
    n = n && String(n).trim();
    return n || t('game.you');
  }
  function oppName() {
    var n = window.Play && Play.online && Play.online.oppName;
    return (n && String(n).trim()) || state.opp || t('friend.opponent');
  }
  function online() {
    return !!(window.Play && Play.online && Play.online.conn && !Play.online.dead);
  }
  function netSend(type, data) {
    try { if (window.Play && Play.netSend) Play.netSend(type, data || {}); } catch (e) {}
  }
  function toast(msg) { try { if (window.App && App.toast) App.toast(msg); } catch (e) {} }
  function click() { try { if (window.Sound && Sound.click) Sound.click(); } catch (e) {} }
  function game() { return window.Play ? Play.game : null; }
  function inFriendGame() {
    var g = game();
    return !!(g && g.mode === 'online' && online());
  }
  function away() { return document.hidden || !document.hasFocus(); }

  /* a short alert for the tab that is not in front of the player */
  function alertSound() {
    if (!away()) return;
    try { if (window.Sound && Sound.check) Sound.check(); } catch (e) {}
  }

  /* ---------- 1. pre-match: friend's name, 5-4-3-2-1, the go word ---------- */
  function preMatch(opts) {
    opts = opts || {};
    stopPre();
    var name = String(opts.name || '').trim() || oppName();
    var layer = el('<div class="cm-pre" role="dialog" aria-live="assertive">' +
      '<div class="cm-pre-card">' +
      '<div class="cm-pre-vs">' + esc(fill(w().preVs, name)) + '</div>' +
      '<div class="cm-pre-stage"><div class="cm-pre-num">5</div></div>' +
      '<div class="cm-pre-ready">' + esc(w().preReady) + '</div>' +
      '</div></div>');
    document.body.appendChild(layer);
    state.pre = {
      layer: layer, onGo: opts.onGo || null,
      role: opts.role === 'host' ? 'host' : 'join',
      timer: null,
      num: layer.querySelector('.cm-pre-num'),
      vs: layer.querySelector('.cm-pre-vs')
    };
    if (state.pre.role === 'host') {
      netSend('cm-sync', { d: 700 });
      state.pre.timer = setTimeout(beginCount, 700);
    } else {
      // nothing arrived from the other side (older build): start anyway
      state.pre.timer = setTimeout(beginCount, 1600);
    }
  }

  /* the friend's name can land a moment after the countdown starts */
  function refreshPreName() {
    var p = state.pre;
    if (!p || !p.vs) return;
    var n = String((window.Play && Play.online && Play.online.oppName) || '').trim();
    if (!n) return;
    var txt = fill(w().preVs, n);
    if (p.vs.textContent !== txt) p.vs.textContent = txt;
  }

  function beginCount() {
    var p = state.pre;
    if (!p) return;
    if (p.timer) { clearTimeout(p.timer); p.timer = null; }
    var n = 5;
    (function step() {
      if (!state.pre) return;
      refreshPreName();
      if (n > 0) {
        p.num.textContent = String(n);
        p.num.classList.remove('pop');
        void p.num.offsetWidth;
        p.num.classList.add('pop');
        click();
        n--;
        p.timer = setTimeout(step, 1000);
      } else {
        goWord();
      }
    })();
  }

  function goWord() {
    var p = state.pre;
    if (!p) return;
    p.num.textContent = '';
    p.layer.classList.add('go');
    var card = p.layer.querySelector('.cm-pre-card');
    if (card) {
      card.insertAdjacentHTML('beforeend',
        '<div class="cm-go"><span class="cm-go-ring"></span><span class="cm-go-word">' +
        esc(w().go) + '</span></div>');
    }
    click();
    p.timer = setTimeout(finishPre, 900);
  }

  function finishPre() {
    var p = state.pre;
    if (!p) return;
    var onGo = p.onGo;
    state.pre = null;
    if (p.timer) clearTimeout(p.timer);
    if (p.layer && p.layer.parentNode) p.layer.parentNode.removeChild(p.layer);
    if (onGo) { try { onGo(); } catch (e) {} }
  }

  function stopPre() {
    var p = state.pre;
    if (!p) return;
    state.pre = null;
    if (p.timer) clearTimeout(p.timer);
    if (p.layer && p.layer.parentNode) p.layer.parentNode.removeChild(p.layer);
  }

  /* ---------- 2. chat ---------- */
  function addMsg(kind, value, from, mine) {
    state.msgs.push({ kind: kind, value: value, from: from, mine: !!mine });
    if (state.msgs.length > 60) state.msgs.shift();
    paintList();
  }

  function paintList() {
    var list = document.getElementById('cmList');
    if (!list) return;
    list.innerHTML = state.msgs.map(function (m) {
      var who = m.mine ? myName() : (m.from || oppName());
      var body = m.kind === 'emoji' ? '<span class="cm-big-emoji">' + esc(m.value) + '</span>' : esc(m.value);
      return '<div class="cm-msg' + (m.mine ? ' mine' : '') + '">' +
        '<span class="cm-who">' + esc(who) + '</span>' +
        '<span class="cm-bubble">' + body + '</span></div>';
    }).join('');
    list.scrollTop = list.scrollHeight;
  }

  function bubble(kind, value, mine) {
    var host = document.querySelector('#view .board-wrap') || document.querySelector('#view .game-page');
    if (!host) return;
    if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
    var b = el('<div class="cm-float' + (mine ? ' mine' : '') + '">' +
      (kind === 'emoji' ? '<span class="cm-float-emoji">' + esc(value) + '</span>' : esc(value)) + '</div>');
    host.appendChild(b);
    setTimeout(function () { b.classList.add('out'); }, 1900);
    setTimeout(function () { if (b.parentNode) b.parentNode.removeChild(b); }, 2500);
  }

  function sendMsg(kind, value) {
    if (!online()) return;
    value = String(value == null ? '' : value).slice(0, 200).trim();
    if (!value) return;
    netSend('cm-chat', { k: kind, v: value, n: myName() });
    addMsg(kind, value, myName(), true);
    bubble(kind, value, true);
  }

  function paintBadge() {
    var b = document.getElementById('cmBadge');
    if (!b) return;
    b.textContent = state.unread > 9 ? '9+' : String(state.unread);
    b.hidden = !state.unread;
  }

  function openDrawer(open) {
    state.open = !!open;
    var d = document.getElementById('cmDrawer');
    var btn = document.getElementById('cmChatBtn');
    if (d) d.classList.toggle('open', state.open);
    if (btn) btn.classList.toggle('on', state.open);
    if (state.open) {
      state.unread = 0;
      paintBadge();
      paintList();
      var inp = document.getElementById('cmInput');
      if (inp) setTimeout(function () { try { inp.focus(); } catch (e) {} }, 60);
    }
  }

  function buildDrawer() {
    if (document.getElementById('cmDrawer')) return;
    var d = el('<div class="cm-drawer" id="cmDrawer" role="region">' +
      '<div class="cm-head">' +
      '<span class="cm-title">' + esc(w().title) + '</span>' +
      '<button class="cm-x" id="cmClose" type="button" aria-label="' + esc(w().close) + '">✕</button>' +
      '</div>' +
      '<div class="cm-list" id="cmList"></div>' +
      '<div class="cm-quick" id="cmQuick">' + QUICK.map(function (k, i) {
        return '<button class="cm-chip" data-q="' + i + '" type="button">' + esc(w()[k]) + '</button>';
      }).join('') + '</div>' +
      '<div class="cm-emoji" id="cmEmoji">' + EMOJI.map(function (e) {
        return '<button class="cm-emo" type="button" data-e="' + esc(e) + '">' + esc(e) + '</button>';
      }).join('') + '</div>' +
      '<form class="cm-form" id="cmForm" autocomplete="off">' +
      '<input class="cm-input" id="cmInput" maxlength="200" placeholder="' + esc(w().ph) + '">' +
      '<button class="cm-send" type="submit">' + esc(w().send) + '</button>' +
      '</form></div>');
    document.body.appendChild(d);

    d.querySelector('#cmClose').addEventListener('click', function () { click(); openDrawer(false); });
    d.querySelector('#cmQuick').addEventListener('click', function (ev) {
      var b = ev.target.closest('.cm-chip');
      if (!b) return;
      click();
      sendMsg('quick', w()[QUICK[+b.dataset.q]]);
    });
    d.querySelector('#cmEmoji').addEventListener('click', function (ev) {
      var b = ev.target.closest('.cm-emo');
      if (!b) return;
      click();
      sendMsg('emoji', b.dataset.e);
    });
    d.querySelector('#cmForm').addEventListener('submit', function (ev) {
      ev.preventDefault();
      var inp = d.querySelector('#cmInput');
      var v = (inp.value || '').trim();
      if (!v) return;
      inp.value = '';
      sendMsg('text', v);
    });
    paintList();
  }

  /* ---------- 3. pause for both sides ---------- */
  function pauseByMe() {
    if (!inFriendGame() || state.paused) return;
    var g = game();
    if (!g || g.over) return;
    click();
    netSend('cm-pause', { n: myName() });
    applyPause(myName());
  }

  function resumeByMe() {
    if (!state.paused) return;
    click();
    netSend('cm-resume', {});
    applyResume();
  }

  function applyPause(by) {
    var g = game();
    if (!g || g.mode !== 'online' || g.over || state.paused) return;
    state.paused = true;
    state.pausedBy = by || oppName();
    // the clock is an interval owned by the Game: stop it, restart it on resume
    if (g.timer) { clearInterval(g.timer); g.timer = null; }
    if (!g.__cmCan) {
      g.__cmCan = g.canSelect;
      g.canSelect = function () { return false; };
    }
    try { g.board.setInteractive(false); } catch (e) {}
    showPauseLayer(state.pausedBy);
    paintPauseBtn();
  }

  function applyResume() {
    if (!state.paused) return;
    state.paused = false;
    var g = game();
    if (g) {
      if (g.__cmCan) { g.canSelect = g.__cmCan; delete g.__cmCan; }
      try { if (typeof g.startClock === 'function') g.startClock(); } catch (e) {}
      try { g.board.setInteractive(g.chess.turn() === g.playerColor); } catch (e) {}
    }
    hidePauseLayer();
    paintPauseBtn();
  }

  function showPauseLayer(by) {
    hidePauseLayer();
    var layer = el('<div class="cm-pause-layer"><div class="cm-pause-card">' +
      '<span class="cm-pause-glyph" aria-hidden="true"><i></i><i></i></span>' +
      '<span class="cm-pause-t">' + esc(fill(w().pausedBy, by)) + '</span>' +
      '<span class="cm-pause-h">' + esc(w().pauseHint) + '</span>' +
      '<button class="btn primary cm-pause-btn" type="button">' + esc(w().resume) + '</button>' +
      '</div></div>');
    layer.querySelector('.cm-pause-btn').addEventListener('click', resumeByMe);
    document.body.appendChild(layer);
  }

  function hidePauseLayer() {
    var l = document.querySelector('.cm-pause-layer');
    if (l && l.parentNode) l.parentNode.removeChild(l);
  }

  function paintPauseBtn() {
    var b = document.getElementById('cmPauseBtn');
    if (!b) return;
    b.textContent = state.paused ? w().resume : w().pause;
    b.classList.toggle('on', state.paused);
  }

  /* ---------- 4. rematch ---------- */
  function askRematch() {
    if (!online()) return;
    click();
    netSend('cm-rematch-req', { n: myName() });
    toast(w().reqSent);
  }

  function showRematchAsk(by) {
    closeRematchAsk();
    var who = String(by || '').trim() || oppName();
    var card = el('<div class="cm-ask" role="dialog">' +
      '<span class="cm-ask-t">' + esc(fill(w().rematchAsk, who)) + '</span>' +
      '<span class="cm-ask-row">' +
      '<button class="btn primary" data-a="ok" type="button">' + esc(w().accept) + '</button>' +
      '<button class="btn ghost" data-a="no" type="button">' + esc(w().decline) + '</button>' +
      '</span></div>');
    card.addEventListener('click', function (ev) {
      var b = ev.target.closest('button');
      if (!b) return;
      click();
      closeRematchAsk();
      if (b.dataset.a === 'ok') {
        netSend('cm-rematch-ok', {});
        startRematch();
      } else {
        netSend('cm-rematch-no', {});
      }
    });
    document.body.appendChild(card);
  }

  /* a draw suggests the rematch by itself */
  function drawSuggest() {
    closeRematchAsk();
    var card = el('<div class="cm-ask suggest" role="dialog">' +
      '<span class="cm-ask-t">' + esc(w().drawAsk) + '</span>' +
      '<span class="cm-ask-row">' +
      '<button class="btn primary" data-a="ok" type="button">' + esc(w().rematch) + '</button>' +
      '<button class="btn ghost" data-a="no" type="button">✕</button>' +
      '</span></div>');
    card.addEventListener('click', function (ev) {
      var b = ev.target.closest('button');
      if (!b) return;
      click();
      closeRematchAsk();
      if (b.dataset.a === 'ok') askRematch();
    });
    document.body.appendChild(card);
  }

  function closeRematchAsk() {
    var c = document.querySelector('.cm-ask');
    if (c && c.parentNode) c.parentNode.removeChild(c);
  }

  /* both sides: fresh board, then the countdown again */
  function startRematch() {
    if (!window.Play || !Play.online) return;
    state.paused = false;
    hidePauseLayer();
    closeDrawer();
    document.querySelectorAll('.overlay').forEach(function (o) {
      if (o.parentNode) o.parentNode.removeChild(o);
    });
    try { Play.startOnlineRematch(); } catch (e) {}
  }

  /* ---------- 5. match link ---------- */
  function matchCode() {
    var p = window.Play && Play.online && Play.online.peer;
    if (!p || !p.id) return '';
    return String(p.id).replace(/^shab7maser-/, '');
  }
  function matchLink() {
    var c = matchCode();
    return c ? location.origin + location.pathname + '#/friend/' + c : '';
  }
  function copyLink() {
    var link = matchLink();
    if (!link) return;
    click();
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(link).then(function () { toast(w().copied); }, function () { toast(link); });
    } else {
      toast(link);
    }
  }

  /* ---------- 5b. the result as text, and as a picture ---------- */
  function resultOf() {
    var g = game();
    return (g && g.result) || null;
  }
  function resultTitle(res) {
    if (!res) return '';
    if (res.outcome === 'win') return t('result.win');
    if (res.outcome === 'loss') return t('result.lose');
    if (res.outcome === 'white') return t('open.white');
    if (res.outcome === 'black') return t('open.black');
    return t('result.draw');
  }
  function resultReason(res) {
    var map = {
      checkmate: 'result.byCheckmate', stalemate: 'result.byStalemate',
      repetition: 'result.byRepetition', insufficient: 'result.byInsufficient',
      fifty: 'result.byFifty', timeout: 'result.byTimeout',
      resign: 'result.byResign', goal: 'result.goalFailed'
    };
    return t(map[(res && res.reason) || 'checkmate'] || 'result.byCheckmate');
  }
  function resultText() {
    var res = resultOf();
    if (!res) return '';
    return resultTitle(res) + ' - ' + resultReason(res) + '\n' + myName() + ' - ' + oppName();
  }
  function copyResult() {
    var txt = resultText();
    if (!txt) return;
    click();
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(function () { toast(w().resultCopied); }, function () { toast(txt); });
    } else {
      toast(txt);
    }
  }

  /* the final position, the result and both names on one PNG, drawn here */
  function themeColors() {
    var cs = getComputedStyle(document.documentElement);
    function v(name, fallback) {
      var out = (cs.getPropertyValue(name) || '').trim();
      return out || fallback;
    }
    return {
      light: v('--board-light', '#eeeed2'),
      dark: v('--board-dark', '#769656'),
      panel: v('--panel', '#131b25'),
      text: v('--text', '#e8eef5'),
      muted: v('--muted', '#90a0b0'),
      accent: v('--accent', '#34d399')
    };
  }

  function pieceStyleKey() {
    var st = null;
    try { st = window.Store && Store.get('pieceStyle'); } catch (e) {}
    if (!st || !document.getElementById('pz-' + st + '-wK')) st = 'classic';
    return st;
  }

  /* one self-contained SVG holding only the pieces, straight from pieces.js */
  function piecesSVG(g, sq) {
    var sprite = document.getElementById('pzSprite');
    var defs = sprite ? sprite.innerHTML : '';
    var style = pieceStyleKey();
    var flip = g.playerColor === 'b';
    var rows = g.chess.board();
    var body = '';
    for (var r = 0; r < 8; r++) {
      for (var c = 0; c < 8; c++) {
        var cell = rows[r][c];
        if (!cell) continue;
        var key = cell.color + String(cell.type).toUpperCase();
        var col = flip ? 7 - c : c;
        var row = flip ? 7 - r : r;
        body += '<g transform="translate(' + (col * sq) + ',' + (row * sq) + ') scale(' + (sq / 45) + ')">' +
          '<use href="#pz-' + style + '-' + key + '"/></g>';
      }
    }
    return '<svg xmlns="http://www.w3.org/2000/svg" width="' + (sq * 8) + '" height="' + (sq * 8) + '" ' +
      'viewBox="0 0 ' + (sq * 8) + ' ' + (sq * 8) + '"><defs>' + defs + '</defs>' + body + '</svg>';
  }

  function saveResultImage() {
    var g = game();
    var res = resultOf();
    if (!g || !res) return;
    click();
    var SQ = 90, W = SQ * 8, HEAD = 168, FOOT = 62;
    var canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = HEAD + W + FOOT;
    var ctx = canvas.getContext('2d');
    if (!ctx) return;
    var c = themeColors();
    var font = 'system-ui, -apple-system, "Segoe UI", Tahoma, "Noto Sans Arabic", Arial, sans-serif';

    ctx.fillStyle = c.panel;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = c.accent;
    ctx.font = '800 42px ' + font;
    ctx.fillText(resultTitle(res), W / 2, 54);
    ctx.fillStyle = c.text;
    ctx.font = '600 25px ' + font;
    ctx.fillText(myName() + '  -  ' + oppName(), W / 2, 102);
    ctx.fillStyle = c.muted;
    ctx.font = '500 19px ' + font;
    ctx.fillText(resultReason(res), W / 2, 140);

    for (var r = 0; r < 8; r++) {
      for (var col = 0; col < 8; col++) {
        ctx.fillStyle = ((r + col) % 2 === 0) ? c.light : c.dark;
        ctx.fillRect(col * SQ, HEAD + r * SQ, SQ, SQ);
      }
    }

    function footer() {
      ctx.fillStyle = c.muted;
      ctx.font = '600 17px ' + font;
      ctx.fillText(t('app.name'), W / 2, HEAD + W + FOOT / 2);
      deliver(canvas);
    }

    var img = new Image();
    img.onload = function () {
      try { ctx.drawImage(img, 0, HEAD, W, W); } catch (e) {}
      footer();
    };
    img.onerror = footer;
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(piecesSVG(g, SQ));
  }

  function deliver(canvas) {
    if (!canvas.toBlob) { toast(w().imageReady); return; }
    canvas.toBlob(function (blob) {
      if (!blob) { toast(w().imageReady); return; }
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = 'shab7maser-result.png';
      document.body.appendChild(a);
      try { a.click(); } catch (e) {}
      setTimeout(function () {
        if (a.parentNode) a.parentNode.removeChild(a);
        URL.revokeObjectURL(url);
      }, 5000);
      toast(w().imageReady);
    }, 'image/png');
  }

  /* ---------- 9. the friend book: who you played, and the score ---------- */
  var FKEY = 'shab7maser_friends_v1';
  var book = null;

  function saveBook() { try { localStorage.setItem(FKEY, JSON.stringify(book)); } catch (e) {} }
  function loadBook() {
    if (book) return book;
    book = { uid: '', friends: {} };
    try {
      var raw = localStorage.getItem(FKEY);
      if (raw) {
        var p = JSON.parse(raw) || {};
        book.uid = p.uid || '';
        book.friends = (p.friends && typeof p.friends === 'object') ? p.friends : {};
      }
    } catch (e) { book = { uid: '', friends: {} }; }
    if (!book.uid) {
      book.uid = 'u' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
      saveBook();
    }
    return book;
  }
  function friendList() {
    var b = loadBook(), out = [], k;
    for (k in b.friends) {
      if (Object.prototype.hasOwnProperty.call(b.friends, k) && b.friends[k]) out.push(b.friends[k]);
    }
    out.sort(function (a, b2) { return (b2.last || 0) - (a.last || 0); });
    return out;
  }
  function scoreOf(f) {
    var s = { w: 0, l: 0, d: 0 };
    (f && f.matches ? f.matches : []).forEach(function (m) {
      if (m.result === 'win') s.w++;
      else if (m.result === 'loss') s.l++;
      else s.d++;
    });
    return s;
  }
  function scoreText(f) {
    var s = scoreOf(f);
    return s.w + '-' + s.l + (s.d ? ' (' + s.d + ')' : '');
  }
  function resultWord(r) {
    return r === 'win' ? w().won : r === 'loss' ? w().lost : w().drew;
  }
  function resultClass(r) {
    return r === 'win' ? 'win' : r === 'loss' ? 'lose' : 'draw';
  }
  function stamp(ts) {
    var d = new Date(ts || Date.now());
    if (isNaN(d.getTime())) return '';
    function p2(n) { return (n < 10 ? '0' : '') + n; }
    return p2(d.getDate()) + '/' + p2(d.getMonth() + 1) + '/' + d.getFullYear() +
      ' - ' + p2(d.getHours()) + ':' + p2(d.getMinutes());
  }
  function matchRows(f) {
    if (!f || !f.matches || !f.matches.length) return '<div class="fr-empty">' + esc(w().noMatches) + '</div>';
    return f.matches.map(function (m) {
      return '<button class="hrow ' + resultClass(m.result) + '" data-rid="' + esc(m.rid || '') + '">' +
        '<span class="hres">' + esc(resultWord(m.result)) + '</span>' +
        '<span class="hmid"><span class="hopp">' + esc(resultReason({ reason: m.reason })) + '</span>' +
        '<span class="hstamp">' + esc(stamp(m.ts)) + '</span></span>' +
        '<span class="hmoves">' + (m.moves ? Math.ceil(m.moves / 2) : 0) + ' ' + esc(t('common.moves')) + '</span>' +
        '</button>';
    }).join('');
  }

  /* the handshake: one stable id per player, so a friend stays one record */
  function sayHello() {
    if (!online()) return;
    if (state.helloConn !== Play.online.conn) {
      state.helloConn = Play.online.conn;
      state.helloed = false;
      state.friendUid = '';
    }
    if (state.helloed) return;
    state.helloed = true;
    netSend('cm-hello', { u: loadBook().uid, n: myName() });
  }

  function recordMatch(res) {
    if (!res) return;
    var name = oppName();
    var uid = state.friendUid || ('n:' + String(name || '').toLowerCase());
    var b = loadBook();
    var f = b.friends[uid];
    if (!f) f = b.friends[uid] = { uid: uid, name: name, matches: [], last: 0 };
    if (name) f.name = name;
    f.matches.unshift({
      ts: Date.now(),
      result: res.outcome === 'win' ? 'win' : res.outcome === 'loss' ? 'loss' : 'draw',
      reason: res.reason || '',
      rid: res.recordId || '',
      moves: (game() && game().chess) ? game().chess.history().length : 0
    });
    if (f.matches.length > 80) f.matches.length = 80;
    f.last = f.matches[0].ts;
    saveBook();
  }

  /* the friend page lists the friends: tap one to see every game with them */
  function injectFriendBook() {
    var page = document.querySelector('#view .page');
    if (!page || page.querySelector('.fr-book')) return;
    var list = friendList();
    var card = el('<div class="fr-book">' +
      '<div class="fr-book-h"><span>' + esc(w().friendsTitle) + '</span>' +
      (list.length ? '<span class="fr-count">' + list.length + '</span>' : '') + '</div>' +
      (list.length
        ? '<div class="fr-rows">' + list.map(function (f, i) {
          return '<button class="fr-row" data-i="' + i + '" type="button">' +
            '<span class="fr-name">' + esc(f.name || t('friend.opponent')) + '</span>' +
            '<span class="fr-score">' + esc(scoreText(f)) + '</span>' +
            '<span class="fr-when">' + esc(stamp(f.last)) + '</span></button>';
        }).join('') + '</div>'
        : '<div class="fr-empty">' + esc(w().friendsEmpty) + '</div>') +
      '</div>');
    card.addEventListener('click', function (ev) {
      var b2 = ev.target.closest('.fr-row');
      if (!b2) return;
      click();
      openFriend(list[+b2.dataset.i]);
    });
    var note = page.querySelector('.net-note');
    if (note) page.insertBefore(card, note);
    else page.appendChild(card);
  }

  function openFriend(f) {
    if (!f) return;
    var html = '<div class="fr-panel">' +
      '<div class="fr-panel-score">' + esc(scoreText(f)) +
      '<span class="fr-panel-sub">' + esc(fill(w().matchesN, (f.matches || []).length)) + '</span></div>' +
      '<div class="fr-panel-list">' + matchRows(f) + '</div></div>';
    var overlay = App.modal({
      title: f.name || t('friend.opponent'),
      html: html,
      actions: [{ label: t('common.close'), kind: 'primary' }]
    });
    overlay.querySelector('.fr-panel-list').addEventListener('click', function (ev) {
      var b2 = ev.target.closest('[data-rid]');
      if (!b2 || !b2.dataset.rid) return;
      click();
      App.closeModal(overlay);
      App.go('#/analysis/' + b2.dataset.rid);
    });
  }

  /* the history page gets one tab per friend, with the head-to-head score */
  function injectHistoryTabs() {
    var page = document.querySelector('#view .page');
    if (!page || page.querySelector('.fr-tabs')) return;
    var list = friendList();
    if (!list.length) return;

    var strip = el('<div class="fr-tabs" id="frTabs">' +
      '<button class="fr-tab on" data-f="" type="button">' + esc(w().allTab) + '</button>' +
      list.map(function (f, i) {
        return '<button class="fr-tab" data-f="' + i + '" type="button">' +
          esc(f.name || t('friend.opponent')) + ' \u00b7 ' + esc(scoreText(f)) + '</button>';
      }).join('') + '</div>');
    var mine = el('<div class="fr-mine" id="frMine" hidden></div>');

    var head = page.querySelector('.page-head');
    if (head && head.parentNode) {
      head.parentNode.insertBefore(strip, head.nextSibling);
      head.parentNode.insertBefore(mine, strip.nextSibling);
    } else {
      page.insertBefore(strip, page.firstChild);
      page.insertBefore(mine, strip.nextSibling);
    }

    strip.addEventListener('click', function (ev) {
      var b2 = ev.target.closest('.fr-tab');
      if (!b2) return;
      click();
      Array.prototype.forEach.call(strip.querySelectorAll('.fr-tab'), function (x) {
        x.classList.toggle('on', x === b2);
      });
      var idx = b2.dataset.f;
      var native = [page.querySelector('#histList'), page.querySelector('.hist-empty'), page.querySelector('.hist-foot')];
      if (idx === '') {
        native.forEach(function (n) { if (n) n.hidden = false; });
        mine.hidden = true;
        mine.innerHTML = '';
        return;
      }
      native.forEach(function (n) { if (n) n.hidden = true; });
      var f = list[+idx];
      mine.hidden = false;
      mine.innerHTML = '<div class="fr-panel-score">' + esc(scoreText(f)) +
        '<span class="fr-panel-sub">' + esc(fill(w().matchesN, (f.matches || []).length)) + '</span></div>' +
        '<div class="fr-panel-list">' + matchRows(f) + '</div>';
    });

    mine.addEventListener('click', function (ev) {
      var b2 = ev.target.closest('[data-rid]');
      if (!b2 || !b2.dataset.rid) return;
      click();
      App.go('#/analysis/' + b2.dataset.rid);
    });
  }

  /* ---------- 6. incoming messages ---------- */
  function onData(data) {
    if (!data || !data.type) return false;
    if (data.type === 'hello' || data.type === 'ready') { sayHello(); return false; }
    switch (data.type) {
      case 'cm-hello':
        state.friendUid = String(data.u || '');
        if (data.n) state.friendName = String(data.n).trim();
        return true;
      case 'cm-sync':
        if (state.pre && state.pre.role !== 'host') {
          if (state.pre.timer) clearTimeout(state.pre.timer);
          var d = Math.max(0, Math.min(3000, +data.d || 700));
          state.pre.timer = setTimeout(beginCount, d);
        }
        return true;
      case 'cm-chat':
        addMsg(data.k || 'text', data.v || '', data.n || '', false);
        bubble(data.k || 'text', data.v || '', false);
        click();
        alertSound();
        if (!state.open) { state.unread++; paintBadge(); }
        return true;
      case 'cm-pause':
        applyPause(data.n || oppName());
        return true;
      case 'cm-resume':
        applyResume();
        return true;
      case 'cm-rematch-req':
        showRematchAsk(data.n || '');
        return true;
      case 'cm-rematch-ok':
        closeRematchAsk();
        startRematch();
        return true;
      case 'cm-rematch-no':
        closeRematchAsk();
        toast(w().declinedMsg);
        return true;
      case 'rematch':
        // an older build asks for a restart: treat it as a request
        showRematchAsk('');
        return true;
      default:
        return false;
    }
  }

  /* ---------- 7. mounting into the game view ---------- */
  function mount() {
    unmount();
    if (!inFriendGame()) return;
    var actions = document.querySelector('#view .game-page .side-actions');
    if (!actions) return;

    var pause = el('<button class="btn cm-pause-toggle" id="cmPauseBtn" type="button">' + esc(w().pause) + '</button>');
    pause.addEventListener('click', function () {
      if (state.paused) resumeByMe(); else pauseByMe();
    });
    actions.appendChild(pause);

    var chat = el('<button class="btn cm-chat-toggle" id="cmChatBtn" type="button">' +
      esc(w().title) + '<span class="cm-badge" id="cmBadge" hidden>0</span></button>');
    chat.addEventListener('click', function () { click(); openDrawer(!state.open); });
    actions.appendChild(chat);

    buildDrawer();
    state.mounted = true;
    paintBadge();
    paintPauseBtn();
    paintList();
  }

  function closeDrawer() {
    state.open = false;
    var d = document.getElementById('cmDrawer');
    var b = document.getElementById('cmChatBtn');
    if (d) d.classList.remove('open');
    if (b) b.classList.remove('on');
  }

  function unmount() {
    closeDrawer();
    closeRematchAsk();
    hidePauseLayer();
    var d = document.getElementById('cmDrawer');
    if (d && d.parentNode) d.parentNode.removeChild(d);
    var p = document.getElementById('cmPauseBtn');
    if (p && p.parentNode) p.parentNode.removeChild(p);
    var c = document.getElementById('cmChatBtn');
    if (c && c.parentNode) c.parentNode.removeChild(c);
    document.querySelectorAll('.cm-float').forEach(function (f) { if (f.parentNode) f.parentNode.removeChild(f); });
    state.mounted = false;
    state.msgs = [];
    state.unread = 0;
    state.paused = false;
  }

  /* ---------- 8. hooks: no edits to the other files ---------- */
  function install() {
    var Play = window.Play, App = window.App;
    if (!Play || !App) return;

    /* the game view is built, then our buttons join it */
    if (!Play.__cmRender) {
      var origRender = Play.renderGame;
      Play.renderGame = function () {
        var out = origRender.apply(Play, arguments);
        try { mount(); } catch (e) {}
        return out;
      };
      Play.__cmRender = true;
    }

    /* leaving a game: drop everything fixed on the body */
    if (!App.__cmRender) {
      var origApp = App.render;
      App.render = function () {
        try { unmount(); } catch (e) {}
        return origApp.apply(App, arguments);
      };
      App.__cmRender = true;
    }

    /* every friend game starts behind the countdown, rematches included */
    if (!Play.__cmStart) {
      var origStart = Play.startOnlineGame;
      Play.startOnlineGame = function () {
        var args = arguments;
        if (!online() || state.pre) return origStart.apply(Play, args);
        state.opp = (Play.online && String(Play.online.oppName || '').trim()) || '';
        preMatch({
          name: state.opp,
          role: (Play.online && Play.online.role) || 'join',
          onGo: function () { origStart.apply(Play, args); }
        });
      };
      Play.__cmStart = true;
    }

    /* the friend page lists the friends, the history page gets a tab per friend */
    if (!Play.__cmFriend) {
      var origFriend = Play.renderFriend;
      Play.renderFriend = function () {
        var out = origFriend.apply(Play, arguments);
        try { injectFriendBook(); } catch (e) {}
        return out;
      };
      Play.__cmFriend = true;
    }

    if (window.History && !History.__cmTabs) {
      var origHist = History.render;
      History.render = function () {
        var out = origHist.apply(History, arguments);
        try { injectHistoryTabs(); } catch (e) {}
        return out;
      };
      History.__cmTabs = true;
    }

    /* the result modal: rematch becomes a request, and the link can be copied */
    if (!Play.__cmResult) {
      var origShow = Play.showResult;
      Play.showResult = function (res, cfg) {
        var out = origShow.apply(Play, arguments);
        try {
          if (cfg && cfg.mode === 'online' && online()) {
            rewireResultButtons(res);
            if (res && res.outcome === 'draw') setTimeout(drawSuggest, 700);
          }
        } catch (e) {}
        return out;
      };
      Play.__cmResult = true;
    }
  }

  function resultRow() {
    var overlays = document.querySelectorAll('.overlay');
    var last = overlays[overlays.length - 1];
    return last ? last.querySelector('.modal-actions') : null;
  }

  function rewireResultButtons(res) {
    var row = resultRow();
    if (!row) return;

    var label = t('result.rematch');
    var found = null;
    Array.prototype.forEach.call(row.querySelectorAll('button'), function (b) {
      if (!found && (b.textContent || '').trim() === label) found = b;
    });
    var rematch = el('<button class="btn primary" type="button">' + esc(w().rematch) + '</button>');
    rematch.addEventListener('click', function () {
      closeRematchAsk();
      closeOverlays();
      askRematch();
    });
    if (found) row.replaceChild(rematch, found);
    else row.appendChild(rematch);

    var copyRes = el('<button class="btn ghost" type="button">' + esc(w().copyResult) + '</button>');
    copyRes.addEventListener('click', copyResult);
    row.appendChild(copyRes);

    var shot = el('<button class="btn ghost" type="button">' + esc(w().saveImage) + '</button>');
    shot.addEventListener('click', saveResultImage);
    row.appendChild(shot);

    if (matchCode()) {
      var copy = el('<button class="btn ghost" type="button">' + esc(w().copyLink) + '</button>');
      copy.addEventListener('click', copyLink);
      row.appendChild(copy);
    }
  }

  function closeOverlays() {
    document.querySelectorAll('.overlay').forEach(function (o) {
      if (o.parentNode) o.parentNode.removeChild(o);
    });
  }

  /* a game that ends while paused must not stay frozen */
  function hookGame() {
    var G = window.Game;
    if (!G || !G.prototype || G.prototype.__cmHooked) return;

    var origFinish = G.prototype.finish;
    if (typeof origFinish === 'function') {
      G.prototype.finish = function () {
        if (state.paused) {
          state.paused = false;
          hidePauseLayer();
          paintPauseBtn();
        }
        // history keeps the friend's name: make sure it is there before the record is written
        if (this.mode === 'online' && window.Play && Play.online) {
          var n = String(Play.online.oppName || '').trim();
          if (!n && state.opp) Play.online.oppName = state.opp;
        }
        var out = origFinish.apply(this, arguments);
        if (this.mode === 'online') { try { recordMatch(this.result); } catch (e) {} }
        return out;
      };
    }

    var origRemote = G.prototype.remoteMove;
    if (typeof origRemote === 'function') {
      G.prototype.remoteMove = function () {
        var out = origRemote.apply(this, arguments);
        try { alertSound(); } catch (e) {}
        return out;
      };
    }
    G.prototype.__cmHooked = true;
  }

  function init() {
    try { install(); } catch (e) {}
    try { hookGame(); } catch (e) {}
  }

  window.FriendChat = {
    preMatch: preMatch,
    onData: onData,
    askRematch: askRematch,
    startRematch: startRematch,
    pause: pauseByMe,
    resume: resumeByMe,
    open: function (v) { openDrawer(v !== false); },
    copyLink: copyLink,
    copyResult: copyResult,
    saveImage: saveResultImage,
    say: function (text, kind) { sendMsg(kind || 'quick', text); },
    isPaused: function () { return state.paused; },
    messages: function () { return state.msgs.slice(); },
    lang: lang,
    friends: friendList,
    scoreOf: scoreOf
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
