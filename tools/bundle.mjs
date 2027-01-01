/* tools/bundle.mjs — بيجمع ملفات الموقع في ملفين: css/bundle.css و js/bundle.js.
   اتشغّله بعد أي تعديل في أي ملف js أو css قديم:
       node tools/bundle.mjs            (تصغير كامل لو terser متسطّب)
       npm i -D terser && node tools/bundle.mjs
   من غير terser بيعمل تصغير بسيط (شيل التعليقات والمسافات) وبيسيب الملفات شغالة.
   ترتيب الملفات هنا هو نفس ترتيب التحميل القديم بالحرف — متغيّروش. */
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import zlib from 'node:zlib';

const ROOT = path.resolve(new URL('..', import.meta.url).pathname);
process.chdir(ROOT);

const CSS_FILES = [
  'css/app.css',
  'css/openings.css',
  'css/endgames.css',
  'css/skins.css',
  'css/stylepacks.css',
  'css/learn.css',
  'css/extras.css',
  'css/trainers.css',
  'css/chat.css',
  'css/tutorial.css',
  'css/report.css',
  'css/onboard.css',
  'css/progress.css',
  'css/quests.css',
  'css/a11y.css',
  'css/weekly.css',
  'css/schoolmode.css',
  'css/screenpack.css',
  'css/piecefocus.css',
  'css/matchlab.css',
  'css/variants.css',
  'css/palestine.css',
  'css/clubpack.css',
  'css/blindpos.css',
  'css/xptree.css',
  'css/coachplus.css',
  'css/path30.css',
  'css/voiceboard.css',
  'css/piecesounds.css',
  'css/newyear.css',
  'css/study.css',
  'css/insight.css',
  'css/chess960.css',
  'css/tournament.css',
  'css/badges.css',
  'css/opstats.css',
  'css/sharecard.css',
  'css/friendplus.css',
  'css/rivals.css',
  'css/puzzle.css',
  'css/friendbook.css',
  'css/backup.css',
  'css/review.css',
  'css/plan.css',
  'css/replay.css',
  'css/homeplan.css',
  'css/spots.css',
  'css/spotsreview.css',
  'css/premove.css',
  'css/histfilter.css',
  'css/myturn.css',
  'css/dialects.css',
  'css/citypacks.css',
  'css/audio.css',
  'css/music.css',
  'css/shapepacks.css',
  'css/themepacks.css',
  'css/cartoonpacks.css',
  'css/seasonpacks.css',
  'css/friendsuite.css',
  'css/jobpacks.css',
  'css/profilesuite.css',
  'css/toolsuite.css',
  'css/playsuite.css',
  'css/learnsuite.css',
  'css/trainsuite.css',
  'css/settingspro.css',
  'css/scanpacks.css',
  'css/memepack.css',
  'css/dialects2.css',
  'css/rivalpacks.css',
  'css/endtrain.css',
  'css/archive.css',
  'css/friendpuzzle.css',
  'css/clockrush.css',
  'css/anplus.css',
  'css/sitedesc.css',
  'css/responsive.css',
  'css/topbar.css',
  'css/setnav.css',
  'css/questsxp.css',
  'css/streak.css',
  'css/postmatch.css',
  'css/unlockfx.css',
  'css/levelbadge.css',
  'css/refshare.css',
  'css/accent.css',
  'css/calmbg.css',
  'css/heroboard.css',
  'css/calmhome.css',
  'css/weeklygoals.css',
  'css/icons.css',
  'css/quality.css',
];
const JS_FILES = [
  'js/pieces.js',
  'js/anplus.js',
  'js/anlevel.js',
  'js/chess.min.js',
  'js/i18n.js',
  'js/store.js',
  'js/icons.js',
  'js/quality.js',
  'js/fxplus.js',
  'js/points.js',
  'js/audio.js',
  'js/themepacks.js',
  'js/newthemes.js',
  'js/themes2.js',
  'js/profilesuite.js',
  'js/endtrain.js',
  'js/board.js',
  'js/engine.js',
  'js/game.js',
  'js/stages.js',
  'js/history.js',
  'js/training.js',
  'js/trainers.js',
  'js/app.js',
  'data/music-tracks.js',
  'js/music.js',
  'js/setnav.js',
  'js/report.js',
  'js/play.js',
  'js/progress.js',
  'js/feedback.js',
  'js/chat.js',
  'js/tutorial.js',
  'js/onboard.js',
  'data/glossary.js',
  'js/extras.js',
  'js/openings.js',
  'js/endgames.js',
  'js/pgn.js',
  'js/stylepacks.js',
  'js/logos.js',
  'js/quests.js',
  'js/a11y.js',
  'js/weekly.js',
  'js/piecefocus.js',
  'js/palestine.js',
  'js/blindpos.js',
  'js/xptree.js',
  'js/coachplus.js',
  'js/path30.js',
  'js/voiceboard.js',
  'js/piecesounds.js',
  'js/newyear.js',
  'js/study.js',
  'js/badges.js',
  'js/puzzle.js',
  'js/plan.js',
  'js/homeplan.js',
  'js/premove.js',
  'js/trainfix.js',
  'js/histfilter.js',
  'js/myturn.js',
  'js/responsive.js',
  'js/dialects.js',
  'js/pwa.js',
  'js/clockrush.js',
  'js/topstrips.js',
  'js/questsxp.js',
  'js/streak.js',
  'js/postmatch.js',
  'js/unlockfx.js',
  'js/levelbadge.js',
  'js/refshare.js',
  'js/accent.js',
  'js/calmbg.js',
  'js/weeklygoals.js',
  'js/heroboard.js',
  'js/calmhome.js',
  'js/boot.js',
];

