المحرك: Stockfish 19 Lite (WASM أحادي الخيط) — GPLv3.
الملفان sf-loader.js و sf.wasm محزومان داخل engine/engine-data.js بصيغة base64
حتى يعمل الموقع بفتح index.html مباشرة من المجلد، بدون سيرفر وبدون إنترنت.
المصدر: https://github.com/nmrugg/stockfish.js
القطع: Cburnett — CC BY-SA 3.0.

== تعديل الموقع بعد الحزمة (v117+) ==
الموقع بيحمّل ملفين بس: css/bundle.css و js/bundle.js.
أي تعديل في أي ملف js أو css قديم لازم يتجمّع تاني:

    node tools/bundle.mjs

ولو عايز تصغير كامل:  npm i -D terser  قبل تشغيل السكربت.
الملفات القديمة موجودة زي ما هي (مصدر)، بس المتصفح مش بيحمّلها.
