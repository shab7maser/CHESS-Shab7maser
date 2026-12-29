/* "اتعلم من الصفر" — كورس الشطرنج للمبتدئ: 36 درس في 4 مستويات.
   ملف مستقل: كل النصوص جواه (مصري + إنجليزي)، والتقدم بيتحفظ في localStorage
   بمفتاح خاص بالقسم. الرقعة التفاعلية بتستخدم محرك الموقع (chess.min.js) ورسم
   القطع واللوحة الموجودين (board.js / pieces.js). */
(function () {
  'use strict';

  var KEY = 'shab7maser_learn_v1';

  var LESSONS = [{"id": 1,"lvl": 1,"t": ["الرقعة والصفوف والأعمدة","The board, files and ranks"],"p": [["الرقعة ٦٤ مربع: ٨ صفوف في ٨ أعمدة. الأعمدة (الرأسية) بتتسمى بحروف من a لـ h، والصفوف (الأفقية) بأرقام من 1 لـ 8 — الصف 1 تحت عند الأبيض.","The board is 64 squares: 8 files and 8 ranks. Files (the vertical lines) are lettered a to h, ranks (the horizontal lines) are numbered 1 to 8, with rank 1 on White's side."],["كل مربع اسمه حرف + رقم، زي e4 أو d5. الاسم ده هو اللي بنقول عليه النقلة: «الجندي من e2 لـ e4».","Every square has a name made of a letter and a number, like e4 or d5. That name is how we describe a move: 'the pawn from e2 to e4'."],["الألوان: كل مربع جنبه مربع بلون تاني، فالنتيجة ٣٢ فاتح و٣٢ غامق. المربع اللي تحت على اليمين (h1) لونه فاتح، واللي جنبه على الشمال (a1) غامق.","Colours: every square sits next to a square of the other colour, so there are 32 light and 32 dark squares. The square at the bottom right (h1) is light, and the one next to it on the left (a1) is dark."]],"fen": "4k3/8/8/8/8/8/8/4K3 w - - 0 1","goal": {"k": "pick","sq": ["e4","d5","h8"]},"hint": ["دوس على e4 الأول، وبعدها d5، وبعدها h8. e = العمود الخامس من الشمال، والرقم = الصف من تحت.","Tap e4 first, then d5, then h8. e is the fifth file from the left, and the number is the rank counted from the bottom."],"quiz": {"q": ["المربع a1 لونه إيه؟","What colour is the square a1?"],"o": [["غامق","Dark"],["فاتح","Light"],["بيتغير كل مباراة","It changes every game"]],"a": 0,"why": ["a1 غامق دايمًا. المربع الفاتح اللي تحت على اليمين هو h1.","a1 is always dark. The light square at the bottom right is h1."]}},{"id": 2,"lvl": 1,"t": ["الجندي","The pawn"],"p": [["الجندي بيمشي خطوة واحدة لقدام على نفس العمود، وعمره ما بيرجع لورا. أول نقلة ليه بس ممكن تكون خطوتين.","A pawn moves one square forward along its own file, and never goes backwards. Only on its first move may it go two squares."],["بياخد قطع الخصم بشكل قُطري قدامه، مش اللي قدامه على طول. يعني جندي على e4 بياكل على d5 أو f5 بس.","It captures diagonally forward, not the square straight in front. A pawn on e4 can capture on d5 or f5 only."],["الجندي أقوى ما يكون لما يفضل متماسك مع الجداد اللي جنبه، وأضعف ما يكون لما يبقى لوحده.","A pawn is strongest when it stays connected to the pawns beside it, and weakest when it stands alone."]],"fen": "4k3/8/8/8/8/8/4P3/4K3 w - - 0 1","goal": {"k": "to","to": [["e2","e4"]]},"hint": ["دوس على الجندي e2 وبعدها على e4. دي أول نقلة، فمسموح خطوتين.","Tap the pawn on e2, then e4. This is its first move, so two squares are allowed."],"quiz": {"q": ["الجندي الأبيض بياكل إزاي؟","How does a white pawn capture?"],"o": [["قُطري قدامه","Diagonally forward"],["على طول قدامه","Straight forward"],["لورا","Backwards"]],"a": 0,"why": ["الأكل قُطري قدام بس. لو في قطعة على طول قدامه، بيقف مكانه ومش بياكلها.","Only diagonally forward. If a piece stands straight in front of it, the pawn just stops."]}},{"id": 3,"lvl": 1,"t": ["الحصان","The knight"],"p": [["الحصان بيتحرك حرف L: خطوتين في اتجاه، وخطوة على الجنب. يعني من d4 يروح لـ f5 أو e6 أو b5... إلخ.","The knight moves in an L: two squares one way, then one square to the side. From d4 it can go to f5, e6, b5 and so on."],["أهم ميزة فيه: بينط. القطع اللي حواليه مش بتمنعه، وده اللي بيخليه قوي وسط الزحمة.","Its key trait: it jumps. Pieces around it do not block it, which makes it strong in crowded positions."],["الحصان بيغيّر لون مربعه كل نقلة: من فاتح لغامق والعكس.","The knight changes the colour of its square every move: light to dark and back."]],"fen": "4k3/8/8/8/3N4/8/8/4K3 w - - 0 1","goal": {"k": "to","to": [["d4","f5"]]},"hint": ["الحصان على d4. عايزينه يوصل f5: عمودين على اليمين وصف واحد لفوق. جرّب من d4 لـ f5.","The knight is on d4. We want f5: two files to the right and one rank up. Move it from d4 to f5."],"quiz": {"q": ["الحصان بيتحرك إزاي؟","How does the knight move?"],"o": [["حرف L: خطوتين في اتجاه وواحدة على الجنب","An L: two squares one way and one to the side"],["قُطري زي الفيل","Diagonally like a bishop"],["خط مستقيم زي الرخ","In straight lines like a rook"]],"a": 0,"why": ["حرف L هو التوقيع بتاع الحصان، وهو الحصان الوحيد اللي بينط فوق القطع.","The L is the knight's signature, and it is the only piece that jumps over others."]}},{"id": 4,"lvl": 1,"t": ["الفيل","The bishop"],"p": [["الفيل بيتحرك قُطري لأي عدد مربعات. من c1 يطلع لـ d2، e3، f4، g5، h6.","The bishop moves diagonally any distance. From c1 it can go to d2, e3, f4, g5, h6."],["الفيل بيفضل على نفس لون المربعات طول المباراة. عشان كده كل طرف عنده فيل على لون: واحد فاتح وواحد غامق.","A bishop stays on the same colour of squares for the whole game. That is why each side has one light-squared and one dark-squared bishop."],["الفيل ما بينطش: أول قطعة تلاقيها في طريقه بيقف عندها (بس ممكن ياكلها لو كانت للخصم).","The bishop cannot jump: it stops at the first piece in its path, though it may capture it if it belongs to the opponent."]],"fen": "4k3/8/8/8/8/8/8/2B1K3 w - - 0 1","goal": {"k": "to","to": [["c1","h6"]]},"hint": ["الفيل على c1. امشي بيه قُطري لفوق يمين: d2، e3، f4، g5، وبعدين h6.","The bishop is on c1. Send it up the diagonal to the right: d2, e3, f4, g5, then h6."],"quiz": {"q": ["الفيل بيفضل على نفس لون المربعات طول المباراة؟","Does the bishop stay on the same colour of squares all game?"],"o": [["أيوه، على لون واحد","Yes, one colour only"],["لأ، بيغيّر لونه","No, it changes colour"],["بس لو أكل قطعة","Only after it captures"]],"a": 0,"why": ["الفيل محبوس على لونه. عشان كده الاتنين مع بعض بيغطوا الرقعة كلها.","The bishop is locked to its colour. That is why the two of them together cover the whole board."]}},{"id": 5,"lvl": 1,"t": ["الرخ","The rook"],"p": [["الرخ بيتحرك خطوط مستقيمة: أفقي أو رأسي، لأي عدد مربعات.","The rook moves in straight lines: along files or ranks, any number of squares."],["ده بيخليه قوي جدًا على الأعمدة الفاضية، وقوي في آخر المباراة لما الرقعة تفضى.","That makes it very strong on empty files, and strong in the endgame when the board empties out."],["زي الفيل: ما بينطش، بيوقف عند أول قطعة في طريقه.","Like the bishop it cannot jump; it stops at the first piece in its path."]],"fen": "4k3/8/8/8/8/8/8/R3K3 w - - 0 1","goal": {"k": "to","to": [["a1","a8"]]},"hint": ["الرخ على a1. طلّع بيه على نفس العمود a لحد a8.","The rook is on a1. Send it up the a-file to a8."],"quiz": {"q": ["الرخ بيتحرك إزاي؟","How does the rook move?"],"o": [["خطوط مستقيمة: أفقي ورأسي","Straight lines: files and ranks"],["قُطري بس","Diagonally only"],["حرف L","In an L"]],"a": 0,"why": ["مستقيم بس. والرخين مع بعض بيعملوا قوة كبيرة في النهايات.","Straight only. And the two rooks together are a huge force in the endgame."]}},{"id": 6,"lvl": 1,"t": ["الوزير","The queen"],"p": [["الوزير بيجمع حركة الرخ والفيل: مستقيم وقُطري، لأي مسافة.","The queen combines the rook and the bishop: straight lines and diagonals, any distance."],["ده بيخليه أقوى قطعة على الرقعة — بس ده ما يعنيش إنك تطلّعه بدري: لو اتطارد هتضيع وقت وهتضيع نقلات.","That makes it the strongest piece on the board, but it does not mean you bring it out early: if it gets chased you lose time and moves."],["قيمته ٩، فمتبادلهوش بحصان أو فيل من غير سبب قوي.","It is worth 9, so do not trade it for a knight or a bishop without a strong reason."]],"fen": "4k3/8/8/8/3Q4/8/8/4K3 w - - 0 1","goal": {"k": "to","to": [["d4","d8"]]},"hint": ["الوزير على d4. طلّع بيه على عمود d لحد d8 — كده بقى على نفس صف الملك.","The queen is on d4. Send it up the d-file to d8, so it lands on the king's rank."],"quiz": {"q": ["ليه الوزير أقوى قطعة؟","Why is the queen the strongest piece?"],"o": [["لأنه بيتحرك زي الرخ والفيل مع بعض","Because it moves like a rook and a bishop together"],["لأنه بينط زي الحصان","Because it jumps like a knight"],["لأنه بيحمي الملك","Because it protects the king"]],"a": 0,"why": ["الوزير = رخ + فيل في قطعة واحدة. عشان كده قيمته ٩.","Queen = rook + bishop in one piece. That is why it is worth 9."]}},{"id": 7,"lvl": 1,"t": ["الملك","The king"],"p": [["الملك بيتحرك مربع واحد في أي اتجاه: قدام، ورا، على الجنب، أو قُطري.","The king moves one square in any direction: forward, backward, sideways or diagonally."],["الملك عمره ما يقف على مربع مهدد من الخصم، ومينفعش يبقى جنب ملك الخصم.","The king never stands on a square attacked by the opponent, and the two kings can never stand next to each other."],["الملك هو المباراة: لو حصل عليه كش ومفيش حل، المباراة خلصت. عشان كده أمانه أهم من أي قطعة تانية.","The king is the game: if it is in check with no answer, the game is over. That is why its safety matters more than any other piece."]],"fen": "8/8/8/8/4K3/8/8/4k3 w - - 0 1","goal": {"k": "to","to": [["e4","e5"]]},"hint": ["الملك على e4. خطوة واحدة لقدام: e5.","The king is on e4. One square forward: e5."],"quiz": {"q": ["الملك بيتحرك كام مربع؟","How far does the king move?"],"o": [["مربع واحد في أي اتجاه","One square in any direction"],["مربعين","Two squares"],["زي الوزير","Like the queen"]],"a": 0,"why": ["مربع واحد بس. التبييت هو النقلة الوحيدة اللي بيقطع فيها مسافة أطول.","One square only. Castling is the one move where it covers more ground."]}},{"id": 8,"lvl": 1,"t": ["الكش","Check"],"p": [["الكش يعني ملك الخصم تحت التهديد المباشر. لما تعمل كش، الخصم لازم يحل المشكلة في نفس النقلة.","Check means the opponent's king is under direct threat. When you give check, the opponent must solve it in that same move."],["فيه ٣ حلول بس: يهرب بالملك، يا ياكل القطعة اللي بتعمل كش، يا يحط قطعة في النص توقف التهديد.","There are only three answers: move the king away, capture the checking piece, or block the line with another piece."],["الكش مش غاية في حد ذاته. كش من غير خطة بيبعد ملك الخصم لمكان أحسن وبس.","Check is not a goal in itself. A check with no plan just pushes the enemy king to a better square."]],"fen": "4k3/8/8/8/8/8/8/R6K w - - 0 1","goal": {"k": "check"},"hint": ["الرخ على a1. طلّعه على عمود a (a8) أو على عمود e (e1) — الاتنين بيعملوا كش على الملك في e8.","The rook is on a1. Send it to a8 or to e1: both give check to the king on e8."],"quiz": {"q": ["لما يحصل كش على ملكك، إيه الحلول المتاحة؟","When your king is in check, what can you do?"],"o": [["تهرب بالملك، أو تاكل القطعة، أو تحط قطعة في النص","Move the king, capture the piece, or block the line"],["تستسلم على طول","Resign immediately"],["تحرّك أي قطعة براحتك","Move any piece you like"]],"a": 0,"why": ["التلاتة دول بس. لو مفيش ولا واحد فيهم ينفع، يبقى ده كش مات.","Those three only. If none of them works, it is checkmate."]}},{"id": 9,"lvl": 1,"t": ["الكش مات","Checkmate"],"p": [["الكش مات: الملك في كش، ومفيش ولا حل من التلاتة (هروب / أكل / صد). المباراة بتخلص هنا فورًا.","Checkmate: the king is in check and none of the three answers works (move, capture, block). The game ends right there."],["أسهل مات للمبتدئ: مات الصف الأخير — الملك ورا بيادقه والرخ بيعمل كش على الصف اللي وراه.","The easiest mate for a beginner is the back-rank mate: the king behind its pawns and a rook checking on the rank behind it."],["قبل أي كش، اسأل نفسك: الخصم عنده كام مربع يهرب ليه؟ لو مفيش، يبقى ده مات.","Before any check, ask yourself: how many escape squares does the opponent have? If none, that is mate."]],"fen": "6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1","goal": {"k": "mate"},"hint": ["الملك الأسود في g8 محبوس ورا بيادقه f7 وg7 وh7. الرخ على a1: طلّعه على a8 — كش ومفيش هروب.","The black king on g8 is boxed in behind its pawns f7, g7 and h7. Take the rook from a1 to a8: check, and no escape."],"quiz": {"q": ["الكش مات معناه إيه؟","What does checkmate mean?"],"o": [["الملك في كش ومفيش أي حل يخلّصه","The king is in check and has no way out"],["الملك مش قادر يتحرك بس مش في كش","The king cannot move but is not in check"],["الملك اتاخد","The king has been captured"]],"a": 0,"why": ["كش + مفيش حل = مات. لو مش في كش ومش قادر يتحرك، دي حاجة تانية اسمها الإحراج.","Check plus no answer = mate. Not in check and unable to move is something else: stalemate."]}},{"id": 10,"lvl": 1,"t": ["التبييت","Castling"],"p": [["التبييت نقلة واحدة بتحرك الملك والرخ مع بعض: القصير (O-O) الملك e1→g1 والرخ h1→f1، والطويل (O-O-O) الملك e1→c1 والرخ a1→d1.","Castling moves the king and the rook in one go: short castling (O-O) takes the king e1 to g1 and the rook h1 to f1; long castling (O-O-O) takes the king e1 to c1 and the rook a1 to d1."],["شروطه: مفيش قطع بين الملك والرخ، والملك والرخ ما اتحركوش قبل كده خالص، والملك مش في كش، والمربعات اللي الملك بيعدي عليها وبيقف عليها مش مهددة.","Conditions: no piece between king and rook, neither king nor rook has moved before, the king is not in check, and the squares the king passes over and lands on are not attacked."],["التبييت أهم نقلة في الافتتاحية: بيحمي الملك وبيطلّع الرخ في نفس الوقت.","Castling is the most important move in the opening: it protects the king and brings the rook out at the same time."]],"fen": "r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1","goal": {"k": "castle"},"hint": ["دوس على الملك e1 وانقله لـ g1 (تبييت قصير) أو لـ c1 (تبييت طويل).","Tap the king on e1 and move it to g1 (short castling) or to c1 (long castling)."],"quiz": {"q": ["ينفع تعمل تبييت وانت في كش؟","Can you castle while in check?"],"o": [["لأ، لازم تخلص من الكش الأول","No, you must deal with the check first"],["أيوه عادي","Yes, any time"],["أيوه بس الطويل بس","Yes, but long castling only"]],"a": 0,"why": ["مينفعش. وكمان مينفعش تعمل تبييت لو الملك هيعدي على مربع مهدد.","You cannot. You also cannot castle through a square that is attacked."]}},{"id": 11,"lvl": 2,"t": ["الترقية","Promotion"],"p": [["لما الجندي يوصل لآخر صف (الصف 8 للأبيض، الصف 1 للأسود)، بيتحوّل فورًا لأي قطعة تختارها — غير الملك.","When a pawn reaches the last rank (rank 8 for White, rank 1 for Black), it turns at once into any piece you choose, except a king."],["أغلب الوقت بتختار الوزير لأنه الأقوى، وساعات الحصان يكون أحسن (لو الوزير هيعمل إحراج مثلًا).","Most of the time you take a queen because it is strongest; sometimes a knight is better (if a queen would stalemate, for example)."],["الترقية بتغيّر المباراة: جندي على الصف السابع قيمته الحقيقية أكبر بكتير من قيمته الرسمية.","Promotion changes the game: a pawn on the seventh rank is worth far more than its listed value."]],"fen": "4k3/2P5/8/8/8/8/8/4K3 w - - 0 1","goal": {"k": "promote"},"hint": ["الجندي على c7. قدّمه لـ c8 واختار الوزير.","The pawn is on c7. Push it to c8 and pick the queen."],"quiz": {"q": ["الجندي لما يوصل آخر صف بيتحوّل لإيه؟","What does a pawn become when it reaches the last rank?"],"o": [["أي قطعة تختارها غير الملك، وغالبًا الوزير","Any piece you choose except a king, usually a queen"],["ملك تاني","Another king"],["بيتجمّد مكانه","It freezes where it stands"]],"a": 0,"why": ["أي قطعة غير الملك. عشان كده الجندي القريب من الترقية بيبقى خطير جدًا.","Any piece except the king. That is why a pawn near promotion is so dangerous."]}},{"id": 12,"lvl": 2,"t": ["الأكل في التعدي (en passant)","En passant"],"p": [["لو جندي الخصم جري خطوتين ووقف جنب جنديك بالظبط، ينفع تاكله كأنه عدّى خطوة واحدة بس — ده «الأكل في التعدي».","If the opponent's pawn runs two squares and lands right beside your pawn, you may capture it as if it had moved one square only: that is en passant."],["شرط واحد مهم: لازم تاكله في النقلة اللي بعد جريانه على طول. لو استنيت نقلة، الحق بيروح.","One condition matters: you must take it on the very next move. Wait a move and the right is gone."],["النقلة شكلها غريبة: بتاخد الجندي وهو مش على المربع اللي بتروحه.","The move looks odd: you capture a pawn that is not standing on the square you move to."]],"fen": "4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1","goal": {"k": "ep"},"hint": ["الجندي الأسود لسه جاي من d7 لـ d5. جنديك على e5: انقله لـ d6 — هياخد الجندي اللي على d5.","The black pawn has just gone from d7 to d5. Your pawn on e5 goes to d6 and takes the pawn on d5."],"quiz": {"q": ["الأكل في التعدي مسموح امتى؟","When is en passant allowed?"],"o": [["في النقلة اللي بعد جري الجندي على طول، وبس","Only on the very next move after the pawn's double step"],["في أي وقت بعد كده","Any time later"],["لما الجنديين على نفس الصف","When both pawns are on the same rank"]],"a": 0,"why": ["نقلة واحدة بس. لو ما استغلّيتهاش، الجندي بيفضل مكانه.","One move only. Skip it and the pawn stays where it is."]}},{"id": 13,"lvl": 2,"t": ["التعادل","Draw"],"p": [["مش كل مباراة بتحسم. فيه حالات بتتعادل: القطع مش كفاية للمات (زي ملك ضد ملك)، تكرار نفس الموقف ٣ مرات، ٥٠ نقلة من غير أكل ولا ترقية، أو اتفاق الطرفين.","Not every game is decided. Some end in a draw: not enough material to mate (king against king, for example), the same position three times, 50 moves without a capture or a promotion, or agreement between the players."],["أشهر تعادل عملي: ملك وفيل أو حصان ضد ملك لوحده — مستحيل تعمل مات.","The most common practical draw: king and bishop or knight against a lone king, where mate is impossible."],["التعادل مش خسارة، بس متجريش وراه وانت كسبان.","A draw is not a loss, but do not run after one when you are winning."]],"fen": "4k3/8/8/4p3/3B4/8/8/4K3 w - - 0 1","goal": {"k": "draw"},"hint": ["الفيل على d4 والجندي الأسود على e5. خد الجندي بالفيل — وبعدها مش فاضل غير ملكين، وده تعادل.","The bishop is on d4 and the black pawn on e5. Take the pawn with the bishop: only two kings remain, and that is a draw."],"quiz": {"q": ["إمتى المباراة تتعادل؟","When is a game a draw?"],"o": [["لما القطع متبقى مش كفاية للمات، أو تكرار الموقف، أو ٥٠ نقلة من غير أكل أو ترقية، أو باتفاق الطرفين","When there is not enough material to mate, the position repeats, 50 moves pass without a capture or promotion, or the players agree"],["لما الوقت يخلص في أي طرف","When either player's clock runs out"],["لما الملك يتحرك كتير","When the king moves a lot"]],"a": 0,"why": ["دي الحالات الرسمية. لاحظ إن الوقت اللي بيخلص بيعتبر خسارة لصاحبه مش تعادل.","Those are the official cases. Note that running out of time is a loss, not a draw."]}},{"id": 14,"lvl": 2,"t": ["الإحراج (stalemate)","Stalemate"],"p": [["الإحراج: دور الخصم، ملكه مش في كش، بس مفيش أي نقلة قانونية يعملها. النتيجة تعادل.","Stalemate: it is the opponent's turn, their king is not in check, but they have no legal move at all. The result is a draw."],["ده أخطر فخ للمبتدئ: تكون كسبان تمامًا، وتقفل كل حاجة، فتطلع تعادل بدل فوز.","This is the beginner's worst trap: you are completely winning, you close every door, and you end up with a draw instead of a win."],["القاعدة: لو الخصم مالوش غير الملك، سيبله دايمًا مربع يتحرك فيه لحد ما تجهّز المات.","The rule: when the opponent has only a king, always leave it a square to move to until you are ready to mate."]],"fen": "k7/8/8/8/8/8/8/1Q3K2 w - - 0 1","goal": {"k": "stalemate"},"hint": ["الملك الأسود في a8. لو الوزير راح b6، الملك مالوش أي مربع: a7 وb7 وb8 كلهم تحت تهديد الوزير — ومش في كش. جرّب الوزير من b1 لـ b6.","The black king is on a8. If the queen goes to b6, the king has no square at all: a7, b7 and b8 are all covered and it is not in check. Take the queen from b1 to b6."],"quiz": {"q": ["الإحراج معناه إيه؟","What does stalemate mean?"],"o": [["دور الخصم وملكه مش في كش ومش قادر يتحرك خالص — تعادل","It is the opponent's turn, their king is not in check, and they cannot move at all: a draw"],["الملك في كش ومش قادر يتحرك — فوز","The king is in check and cannot move: a win"],["الخصم معندوش قطع","The opponent has no pieces"]],"a": 0,"why": ["الفرق كله في كلمة واحدة: كش ولا لأ. من غير كش = تعادل.","The whole difference is one word: check. No check means a draw."]}},{"id": 15,"lvl": 2,"t": ["قيمة القطع","Piece values"],"p": [["القيم التقريبية: الجندي ١، الحصان ٣، الفيل ٣، الرخ ٥، الوزير ٩. الملك مالوش قيمة لأنه هو المباراة.","Rough values: pawn 1, knight 3, bishop 3, rook 5, queen 9. The king has no value because it is the game."],["القيم دي بتساعدك تقرر: تاكل ولا لأ، تبدّل ولا لأ. لو هتاخد رخ (٥) وتخسر حصان (٣)، يبقى كسبان ٢.","These numbers help you decide whether to capture or trade. Take a rook (5) and lose a knight (3) and you are up 2."],["بس القيمة مش كل حاجة: قطعة في مكان حلو أحسن من قطعة أغلى محبوسة.","Value is not everything: a well-placed piece beats a more expensive one that is trapped."]],"fen": "4k3/2n1q3/8/8/8/8/8/4R1K1 w - - 0 1","goal": {"k": "to","to": [["e1","e7"]]},"hint": ["قدامك حصان (٣) ووزير (٩). الرخ على e1: خد الوزير على e7.","In front of you are a knight (3) and a queen (9). Your rook on e1: take the queen on e7."],"quiz": {"q": ["مين أغلى: الرخ ولا الحصان؟","Which is worth more: a rook or a knight?"],"o": [["الرخ (٥ مقابل ٣)","The rook (5 against 3)"],["الحصان","The knight"],["زي بعض","They are equal"]],"a": 0,"why": ["الرخ ٥ والحصان ٣. الفيل كمان ٣، والوزير ٩.","Rook 5, knight 3. The bishop is also 3, and the queen is 9."]}},{"id": 16,"lvl": 2,"t": ["تبادل القطع","Trading pieces"],"p": [["التبادل: تاكل قطعة وتخسر قطعة بنفس القيمة. مثلًا فيل ب٣ ياخد حصان ب٣ — تبادل متساوي.","Trading means you capture a piece and lose one of equal value: a bishop (3) takes a knight (3) is an even trade."],["القاعدة: بدّل لما تكون كسبان أو لما التبديل يريّحك (زي تبديل قطع وانت محاصر)، وبلاش تبدّل وانت متقدم.","The rule: trade when you are ahead, or when the trade helps you (like trading pieces while you are cramped), and avoid trades when you are winning."],["التبديل بيقصّر المباراة وبيقرّب النهايات. في النهاية القطع الأقل بتفرق أكتر.","Trades shorten the game and bring the endgame closer, where the smaller pieces matter more."]],"fen": "4k3/2p5/2n5/1B6/8/8/8/4K3 w - - 0 1","goal": {"k": "to","to": [["b5","c6"]]},"hint": ["فيلك على b5 والحصان الأسود على c6. خده بالفيل — وبعدها جندي c7 هياخد الفيل، فالتبادل متساوي.","Your bishop is on b5 and the black knight on c6. Take it with the bishop: the c7 pawn recaptures, so the trade is even."],"quiz": {"q": ["فيل ب٣ بياخد حصان ب٣، التبادل ده؟","A bishop (3) takes a knight (3). That trade is..."],"o": [["متساوي — عادي","Even, so it is fine"],["كسب ليك","A gain for you"],["خسارة ليك","A loss for you"]],"a": 0,"why": ["٣ مقابل ٣ = متساوي. المهم بعد كده: مين اللي بيستفيد من القطع اللي فاضلة.","3 for 3 is even. What matters next is who benefits from the pieces left on the board."]}},{"id": 17,"lvl": 2,"t": ["حماية القطع","Protecting your pieces"],"p": [["أي قطعة سايبها من غير حماية = هدية للخصم. قبل أي نقلة، بص: القطعة اللي هحرّكها، مين بيحميها؟","Any piece you leave undefended is a gift. Before every move, check: who defends the piece I am about to move?"],["الحماية مش لازم تبقى بقطعة أغلى. جندي بيحمي وزير = حماية ممتازة.","Protection does not need to be worth more. A pawn guarding a queen is excellent protection."],["ولو القطعة اللي بتهددك ينفع تاكلها، الأكل أحسن حل: بترفع التهديد وبتاخد قطعة في نفس الوقت.","And if you can capture the piece that threatens you, that is the best answer: it removes the threat and wins a piece at once."]],"fen": "4k3/8/8/8/6b1/7P/8/3QK3 w - - 0 1","goal": {"k": "to","to": [["h3","g4"]]},"hint": ["فيل الخصم على g4 بيستهدف وزيرك على d1. جنديك على h3 بيحمي المربع g4 — خد الفيل بيه.","The enemy bishop on g4 is aiming at your queen on d1. Your pawn on h3 guards g4: take the bishop with it."],"quiz": {"q": ["إيه أسهل طريقة تحمي بيها قطعة؟","What is the easiest way to protect a piece?"],"o": [["تخلي قطعة تانية بتحميها، أو تحرّكها لمكان آمن","Have another piece defend it, or move it somewhere safe"],["تحطها جنب الملك","Put it next to the king"],["تسيبها مكانها وتستنى","Leave it and wait"]],"a": 0,"why": ["كل قطعة لازم يكون ليها حامي، أو تكون في مكان محدش يقدر يوصله.","Every piece needs a defender, or a square nobody can reach."]}},{"id": 18,"lvl": 2,"t": ["قواعد النقل واللمس","Touch and move rules"],"p": [["لو لمست قطعة، لازم تلعبها — إلا لو كانت النقلة غير قانونية. ولو لمست قطعة الخصم، لازم تاكلها.","If you touch a piece, you must move it, unless it has no legal move. If you touch an opponent's piece, you must capture it."],["لو سبت القطعة على مربع، النقلة تمت وخلصت. متقدرش ترجع فيها.","If you let go of a piece on a square, the move is made and you cannot take it back."],["في المباريات الرسمية بتدوس على الساعة بعد النقلة. في الموقع الساعة بتقلب لوحدها، بس اتعلّم تبطّل تلمس قطعك قبل ما تقرر.","In official games you press the clock after moving. Here the clock flips by itself, but learn to decide before you touch anything."]],"fen": "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1","goal": {"k": "any"},"hint": ["جرّب: قرر الأول إنت عايز تلعب إيه، وبعدها المس القطعة. العب أي نقلة قانونية.","Try it: decide what you want to play first, then touch the piece. Play any legal move."],"quiz": {"q": ["لمست حصانك وبعدين سيبت إيدك من غير ما تلعب — إيه الحكم؟","You touch your knight and let go without moving it. What happens?"],"o": [["لازم تلعب الحصان، إلا لو مفيش نقلة قانونية ليه","You must move the knight, unless it has no legal move"],["مفيش مشكلة، تلعب أي قطعة","Nothing, you may move any piece"],["تخسر المباراة","You lose the game"]],"a": 0,"why": ["القاعدة بسيطة: اللمس = التزام. عشان كده فكر قبل ما تلمس.","The rule is simple: touching is a commitment. So think before you touch."]}},{"id": 19,"lvl": 3,"t": ["الشوكة","The fork"],"p": [["الشوكة: قطعة واحدة بتهدد حاجتين في نفس الوقت، فالخصم ينفع ينقذ واحدة بس.","A fork: one piece attacks two things at once, so the opponent can save only one."],["الحصان أشهر قطعة في الشوكات، لأن شوكته مش بتبان بسهولة. والوزير بيعمل شوكات قاتلة على القُطريات.","The knight is the most famous forking piece because its forks are hard to see. The queen also makes deadly forks on diagonals."],["أقوى شوكة هي اللي فيها كش: الخصم مضطر يحل الكش، وبعدها بتاخد القطعة التانية بهدوء.","The strongest fork comes with check: the opponent must answer the check, and then you take the other piece calmly."]],"fen": "2r3k1/8/8/5N2/8/8/8/4K3 w - - 0 1","goal": {"k": "to","to": [["f5","e7"]]},"hint": ["الحصان على f5. من e7 هو بيهدد الملك في g8 والرخ في c8 في نفس الوقت — كش وشوكة.","The knight is on f5. From e7 it attacks the king on g8 and the rook on c8 at the same time: check and fork."],"quiz": {"q": ["الشوكة بتحصل لما...","A fork happens when..."],"o": [["قطعة واحدة تهدد قطعتين (أو الملك وقطعة) في نفس الوقت","One piece attacks two pieces (or the king and a piece) at once"],["قطعتين يهددوا قطعة واحدة","Two pieces attack one piece"],["الملك يتحرك لمربع مهدد","The king moves to an attacked square"]],"a": 0,"why": ["قطعة واحدة، تهديدين. الخصم ينفع ينجّي واحد بس.","One piece, two threats. The opponent can only rescue one."]}},{"id": 20,"lvl": 3,"t": ["التثبيت","The pin"],"p": [["التثبيت: قطعة بتقف قدام قطعة أغلى منها، فالقطعة الأمامية مش قادرة تتحرك.","A pin: a piece stands in front of a more valuable piece, so the front piece cannot move."],["لو المثبت ورا القطعة هو الملك، القطعة المثبتة مش بتتحرك خالص. لو وراها الوزير مثلًا، تقدر تتحرك بس بتخسر الوزير.","If the king is behind it, the pinned piece cannot move at all. If a queen is behind it, it may move, but it loses the queen."],["الفيل والرخ والوزير بيثبتوا. الحصان ما بيثبتش أبدًا.","Bishops, rooks and queens pin. A knight can never pin."]],"fen": "4k3/8/2n5/8/8/8/8/4KB2 w - - 0 1","goal": {"k": "to","to": [["f1","b5"]]},"hint": ["طلّع الفيل من f1 لـ b5. كده الحصان c6 بقى مثبت قدام ملكه على e8.","Bring the bishop from f1 to b5. Now the knight on c6 is pinned in front of its king on e8."],"quiz": {"q": ["لو قطعة مثبتة للملك، ينفع تتحرك؟","Can a piece pinned to the king move?"],"o": [["لأ خالص — لأن ملكها هيبقى في كش","No, not at all, because its king would be in check"],["أيوه لو عايزة","Yes if it wants to"],["أيوه بس نقلة واحدة","Yes, one square"]],"a": 0,"why": ["المثبت للملك متجمّد تمامًا. وده اللي بيخلي التثبيت قوي: بيعطّل قطعة من غير ما تاخدها.","A piece pinned to the king is frozen. That is what makes a pin strong: it disables a piece without taking it."]}},{"id": 21,"lvl": 3,"t": ["الاكتشاف","Discovered attack"],"p": [["الاكتشاف: بتحرك قطعة، فالطريق بيتفتح لقطعة تانية وراها تعمل كش أو تهدد قطعة.","A discovered attack: you move one piece, and the path opens for another piece behind it to give check or attack."],["القطعة اللي بتتحرك بتبقى «مجانية» في نفس الوقت: بتعمل تهديد جديد وهي ماشية.","The piece that moves is free at the same time: it makes a new threat as it goes."],["لو القطعة اللي اتحركت عملت كش هي كمان، يبقى ده كش مزدوج — وهنشوفه في الدرس اللي بعده.","If the piece that moved also gives check, that is a double check, which is the next lesson."]],"fen": "4k3/8/2n5/8/4B3/8/8/K3R3 w - - 0 1","goal": {"k": "check"},"hint": ["الفيل على e4 هو اللي سادد طريق الرخ على عمود e. حرّك الفيل لأي مكان (أحسن حاجة: ياخد الحصان على c6) — الرخ هيعمل كش.","The bishop on e4 is blocking the rook's file. Move the bishop anywhere (best: take the knight on c6) and the rook gives check."],"quiz": {"q": ["الاكتشاف بيحصل لما...","A discovered attack happens when..."],"o": [["تحرك قطعة فتفتح الطريق لقطعة تانية وراها تعمل كش","You move a piece and open the path for another piece behind it to give check"],["تاكل قطعة الخصم","You capture an enemy piece"],["تعمل كش بقطعتين في نفس الوقت","Two pieces give check at once"]],"a": 0,"why": ["قطعة بتتحرك، وقطعة تانية بتتكشف وراها. عشان كده بنسميه اكتشاف.","One piece moves, another is uncovered behind it. That is why it is called discovered."]}},{"id": 22,"lvl": 3,"t": ["الكش المزدوج","Double check"],"p": [["الكش المزدوج: قطعتين بيعملوا كش على الملك في نفس الوقت. غالبًا بيحصل مع اكتشاف: القطعة اللي اتحركت عملت كش، واللي وراها كمان.","Double check: two pieces give check to the king at the same time. It usually comes from a discovery: the piece that moved gives check, and so does the one behind it."],["أقوى نقلة في الشطرنج: الخصم ملوش حل غير الهروب بالملك. مينفعش ياكل قطعة واحدة (التانية هتفضل بتعمل كش) ومينفعش يصد.","It is the strongest move in chess: the opponent has no answer but to move the king. Capturing one piece leaves the other checking, and blocking cannot stop two lines."],["لو الكش المزدوج معاه تهديد تاني، بيبقى مات في الغالب.","When a double check comes with another threat, it is usually mate."]],"fen": "4k3/8/8/8/4N3/8/8/K3R3 w - - 0 1","goal": {"k": "doublecheck"},"hint": ["الحصان على e4 سادد طريق الرخ. لو نقلته لـ f6، الحصان بيعمل كش على e8 والرخ كمان (بعد ما الطريق فتح).","The knight on e4 blocks the rook. Move it to f6 and the knight checks e8 while the rook checks too, now that the file is open."],"quiz": {"q": ["في الكش المزدوج، إيه الحل الوحيد للخصم؟","In double check, what is the opponent's only answer?"],"o": [["يهرب بالملك — مينفعش يصد أو ياكل قطعة واحدة","Move the king: blocking or capturing one piece does not help"],["ياكل القطعة القريبة","Capture the nearest piece"],["يحط قطعة في النص","Block with a piece"]],"a": 0,"why": ["كشين في نفس الوقت = مفيش صد ولا أكل ينفع. الهروب بس.","Two checks at once means no block and no single capture works. Only the king can move."]}},{"id": 23,"lvl": 3,"t": ["إماطة الحارس","Removing the defender"],"p": [["إماطة الحارس: قطعة الخصم محمية، مش هتقدر تاخدها. الحل: شيل الحامي الأول، وبعدها القطعة تبقى بلا حماية.","Removing the defender: the enemy piece is defended, so you cannot take it. The answer is to remove the defender first, and then the piece is on its own."],["ساعات الحامي بيتشال بأكل، وساعات بتضحية صغيرة عشان تكسب قطعة كبيرة.","Sometimes the defender is captured, sometimes you sacrifice a small piece to win a big one."],["قبل ما تاخد أي قطعة، اسأل: مين بيحميها؟ وبعدين: أقدر أشيل الحامي؟","Before taking any piece, ask: who defends it? Then: can I remove the defender?"]],"fen": "4k3/8/4n3/5B2/3q4/8/8/Q3K3 w - - 0 1","goal": {"k": "to","to": [["f5","e6"]]},"hint": ["وزير الخصم على d4 محمي بالحصان e6. فيلك على f5 ياخد الحصان — وبعدها وزيرك على a1 هياخد الوزير.","The enemy queen on d4 is defended by the knight on e6. Your bishop on f5 takes the knight, and then your queen on a1 takes the queen."],"quiz": {"q": ["إماطة الحارس يعني إيه؟","What does removing the defender mean?"],"o": [["تشيل القطعة اللي بتحمي قطعة تانية، وبعدها تاخد المحمية","Take the piece that guards another piece, then take the guarded one"],["تاخد الملك","Take the king"],["تحمي قطعك","Protect your own pieces"]],"a": 0,"why": ["شيل الحامي، وبعدها الضحية بقت لوحدها.","Remove the guard, and the victim is alone."]}},{"id": 24,"lvl": 3,"t": ["تشتيت المدافع","Deflection"],"p": [["التشتيت: بتجبر القطعة اللي بتحمي مربع إنها تسيبه — غالبًا بتضحية بتخليها مضطرة تروح مكان تاني.","Deflection: you force the piece guarding a square to leave it, usually with a sacrifice it cannot decline."],["أشهر شكل: تضحية رخ على مربع محمي، الحامي مضطر ياخد، وبعدها الوزير بينزل على نفس المربع ويعمل مات.","The classic shape: sacrifice a rook on a defended square, the guard must take, and then your queen lands on that same square and mates."],["الفرق بينه وبين إماطة الحارس: هنا الحامي مش بيتشال، بيتشال من مكانه بس.","The difference from removing the defender: here the guard is not captured, only pulled away."]],"fen": "q5k1/5ppp/8/Q7/8/8/8/3R2K1 w - - 0 1","goal": {"k": "to","to": [["d1","d8"]]},"hint": ["الرخ من d1 لـ d8: كش. وزير الخصم على a8 مضطر ياخده، وبعدها وزيرك اللي على a5 ياخد وزيره على d8 — مات.","Rook from d1 to d8: check. The enemy queen on a8 must take it, and then your queen on a5 takes on d8: mate."],"quiz": {"q": ["التشتيت بيعتمد على إيه؟","What does deflection rely on?"],"o": [["إنك تجبر المدافع يسيب مكانه، غالبًا بتضحية","Forcing the defender to leave its post, usually with a sacrifice"],["إنك تحمي قطعك كلها","Protecting all your pieces"],["إنك تعمل تبييت","Castling"]],"a": 0,"why": ["الحامي مش بيتشال، بيتشال من مكانه. عشان كده التضحية بتشتغل.","The guard is not captured, it is pulled away. That is why the sacrifice works."]}},{"id": 25,"lvl": 3,"t": ["مات الصف الأخير","Back-rank mate"],"p": [["أشهر مات في الشطرنج: الملك واقف ورا بيادقه (f7 g7 h7) والرخ أو الوزير بينزل على الصف الأخير ويعمل كش — الملك مش لاقي مربع.","The most common mate in chess: the king sits behind its pawns (f7, g7, h7) and a rook or queen lands on the back rank with check, leaving the king no square."],["الغلطة اللي بتخلي المات ده يحصل: تسيب «نافذة» للملك — مربع فاضي في البيادق.","The mistake that allows it: leaving no window for the king, a free square among the pawns."],["في المباراة، لو خصمك عنده رخ أو وزير على عمود مفتوح ناحية الصف الأخير، اعمل نافذة فورًا.","In a game, if your opponent has a rook or queen on an open file toward the back rank, make a window at once."]],"fen": "6k1/5ppp/8/8/8/8/5PPP/4R1K1 w - - 0 1","goal": {"k": "mate"},"hint": ["الرخ على e1 وعمود e فاضي. طلّعه لـ e8 — كش، والملك محبوس ورا بيادقه f7 g7 h7.","The rook is on e1 and the e-file is empty. Send it to e8: check, and the king is trapped behind its pawns f7, g7 and h7."],"quiz": {"q": ["مات الصف الأخير بيحصل إمتى؟","When does a back-rank mate happen?"],"o": [["لما الملك يقف ورا بيادقه ومفيش مربع هروب في الصف الأخير","When the king sits behind its pawns with no escape square on the back rank"],["لما الملك يبقى في نص الرقعة","When the king is in the middle of the board"],["لما مفيش قطع غير الملوك","When only kings are left"]],"a": 0,"why": ["الملك محبوس ببيادقه، والصف الأخير مكشوف. الحل الوقائي: نافذة للملك.","The king is boxed in by its own pawns and the back rank is open. The preventive fix: a window for the king."]}},{"id": 26,"lvl": 3,"t": ["مات بالوزير والرخ","Queen and rook mate"],"p": [["الوزير والرخ مع بعض بيعملوا مات بسهولة: الرخ بيعمل الكش، والوزير بيقفل مربعات الهروب (أو العكس).","A queen and rook together mate easily: the rook gives check while the queen covers the escape squares (or the other way round)."],["القاعدة: الوزير ما بيعملش كش لوحده وهو جنب الملك، لأنه محتاج حماية. خلي الرخ هو اللي يعمل الكش.","The rule: a queen does not check on its own next to the king, because it needs protection. Let the rook give the check."],["ده المات اللي هتستخدمه كتير في النهايات، فاتعلّمه كويس.","This is the mate you will use most in the endgame, so learn it well."]],"fen": "7k/8/6Q1/8/8/8/8/R6K w - - 0 1","goal": {"k": "mate"},"hint": ["الوزير على g6 قافل g7 وh7 وg8. الرخ على a1: طلّعه لـ a8 — كش، والملك مش لاقي مكان.","The queen on g6 covers g7, h7 and g8. Take the rook from a1 to a8: check, and the king has nowhere to go."],"quiz": {"q": ["الوزير والرخ بيعملوا مات إزاي؟","How do a queen and rook mate?"],"o": [["الوزير بيقفل مربعات الهروب والرخ بيعمل الكش","The queen covers the escape squares and the rook gives check"],["الملك بيساعدهم","The king helps them"],["بالتبييت","By castling"]],"a": 0,"why": ["قطعة بتقفل، وقطعة بتكش. ده الشكل الأساسي للمات بالوزير والرخ.","One piece covers, one piece checks. That is the basic shape of this mate."]}},{"id": 27,"lvl": 4,"t": ["السيطرة على المركز","Controlling the centre"],"p": [["المركز هو المربعات e4 وd4 وe5 وd5. القطعة اللي في المركز بتوصل لمربعات أكتر من اللي على الجنب.","The centre is e4, d4, e5 and d5. A piece in the centre reaches more squares than one on the edge."],["أشهر بداية: e4 أو d4 — بيفتحوا الطريق للفيل والوزير وبيسيطروا على مربعات مهمة.","The most common first move: e4 or d4. They open lines for the bishop and queen and control important squares."],["مش لازم تحتل المركز بقطع، ينفع تراقبه بقطعك. المهم إن قطعك تشتغل في نص الرقعة.","You do not have to occupy the centre with pieces; you can control it from a distance. What matters is that your pieces work in the middle of the board."]],"fen": "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1","goal": {"k": "to","to": [["e2","e4"],["d2","d4"]]},"hint": ["قدّم جندي المركز: e2→e4 أو d2→d4. أي واحد فيهم بيحتل مربع مركزي.","Push a centre pawn: e2 to e4 or d2 to d4. Either one occupies a central square."],"quiz": {"q": ["ليه المركز مهم؟","Why does the centre matter?"],"o": [["لأن القطع اللي في المركز بتوصل لأماكن أكتر","Because pieces in the centre reach more squares"],["لأنه بيحمي الملك بس","Because it only protects the king"],["مش مهم","It does not matter"]],"a": 0,"why": ["القطعة المركزية عندها اختيارات أكتر، والاختيارات هي القوة في الشطرنج.","A central piece has more options, and options are power in chess."]}},{"id": 28,"lvl": 4,"t": ["تطوير القطع","Developing your pieces"],"p": [["التطوير: تطلّع الحصنة والفيلة من مكانهم الأولي لمربعات بتشتغل فيها. القطعة اللي على a1 أو h1 مش بتعمل حاجة.","Development: getting your knights and bishops out of their starting squares and into squares where they work. A piece on a1 or h1 does nothing."],["القاعدة: طلّع قطعة جديدة كل نقلة في الافتتاحية، وبلاش تحرك نفس القطعة مرتين من غير سبب.","The rule: bring out a new piece every move in the opening, and avoid moving the same piece twice without reason."],["بعد التطوير بيجي التبييت، وبعدها بتبدأ تشتغل على خطة.","Development is followed by castling, and then you start working on a plan."]],"fen": "rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 1","goal": {"k": "to","to": [["g1","f3"],["b1","c3"]]},"hint": ["طلّع حصان: g1→f3 أو b1→c3. الاتنين بيحتلوا مربعات في المركز.","Develop a knight: g1 to f3 or b1 to c3. Both take central squares."],"quiz": {"q": ["التطوير معناه إيه؟","What does development mean?"],"o": [["تطلّع قطعك من مكانها الأولي بسرعة عشان تشتغل","Getting your pieces out of their starting squares quickly so they work"],["تحرك الجداد كتير","Moving pawns a lot"],["تحرك الملك بدري","Moving the king early"]],"a": 0,"why": ["القطع النايمة على الصف الأول مش بتعمل حاجة. طلّعها بسرعة.","Pieces asleep on the first rank do nothing. Bring them out early."]}},{"id": 29,"lvl": 4,"t": ["أمان الملك","King safety"],"p": [["أهم حاجة في الافتتاحية: ملكك يبقى آمن. التبييت بيحمي الملك وبيطلّع الرخ في نقلة واحدة.","The most important thing in the opening: keep your king safe. Castling protects the king and brings the rook out in one move."],["بلاش تحرك البيادق اللي قدام الملك من غير سبب — كل بيدق بيتحرك بيسيب مربع ضعيف.","Do not push the pawns in front of your king without reason: every pawn that moves leaves a weak square."],["الملك في النص خطر جدًا في الافتتاحية، حتى لو انت متقدم في القطع.","A king in the middle is very dangerous in the opening, even if you are ahead in material."]],"fen": "r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4","goal": {"k": "castle"},"hint": ["كل قطعك طلعت. اعمل تبييت قصير: الملك e1→g1.","All your pieces are out. Castle short: the king from e1 to g1."],"quiz": {"q": ["أهم حاجة تحمي بيها ملكك في الافتتاحية؟","What best protects your king in the opening?"],"o": [["التبييت بدري","Castling early"],["طلوع الوزير بدري","Bringing the queen out early"],["تحريك الجداد على الجنب","Pushing the flank pawns"]],"a": 0,"why": ["التبييت = ملك آمن + رخ فعّال. مفيش نقلة بتعمل الاتنين دول.","Castling gives a safe king and an active rook. No other move does both."]}},{"id": 30,"lvl": 4,"t": ["بنية البيادق","Pawn structure"],"p": [["البيادق هي هيكل الموقف: هي اللي بتحدد فين قطعك تقدر تشتغل وفين لأ. البيادق ما بترجعش، فكل نقلة فيها قرار دايم.","Pawns are the frame of the position: they decide where your pieces can work and where they cannot. Pawns never go back, so every pawn move is a permanent decision."],["البيادق المزدوجة (اتنين على نفس العمود) والمنعزلة (مفيش جنبها بيدق) ضعيفة، لأن مفيش بيدق بيحميها.","Doubled pawns (two on one file) and isolated pawns (no pawn beside them) are weak, because no pawn defends them."],["قاعدة عملية: خد بالبيدق ناحية المركز، لأن ده بيخلي بيادقك متماسكة.","A practical rule: capture toward the centre, because that keeps your pawns connected."]],"fen": "4k3/8/8/3p4/4P3/8/8/4K3 w - - 0 1","goal": {"k": "to","to": [["e4","d5"]]},"hint": ["جنديك على e4 وجندي الخصم على d5. خده: e4→d5 — ده بيدق ناحية المركز.","Your pawn is on e4 and the enemy pawn on d5. Take it: e4 to d5, a capture toward the centre."],"quiz": {"q": ["الجندي بياخد ناحية فين؟","Which way should a pawn capture?"],"o": [["ناحية المركز عشان يفضل متماسك","Toward the centre, to stay connected"],["ناحية الجنب","Toward the edge"],["مش بيفرق","It makes no difference"]],"a": 0,"why": ["الأكل ناحية المركز بيحافظ على تماسك البيادق وبيسيب مساحة أقل للخصم.","Capturing toward the centre keeps your pawns together and gives the opponent less space."]}},{"id": 31,"lvl": 4,"t": ["الأعمدة المفتوحة","Open files"],"p": [["العمود المفتوح: مفيش أي بيدق فيه. ده طريق سريع للرخ.","An open file: no pawns on it at all. That is a highway for a rook."],["الرخ على عمود مفتوح بيوصل للصف السابع، وده بيعمل ضغط رهيب على قطع الخصم.","A rook on an open file reaches the seventh rank, which puts huge pressure on the opponent's pieces."],["الخطوة الأولى: حط رخوك في الأعمدة المفتوحة، وبعدها فكر في التهديدات.","The first step: put your rooks on open files, then think about threats."]],"fen": "4k3/1p3ppp/p1p5/8/8/2N5/PP3PPP/R3K2R w KQkq - 0 1","goal": {"k": "to","to": [["a1","d1"]]},"hint": ["عمود d فاضي تمامًا من البيادق. انقل الرخ من a1 لـ d1.","The d-file is completely free of pawns. Bring the rook from a1 to d1."],"quiz": {"q": ["الرخ بيبقى أقوى فين؟","Where is a rook strongest?"],"o": [["في عمود مفتوح أو نصف مفتوح","On an open or half-open file"],["في الجناب","On the edge"],["جنب الملك","Next to the king"]],"a": 0,"why": ["العمود المفتوح هو الطريق، والصف السابع هو الهدف.","The open file is the road and the seventh rank is the target."]}},{"id": 32,"lvl": 4,"t": ["الافتتاحية الإيطالية","The Italian opening"],"p": [["الإيطالية من أقدم وأسهل الافتتاحيات: 1.e4 e5 2.Nf3 Nc6 3.Bc4. الفيل بيراقب f7 — أضعف مربع عند الأسود.","The Italian is one of the oldest and easiest openings: 1.e4 e5 2.Nf3 Nc6 3.Bc4. The bishop eyes f7, Black's weakest square."],["بعد كده بتطوّر وتعمل تبييت، وبتبدأ تضغط على المركز.","From there you develop, castle, and start pressing on the centre."],["ميزتها للمبتدئ: كل نقلة ليها هدف واضح، ومفيش نظريات كتير تحفظها.","Its advantage for a beginner: every move has a clear purpose, and there is little theory to memorise."]],"fen": "r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 0 1","goal": {"k": "to","to": [["f1","c4"]]},"hint": ["فيلك على f1. طلّعه لـ c4 — ده الفيل الإيطالي اللي بيراقب f7.","Your bishop is on f1. Bring it to c4: that is the Italian bishop, eyeing f7."],"quiz": {"q": ["الفيل في c4 بيراقب أنهي مربع خطير؟","Which dangerous square does the bishop on c4 aim at?"],"o": [["f7 — أضعف مربع عند الأسود","f7, Black's weakest square"],["a1","a1"],["h8","h8"]],"a": 0,"why": ["f7 بيحميه الملك بس في الأول، فبتبقى نقطة ضغط دايمة في الإيطالية.","Only the king defends f7 at first, so it is a permanent pressure point in the Italian."]}},{"id": 33,"lvl": 4,"t": ["الافتتاحية الإسبانية","The Spanish opening"],"p": [["الإسبانية (Ruy Lopez): 1.e4 e5 2.Nf3 Nc6 3.Bb5. الفيل بيراقب الحصان اللي بيحمي e5.","The Spanish (Ruy Lopez): 1.e4 e5 2.Nf3 Nc6 3.Bb5. The bishop eyes the knight that defends e5."],["الفكرة: تضغط على e5 من بعيد وتخلي الأسود يدافع طول الوقت.","The idea: pressure e5 from a distance and keep Black defending."],["أصعب شوية من الإيطالية، بس بتعلّمك فكرة مهمة: الضغط على المدافع أقوى من الهجوم المباشر.","A bit harder than the Italian, but it teaches an important idea: pressure on the defender is stronger than a direct attack."]],"fen": "r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 0 1","goal": {"k": "to","to": [["f1","b5"]]},"hint": ["من نفس الموقف، طلّع الفيل لـ b5 بدل c4 — دي الإسبانية.","From the same position, bring the bishop to b5 instead of c4: that is the Spanish."],"quiz": {"q": ["الافتتاحية الإسبانية بتبدأ بأنهي نقلة للفيل؟","Which bishop move starts the Spanish opening?"],"o": [["Bb5","Bb5"],["Bc4","Bc4"],["Qg4","Qg4"]],"a": 0,"why": ["Bb5 هي التوقيع. الفيل بيضغط على الحصان اللي بيحمي الجندي e5.","Bb5 is the signature. The bishop pressures the knight that guards the e5 pawn."]}},{"id": 34,"lvl": 4,"t": ["النهايات البسيطة: ملك وجندي","Simple endgames: king and pawn"],"p": [["نهاية ملك وجندي ضد ملك: القاعدة الذهبية إن ملكك يمشي قدام الجندي، عشان يفتحله الطريق ويحميه.","King and pawn against a king: the golden rule is that your king walks in front of the pawn, to open the road and protect it."],["لو الجندي اتقدم لوحده من غير الملك، الخصم بيوقفه. الملك هو اللي بيعمل الشغل.","If the pawn runs ahead alone, the opponent stops it. The king does the work."],["في أي نهاية، الملك بيبقى قطعة قوية. طلّعه من مكانه وشارك بيه.","In any endgame the king becomes a strong piece. Bring it out and use it."]],"fen": "8/8/8/4k3/8/3K4/4P3/8 w - - 0 1","goal": {"k": "to","to": [["e2","e3"],["e2","e4"]]},"hint": ["ملكك على d3 جنب الجندي. قدّم الجندي: e2→e3 (أو خطوتين لـ e4).","Your king is on d3 beside the pawn. Push the pawn: e2 to e3 (or two squares to e4)."],"quiz": {"q": ["في نهاية ملك وجندي، الملك المفروض يمشي فين؟","In a king and pawn endgame, where should the king go?"],"o": [["قدام الجندي عشان يفتحله الطريق","In front of the pawn, to open its path"],["ورا الجندي","Behind the pawn"],["على الجنب بعيد","Far away on the flank"]],"a": 0,"why": ["الملك قدام الجندي = الطريق مفتوح. الملك وراه = الجندي بيتوقف.","King in front means the road is open. King behind means the pawn gets stopped."]}},{"id": 35,"lvl": 4,"t": ["خطط الهجوم على الملك","Attacking the king"],"p": [["هجوم على الملك محتاج ٣ حاجات: قطع كفاية حوالين الملك، مدافعين قليلين، ومربع ضعيف تدخل منه.","An attack on the king needs three things: enough pieces around it, too few defenders, and a weak square to break through."],["قبل أي تضحية، عُدّ القطع: أنا عندي كام قطعة في الهجوم وهو عنده كام مدافع؟ لو العدد مش في صالحك، الهجوم هيفشل.","Before any sacrifice, count: how many pieces do I have in the attack and how many defenders does he have? If the numbers do not favour you, the attack fails."],["أشهر هدف: المربع h7 لو البيادق f7 وg7 وh7 ما اتحركوش، أو المربع اللي البيدق سابه.","The classic target: h7 when the pawns on f7, g7 and h7 have not moved, or the square a pawn has left behind."]],"fen": "6k1/6pp/8/7Q/8/3B4/8/5R1K w - - 0 1","goal": {"k": "mate"},"hint": ["الوزير على h5 والفيل على d3 بيحمي h7، والرخ على f1 قافل f8. خد الجندي h7 بالوزير: كش مات.","The queen on h5 and the bishop on d3 guard h7, and the rook on f1 covers f8. Take the h7 pawn with the queen: checkmate."],"quiz": {"q": ["قبل ما تهاجم الملك، إيه اللي لازم تشوفه؟","Before attacking the king, what must you check?"],"o": [["هل عندك قطع كافية حوالين الملك وهل المدافعين قليلين","Whether you have enough pieces around the king and few defenders"],["عدد قطعك الكلي","Your total number of pieces"],["الوقت المتبقي","The time left"]],"a": 0,"why": ["الهجوم محتاج قوة كافية وهدف ضعيف. غير كده بيبقى حرق قطع.","An attack needs enough force and a weak target. Otherwise it just throws pieces away."]}},{"id": 36,"lvl": 4,"t": ["أخطاء المبتدئين الشائعة","Common beginner mistakes"],"p": [["أشهر ٥ أخطاء: تحريك الوزير بدري، تأخير التبييت، تحريك نفس القطعة أكتر من مرة في الافتتاحية، الأكل الطمعان اللي بيخسر قطعة، وسيبان الصف الأخير مفتوح.","The five most common mistakes: bringing the queen out too early, delaying castling, moving the same piece more than once in the opening, a greedy capture that loses a piece, and leaving the back rank open."],["الغلطة مش إنك تلعب نقلة وحشة، الغلطة إنك تعيدها. بعد كل مباراة، شوف أول نقلة غلط وليه عملتها.","The mistake is not playing a bad move; it is repeating it. After every game, find the first bad move and ask why you played it."],["أحسن عادة: قبل أي نقلة، بص على قطع الخصم كلها واسأل: هو بيهدد إيه؟","The best habit: before every move, look at all your opponent's pieces and ask: what is he threatening?"]],"fen": "r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/2N2N2/PPPP1PPP/R1BQK2R w KQkq - 6 5","goal": {"k": "castle"},"hint": ["قطعك كلها طلعت. اعمل التبييت القصير: الملك e1→g1.","All your pieces are out. Castle short: the king from e1 to g1."],"quiz": {"q": ["إيه أشهر غلطة عند المبتدئين؟","What is the most common beginner mistake?"],"o": [["تحريك الوزير بدري وتأخير التبييت","Bringing the queen out early and delaying castling"],["التبييت بدري","Castling early"],["تطوير الحصنة","Developing knights"]],"a": 0,"why": ["الوزير بيتطارد بسهولة في الأول، والتبييت المتأخر بيخلي الملك هدف.","The queen is easily chased in the opening, and late castling leaves the king a target."]}}];

  var LEVELS = [
    { n: 1, name: ['الأساسيات', 'The basics'], desc: ['الرقعة والقطع: كل قطعة بتمشي إزاي.', 'The board and the pieces: how each one moves.'] },
    { n: 2, name: ['قواعد مهمة', 'Key rules'], desc: ['الترقية، التعدي، التعادل، وقواعد اللعب.', 'Promotion, en passant, draws and the rules of play.'] },
    { n: 3, name: ['تكتيكات', 'Tactics'], desc: ['الشوكة، التثبيت، الاكتشاف، والموت المفاجئ.', 'Forks, pins, discoveries and quick mates.'] },
    { n: 4, name: ['استراتيجية وافتتاحيات', 'Strategy and openings'], desc: ['المركز، التطوير، الافتتاحيات، والنهايات.', 'The centre, development, openings and endgames.'] }
  ];

  var UI = {
    eg: {
      nav: 'اتعلم',
      title: 'اتعلم من الصفر',
      sub: 'كورس كامل من ٣٦ درس في ٤ مستويات. من أول ما تعرف الرقعة، لحد ما تلعب مباراة كاملة وانت فاهم كل نقلة.',
      start: 'ابدأ من الأول',
      cont: 'كمّل من حيث وقفت',
      overall: 'خلصت {n} من {t} درس',
      levelN: 'المستوى {n}',
      lessonN: 'الدرس {n}',
      ofTotal: 'الدرس {n} من {t}',
      back: 'كل الدروس',
      tryIt: 'جرّب بنفسك',
      reset: 'رجّع الرقعة',
      doneTag: 'خلص',
      openTag: 'ابدأ',
      lockedTag: 'مقفول',
      quizTitle: 'سؤال صغير',
      quizWait: 'خلّص التدريب اللي فوق الأول، وبعدها السؤال.',
      correct: 'تمام، كده صح!',
      taskDone: 'شاطر — خلّصت التدريب.',
      notGoal: 'دي نقلة قانونية، بس مش اللي طالبها. جرّب تاني.',
      notCheck: 'نقلة قانونية، بس مش كش. جرّب تاني.',
      checkNotMate: 'كش صح، بس الملك لسه ليه حل. جرّب تاني.',
      wrongAns: 'مش صح. فكر تاني وجرّب.',
      rightAns: 'صح!',
      nextLesson: 'الدرس اللي بعده',
      prevLesson: 'الدرس اللي قبله',
      finish: 'خلّصت الكورس كله — بقيت لاعب شطرنج بجد',
      finishSub: 'تقدر ترجع أي درس وقت ما تحب من صفحة القسم.',
      lockedTitle: 'الدرس ده مقفول',
      lockedBody: 'لازم تخلّص الدروس اللي قبله الأول. كل درس بيفتح اللي بعده.',
      goUnlocked: 'روح للدرس اللي عليك',
      pickLeft: 'فاضل {n} مربع. دوس على {sq}.',
      pickWrong: 'لأ، ده مش {sq}. بص على الأعمدة (a–h) والصفوف (1–8) وجرّب تاني.',
      pickDone: 'تمام — كده عرفت تقرا المربعات.',
      promoteTitle: 'الترقية: اختار قطعة',
      cancel: 'إلغاء',
      lessonOf: '{n} / {t}'
    },
    en: {
      nav: 'Learn',
      title: 'Learn from scratch',
      sub: 'A full 36-lesson course in 4 levels. From the first square to playing a whole game with confidence.',
      start: 'Start from the beginning',
      cont: 'Continue where you stopped',
      overall: '{n} of {t} lessons done',
      levelN: 'Level {n}',
      lessonN: 'Lesson {n}',
      ofTotal: 'Lesson {n} of {t}',
      back: 'All lessons',
      tryIt: 'Try it yourself',
      reset: 'Reset the board',
      doneTag: 'Done',
      openTag: 'Start',
      lockedTag: 'Locked',
      quizTitle: 'Quick check',
      quizWait: 'Finish the practice above first, then the question.',
      correct: 'That is it!',
      taskDone: 'Nice, practice done.',
      notGoal: 'Legal move, but not the one asked for. Try again.',
      notCheck: 'Legal move, but no check. Try again.',
      checkNotMate: 'Check, but the king still has a way out. Try again.',
      wrongAns: 'Not right. Think again and retry.',
      rightAns: 'Correct!',
      nextLesson: 'Next lesson',
      prevLesson: 'Previous lesson',
      finish: 'You finished the whole course — you can really play now',
      finishSub: 'You can reopen any lesson from the section page.',
      lockedTitle: 'This lesson is locked',
      lockedBody: 'Finish the lessons before it first. Each one unlocks the next.',
      goUnlocked: 'Go to your next lesson',
      pickLeft: '{n} squares left. Tap {sq}.',
      pickWrong: 'Not that one. Read the files (a–h) and ranks (1–8) and try again.',
      pickDone: 'Good — you can read squares now.',
      promoteTitle: 'Promotion: pick a piece',
      cancel: 'Cancel',
      lessonOf: '{n} / {t}'
    }
  };

  /* ---------- helpers ---------- */
  function lang() {
    var l = (window.I18N && window.I18N.getLang) ? window.I18N.getLang() : 'ar';
    // the lessons ship in Arabic and English only: Arabic for ar/eg, English for every other language
    return (l === 'ar' || l === 'eg') ? 'eg' : 'en';
  }
  function t(key, params) {
    var d = UI[lang()] || UI.eg;
    var s = d[key];
    if (s == null) s = UI.en[key];
    if (s == null) return key;
    if (params) {
      s = s.replace(/\{(\w+)\}/g, function (m, k) { return params[k] != null ? params[k] : m; });
    }
    return s;
  }
  function pick(pair) {
    if (pair == null) return '';
    if (typeof pair === 'string') return pair;
    return lang() === 'en' ? (pair[1] || pair[0] || '') : (pair[0] || pair[1] || '');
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
  function total() { return LESSONS.length; }

  /* ---------- progress ---------- */
  var prog = loadProgress();

  function loadProgress() {
    var empty = { done: {}, v: 1 };
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return empty;
      var d = JSON.parse(raw);
      if (!d || typeof d !== 'object') return empty;
      var done = {};
      if (d.done && typeof d.done === 'object') {
        for (var k in d.done) {
          if (Object.prototype.hasOwnProperty.call(d.done, k) && d.done[k]) done[+k] = 1;
        }
      }
      return { done: done, v: 1 };
    } catch (e) { return empty; }
  }
  function saveProgress() {
    try { localStorage.setItem(KEY, JSON.stringify(prog)); } catch (e) {}
  }
  function isDone(id) { return !!prog.done[id]; }
  function markDone(id) {
    if (isDone(id)) return;
    prog.done[id] = 1;
    saveProgress();
  }
  function doneCount() {
    var n = 0;
    for (var i = 1; i <= total(); i++) if (isDone(i)) n++;
    return n;
  }
  function unlocked(id) {
    if (id <= 1) return true;
    for (var i = 1; i < id; i++) if (!isDone(i)) return false;
    return true;
  }
  function nextId() {
    for (var i = 1; i <= total(); i++) if (!isDone(i)) return i;
    return total();
  }
  function levelDone(lv) {
    var n = 0;
    LESSONS.forEach(function (l) { if (l.lvl === lv && isDone(l.id)) n++; });
    return n;
  }
  function levelTotal(lv) {
    var n = 0;
    LESSONS.forEach(function (l) { if (l.lvl === lv) n++; });
    return n;
  }

  /* ---------- routing ---------- */
  function routeParts() {
    return ((location.hash || '#/home').replace(/^#\/?/, '') || 'home').split('/');
  }
  function go(hash) {
    if (location.hash === hash) Learn.render();
    else location.hash = hash;
  }
  function goLesson(id) { go('#/learn/' + id); }

  /* ---------- section page ---------- */
  function iconCheck() {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12.5 9.5 18 20 6.5"/></svg>';
  }
  function iconLock() {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="4.5" y="10.5" width="15" height="10" rx="3"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/></svg>';
  }
  function iconChev() {
    return '<svg class="learn-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>';
  }

  function renderSection(host) {
    var done = doneCount(), all = total(), pct = all ? Math.round(done / all * 100) : 0;
    var next = nextId();
    var wrap = el('div', 'page learn-page');
    var head = '<section class="learn-hero">' +
      '<h1 class="learn-h1">' + esc(t('title')) + '</h1>' +
      '<p class="learn-sub">' + esc(t('sub')) + '</p>' +
      '<div class="learn-hero-actions">' +
        '<button class="btn primary big" id="learnGo">' + esc(done ? t('cont') : t('start')) + '</button>' +
      '</div>' +
      '<div class="learn-progress">' +
        '<div class="learn-bar"><i style="width:' + pct + '%"></i></div>' +
        '<div class="learn-progress-lab">' + esc(t('overall', { n: done, t: all })) + '</div>' +
      '</div>' +
      '</section>';
    var body = LEVELS.map(function (lv) {
      var items = LESSONS.filter(function (l) { return l.lvl === lv.n; });
      var d = levelDone(lv.n), tot = levelTotal(lv.n);
      var lp = tot ? Math.round(d / tot * 100) : 0;
      var list = items.map(function (l) {
        var doneL = isDone(l.id), lock = !unlocked(l.id);
        var cls = 'learn-item' + (doneL ? ' is-done' : '') + (lock ? ' is-locked' : '');
        if (!doneL && !lock && l.id === next) cls += ' is-next';
        var state = doneL ? iconCheck() : (lock ? iconLock() : iconChev());
        var tag = doneL ? t('doneTag') : (lock ? t('lockedTag') : t('openTag'));
        return '<button class="' + cls + '" data-id="' + l.id + '"' + (lock ? ' disabled' : '') + '>' +
          '<span class="learn-num">' + l.id + '</span>' +
          '<span class="learn-item-main">' +
            '<span class="learn-item-title">' + esc(pick(l.t)) + '</span>' +
            '<span class="learn-item-meta">' + esc(tag) + '</span>' +
          '</span>' +
          '<span class="learn-item-icon">' + state + '</span>' +
          '</button>';
      }).join('');
      return '<section class="learn-level">' +
        '<div class="learn-level-head">' +
          '<span class="learn-level-num">' + lv.n + '</span>' +
          '<span class="learn-level-text">' +
            '<span class="learn-level-name">' + esc(pick(lv.name)) + '</span>' +
            '<span class="learn-level-desc">' + esc(pick(lv.desc)) + '</span>' +
          '</span>' +
          '<span class="learn-level-count">' + d + '/' + tot + '</span>' +
        '</div>' +
        '<div class="learn-bar slim"><i style="width:' + lp + '%"></i></div>' +
        '<div class="learn-list">' + list + '</div>' +
        '</section>';
    }).join('');
    wrap.innerHTML = head + '<div class="learn-levels">' + body + '</div>';
    host.appendChild(wrap);

    var goBtn = wrap.querySelector('#learnGo');
    if (goBtn) goBtn.addEventListener('click', function () { snd('click'); goLesson(next); });
    wrap.querySelectorAll('.learn-item').forEach(function (b) {
      b.addEventListener('click', function () {
        if (b.disabled) return;
        snd('click');
        goLesson(+b.dataset.id);
      });
    });
  }

  /* ---------- lesson page ---------- */
  var live = { board: null, chess: null, timers: [] };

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
    live.chess = null;
    var ov = document.querySelector('.learn-overlay');
    if (ov && ov.parentNode) ov.parentNode.removeChild(ov);
  }

  function renderLocked(host, id) {
    var next = nextId();
    var wrap = el('div', 'page learn-page');
    wrap.innerHTML = '<div class="learn-top"><button class="learn-back" id="learnBack">← ' + esc(t('back')) + '</button></div>' +
      '<section class="learn-card learn-locked">' +
      '<div class="learn-lock-ico">' + iconLock() + '</div>' +
      '<h2 class="learn-h2">' + esc(t('lockedTitle')) + '</h2>' +
      '<p class="learn-sub2">' + esc(t('lockedBody')) + '</p>' +
      '<button class="btn primary" id="learnGoNext">' + esc(t('goUnlocked')) + '</button>' +
      '</section>';
    host.appendChild(wrap);
    wrap.querySelector('#learnBack').addEventListener('click', function () { go('#/learn'); });
    wrap.querySelector('#learnGoNext').addEventListener('click', function () { goLesson(next); });
  }

  function renderLesson(host, id) {
    var l = LESSONS[id - 1];
    if (!l) { renderSection(host); return; }
    if (!unlocked(id)) { renderLocked(host, id); return; }

    var wrap = el('div', 'page learn-page learn-lesson');
    var paras = l.p.map(function (p) { return '<p>' + esc(pick(p)) + '</p>'; }).join('');
    wrap.innerHTML =
      '<div class="learn-top">' +
        '<button class="learn-back" id="learnBack">← ' + esc(t('back')) + '</button>' +
        '<span class="learn-crumb">' + esc(t('levelN', { n: l.lvl })) + ' · ' + esc(t('ofTotal', { n: id, t: total() })) + '</span>' +
      '</div>' +
      '<h1 class="learn-h1">' + esc(pick(l.t)) + '</h1>' +
      '<div class="learn-text">' + paras + '</div>' +
      '<section class="learn-card learn-task">' +
        '<div class="learn-card-head"><span class="learn-chip">' + esc(t('tryIt')) + '</span></div>' +
        '<p class="learn-goal">' + esc(pick(l.hint)) + '</p>' +
        '<div class="learn-boardwrap"><div class="board-host" id="learnBoard"></div></div>' +
        '<div class="learn-fb" id="learnFb" aria-live="polite"></div>' +
        '<div class="learn-task-actions"><button class="btn ghost" id="learnReset">' + esc(t('reset')) + '</button></div>' +
      '</section>' +
      '<section class="learn-card learn-quiz is-locked" id="learnQuiz">' +
        '<div class="learn-card-head"><span class="learn-chip">' + esc(t('quizTitle')) + '</span></div>' +
        '<p class="learn-q">' + esc(pick(l.quiz.q)) + '</p>' +
        '<div class="learn-opts" id="learnOpts">' +
          l.quiz.o.map(function (o, i) {
            return '<button class="learn-opt" data-i="' + i + '" disabled>' + esc(pick(o)) + '</button>';
          }).join('') +
        '</div>' +
        '<div class="learn-fb" id="quizFb" aria-live="polite">' + esc(t('quizWait')) + '</div>' +
      '</section>' +
      '<div class="learn-nav" id="learnNav"></div>';
    host.appendChild(wrap);

    var fb = wrap.querySelector('#learnFb');
    var quizFb = wrap.querySelector('#quizFb');
    var quizCard = wrap.querySelector('#learnQuiz');
    var opts = Array.prototype.slice.call(wrap.querySelectorAll('.learn-opt'));
    var navEl = wrap.querySelector('#learnNav');
    var taskDone = false;
    var quizDone = isDone(id);

    wrap.querySelector('#learnBack').addEventListener('click', function () { go('#/learn'); });

    /* ---- quiz ---- */
    function renderNav() {
      var html = '';
      if (id > 1) html += '<button class="btn ghost" id="navPrev">' + esc(t('prevLesson')) + '</button>';
      if (isDone(id) && id < total()) html += '<button class="btn primary" id="navNext">' + esc(t('nextLesson')) + '</button>';
      if (isDone(id) && id === total()) html += '<div class="learn-finish">' + esc(t('finish')) + '<span>' + esc(t('finishSub')) + '</span></div>';
      navEl.innerHTML = html;
      var p = navEl.querySelector('#navPrev');
      if (p) p.addEventListener('click', function () { snd('click'); goLesson(id - 1); });
      var n = navEl.querySelector('#navNext');
      if (n) n.addEventListener('click', function () { snd('click'); goLesson(id + 1); });
    }

    function openQuiz() {
      taskDone = true;
      quizCard.classList.remove('is-locked');
      opts.forEach(function (b) {
        b.disabled = quizDone;
        if (quizDone && +b.dataset.i === l.quiz.a) b.classList.add('is-ok');
      });
      if (!quizDone) quizFb.textContent = '';
      else quizFb.innerHTML = '<b>' + esc(t('rightAns')) + '</b> ' + esc(pick(l.quiz.why));
      later(function () {
        if (quizCard.parentNode) quizCard.scrollIntoView({ block: 'start', behavior: 'smooth' });
      }, 260);
    }

    opts.forEach(function (b) {
      b.addEventListener('click', function () {
        if (!taskDone || isDone(id)) return;
        var i = +b.dataset.i;
        if (i === l.quiz.a) {
          b.classList.add('is-ok');
          opts.forEach(function (x) { x.disabled = true; });
          quizFb.innerHTML = '<b>' + esc(t('rightAns')) + '</b> ' + esc(pick(l.quiz.why));
          markDone(id);
          snd('win');
          renderNav();
        } else {
          b.classList.add('is-bad');
          quizFb.textContent = t('wrongAns');
          snd('illegal');
        }
      });
    });

    if (quizDone) { taskDone = true; }

    /* ---- board ---- */
    var chess = new Chess(l.fen);
    var hostEl = wrap.querySelector('#learnBoard');
    var goal = l.goal;
    var picked = [];
    var solved = false;

    var board = new window.Board(hostEl, {
      orientation: 'w',
      getMoves: function (sq) { return solved ? [] : chess.moves({ square: sq, verbose: true }); },
      canSelect: function (sq, color) { return !solved && color === chess.turn(); },
      onMove: function (from, to) { if (!solved) onMove(from, to); }
    });
    live.board = board;
    live.chess = chess;
    board.setPosition(chess);

    function say(msg, kind) {
      fb.textContent = msg;
      fb.className = 'learn-fb' + (kind ? ' ' + kind : '');
    }

    function win() {
      solved = true;
      board.setInteractive(false);
      say(t('taskDone'), 'ok');
      snd('win');
      if (quizDone) { quizCard.classList.remove('is-locked'); }
      openQuiz();
    }

    function attackersOnKing() {
      var side = chess.turn();
      var kingSq = null;
      chess.board().forEach(function (row) {
        row.forEach(function (c) { if (c && c.type === 'k' && c.color === side) kingSq = c.square; });
      });
      if (!kingSq) return 0;
      try { return chess.attackers(kingSq, side === 'w' ? 'b' : 'w').length; } catch (e) { return 0; }
    }

    function goalOk(mv) {
      var k = goal.k;
      if (k === 'to') {
        return goal.to.some(function (p) { return p[0] === mv.from && p[1] === mv.to; });
      }
      if (k === 'capture') return !!mv.captured;
      if (k === 'check') return chess.inCheck();
      if (k === 'mate') return chess.isCheckmate();
      if (k === 'doublecheck') return chess.inCheck() && attackersOnKing() >= 2;
      if (k === 'draw') return chess.isDraw();
      if (k === 'stalemate') return chess.isStalemate();
      if (k === 'promote') return !!mv.promotion;
      if (k === 'castle') return mv.flags.indexOf('k') > -1 || mv.flags.indexOf('q') > -1;
      if (k === 'ep') return mv.flags.indexOf('e') > -1;
      return true;
    }

    function whyNot() {
      if (goal.k === 'check') return t('notCheck');
      if (goal.k === 'mate' && chess.inCheck()) return t('checkNotMate');
      return t('notGoal');
    }

    function apply(from, to, promo) {
      var mv = null;
      try { mv = chess.move({ from: from, to: to, promotion: promo || 'q' }); } catch (e) { mv = null; }
      if (!mv) {
        board.setPosition(chess);
        board.flashIllegal();
        snd('illegal');
        say(whyNot(), 'bad');
        return;
      }
      if (goalOk(mv)) {
        board.animateMove(mv);
        if (mv.captured) snd('capture');
        else if (mv.promotion) snd('promote');
        else if (chess.inCheck()) snd('check');
        else snd('move');
        if (chess.inCheck() && !chess.isCheckmate()) board.setCheck(findKing(chess.turn()));
        win();
        return;
      }
      chess.undo();
      board.setPosition(chess);
      board.flashIllegal();
      snd('illegal');
      say(whyNot(), 'bad');
    }

    function findKing(side) {
      var sq = null;
      chess.board().forEach(function (row) {
        row.forEach(function (c) { if (c && c.type === 'k' && c.color === side) sq = c.square; });
      });
      return sq;
    }

    function onMove(from, to) {
      var promos = chess.moves({ square: from, verbose: true }).filter(function (m) {
        return m.to === to && m.promotion;
      });
      if (promos.length) {
        askPromotion(chess.turn(), function (p) {
          if (p) apply(from, to, p);
          else board.setPosition(chess);
        });
        return;
      }
      apply(from, to, null);
    }

    /* pick-a-square tasks (lesson 1) */
    if (goal.k === 'pick') {
      hostEl.classList.add('learn-pick');
      say(t('pickLeft', { n: goal.sq.length, sq: goal.sq[0] }), '');
      hostEl.addEventListener('pointerdown', function (e) {
        if (solved) return;
        var sq = board.eventSquare(e);
        if (!sq) return;
        var want = goal.sq[picked.length];
        if (sq === want) {
          picked.push(sq);
          var cell = board.squareEl(sq);
          if (cell) cell.classList.add('learn-hit');
          snd('click');
          if (picked.length >= goal.sq.length) {
            say(t('pickDone'), 'ok');
            win();
          } else {
            say(t('pickLeft', { n: goal.sq.length - picked.length, sq: goal.sq[picked.length] }), '');
          }
        } else {
          snd('illegal');
          say(t('pickWrong', { sq: want }), 'bad');
        }
      }, true);
    }

    /* reset */
    wrap.querySelector('#learnReset').addEventListener('click', function () {
      snd('click');
      if (solved) return;
      chess.load(l.fen);
      board.setPosition(chess);
      picked = [];
      say(goal.k === 'pick' ? t('pickLeft', { n: goal.sq.length, sq: goal.sq[0] }) : '', '');
      board.clearSelection();
    });

    /* a lesson already finished keeps its quiz answer, but the practice board
       stays usable so the player can try the exercise again any time. */
    if (quizDone) {
      quizCard.classList.remove('is-locked');
      quizFb.innerHTML = '<b>' + esc(t('rightAns')) + '</b> ' + esc(pick(l.quiz.why));
      opts.forEach(function (b) {
        b.disabled = true;
        if (+b.dataset.i === l.quiz.a) b.classList.add('is-ok');
      });
    }

    renderNav();
  }

  /* ---------- promotion picker (self-contained) ---------- */
  function askPromotion(color, cb) {
    var ov = el('div', 'learn-overlay');
    var box = el('div', 'learn-modal');
    box.innerHTML = '<div class="learn-modal-title">' + esc(t('promoteTitle')) + '</div>';
    var row = el('div', 'learn-promo');
    ['q', 'r', 'b', 'n'].forEach(function (p) {
      var b = el('button', 'learn-promo-btn');
      var svg = (window.PIECE_SVG && window.PIECE_SVG[color + p.toUpperCase()]) || '';
      b.innerHTML = '<svg viewBox="0 0 45 45" aria-hidden="true">' + svg + '</svg>';
      b.addEventListener('click', function () { close(); cb(p); });
      row.appendChild(b);
    });
    box.appendChild(row);
    var cancel = el('button', 'btn ghost learn-modal-cancel', esc(t('cancel')));
    cancel.addEventListener('click', function () { close(); cb(null); });
    box.appendChild(cancel);
    ov.appendChild(box);
    ov.addEventListener('click', function (e) { if (e.target === ov) { close(); cb(null); } });
    document.body.appendChild(ov);
    requestAnimationFrame(function () { ov.classList.add('in'); });
    function close() {
      ov.classList.remove('in');
      if (ov.parentNode) ov.parentNode.removeChild(ov);
    }
  }

  /* ---------- public ---------- */
  var Learn = {
    lessons: LESSONS,
    levels: LEVELS,
    render: function () {
      Learn.teardown();
      var view = document.getElementById('view');
      if (!view) return;
      view.innerHTML = '';
      var parts = routeParts();
      var id = parseInt(parts[1], 10) || 0;
      if (id) renderLesson(view, id);
      else renderSection(view);
      var navBtn = document.querySelector('[data-nav="learn"]');
      if (navBtn) {
        navBtn.classList.add('active');
        // on narrow screens the nav scrolls sideways; keep the active tab in view
        try { navBtn.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch (e) {}
      }
      window.scrollTo(0, 0);
    },
    teardown: teardown,
    progress: function () { return { done: doneCount(), total: total(), next: nextId() }; },
    reset: function () { prog = { done: {}, v: 1 }; saveProgress(); }
  };

  function install() {
    if (!window.App || window.App.__learnInstalled) return;
    window.App.__learnInstalled = true;

    var origRender = window.App.render;
    window.App.render = function () {
      var parts = routeParts();
      if (parts[0] === 'learn') {
        try {
          var g = window.App.currentGame && window.App.currentGame();
          if (g && g.destroy) g.destroy();
          if (window.App.setGame) window.App.setGame(null);
        } catch (e) {}
        if (window.Play) window.Play.game = null;
        document.body.classList.remove('game-mode');
        if (window.App.applyLang) window.App.applyLang();
        if (window.App.renderShell) window.App.renderShell();
        Learn.render();
        return;
      }
      Learn.teardown();
      return origRender.apply(window.App, arguments);
    };

    if (window.I18N && typeof window.I18N.t === 'function') {
      var origT = window.I18N.t;
      window.I18N.t = function (k, p) {
        if (k === 'nav.learn') return t('nav');
        return origT.call(window.I18N, k, p);
      };
    }
  }

  window.Learn = Learn;
  install();
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      install();
      if (routeParts()[0] === 'learn') Learn.render();
    });
  }
})();