const gz = (s) => zlib.gzipSync(Buffer.from(s), { level: 9 }).length;
const kb = (n) => (n / 1024).toFixed(1) + ' KB';

function stripCss(t) {
  return t.replace(/\/\*[\s\S]*?\*\//g, '')
          .replace(/[ \t]+/g, ' ')
          .replace(/\s*\n\s*/g, '\n')
          .trim();
}

/* بيدوّر على terser في المشروع، أو في المسار اللي في TERSER (مجلد فيه node_modules) */
function loadTerser() {
  const bases = [];
  if (process.env.TERSER) bases.push(process.env.TERSER);
  bases.push(process.cwd());
  for (const b of bases) {
    try { return createRequire(b.replace(/\/$/, '') + '/x.js')('terser'); } catch (e) {}
  }
  return null;
}

async function minifyJs(code) {
  const terser = loadTerser();
  try {
    if (!terser) throw new Error('no terser');
    const { minify } = terser;
    const out = await minify(code, { compress: { passes: 2 }, mangle: true, format: { comments: false }, ecma: 2019 });
    return out.code;
  } catch (e) {
    console.warn('terser مش موجود — تصغير بسيط بس (npm i -D terser للتصغير الكامل)');
    return code.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^[ \t]+/gm, '').replace(/\n{2,}/g, '\n');
  }
}

let css = '/* حزمة الستايل — اتجمعت من كل ملفات css بالترتيب اللي كان في index.html */\n';
for (const f of CSS_FILES) css += '\n/* ' + f + ' */\n' + stripCss(fs.readFileSync(f, 'utf8')) + '\n';
fs.writeFileSync('css/bundle.css', css);

const parts = ['/* حزمة السكربتات — نفس ترتيب التحميل القديم بالحرف. */'];
for (const f of JS_FILES) parts.push('/* ==== ' + f + ' ==== */\n' + fs.readFileSync(f, 'utf8'));
const jsOut = await minifyJs(parts.join('\n;\n'));
fs.writeFileSync('js/bundle.js', jsOut);

console.log('css/bundle.css  ' + kb(css.length) + '  (gzip ' + kb(gz(css)) + ')  من ' + CSS_FILES.length + ' ملف');
console.log('js/bundle.js    ' + kb(jsOut.length) + '  (gzip ' + kb(gz(jsOut)) + ')  من ' + JS_FILES.length + ' ملف');
