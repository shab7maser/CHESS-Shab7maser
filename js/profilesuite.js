/* «شخصيتي» — حزمة البروفايل: الاسم والأفاتار واللقب، الألقاب اللي بتتغير مع
   التقدم، 20 إنجاز بشرط واضح مع إشعار صغير لما يفتح، ألوان اللوحة بإيدك،
   3 باليتات صديقة لعمى الألوان، تكبير القطع وحجم خط التنسيق، وبطاقة لاعب PNG
   بتتعمل على canvas من غير أي نت.

   الملف مستقل: بيقرا من window.Store وHistory بس، وبيلف App.render وقت التشغيل
   عشان يضيف صفحته وزرّه في الشريط وكارت البروفايل في الرئيسية. مفيش أي لمس
   لملفات اللعب أو الثيمات أو الصوت. */
(function () {
  'use strict';

  if (window.__psLoaded) return;
  window.__psLoaded = true;

  var ROUTE = 'me';
  var TABS = ['profile', 'ach', 'look', 'card'];

  /* ---------- مفاتيح التخزين (كلها جوه shab7maser_chess_v1) ---------- */
  var K_AVATAR = 'psAvatar';
  var K_TITLE = 'psTitlePin';
  var K_ACH = 'psAch';
  var K_LOOK = 'psLook';
  var K_ZOOM = 'psZoom';
  var K_COORD = 'psCoord';
  var K_CB = 'psCb';
  var K_CARD = 'psCardCount';
  var K_TRIES = 'psTries';

  /* ---------- أدوات ---------- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function h(html) {
    var d = document.createElement('div');
    d.innerHTML = html.trim();
    return d.firstElementChild;
  }
  function view() { return document.getElementById('view'); }
  function go(hash) { if (window.App) window.App.go(hash); }
  function click() { if (window.Sound) { try { window.Sound.click(); } catch (e) {} } }
  function toast(msg) { if (window.App && App.toast) App.toast(msg); }
  function num(n) { return String(Math.round(Number(n) || 0)); }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }

  function sg(k, d) {
    try {
      var v = window.Store ? Store.get(k) : null;
      return (v === undefined || v === null) ? d : v;
    } catch (e) { return d; }
  }
  function ss(k, v) {
    try { if (window.Store) Store.set(k, v); } catch (e) {}
  }
  function obj(k) {
    var v = sg(k, null);
    return (v && typeof v === 'object' && !Array.isArray(v)) ? v : {};
  }
  function arr(k) { var v = sg(k, null); return Array.isArray(v) ? v : []; }

  function isAr() {
    var l = 'ar';
    try { l = window.I18N ? I18N.getLang() : 'ar'; } catch (e) {}
    l = String(l);
    return l === 'eg' || l.indexOf('ar') === 0;
  }
  function say(ar, en) { return isAr() ? ar : en; }
  function pick(map) { return isAr() ? map.ar : map.en; }

  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function dText(ts) {
    if (!ts || typeof ts !== 'number') return '';
    var d = new Date(ts);
    if (isNaN(d.getTime())) return '';
    return pad2(d.getDate()) + '/' + pad2(d.getMonth() + 1) + '/' + d.getFullYear();
  }
  function routeName() { return (location.hash || '').replace(/^#\/?/, '').split('/')[0]; }
  function routeTab() {
    var p = (location.hash || '').replace(/^#\/?/, '').split('/');
    if (p[0] !== ROUTE) return '';
    var t = p[1] || 'profile';
    return TABS.indexOf(t) > -1 ? t : 'profile';
  }

  /* ================= الأفاتارات الـ12 (SVG جوّا الموقع) =================
     كل واحد مرسوم بـ64×64: دايرة خلفية + كتفين + وش + تفاصيل. مفيش
     gradients ولا ids، عشان عشر نسخ من نفس الرسم في صفحة واحدة ما تتخانقش. */
  var SKIN = '#f2c9a0';
  var SKIN2 = '#e2b183';

  function eyes(y, w) {
    w = w || 1.6;
    return '<circle cx="27" cy="' + y + '" r="' + w + '" fill="#20242c"/>' +
      '<circle cx="37" cy="' + y + '" r="' + w + '" fill="#20242c"/>';
  }

  var AVATARS = {
    king: {
      ar: 'ملك', en: 'King', bg: '#3b2a63', accent: '#fbbf24',
      svg:
        '<circle cx="32" cy="32" r="32" fill="#3b2a63"/>' +
        '<path d="M12 64c0-9 9-14 20-14s20 5 20 14z" fill="#6d4fc4"/>' +
        '<path d="M25 47h14l-2 5H27z" fill="#c9b6ff"/>' +
        '<circle cx="32" cy="28" r="12" fill="' + SKIN + '"/>' +
        '<path d="M20 20l3-8 5 5 4-6 4 6 5-5 3 8z" fill="#fbbf24"/>' +
        '<circle cx="32" cy="11" r="2" fill="#fde68a"/>' +
        '<path d="M22 33c0 8 5 13 10 13s10-5 10-13c-3 4-6 5-10 5s-7-1-10-5z" fill="#4a3a2a" opacity=".85"/>' +
        eyes(27) +
        '<path d="M28 36h8" stroke="#8a5b3a" stroke-width="1.4" stroke-linecap="round"/>'
    },
    queen: {
      ar: 'ملكة', en: 'Queen', bg: '#1f4d45', accent: '#34d399',
      svg:
        '<circle cx="32" cy="32" r="32" fill="#1f4d45"/>' +
        '<path d="M12 64c0-9 9-14 20-14s20 5 20 14z" fill="#0f9d6e"/>' +
        '<path d="M19 30c0-9 6-15 13-15s13 6 13 15v10H19z" fill="#4a2b3d"/>' +
        '<circle cx="32" cy="30" r="10.5" fill="' + SKIN + '"/>' +
        '<path d="M21 22l2-7 4 4 5-5 5 5 4-4 2 7z" fill="#34d399"/>' +
        '<circle cx="32" cy="13" r="1.8" fill="#a7f3d0"/>' +
        eyes(29, 1.5) +
        '<path d="M29 35c1.6 1.4 4.4 1.4 6 0" stroke="#c2410c" stroke-width="1.6" stroke-linecap="round" fill="none"/>' +
        '<circle cx="32" cy="44" r="2" fill="#fbbf24"/>'
    },
    knight: {
      ar: 'حصان', en: 'Knight', bg: '#14263f', accent: '#60a5fa',
      svg:
        '<circle cx="32" cy="32" r="32" fill="#14263f"/>' +
        '<path d="M10 64c0-8 10-13 22-13s22 5 22 13z" fill="#2b4f7d"/>' +
        '<path d="M17 24c0-9 7-15 15-15s15 6 15 15v8c0 11-6 21-15 27-9-6-15-16-15-27z" fill="#4a2c17"/>' +
        '<path d="M23 14l-3-9 8 5zM41 14l3-9-8 5z" fill="#8a5a33"/>' +
        '<path d="M32 11c8 0 13 6 13 13 0 10-5 19-11 26l-2 3-2-3c-6-7-11-16-11-26 0-7 5-13 13-13z" fill="#8a5a33"/>' +
        '<path d="M32 9c3 0 5 2 5 4-2-1-3-1-5 0-2-1-3-1-5 0 0-2 2-4 5-4z" fill="#4a2c17"/>' +
        '<ellipse cx="32" cy="46" rx="8" ry="6.5" fill="#c08b5c"/>' +
        '<circle cx="29" cy="47" r="1.5" fill="#3a2210"/><circle cx="35" cy="47" r="1.5" fill="#3a2210"/>' +
        '<circle cx="26" cy="28" r="2.1" fill="#111827"/><circle cx="38" cy="28" r="2.1" fill="#111827"/>' +
        '<circle cx="26.7" cy="27.3" r=".7" fill="#fff"/><circle cx="38.7" cy="27.3" r=".7" fill="#fff"/>'
    },
    tiger: {
      ar: 'نمر', en: 'Tiger', bg: '#20321f', accent: '#f59e0b',
      svg:
        '<circle cx="32" cy="32" r="32" fill="#20321f"/>' +
        '<path d="M10 64c0-8 10-13 22-13s22 5 22 13z" fill="#b45309"/>' +
        '<circle cx="19" cy="20" r="6" fill="#f59e0b"/><circle cx="45" cy="20" r="6" fill="#f59e0b"/>' +
        '<circle cx="19" cy="20" r="2.6" fill="#3a1f08"/><circle cx="45" cy="20" r="2.6" fill="#3a1f08"/>' +
        '<circle cx="32" cy="31" r="14" fill="#f59e0b"/>' +
        '<path d="M24 18c-1 3 0 5 2 6M32 16c0 3 1 5 0 7M40 18c1 3 0 5-2 6" stroke="#3a1f08" stroke-width="2.2" fill="none" stroke-linecap="round"/>' +
        '<path d="M22 30c1 4 0 7-2 9M42 30c-1 4 0 7 2 9" stroke="#3a1f08" stroke-width="2" fill="none" stroke-linecap="round"/>' +
        eyes(29, 1.7) +
        '<ellipse cx="32" cy="37" rx="7" ry="5" fill="#fff7ed"/>' +
        '<path d="M29 34h6l-3 3z" fill="#3a1f08"/>' +
        '<path d="M32 37v3M28.5 40c1 1 2 1.4 3.5 1.4s2.5-.4 3.5-1.4" stroke="#3a1f08" stroke-width="1.3" fill="none" stroke-linecap="round"/>'
    },
    falcon: {
      ar: 'صقر', en: 'Falcon', bg: '#26303b', accent: '#e2e8f0',
      svg:
        '<circle cx="32" cy="32" r="32" fill="#26303b"/>' +
        '<path d="M13 64c0-10 8-16 19-16s19 6 19 16z" fill="#46525f"/>' +
        '<path d="M25 36c3 9 5 15 5 21h9c0-6 2-12 5-21z" fill="#c8d0d7"/>' +
        '<circle cx="33" cy="26" r="12.5" fill="#dfe4e9"/>' +
        '<path d="M44 19c7 1 11 5 10 9-1 3-4 4-7 3l3 5c-4 1-7-2-8-6z" fill="#f59e0b"/>' +
        '<path d="M47 31c2 0 3 2 2 3s-3 0-3-2z" fill="#d97706"/>' +
        '<circle cx="40" cy="21" r="4.2" fill="#fde68a"/>' +
        '<circle cx="40" cy="21" r="3.1" fill="#f8fafc"/><circle cx="40.5" cy="21" r="2" fill="#111827"/>' +
        '<path d="M36 29c3 2 5 5 6 8-3 0-5-2-7-5z" fill="#94a3b8" opacity=".75"/>' +
        '<path d="M22 29c-2 4-3 9-2 13" stroke="#aab4bf" stroke-width="1.7" fill="none" stroke-linecap="round"/>'
    },
    lion: {
      ar: 'أسد', en: 'Lion', bg: '#2a2016', accent: '#b45309',
      svg:
        '<circle cx="32" cy="32" r="32" fill="#2a2016"/>' +
        '<path d="M10 64c0-8 10-13 22-13s22 5 22 13z" fill="#a16207"/>' +
        '<circle cx="32" cy="31" r="19" fill="#b45309"/>' +
        '<circle cx="32" cy="31" r="19" fill="none" stroke="#92400e" stroke-width="2" stroke-dasharray="4 3"/>' +
        '<circle cx="32" cy="31" r="12.5" fill="#f59e0b"/>' +
        eyes(28, 1.7) +
        '<path d="M32 33v4" stroke="#7c2d12" stroke-width="1.6" stroke-linecap="round"/>' +
        '<path d="M28 41c1.5 2 2.7 2.6 4 2.6s2.5-.6 4-2.6" stroke="#7c2d12" stroke-width="1.7" fill="none" stroke-linecap="round"/>' +
        '<path d="M24 34c-3 0-4-1-5-3M40 34c3 0 4-1 5-3" stroke="#7c2d12" stroke-width="1.3" fill="none" stroke-linecap="round"/>' +
        '<circle cx="20" cy="22" r="4" fill="#b45309"/><circle cx="44" cy="22" r="4" fill="#b45309"/>'
    },
    ninja: {
      ar: 'نينجا', en: 'Ninja', bg: '#191b22', accent: '#ef4444',
      svg:
        '<circle cx="32" cy="32" r="32" fill="#191b22"/>' +
        '<path d="M10 64c0-8 10-13 22-13s22 5 22 13z" fill="#2c3040"/>' +
        '<path d="M18 32c0-9 6-16 14-16s14 7 14 16v6H18z" fill="#20242e"/>' +
        '<path d="M19 30h26v7H19z" fill="' + SKIN + '"/>' +
        '<circle cx="27" cy="33.5" r="1.8" fill="#111827"/><circle cx="37" cy="33.5" r="1.8" fill="#111827"/>' +
        '<path d="M19 26h26v3.4H19z" fill="#ef4444"/>' +
        '<path d="M46 27c4 2 6 6 5 9-2-1-4-3-5-6z" fill="#ef4444"/>' +
        '<path d="M18 40c9 4 19 4 28 0" stroke="#20242e" stroke-width="4" fill="none" stroke-linecap="round"/>'
    },
    scholar: {
      ar: 'عالم', en: 'Scholar', bg: '#22303f', accent: '#38bdf8',
      svg:
        '<circle cx="32" cy="32" r="32" fill="#22303f"/>' +
        '<path d="M10 64c0-8 10-13 22-13s22 5 22 13z" fill="#1e3a5f"/>' +
        '<path d="M20 44c-3 0-4-3-4-6V26c0-4 3-6 6-6h20c3 0 6 2 6 6v12c0 3-1 6-4 6z" fill="#0f2a45"/>' +
        '<circle cx="32" cy="30" r="11" fill="' + SKIN + '"/>' +
        '<path d="M23 33c0 7 4 12 9 12s9-5 9-12c-2 3-5 4-9 4s-7-1-9-4z" fill="#e8eef5"/>' +
        '<path d="M21 22h22l-3-6H24z" fill="#1e3a8a"/>' +
        '<path d="M21 22h22v1.6H21z" fill="#fbbf24"/>' +
        '<path d="M43 16c3 0 5 2 5 5s-2 4-4 4" stroke="#fbbf24" stroke-width="1.6" fill="none"/>' +
        '<circle cx="27.5" cy="29" r="4" fill="none" stroke="#e8eef5" stroke-width="1.5"/>' +
        '<circle cx="36.5" cy="29" r="4" fill="none" stroke="#e8eef5" stroke-width="1.5"/>' +
        '<path d="M31.5 29h1.5" stroke="#e8eef5" stroke-width="1.5"/>' +
        '<circle cx="27.5" cy="29" r="1.3" fill="#20242c"/><circle cx="36.5" cy="29" r="1.3" fill="#20242c"/>' +
        '<path d="M26 38c2 3 10 3 12 0" stroke="#e8eef5" stroke-width="2.2" fill="none" stroke-linecap="round"/>'
    },
    engineer: {
      ar: 'مهندس', en: 'Engineer', bg: '#1c2b3a', accent: '#f59e0b',
      svg:
        '<circle cx="32" cy="32" r="32" fill="#1c2b3a"/>' +
        '<path d="M6 22h20M38 14h22M8 44h14M44 50h16" stroke="#2f4a63" stroke-width="1.4"/>' +
        '<path d="M10 64c0-8 10-13 22-13s22 5 22 13z" fill="#1e40af"/>' +
        '<circle cx="32" cy="31" r="11.5" fill="' + SKIN2 + '"/>' +
        '<path d="M18 22c0-6 6-11 14-11s14 5 14 11z" fill="#f59e0b"/>' +
        '<path d="M14 22h36v3.5H14z" fill="#d97706"/>' +
        '<path d="M28 11h8v5h-8z" fill="#fbbf24"/>' +
        eyes(30, 1.6) +
        '<path d="M28 37c2.4 1.6 5.6 1.6 8 0" stroke="#b45309" stroke-width="1.5" fill="none" stroke-linecap="round"/>'
    },
    sailor: {
      ar: 'بحار', en: 'Sailor', bg: '#12324d', accent: '#38bdf8',
      svg:
        '<circle cx="32" cy="32" r="32" fill="#12324d"/>' +
        '<path d="M4 46c6-3 12-3 18 0s12 3 18 0 12-3 18 0v18H4z" fill="#1d4ed8" opacity=".5"/>' +
        '<path d="M10 64c0-8 10-13 22-13s22 5 22 13z" fill="#f8fafc"/>' +
        '<path d="M20 52h24v12H20z" fill="#f8fafc"/>' +
        '<path d="M28 51h8l-1 13h-6z" fill="#1d4ed8"/>' +
        '<circle cx="32" cy="30" r="11" fill="' + SKIN + '"/>' +
        '<path d="M19 24c0-6 6-10 13-10s13 4 13 10z" fill="#f8fafc"/>' +
        '<path d="M19 24h26v4H19z" fill="#1d4ed8"/>' +
        eyes(29, 1.5) +
        '<path d="M28 36c2 1.6 6 1.6 8 0" stroke="#b45309" stroke-width="1.5" fill="none" stroke-linecap="round"/>'
    },
    pilot: {
      ar: 'طيار', en: 'Pilot', bg: '#1a2733', accent: '#e2e8f0',
      svg:
        '<circle cx="32" cy="32" r="32" fill="#1a2733"/>' +
        '<path d="M10 64c0-8 10-13 22-13s22 5 22 13z" fill="#1f2937"/>' +
        '<path d="M18 34c0-10 6-17 14-17s14 7 14 17z" fill="#3b2a1a"/>' +
        '<path d="M18 34h28v4H18z" fill="#2b1d10"/>' +
        '<circle cx="32" cy="32" r="10" fill="' + SKIN + '"/>' +
        '<path d="M22 27h20v3H22z" fill="#111827"/>' +
        '<circle cx="27" cy="28.5" r="4" fill="#cbd5e1" stroke="#111827" stroke-width="1.6"/>' +
        '<circle cx="37" cy="28.5" r="4" fill="#cbd5e1" stroke="#111827" stroke-width="1.6"/>' +
        '<circle cx="27" cy="28.5" r="1.6" fill="#1f2937"/><circle cx="37" cy="28.5" r="1.6" fill="#1f2937"/>' +
        '<path d="M28 38c2.4 1.6 5.6 1.6 8 0" stroke="#8a5b3a" stroke-width="1.6" fill="none" stroke-linecap="round"/>'
    },
    robot: {
      ar: 'روبوت', en: 'Robot', bg: '#16212b', accent: '#22d3ee',
      svg:
        '<circle cx="32" cy="32" r="32" fill="#16212b"/>' +
        '<path d="M10 64c0-8 10-13 22-13s22 5 22 13z" fill="#334155"/>' +
        '<path d="M32 12V7" stroke="#22d3ee" stroke-width="2.2" stroke-linecap="round"/>' +
        '<circle cx="32" cy="6" r="2.6" fill="#22d3ee"/>' +
        '<rect x="18" y="16" width="28" height="26" rx="7" fill="#94a3b8"/>' +
        '<rect x="22" y="21" width="20" height="12" rx="4" fill="#0f172a"/>' +
        '<circle cx="28" cy="27" r="2.6" fill="#22d3ee"/><circle cx="36" cy="27" r="2.6" fill="#22d3ee"/>' +
        '<path d="M26 37h12M26 40h12" stroke="#475569" stroke-width="1.6" stroke-linecap="round"/>' +
        '<rect x="14" y="26" width="3.4" height="8" rx="1.7" fill="#64748b"/>' +
        '<rect x="46.6" y="26" width="3.4" height="8" rx="1.7" fill="#64748b"/>'
    }
  };
  var AV_ORDER = ['king', 'queen', 'knight', 'tiger', 'falcon', 'lion', 'ninja', 'scholar', 'engineer', 'sailor', 'pilot', 'robot'];

  function avKey(k) { return AVATARS[k] ? k : 'king'; }
  function avName(k) { var a = AVATARS[avKey(k)]; return isAr() ? a.ar : a.en; }
  function avSvg(k, size, cls) {
    var a = AVATARS[avKey(k)];
    return '<svg class="ps-av-svg' + (cls ? ' ' + cls : '') + '" viewBox="0 0 64 64" width="' + (size || 64) + '" height="' + (size || 64) + '" aria-hidden="true" focusable="false">' + a.svg + '</svg>';
  }

  /* ================= الألقاب =================
     اللقب بيتحدد من 3 حاجات مع بعض: عدد المباريات، نسبة الفوز، ومتوسط الدقة
     (الدقة بتتحسب من المباريات اللي اتحللت بس؛ لو مفيش ولا واحدة، شرط الدقة
     بيتشال ومش بيقفل الطريق). */
  var TITLES = [
    { id: 'rookie', ar: 'مبتدئ', en: 'Rookie', color: '#94a3b8', glyph: '♟', games: 0, wr: 0, acc: 0,
      hint: { ar: 'أول ما تبدأ تلعب', en: 'Where everyone starts' } },
    { id: 'player', ar: 'لاعب', en: 'Player', color: '#38bdf8', glyph: '♞', games: 5, wr: 35, acc: 0,
      hint: { ar: '٥ مباريات ونسبة فوز ٣٥٪', en: '5 games, 35% wins' } },
    { id: 'pro', ar: 'محترف', en: 'Pro', color: '#34d399', glyph: '♝', games: 15, wr: 45, acc: 55,
      hint: { ar: '١٥ مباراة، ٤٥٪ فوز، دقة ٥٥٪', en: '15 games, 45% wins, 55% accuracy' } },
    { id: 'master', ar: 'أستاذ', en: 'Master', color: '#a78bfa', glyph: '♜', games: 30, wr: 52, acc: 65,
      hint: { ar: '٣٠ مباراة، ٥٢٪ فوز، دقة ٦٥٪', en: '30 games, 52% wins, 65% accuracy' } },
    { id: 'veteran', ar: 'مخضرم', en: 'Veteran', color: '#fbbf24', glyph: '♛', games: 60, wr: 58, acc: 72,
      hint: { ar: '٦٠ مباراة، ٥٨٪ فوز، دقة ٧٢٪', en: '60 games, 58% wins, 72% accuracy' } },
    { id: 'king', ar: 'ملك الشطرنج', en: 'Chess King', color: '#f472b6', glyph: '♚', games: 100, wr: 64, acc: 78,
      hint: { ar: '١٠٠ مباراة، ٦٤٪ فوز، دقة ٧٨٪', en: '100 games, 64% wins, 78% accuracy' } }
  ];
  function titleById(id) {
    for (var i = 0; i < TITLES.length; i++) if (TITLES[i].id === id) return TITLES[i];
    return TITLES[0];
  }

  /* ================= قراءة أرقام اللاعب من الجهاز ================= */
  function mine(r) {
    if (!r || typeof r !== 'object') return false;
    if (r.mode === 'imported' && !r.me) return false;   // ملف مستورد مش مباراة لعبتها
    return true;
  }
  function resOf(r) {
    try { if (window.History && History.resultKey) return History.resultKey(r && r.outcome); } catch (e) {}
    var o = r && r.outcome;
    if (o === 'win' || o === 'white') return 'win';
    if (o === 'loss' || o === 'black') return 'lose';
    return 'draw';
  }

  /* هل خسرت قطعة في المباراة دي؟ بنعيد لعب النقلات ونشوف كل أكلة وقعت على
     قطعة من لوني. غالي شوية، فبنعمله لأول 80 مباراة فوز بس. */
  function lostAPiece(rec) {
    if (!window.Chess || !rec || !Array.isArray(rec.moves) || !rec.moves.length) return true;
    var c;
    try { c = new window.Chess(); if (rec.startFen) c.load(rec.startFen); } catch (e) { return true; }
    var me = rec.playerColor === 'b' ? 'b' : 'w';
    for (var i = 0; i < rec.moves.length; i++) {
      var m = rec.moves[i];
      if (!m || !m[0] || !m[1]) return true;
      var target = null;
      try { target = c.get(m[1]); } catch (e) { target = null; }
      if (target && target.color === me) return true;
      try { if (!c.move({ from: m[0], to: m[1], promotion: m[2] || 'q' })) return true; } catch (e) { return true; }
    }
    return false;
  }

  var _cache = null;
  function ctx(fresh) {
    if (_cache && !fresh) return _cache;
    var hist = arr('history').filter(mine);
    var games = 0, wins = 0, losses = 0, draws = 0;
    var analyzed = 0, accSum = 0, accN = 0;
    var maxWonLevel = 0, winAsBlack = 0, fastMate = 0, cleanWin = 0, winTs = [], firstGameTs = 0;
    var scanned = 0;
    var tsAll = [];
    for (var i = 0; i < hist.length; i++) {
      var r = hist[i];
      var t = typeof r.ts === 'number' ? r.ts : 0;
      if (t) { tsAll.push(t); if (!firstGameTs || t < firstGameTs) firstGameTs = t; }
      games++;
      var res = resOf(r);
      if (res === 'win') { wins++; if (t) winTs.push(t); }
      else if (res === 'lose') losses++;
      else draws++;
      if (r.analysis && r.analysis.acc) {
        analyzed++;
        var me = r.playerColor === 'b' ? 'b' : 'w';
        var a = r.analysis.acc[me];
        if (a != null && isFinite(a)) { accSum += a; accN++; }
      }
      if (res === 'win') {
        var lv = +r.level || 0;
        if ((r.mode === 'open' || r.mode === 'stage') && lv > maxWonLevel) maxWonLevel = lv;
        if (r.playerColor === 'b') winAsBlack++;
        var plies = (r.moves && r.moves.length) || 0;
        if (r.reason === 'checkmate' && plies && plies <= 40) fastMate++;
        if (scanned < 80 && plies && !lostAPiece(r)) { cleanWin++; }
        scanned++;
      }
    }
    var prog = obj('progress');
    var stageIds = Object.keys(prog);
    var stars = 0;
    stageIds.forEach(function (k) { stars += Number(prog[k]) || 0; });
    var daily = obj('daily');
    var streak = Math.max(Number(daily.streak) || 0, Number(sg('streakBest', 0)) || 0);

    var c = {
      games: games, wins: wins, losses: losses, draws: draws,
      winRate: games ? Math.round(wins * 100 / games) : 0,
      analyzed: analyzed, acc: accN ? Math.round(accSum / accN) : null,
      maxWonLevel: maxWonLevel, winAsBlack: winAsBlack,
      fastMate: fastMate, cleanWin: cleanWin,
      firstGameTs: firstGameTs, winTs: winTs.sort(function (a, b) { return a - b; }),
      stages: stageIds.length, stars: stars,
      puzzles: window.Store && Store.puzzlesSolved ? Store.puzzlesSolved() : 0,
      streak: streak,
      points: window.Points ? Points.get() : 0,
      cards: Number(sg(K_CARD, 0)) || 0,
      tries: obj(K_TRIES)
    };
    var look = lookState();
    c.look = look;
    /* اللقب الحالي */
    c.titleIndex = 0;
    for (var j = 0; j < TITLES.length; j++) {
      var tt = TITLES[j];
      var okGames = c.games >= tt.games;
      var okWr = c.winRate >= tt.wr;
      var okAcc = (c.acc == null) || (tt.acc === 0) || (c.acc >= tt.acc);
      if (okGames && okWr && okAcc) c.titleIndex = j;
    }
    c.title = TITLES[c.titleIndex];
    _cache = c;
    return c;
  }
  function clearCache() { _cache = null; }

  /* ================= الإنجازات (20) ================= */
  var ACH = [
    { id: 'identity', shape: 'star', color: '#fbbf24', goal: 1,
      ar: 'هويتك', en: 'Your identity',
      desc: { ar: 'اختار اسمك وأفاتارك من صفحة شخصيتي.', en: 'Pick your name and avatar.' },
      cur: function (c) { return (myName() && sg(K_AVATAR, '') ? 1 : 0); },
      go: '#/me/profile', goLabel: 'افتح شخصيتي' },
    { id: 'firstWin', shape: 'medal', color: '#22c55e', goal: 1,
      ar: 'أول فوز', en: 'First win',
      desc: { ar: 'اكسب أول مباراة ليك.', en: 'Win your first game.' },
      cur: function (c) { return c.wins; }, date: function (c) { return c.winTs[0] || 0; },
      go: '#/play', goLabel: 'العب مباراة' },
    { id: 'wins10', shape: 'flag', color: '#34d399', goal: 10,
      ar: '١٠ انتصارات', en: '10 wins',
      desc: { ar: 'اكسب ١٠ مباريات.', en: 'Win 10 games.' },
      cur: function (c) { return c.wins; }, go: '#/play', goLabel: 'العب مباراة' },
    { id: 'wins25', shape: 'trophy', color: '#38bdf8', goal: 25,
      ar: '٢٥ انتصار', en: '25 wins',
      desc: { ar: 'اكسب ٢٥ مباراة.', en: 'Win 25 games.' },
      cur: function (c) { return c.wins; }, go: '#/play', goLabel: 'العب مباراة' },
    { id: 'games50', shape: 'book', color: '#818cf8', goal: 50,
      ar: 'خمسين مباراة', en: '50 games',
      desc: { ar: 'العب ٥٠ مباراة كاملة.', en: 'Play 50 full games.' },
      cur: function (c) { return c.games; }, go: '#/play', goLabel: 'العب مباراة' },
    { id: 'fastMate', shape: 'bolt', color: '#fde047', goal: 1,
      ar: 'مات سريع', en: 'Quick mate',
      desc: { ar: 'اكسب بالكش مات في أقل من ٢٠ نقلة.', en: 'Win by checkmate in under 20 moves.' },
      cur: function (c) { return c.fastMate; }, go: '#/play', goLabel: 'العب مباراة' },
    { id: 'cleanWin', shape: 'shield', color: '#22d3ee', goal: 1,
      ar: 'فوز نضيف', en: 'Clean win',
      desc: { ar: 'اكسب مباراة من غير ما تخسر ولا قطعة.', en: 'Win without losing a single piece.' },
      cur: function (c) { return c.cleanWin; }, go: '#/play', goLabel: 'العب مباراة' },
    { id: 'winBlack', shape: 'gem', color: '#a78bfa', goal: 1,
      ar: 'بالأسود', en: 'As black',
      desc: { ar: 'اكسب مباراة وأنت لاعب بالأسود.', en: 'Win a game playing black.' },
      cur: function (c) { return c.winAsBlack; }, go: '#/play', goLabel: 'العب مباراة' },
    { id: 'beat5', shape: 'shield', color: '#38bdf8', goal: 5,
      ar: 'غلبت راشد', en: 'Beat Rashid',
      desc: { ar: 'اكسب على بوت مستوى ٥.', en: 'Beat the level 5 bot.' },
      cur: function (c) { return c.maxWonLevel; }, go: '#/play', goLabel: 'العب مع بوت' },
    { id: 'beatKing', shape: 'crown', color: '#fbbf24', goal: 6,
      ar: 'غلبت ملك الشطرنج', en: 'Beat the King',
      desc: { ar: 'اكسب على بوت مستوى ٦ (زارا)، أعلى مستوى في الموقع.', en: 'Beat the level 6 bot, the hardest one here.' },
      cur: function (c) { return c.maxWonLevel; }, go: '#/play', goLabel: 'العب مع بوت' },
    { id: 'streak7', shape: 'flame', color: '#fb923c', goal: 7,
      ar: '٧ أيام ستريك', en: '7-day streak',
      desc: { ar: 'حل تمرين اليوم ٧ أيام ورا بعض.', en: 'Solve the daily exercise 7 days in a row.' },
      cur: function (c) { return c.streak; }, go: '#/daily', goLabel: 'تمرين اليوم' },
    { id: 'puz50', shape: 'target', color: '#a78bfa', goal: 50,
      ar: '٥٠ لغز', en: '50 puzzles',
      desc: { ar: 'حل ٥٠ تدريب.', en: 'Solve 50 puzzles.' },
      cur: function (c) { return c.puzzles; }, go: '#/train', goLabel: 'حل تدريب' },
    { id: 'analyze10', shape: 'book', color: '#4ade80', goal: 10,
      ar: 'محلل', en: 'Analyst',
      desc: { ar: 'حلّل ١٠ مباريات من السجل.', en: 'Analyze 10 games from your history.' },
      cur: function (c) { return c.analyzed; }, go: '#/history', goLabel: 'افتح السجل' },
    { id: 'stages10', shape: 'flag', color: '#34d399', goal: 10,
      ar: '١٠ مراحل', en: '10 stages',
      desc: { ar: 'خلّص ١٠ مراحل من مسار المراحل.', en: 'Clear 10 stages.' },
      cur: function (c) { return c.stages; }, go: '#/stages', goLabel: 'افتح المراحل' },
    { id: 'stars30', shape: 'star', color: '#facc15', goal: 30,
      ar: 'لمّ النجوم', en: 'Star collector',
      desc: { ar: 'اجمع ٣٠ نجمة من المراحل.', en: 'Collect 30 stage stars.' },
      cur: function (c) { return c.stars; }, go: '#/stages', goLabel: 'افتح المراحل' },
    { id: 'palette', shape: 'gem', color: '#f472b6', goal: 1,
      ar: 'لونك بإيدك', en: 'Your colours',
      desc: { ar: 'غيّر لون المربعات أو القطع من باليتة مخصصة.', en: 'Set your own square or piece colours.' },
      cur: function (c) { return c.look.custom ? 1 : 0; }, go: '#/me/look', goLabel: 'افتح الألوان' },
    { id: 'cbPalette', shape: 'shield', color: '#22d3ee', goal: 1,
      ar: 'شوفها صح', en: 'See it clearly',
      desc: { ar: 'جرّب باليتة صديقة لعمى الألوان.', en: 'Try a colour-blind friendly palette.' },
      cur: function (c) { return c.look.cb ? 1 : 0; }, go: '#/me/look', goLabel: 'افتح الألوان' },
    { id: 'zoom', shape: 'target', color: '#fb923c', goal: 1,
      ar: 'على مقاسك', en: 'Your size',
      desc: { ar: 'كبّر القطع أو خط التنسيق من السلايدر.', en: 'Change the piece or coordinate size.' },
      cur: function (c) { return (c.look.zoom !== 100 || c.look.coord !== 9.5) ? 1 : 0; }, go: '#/me/look', goLabel: 'افتح الألوان' },
    { id: 'card', shape: 'medal', color: '#fbbf24', goal: 1,
      ar: 'بطاقتك', en: 'Your card',
      desc: { ar: 'نزّل بطاقة اللاعب PNG مرة واحدة.', en: 'Download your player card once.' },
      cur: function (c) { return c.cards; }, go: '#/me/card', goLabel: 'افتح البطاقة' },
    { id: 'titlePro', shape: 'chess', color: '#34d399', goal: 2,
      ar: 'وصلت محترف', en: 'Reached Pro',
      desc: { ar: 'اوصل للقب «محترف» أو أعلى.', en: 'Reach the Pro title or higher.' },
      cur: function (c) { return c.titleIndex; }, go: '#/me/profile', goLabel: 'شوف لقبك' }
  ];

  function achState(fresh) {
    var c = ctx(fresh);
    var saved = obj(K_ACH);        // { unlocked: {id: ts}, seen: {id: ts} }
    var unlocked = (saved.unlocked && typeof saved.unlocked === 'object') ? saved.unlocked : {};
    var seen = (saved.seen && typeof saved.seen === 'object') ? saved.seen : {};
    var rows = ACH.map(function (a) {
      var goal = Math.max(1, a.goal || 1);
      var cur = 0;
      try { cur = Number(a.cur(c)) || 0; } catch (e) { cur = 0; }
      if (cur < 0) cur = 0;
      var open = cur >= goal;
      var when = 0;
      if (open && a.date) { try { when = Number(a.date(c)) || 0; } catch (e) { when = 0; } }
      return {
        a: a, goal: goal, cur: Math.min(cur, goal), raw: cur, open: open,
        when: when || (open ? Number(unlocked[a.id]) || 0 : 0),
        pct: Math.round(Math.min(cur, goal) * 100 / goal)
      };
    });
    var openN = 0;
    rows.forEach(function (r) { if (r.open) openN++; });
    return { rows: rows, open: openN, total: rows.length, ctx: c, unlocked: unlocked, seen: seen };
  }

  /* ================= الشكل: ألوان اللوحة والقطع والتكبير ================= */
  var PALETTES = [
    { id: 'classic', ar: 'كلاسيك', en: 'Classic', light: '#eeeed2', dark: '#769656', w: '#ffffff', b: '#1b1b1b', pieces: false },
    { id: 'wood', ar: 'خشبي', en: 'Wood', light: '#e8cfa8', dark: '#a4713f', w: '#f6e3c0', b: '#42280f', pieces: true },
    { id: 'blue', ar: 'أزرق', en: 'Blue', light: '#dfe9f7', dark: '#5b8fc7', w: '#f2f7ff', b: '#12325c', pieces: true },
    { id: 'purple', ar: 'بنفسجي', en: 'Purple', light: '#e7e0f7', dark: '#7b6bb0', w: '#f4efff', b: '#3a2a63', pieces: true }
  ];
  /* الباليتات دي مبنية على محور أزرق/أصفر أو أحمر/سماوي بتباين إضاءة واضح،
     وكل واحدة بتفرّق القطع بحد رمادي كمان مش باللون بس */
  var CB_PALETTES = [
    { id: 'deut', ar: 'ديوترانوبيا', en: 'Deuteranopia',
      hint: { ar: 'أخضر/أحمر مش بيتفرقوا: مربعات كريمي وأزرق غامق، قطع بحد واضح.', en: 'Green/red look alike: cream and dark blue squares.' },
      light: '#f6f2e4', dark: '#3f6fa0', w: '#ffffff', b: '#0d2038', rim: '#0b0f14' },
    { id: 'prot', ar: 'بروتانوبيا', en: 'Protanopia',
      hint: { ar: 'أحمر ضعيف: مربعات ليموني فاتح وأزرق بحري، القطع أبيض وأسود بحد فاتح.', en: 'Weak red: pale yellow and navy squares.' },
      light: '#fbf7d9', dark: '#1f4e79', w: '#ffffff', b: '#11161c', rim: '#0b0f14' },
    { id: 'trit', ar: 'تريتانوبيا', en: 'Tritanopia',
      hint: { ar: 'أزرق/أصفر مش بيتفرقوا: مربعات وردي فاتح وأخضر غامق.', en: 'Blue/yellow look alike: pale pink and dark green squares.' },
      light: '#fde8ee', dark: '#2c5f57', w: '#ffffff', b: '#10201c', rim: '#0b0f14' }
  ];
  function palById(id) {
    for (var i = 0; i < PALETTES.length; i++) if (PALETTES[i].id === id) return PALETTES[i];
    return null;
  }
  function cbById(id) {
    for (var i = 0; i < CB_PALETTES.length; i++) if (CB_PALETTES[i].id === id) return CB_PALETTES[i];
    return null;
  }

  var DEFAULTS = { light: '#eeeed2', dark: '#769656', w: '#ffffff', b: '#1b1b1b' };

  function lookState() {
    var l = obj(K_LOOK);
    var on = l.on === true;
    var preset = typeof l.preset === 'string' ? l.preset : '';
    var cb = String(sg(K_CB, 'off'));
    if (!cbById(cb)) cb = 'off';
    var zoom = Number(sg(K_ZOOM, 100));
    if (!isFinite(zoom)) zoom = 100;
    zoom = clamp(Math.round(zoom), 80, 140);
    var coord = Number(sg(K_COORD, 9.5));
    if (!isFinite(coord)) coord = 9.5;
    coord = clamp(Math.round(coord * 2) / 2, 8, 16);
    return {
      on: on,
      light: hex(l.light, DEFAULTS.light),
      dark: hex(l.dark, DEFAULTS.dark),
      w: hex(l.w, DEFAULTS.w),
      b: hex(l.b, DEFAULTS.b),
      piecesOn: l.piecesOn === true,
      preset: preset,
      custom: on && preset === 'custom',
      cb: cb === 'off' ? '' : cb,
      cbId: cb,
      zoom: zoom,
      coord: coord
    };
  }
  function hex(v, d) {
    v = String(v || '');
    return /^#[0-9a-f]{6}$/i.test(v) ? v.toLowerCase() : d;
  }

  /* ---------- من لون HEX لفلاتر CSS ---------- */
  function toHsl(h) {
    var r = parseInt(h.slice(1, 3), 16) / 255, g = parseInt(h.slice(3, 5), 16) / 255, b = parseInt(h.slice(5, 7), 16) / 255;
    var mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
    var l = (mx + mn) / 2, s = 0, hue = 0;
    if (d) {
      s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn);
      if (mx === r) hue = ((g - b) / d + (g < b ? 6 : 0));
      else if (mx === g) hue = (b - r) / d + 2;
      else hue = (r - g) / d + 4;
      hue *= 60;
    }
    return { h: hue, s: s, l: l };
  }
  /* القطع في الموقع SVG بألوانها المثبتة، فمفيش طريقة نغيّر fill من برّه.
     الحل: فلاتر CSS. القطعة البيضا: sepia بتحوّل الأبيض لبيج، وبعدها
     hue-rotate + saturate + brightness بيوصلوها للون المطلوب. القطعة السودا:
     invert الأول عشان يبقى فيها إضاءة تتلوّن، وبعدها نفس السلسلة مع brightness
     أقل. تقريب مش دقيق 100%، بس بيبان طبيعي وثابت على أي ستايل قطع. */
  function tintOf(color, dark) {
    var c = toHsl(hex(color, dark ? DEFAULTS.b : DEFAULTS.w));
    var hue = Math.round(((c.h - 40) + 360) % 360);
    var sat = (0.9 + c.s * 2.6).toFixed(2);
    var bri = dark ? (0.16 + c.l * 0.85).toFixed(2) : (0.30 + c.l * 0.80).toFixed(2);
    return (dark ? 'invert(1) ' : '') + 'sepia(1) saturate(' + sat + ') hue-rotate(' + hue + 'deg) brightness(' + bri + ') contrast(1.06)';
  }

  var RIM = 'drop-shadow(0 2px 2px rgba(0,0,0,.28))';

  function applyLook() {
    var s = lookState();
    var r = document.documentElement;
    if (!r) return;
    /* المربعات */
    if (s.on && !s.cb) {
      r.style.setProperty('--board-light', s.light);
      r.style.setProperty('--board-dark', s.dark);
    } else {
      r.style.removeProperty('--board-light');
      r.style.removeProperty('--board-dark');
    }
    /* لون القطع */
    if (s.on && s.piecesOn && !s.cb) {
      r.setAttribute('data-ps-tint', '1');
      r.style.setProperty('--ps-wf', tintOf(s.w, false));
      r.style.setProperty('--ps-bf', tintOf(s.b, true));
    } else {
      r.removeAttribute('data-ps-tint');
      r.style.removeProperty('--ps-wf');
      r.style.removeProperty('--ps-bf');
    }
    /* باليتة عمى الألوان (بتغلب ألوانك، لأنها اختيار وصول) */
    if (s.cb) r.setAttribute('data-ps-cb', s.cb);
    else r.removeAttribute('data-ps-cb');
    /* التكبير */
    r.style.setProperty('--ps-scale', String(s.zoom / 100));
    r.style.setProperty('--ps-coord', s.coord + 'px');
    r.setAttribute('data-ps-zoom', s.zoom === 100 ? 'off' : 'on');
  }

  function setLook(patch) {
    var cur = obj(K_LOOK);
    var next = {
      on: cur.on === true,
      light: hex(cur.light, DEFAULTS.light),
      dark: hex(cur.dark, DEFAULTS.dark),
      w: hex(cur.w, DEFAULTS.w),
      b: hex(cur.b, DEFAULTS.b),
      piecesOn: cur.piecesOn === true,
      preset: typeof cur.preset === 'string' ? cur.preset : ''
    };
    for (var k in patch) if (Object.prototype.hasOwnProperty.call(patch, k)) next[k] = patch[k];
    ss(K_LOOK, next);
    clearCache();
    applyLook();
    return lookState();
  }

  /* ================= اسم اللاعب واللقب ================= */
  function myName() {
    var n = '';
    try { n = (window.Store && Store.get('playerName')) || ''; } catch (e) {}
    return String(n).trim();
  }
  function setName(v) {
    var n = String(v == null ? '' : v).replace(/\s+/g, ' ').trim().slice(0, 24);
    try { if (window.Store) Store.set('playerName', n); } catch (e) {}
    clearCache();
    return n;
  }
  function myAvatar() { return avKey(sg(K_AVATAR, 'king')); }
  function setAvatar(k) {
    var prev = myAvatar();
    k = avKey(k);
    ss(K_AVATAR, k);
    var t = obj(K_TRIES);
    var seen = (t.avatars && typeof t.avatars === 'object') ? t.avatars : {};
    seen[prev] = 1; seen[k] = 1;
    t.avatars = seen;
    ss(K_TRIES, t);
    clearCache();
    return k;
  }
  /* اللقب الظاهر: اللي وصله اللاعب، إلا لو ثبّت لقب أقل وصله برضه */
  function shownTitle() {
    var c = ctx();
    var pin = String(sg(K_TITLE, '') || '');
    if (pin) {
      for (var i = 0; i < TITLES.length; i++) {
        if (TITLES[i].id === pin && i <= c.titleIndex) return TITLES[i];
      }
    }
    return c.title;
  }

  /* ================= رسم صفحة «شخصيتي» ================= */
  var TAB_LABELS = {
    profile: { ar: 'بروفايلي', en: 'Profile' },
    ach: { ar: 'إنجازاتي', en: 'Achievements' },
    look: { ar: 'ألوان اللوحة', en: 'Board colours' },
    card: { ar: 'بطاقتي', en: 'My card' }
  };

  function pieceSvg(key) {
    var g = (window.PIECE_SVG && window.PIECE_SVG[key]) || '';
    return '<svg viewBox="0 0 45 45" aria-hidden="true">' + g + '</svg>';
  }

  /* رقعة معاينة صغيرة: 8×8 بألوان المتغيرات الحالية + شوية قطع */
  var PV_SET = {
    '0,0': 'bR', '1,0': 'bN', '2,0': 'bB', '4,0': 'bK', '5,0': 'bB', '6,0': 'bN', '7,0': 'bR',
    '0,1': 'bP', '1,1': 'bP', '2,1': 'bP', '4,1': 'bP', '5,1': 'bP', '6,1': 'bP',
    '3,3': 'wQ', '4,4': 'bP',
    '0,6': 'wP', '1,6': 'wP', '2,6': 'wP', '3,6': 'wP', '5,6': 'wP', '6,6': 'wP', '7,6': 'wP',
    '0,7': 'wR', '1,7': 'wN', '2,7': 'wB', '4,7': 'wK', '5,7': 'wB', '6,7': 'wN', '7,7': 'wR'
  };
  function previewBoard(cls, styleVars) {
    var cells = '';
    for (var r = 0; r < 8; r++) {
      for (var c = 0; c < 8; c++) {
        var light = ((r + c) % 2 === 0);
        var k = PV_SET[c + ',' + r];
        cells += '<i class="ps-pv-sq ' + (light ? 'l' : 'd') + '">' +
          (k ? '<span class="ps-pv-pc ' + (k[0] === 'w' ? 'pc-w' : 'pc-b') + '">' + pieceSvg(k) + '</span>' : '') +
          '</i>';
      }
    }
    return '<div class="ps-pv ' + (cls || '') + '"' + (styleVars ? ' style="' + styleVars + '"' : '') + ' aria-hidden="true">' + cells + '</div>';
  }

  function headHtml() {
    var c = ctx();
    var t = shownTitle();
    var next = TITLES[Math.min(c.titleIndex + 1, TITLES.length - 1)];
    var hasNext = c.titleIndex < TITLES.length - 1;
    var nm = myName() || say('لاعب بدون اسم', 'Player');
    var pct = 0, need = '';
    if (hasNext) {
      var parts = [];
      var p1 = next.games ? clamp(c.games * 100 / next.games, 0, 100) : 100;
      var p2 = next.wr ? clamp(c.winRate * 100 / next.wr, 0, 100) : 100;
      var p3 = (next.acc && c.acc != null) ? clamp(c.acc * 100 / next.acc, 0, 100) : 100;
      pct = Math.min(p1, p2, p3);
      if (p1 < 100) parts.push(num(c.games) + '/' + num(next.games) + ' ' + say('مباراة', 'games'));
      if (p2 < 100) parts.push(num(c.winRate) + '%/' + num(next.wr) + '% ' + say('فوز', 'wins'));
      if (p3 < 100) parts.push(num(c.acc) + '%/' + num(next.acc) + '% ' + say('دقة', 'accuracy'));
      need = parts.join(' · ');
    }
    return '<section class="ps-head">' +
      '<div class="ps-head-av" style="--tc:' + esc(t.color) + '">' + avSvg(myAvatar(), 92) +
        '<span class="ps-head-badge" title="' + esc(isAr() ? t.ar : t.en) + '">' + t.glyph + '</span>' +
      '</div>' +
      '<div class="ps-head-info">' +
        '<h1 class="ps-name">' + esc(nm) + '</h1>' +
        '<div class="ps-titleline">' +
          '<span class="ps-title" style="--tc:' + esc(t.color) + '">' + esc(isAr() ? t.ar : t.en) + '</span>' +
          '<span class="ps-title-sub">' + esc(pick(t.hint)) + '</span>' +
        '</div>' +
        (hasNext
          ? '<div class="ps-next">' +
            '<div class="ps-next-top"><span>' + say('اللقب الجاي: ', 'Next: ') + esc(isAr() ? next.ar : next.en) + '</span>' +
            '<b>' + num(pct) + '%</b></div>' +
            '<div class="ps-bar"><i style="width:' + Math.round(pct) + '%"></i></div>' +
            '<div class="ps-next-need">' + esc(need) + '</div></div>'
          : '<div class="ps-next"><div class="ps-next-top"><span>' + say('وصلت أعلى لقب في الموقع 👑', 'Top title reached 👑') + '</span></div></div>') +
      '</div></section>';
  }

  function tabsHtml(active) {
    return '<nav class="ps-tabs" role="tablist">' + TABS.map(function (t) {
      return '<a class="ps-tab' + (t === active ? ' on' : '') + '" role="tab" aria-selected="' + (t === active) + '" ' +
        'href="#/me/' + t + '" data-ps-tab="' + t + '">' + esc(pick(TAB_LABELS[t])) + '</a>';
    }).join('') + '</nav>';
  }

  /* ---------- تبويب البروفايل ---------- */
  function statsHtml() {
    var c = ctx();
    var cells = [
      [say('مباريات', 'Games'), num(c.games)],
      [say('انتصارات', 'Wins'), num(c.wins)],
      [say('نسبة الفوز', 'Win rate'), num(c.winRate) + '%'],
      [say('الدقة', 'Accuracy'), c.acc == null ? '—' : num(c.acc) + '%'],
      [say('ألغاز', 'Puzzles'), num(c.puzzles)],
      [say('نجوم', 'Stars'), num(c.stars)]
    ];
    return '<div class="ps-stats">' + cells.map(function (x) {
      return '<div class="ps-stat"><b>' + esc(x[1]) + '</b><span>' + esc(x[0]) + '</span></div>';
    }).join('') + '</div>';
  }

  function titlesHtml() {
    var c = ctx();
    var rows = TITLES.map(function (t, i) {
      var reached = i <= c.titleIndex;
      var current = i === c.titleIndex;
      var okG = c.games >= t.games, okW = c.winRate >= t.wr;
      var okA = (t.acc === 0) || (c.acc == null) || (c.acc >= t.acc);
      function mark(ok) { return ok ? '✓' : '•'; }
      return '<div class="ps-tier' + (reached ? ' is-on' : '') + (current ? ' is-now' : '') + '" style="--tc:' + esc(t.color) + '">' +
        '<span class="ps-tier-glyph">' + t.glyph + '</span>' +
        '<span class="ps-tier-body">' +
          '<b>' + esc(isAr() ? t.ar : t.en) + '</b>' +
          '<span class="ps-tier-req">' +
            '<em class="' + (okG ? 'ok' : '') + '">' + mark(okG) + ' ' + num(t.games) + ' ' + say('مباراة', 'games') + '</em>' +
            '<em class="' + (okW ? 'ok' : '') + '">' + mark(okW) + ' ' + num(t.wr) + '% ' + say('فوز', 'wins') + '</em>' +
            (t.acc ? '<em class="' + (okA ? 'ok' : '') + '">' + mark(okA) + ' ' + num(t.acc) + '% ' + say('دقة', 'accuracy') + '</em>' : '') +
          '</span>' +
        '</span>' +
        (current ? '<span class="ps-tier-now">' + say('لقبك دلوقتي', 'Now') + '</span>'
          : (reached ? '<button class="ps-tier-pin" data-pin="' + t.id + '" type="button">' + say('ثبّته', 'Pin') + '</button>' : '')) +
        '</div>';
    }).join('');
    return '<section class="ps-sec">' +
      '<h2 class="ps-sec-t">' + say('الألقاب', 'Titles') + '</h2>' +
      '<p class="ps-sec-s">' + say('اللقب بيتحدد لوحده من مبارياتك ونسبة فوزك ومتوسط دقة تحليلك. تقدر تثبّت لقب وصّلته لو تحب يظهر بدل الأعلى.',
        'Your title follows your games, win rate and analysed accuracy. You can pin any title you already reached.') + '</p>' +
      '<div class="ps-tiers">' + rows + '</div>' +
      '</section>';
  }

  function avatarsHtml() {
    var cur = myAvatar();
    return '<section class="ps-sec">' +
      '<h2 class="ps-sec-t">' + say('الأفاتار', 'Avatar') + '</h2>' +
      '<p class="ps-sec-s">' + say('١٢ أفاتار مرسومين جوّا الموقع، كلهم شغالين أوفلاين.', '12 avatars drawn inside the site, all offline.') + '</p>' +
      '<div class="ps-av-grid">' + AV_ORDER.map(function (k) {
        return '<button type="button" class="ps-av' + (k === cur ? ' on' : '') + '" data-av="' + k + '" ' +
          'aria-pressed="' + (k === cur) + '" aria-label="' + esc(avName(k)) + '">' +
          avSvg(k, 56) + '<span>' + esc(avName(k)) + '</span></button>';
      }).join('') + '</div></section>';
  }

  function profileTab() {
    var nm = myName();
    return '<div class="ps-tabbody" role="tabpanel">' +
      '<section class="ps-sec">' +
        '<h2 class="ps-sec-t">' + say('اسمك', 'Your name') + '</h2>' +
        '<div class="ps-name-row">' +
          '<input id="psName" class="ps-input" type="text" maxlength="24" autocomplete="off" ' +
            'placeholder="' + esc(say('اكتب اسمك', 'Type your name')) + '" value="' + esc(nm) + '">' +
          '<button class="btn primary" id="psNameSave" type="button">' + say('احفظ', 'Save') + '</button>' +
        '</div>' +
        '<div class="ps-hint">' + say('الاسم ده هو نفسه اللي بيتسجل مع كل مباراة في السجل.', 'This is the same name saved with every game in your history.') + '</div>' +
      '</section>' +
      avatarsHtml() +
      statsHtml() +
      titlesHtml() +
      '<section class="ps-sec ps-links">' +
        '<button class="btn ghost" data-go="#/me/ach" type="button">' + say('إنجازاتي', 'Achievements') + '</button>' +
        '<button class="btn ghost" data-go="#/me/card" type="button">' + say('نزّل بطاقتي', 'Download my card') + '</button>' +
      '</section>' +
      '</div>';
  }

  /* ---------- تبويب الإنجازات ---------- */
  function achTile(r) {
    var a = r.a;
    return '<button type="button" class="ps-ach' + (r.open ? ' is-open' : '') + '" data-ach="' + a.id + '" ' +
      'style="--tc:' + esc(a.color) + '" aria-label="' + esc((isAr() ? a.ar : a.en) + ' — ' + (r.open ? say('مفتوح', 'unlocked') : say('مقفول', 'locked'))) + '">' +
      '<span class="ps-ach-ico">' + shapeSvg(a.shape) + (r.open ? '' : '<span class="ps-ach-lock">' + lockSvg() + '</span>') + '</span>' +
      '<b class="ps-ach-name">' + esc(isAr() ? a.ar : a.en) + '</b>' +
      '<span class="ps-ach-desc">' + esc(pick(a.desc)) + '</span>' +
      '<span class="ps-ach-bar"><i style="width:' + r.pct + '%"></i></span>' +
      '<span class="ps-ach-meta">' + esc(achMeta(r)) + '</span>' +
      '</button>';
  }
  function achMeta(r) {
    if (r.open) {
      var d = dText(r.when);
      return d ? say('اتفتح ' + d, 'Unlocked ' + d) : say('اتفتح ✓', 'Unlocked ✓');
    }
    if (r.goal > 1) return num(r.cur) + ' / ' + num(r.goal);
    return say('لسه مقفول', 'Locked');
  }
  /* العدد «س من ص»: الأرقام في RTL بتتقلب حوالين الشرطة، فبنستخدم «من» بالعربي */
  function countText(a, b) {
    return isAr() ? a + ' ' + say('من', 'of') + ' ' + b : a + ' / ' + b;
  }
  function shapeSvg(name) {
    var S = {
      star: '<path d="M12 2.3l2.95 5.98 6.6.96-4.78 4.66 1.13 6.58L12 17.4l-5.9 3.1 1.13-6.58L2.45 9.24l6.6-.96z"/>',
      medal: '<path d="M8.7 2.2h6.6l-2 5.1h-2.6z"/><circle cx="12" cy="14.4" r="6.4"/><circle cx="12" cy="14.4" r="2.6" fill="rgba(0,0,0,.45)"/>',
      trophy: '<path d="M7 2.6h10v5.2a5 5 0 0 1-10 0zM4.6 4.2h2.2v1.9H4.6a1.9 1.9 0 0 0 1.9 1.9h.4v1.9h-.4A3.8 3.8 0 0 1 2.7 6.1V5c0-.5.4-.8.9-.8zM19.4 4.2h-2.2v1.9h2.2a1.9 1.9 0 0 1-1.9 1.9h-.4v1.9h.4a3.8 3.8 0 0 0 3.8-3.8V5c0-.5-.4-.8-.9-.8zM10.9 13.1h2.2v3.3h-2.2zM8 16.6h8l.9 4.6H7.1z"/>',
      shield: '<path d="M12 2.1 20.6 5v6.7c0 5.2-3.6 8.6-8.6 10.4-5-1.8-8.6-5.2-8.6-10.4V5z"/>',
      target: '<path d="M12 2.3a9.7 9.7 0 1 0 0 19.4 9.7 9.7 0 0 0 0-19.4zm0 3a6.7 6.7 0 1 1 0 13.4 6.7 6.7 0 0 1 0-13.4z"/><circle cx="12" cy="12" r="2.5"/>',
      bolt: '<path d="M13.7 1.7 4 13.9h6.4l-1 8.4 9.6-12.1h-6.4z"/>',
      crown: '<path d="M2.5 7 7 10.3 12 3.7l5 6.6 4.5-3.3-2 11.5H4.5z"/>',
      flame: '<path d="M12 2.1c3.7 3.7 6.3 6.3 6.3 10.2A6.3 6.3 0 0 1 12 21.9a6.3 6.3 0 0 1-6.3-9.6c.7 1.7 1.9 2.6 3.4 2.9-.8-3.1-.4-6.1 2.9-13.1z"/>',
      flag: '<path d="M5.4 2.3h2v19.4h-2z"/><path d="M7.4 3.6h12l-1.9 4.4 1.9 4.4h-12z"/>',
      gem: '<path d="M7.3 2.5h9.4L21.4 9 12 21.7 2.6 9z"/>',
      book: '<path d="M4.1 5.3A2.9 2.9 0 0 1 7 2.4h12.9v15.3H7a2.9 2.9 0 0 0-2.9 2.9z"/><path d="M7 17.7h12.9v3.9H7a2.9 2.9 0 0 1-2.9-2.9v-.9A2.9 2.9 0 0 1 7 17.7z"/>',
      chess: '<path d="M12 2.1a2.9 2.9 0 0 1 1.85 5.05c.93.72 1.55 1.75 1.55 2.98H8.6c0-1.23.62-2.26 1.55-2.98A2.9 2.9 0 0 1 12 2.1zM8 11.5h8l-1.25 3.4h-5.5zM6.2 16.9h11.6l1.6 4.6H4.6z"/>'
    };
    return '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + (S[name] || S.star) + '</svg>';
  }
  function lockSvg() {
    return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.6 10.4V8a4.4 4.4 0 0 1 8.8 0v2.4h.6A1.9 1.9 0 0 1 18.9 12v7.4a1.9 1.9 0 0 1-1.9 1.9H7A1.9 1.9 0 0 1 5.1 19.4V12A1.9 1.9 0 0 1 7 10.1zM9.6 8v2.4h4.8V8a2.4 2.4 0 0 0-4.8 0z"/></svg>';
  }

  function achTab() {
    var st = achState(true);
    var pct = st.total ? Math.round(st.open * 100 / st.total) : 0;
    return '<div class="ps-tabbody" role="tabpanel">' +
      '<section class="ps-sec">' +
        '<div class="ps-ach-top"><h2 class="ps-sec-t">' + say('إنجازاتي', 'Achievements') + '</h2>' +
        '<span class="ps-count">' + countText(st.open, st.total) + '</span></div>' +
        '<div class="ps-bar big"><i style="width:' + pct + '%"></i></div>' +
        '<p class="ps-sec-s">' + say('كل إنجاز بيقفل بشرط واضح، والمقفول باين عشان تعرف اللي فاضل. الإشعار بيطلع لوحده أول ما إنجاز يفتح.',
          'Every achievement has a clear condition. Locked ones stay visible with their progress.') + '</p>' +
      '</section>' +
      '<div class="ps-filters" role="group" aria-label="' + say('فلتر الإنجازات', 'Filter achievements') + '">' +
        '<button type="button" class="ps-chip on" data-f="all">' + say('الكل', 'All') + '</button>' +
        '<button type="button" class="ps-chip" data-f="open">' + say('المفتوحة', 'Unlocked') + '</button>' +
        '<button type="button" class="ps-chip" data-f="locked">' + say('المقفولة', 'Locked') + '</button>' +
      '</div>' +
      '<div class="ps-ach-grid">' + st.rows.map(achTile).join('') + '</div>' +
      '</div>';
  }

  /* ---------- تبويب الألوان ---------- */
  function lookTab() {
    var s = lookState();
    var presets = PALETTES.map(function (p) {
      var on = s.on && !s.cb && (s.preset === p.id);
      var vars = '--board-light:' + p.light + ';--board-dark:' + p.dark;
      return '<button type="button" class="ps-pal' + (on ? ' on' : '') + '" data-pal="' + p.id + '">' +
        previewBoard('ps-pv-mini', vars) +
        '<span class="ps-pal-name">' + esc(isAr() ? p.ar : p.en) + '</span>' +
        (on ? '<span class="ps-pal-on">' + say('مطبّق', 'Applied') + '</span>' : '') +
        '</button>';
    }).join('');

    var cbs = CB_PALETTES.map(function (p) {
      var on = s.cb === p.id;
      var vars = '--board-light:' + p.light + ';--board-dark:' + p.dark;
      return '<button type="button" class="ps-pal ps-cb' + (on ? ' on' : '') + '" data-cb="' + p.id + '">' +
        previewBoard('ps-pv-mini', vars) +
        '<span class="ps-pal-name">' + esc(isAr() ? p.ar : p.en) + '</span>' +
        '<span class="ps-pal-hint">' + esc(pick(p.hint)) + '</span>' +
        (on ? '<span class="ps-pal-on">' + say('مفعّلة', 'On') + '</span>' : '') +
        '</button>';
    }).join('');

    return '<div class="ps-tabbody" role="tabpanel">' +
      '<section class="ps-sec">' +
        '<h2 class="ps-sec-t">' + say('باليتات جاهزة', 'Ready palettes') + '</h2>' +
        '<p class="ps-sec-s">' + say('دوس على أي واحدة تتطبق على اللوحة كلها على طول، وتتحفظ.', 'Tap one to apply it to every board, saved straight away.') + '</p>' +
        '<div class="ps-pal-grid">' + presets + '</div>' +
      '</section>' +
      '<section class="ps-sec">' +
        '<div class="ps-row-between"><h2 class="ps-sec-t">' + say('ألوانك بإيدك', 'Your own colours') + '</h2>' +
          '<label class="ps-switch"><input type="checkbox" id="psLookOn" ' + (s.on ? 'checked' : '') + '><span></span></label></div>' +
        '<div class="ps-colors">' +
          colorRow('light', say('المربعات الفاتحة', 'Light squares'), s.light) +
          colorRow('dark', say('المربعات الغامقة', 'Dark squares'), s.dark) +
          colorRow('w', say('القطع البيضا', 'White pieces'), s.w) +
          colorRow('b', say('القطع السودا', 'Black pieces'), s.b) +
        '</div>' +
        '<div class="ps-hint">' + say('لون القطع بيتطبق كتلوين فوق رسم القطعة نفسها، فبيشتغل مع أي ستايل قطع مختاره من الإعدادات.',
          'Piece colours are a tint over the piece art, so they work with any piece style from settings.') + '</div>' +
        '<div class="ps-pv-wrap">' + previewBoard('ps-pv-main') + '</div>' +
        '<div class="ps-row-between ps-gap">' +
          '<button class="btn ghost" id="psLookReset" type="button">' + say('رجّع الافتراضي', 'Reset colours') + '</button>' +
          '<span class="ps-hint inline">' + say('لو غيّرت نمط الرقعة من الإعدادات، ألوانك بتتقفل لوحدها.', 'Changing the board style in settings turns your colours off.') + '</span>' +
        '</div>' +
      '</section>' +
      '<section class="ps-sec">' +
        '<h2 class="ps-sec-t">' + say('باليتات صديقة لعمى الألوان', 'Colour-blind friendly palettes') + '</h2>' +
        '<p class="ps-sec-s">' + say('٣ باليتات بتباين إضاءة واضح بين المربعات، والقطع بحد رمادي كمان مش باللون بس.', 'Three palettes with a strong lightness difference between squares.') + '</p>' +
        '<div class="ps-pal-grid ps-cb-grid">' + cbs + '</div>' +
        '<button class="btn ghost' + (s.cb ? '' : ' hidden') + '" id="psCbOff" type="button">' + say('اقفل باليتة عمى الألوان', 'Turn colour-blind palette off') + '</button>' +
      '</section>' +
      '<section class="ps-sec">' +
        '<h2 class="ps-sec-t">' + say('التكبير', 'Size') + '</h2>' +
        '<div class="ps-slider">' +
          '<div class="ps-slider-top"><span>' + say('حجم القطع', 'Piece size') + '</span><b id="psZoomVal">' + s.zoom + '%</b></div>' +
          '<input id="psZoom" type="range" min="80" max="140" step="5" value="' + s.zoom + '">' +
          '<div class="ps-slider-ends"><span>80%</span><span>140%</span></div>' +
        '</div>' +
        '<div class="ps-slider">' +
          '<div class="ps-slider-top"><span>' + say('حجم خط التنسيق', 'Coordinate size') + '</span><b id="psCoordVal">' + s.coord + 'px</b></div>' +
          '<input id="psCoord" type="range" min="8" max="16" step="0.5" value="' + s.coord + '">' +
          '<div class="ps-slider-ends"><span>8px</span><span>16px</span></div>' +
        '</div>' +
        '<div class="ps-zoom-pv">' +
          ['wK', 'bQ', 'wN', 'bP'].map(function (k) {
            return '<span class="ps-zp ' + (k[0] === 'w' ? 'pc-w' : 'pc-b') + '">' + pieceSvg(k) + '<i class="coord">a1</i></span>';
          }).join('') +
        '</div>' +
      '</section>' +
      '</div>';
  }
  function colorRow(key, label, val) {
    return '<label class="ps-color">' +
      '<span>' + esc(label) + '</span>' +
      '<span class="ps-color-in">' +
        '<input type="color" id="psC-' + key + '" value="' + esc(val) + '" aria-label="' + esc(label) + '">' +
        '<b dir="ltr">' + esc(val.toUpperCase()) + '</b>' +
      '</span></label>';
  }

  /* ---------- تبويب البطاقة ---------- */
  function cardTab() {
    return '<div class="ps-tabbody" role="tabpanel">' +
      '<section class="ps-sec">' +
        '<h2 class="ps-sec-t">' + say('بطاقة اللاعب', 'Player card') + '</h2>' +
        '<p class="ps-sec-s">' + say('صورة PNG بتتعمل على جهازك من غير نت، وبستايل الثيم اللي فاتحه دلوقتي.', 'A PNG made on your device, no internet, styled with your current theme.') + '</p>' +
        '<div class="ps-card-wrap"><canvas id="psCard" width="1000" height="1400" aria-label="' + say('بطاقة اللاعب', 'Player card') + '"></canvas></div>' +
        '<div class="ps-card-actions">' +
          '<button class="btn primary" id="psCardDl" type="button">' + say('نزّل بطاقتي', 'Download my card') + '</button>' +
          '<button class="btn ghost" id="psCardRedraw" type="button">' + say('حدّث البطاقة', 'Refresh card') + '</button>' +
        '</div>' +
        '<div class="ps-hint">' + say('البطاقة بتاخد الاسم واللقب والأفاتار والإحصائيات الأساسية من نفس الصفحة، فلو غيّرت حاجة ارجع هنا واضغط تحديث.',
          'The card takes your name, title, avatar and main stats from this page.') + '</div>' +
      '</section>' +
      '</div>';
  }

  /* ================= البطاقة على canvas ================= */
  var FONT = '"Noto Sans Arabic","Noto Kufi Arabic","Segoe UI",Tahoma,system-ui,-apple-system,Arial,sans-serif';
  function font(px, weight) { return (weight || 400) + ' ' + px + 'px ' + FONT; }

  function themeColors() {
    var cs = getComputedStyle(document.documentElement);
    function v(name, d) {
      var x = cs.getPropertyValue(name);
      x = (x || '').trim();
      return x || d;
    }
    return {
      bg: v('--bg', '#0b0f14'),
      bg2: v('--bg-2', '#0f1620'),
      panel: v('--panel', '#131b25'),
      panel2: v('--panel-2', '#18222e'),
      line: v('--line-2', 'rgba(255,255,255,.14)'),
      text: v('--text', '#e8eef5'),
      muted: v('--muted', '#90a0b0'),
      accent: v('--accent', '#34d399'),
      accent2: v('--accent-2', '#38bdf8'),
      gold: v('--gold', '#fbbf24')
    };
  }

  function avatarDataUrl(key) {
    var a = AVATARS[avKey(key)];
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="512" height="512">' +
      '<rect width="64" height="64" fill="' + a.bg + '"/>' + a.svg + '</svg>';
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  function roundRect(ctx, x, y, w, h, r) {
    var rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.lineTo(x + w - rr, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
    ctx.lineTo(x + w, y + h - rr);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
    ctx.lineTo(x + rr, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
    ctx.lineTo(x, y + rr);
    ctx.quadraticCurveTo(x, y, x + rr, y);
    ctx.closePath();
  }

  /* بترسم البطاقة على الـcanvas وترجّع Promise بينتهي بالـcanvas */
  function drawCard(canvas) {
    return new Promise(function (resolve, reject) {
      var W = canvas.width, H = canvas.height;
      var g = canvas.getContext('2d');
      if (!g) { reject(new Error('no ctx')); return; }
      var C = themeColors();
      var c = ctx(true);
      var t = shownTitle();
      var nm = myName() || say('لاعب', 'Player');
      var ach = achState(true);

      try {
        var grad = g.createLinearGradient(0, 0, W, H);
        grad.addColorStop(0, C.bg2);
        grad.addColorStop(1, C.bg);
        g.fillStyle = grad;
        g.fillRect(0, 0, W, H);

        /* هالة خفيفة تحت الأفاتار */
        var glow = g.createRadialGradient(W / 2, 330, 40, W / 2, 330, 460);
        glow.addColorStop(0, hexA(t.color, .30));
        glow.addColorStop(1, hexA(t.color, 0));
        g.fillStyle = glow;
        g.fillRect(0, 0, W, 700);

        /* اسم الموقع */
        g.direction = 'rtl';
        g.textAlign = 'right';
        g.fillStyle = C.muted;
        g.font = font(30, 700);
        g.fillText('شطرنج · Shab7maser', W - 60, 84);

        /* الأفاتار */
        var img = new Image();
        img.onload = function () {
          try {
            var R = 128, cx = W / 2, cy = 330;
            g.save();
            g.beginPath();
            g.arc(cx, cy, R + 10, 0, Math.PI * 2);
            g.fillStyle = C.panel;
            g.fill();
            g.beginPath();
            g.arc(cx, cy, R, 0, Math.PI * 2);
            g.clip();
            g.drawImage(img, cx - R, cy - R, R * 2, R * 2);
            g.restore();
            g.beginPath();
            g.arc(cx, cy, R + 6, 0, Math.PI * 2);
            g.lineWidth = 8;
            g.strokeStyle = t.color;
            g.stroke();

            /* الاسم */
            g.textAlign = 'center';
            g.direction = 'rtl';
            g.fillStyle = C.text;
            var nameSize = 84;
            g.font = font(nameSize, 800);
            while (g.measureText(nm).width > W - 200 && nameSize > 40) {
              nameSize -= 4;
              g.font = font(nameSize, 800);
            }
            g.fillText(nm, W / 2, 560);

            /* اللقب */
            var tLabel = isAr() ? t.ar : t.en;
            g.font = font(38, 700);
            var tw = g.measureText(tLabel).width + 76;
            var ty = 600, th = 62;
            roundRect(g, W / 2 - tw / 2, ty, tw, th, 31);
            g.fillStyle = hexA(t.color, .18);
            g.fill();
            g.lineWidth = 2;
            g.strokeStyle = hexA(t.color, .55);
            g.stroke();
            g.fillStyle = t.color;
            g.fillText(t.glyph + '  ' + tLabel, W / 2, ty + 44);

            /* خط فاصل */
            g.strokeStyle = C.line;
            g.lineWidth = 2;
            g.beginPath();
            g.moveTo(80, 720);
            g.lineTo(W - 80, 720);
            g.stroke();

            /* الإحصائيات: 6 خانات 2×3 */
            var stats = [
              [say('مباريات', 'Games'), num(c.games)],
              [say('انتصارات', 'Wins'), num(c.wins)],
              [say('نسبة الفوز', 'Win rate'), num(c.winRate) + '%'],
              [say('متوسط الدقة', 'Accuracy'), c.acc == null ? '—' : num(c.acc) + '%'],
              [say('ألغاز محلولة', 'Puzzles'), num(c.puzzles)],
              [say('نجوم المراحل', 'Stars'), num(c.stars)]
            ];
            var gw = (W - 160 - 40) / 3, gh = 170;
            for (var i = 0; i < stats.length; i++) {
              var col = i % 3, row = Math.floor(i / 3);
              var x = W - 80 - gw - col * (gw + 20);
              var y = 770 + row * (gh + 24);
              roundRect(g, x, y, gw, gh, 28);
              g.fillStyle = C.panel;
              g.fill();
              g.lineWidth = 2;
              g.strokeStyle = C.line;
              g.stroke();
              g.textAlign = 'center';
              g.direction = 'rtl';
              g.fillStyle = C.text;
              g.font = font(56, 800);
              g.fillText(stats[i][1], x + gw / 2, y + 82);
              g.fillStyle = C.muted;
              g.font = font(26, 600);
              g.fillText(stats[i][0], x + gw / 2, y + 128);
            }

            /* الإنجازات */
            var ay = 1190;
            g.textAlign = 'right';
            g.direction = 'rtl';
            g.fillStyle = C.muted;
            g.font = font(30, 600);
            g.fillText(say('الإنجازات', 'Achievements'), W - 80, ay);
            g.textAlign = 'left';
            g.fillStyle = C.text;
            g.font = font(32, 800);
            g.direction = 'ltr';
            g.fillText(ach.open + ' / ' + ach.total, 80, ay);
            g.direction = 'rtl';

            var barY = ay + 26, barW = W - 160;
            roundRect(g, 80, barY, barW, 18, 9);
            g.fillStyle = hexA(C.text, .12);
            g.fill();
            var pct = ach.total ? ach.open / ach.total : 0;
            if (pct > 0) {
              roundRect(g, 80, barY, Math.max(18, barW * pct), 18, 9);
              var bg2 = g.createLinearGradient(80, 0, 80 + barW, 0);
              bg2.addColorStop(0, C.accent);
              bg2.addColorStop(1, C.accent2);
              g.fillStyle = bg2;
              g.fill();
            }

            /* الفوتر */
            g.textAlign = 'center';
            g.direction = 'rtl';
            g.fillStyle = C.muted;
            g.font = font(26, 600);
            g.fillText(say('اتعملت على جهازك · ', 'Made on your device · ') + dText(Date.now()), W / 2, H - 60);

            resolve(canvas);
          } catch (e) { reject(e); }
        };
        img.onerror = function () { reject(new Error('avatar')); };
        img.src = avatarDataUrl(myAvatar());
      } catch (e) { reject(e); }
    });
  }

  function hexA(hexColor, a) {
    var hx = hex(hexColor, '#34d399').slice(1);
    var r = parseInt(hx.slice(0, 2), 16), gg = parseInt(hx.slice(2, 4), 16), b = parseInt(hx.slice(4, 6), 16);
    return 'rgba(' + r + ',' + gg + ',' + b + ',' + a + ')';
  }

  function downloadCard() {
    var canvas = document.getElementById('psCard');
    if (!canvas) return;
    drawCard(canvas).then(function (cv) {
      if (!cv.toBlob) { toast(say('المتصفح ده مش بيدعم تنزيل الصورة.', 'This browser cannot export the image.')); return; }
      cv.toBlob(function (blob) {
        if (!blob) { toast(say('مش عارف أعمل الصورة. جرّب تاني.', 'Could not build the image.')); return; }
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url;
        a.download = 'shab7maser-card-' + (myName() || 'player').replace(/\s+/g, '-') + '.png';
        document.body.appendChild(a);
        a.click();
        if (a.parentNode) a.parentNode.removeChild(a);
        setTimeout(function () { URL.revokeObjectURL(url); }, 6000);
        ss(K_CARD, (Number(sg(K_CARD, 0)) || 0) + 1);
        clearCache();
        toast(say('البطاقة اتنزلت PNG', 'Card downloaded as PNG'));
        checkAch();
      }, 'image/png');
    }).catch(function (e) {
      if (window.console) console.error('profilesuite card', e);
      toast(say('مش عارف أعمل الصورة. جرّب تاني.', 'Could not build the image.'));
    });
  }

  /* ================= إشعار الإنجاز ================= */
  function toastHost() {
    var host = document.getElementById('psToasts');
    if (!host) {
      host = document.createElement('div');
      host.id = 'psToasts';
      host.className = 'ps-toasts';
      host.setAttribute('role', 'status');
      host.setAttribute('aria-live', 'polite');
      document.body.appendChild(host);
    }
    return host;
  }
  function clearToasts() {
    var host = document.getElementById('psToasts');
    if (!host) return;
    var kids = [].slice.call(host.children);
    kids.forEach(function (k) { if (k.parentNode) k.parentNode.removeChild(k); });
  }
  function achToast(r) {
    var a = r.a;
    var host = toastHost();
    clearToasts();
    var el = h('<button type="button" class="ps-toast" style="--tc:' + esc(a.color) + '">' +
      '<span class="ps-toast-ico">' + shapeSvg(a.shape) + '</span>' +
      '<span class="ps-toast-body">' +
        '<b>' + say('إنجاز جديد', 'New achievement') + '</b>' +
        '<span>' + esc(isAr() ? a.ar : a.en) + '</span>' +
      '</span></button>');
    el.addEventListener('click', function () {
      click();
      remove();
      go('#/me/ach');
    });
    host.appendChild(el);
    requestAnimationFrame(function () { el.classList.add('in'); });
    var t1 = setTimeout(remove, 5200);
    function remove() {
      clearTimeout(t1);
      el.classList.remove('in');
      setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 320);
    }
  }

  function achToastMany(rows) {
    var host = toastHost();
    clearToasts();
    var first = rows[0].a;
    var names = rows.slice(0, 2).map(function (r) { return isAr() ? r.a.ar : r.a.en; }).join(' · ');
    var el = h('<button type="button" class="ps-toast" style="--tc:' + esc(first.color) + '">' +
      '<span class="ps-toast-ico">' + shapeSvg(first.shape) + '</span>' +
      '<span class="ps-toast-body">' +
        '<b>' + num(rows.length) + ' ' + say('إنجاز جديد', 'new achievements') + '</b>' +
        '<span>' + esc(names) + (rows.length > 2 ? ' ' + say('وغيرهم', 'and more') : '') + '</span>' +
      '</span></button>');
    el.addEventListener('click', function () {
      click();
      el.classList.remove('in');
      setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 320);
      go('#/me/ach');
    });
    host.appendChild(el);
    requestAnimationFrame(function () { el.classList.add('in'); });
    setTimeout(function () {
      el.classList.remove('in');
      setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 320);
    }, 6000);
  }

  var checking = false;
  /* بيمر على كل إنجاز، بيسجل اللي فتح أول مرة، وبيطلع إشعار لكل جديد */
  function checkAch(quiet) {
    if (checking) return null;
    checking = true;
    var st;
    try { st = achState(true); } catch (e) { checking = false; return null; }
    var saved = obj(K_ACH);
    var unlocked = (saved.unlocked && typeof saved.unlocked === 'object') ? saved.unlocked : {};
    var fresh = [];
    var now = Date.now();
    st.rows.forEach(function (r) {
      if (!r.open) return;
      if (!unlocked[r.a.id]) {
        unlocked[r.a.id] = r.when && r.when > 0 ? r.when : now;
        fresh.push(r);
      }
    });
    if (fresh.length) {
      try { Store.set(K_ACH, { unlocked: unlocked, seen: saved.seen || {} }); } catch (e) {}
    }
    checking = false;
    if (!quiet && fresh.length) {
      /* واحد أو اتنين: إشعار لكل واحد. أكتر من كده (رجوع بعد فترة مثلاً):
         إشعار واحد مجمّع، عشان الشاشة ما تتغطاش بإشعارات فوق بعض. */
      if (fresh.length <= 2) {
        fresh.forEach(function (r, i) { setTimeout(function () { try { achToast(r); } catch (e) {} }, 400 + i * 900); });
      } else {
        setTimeout(function () { try { achToastMany(fresh); } catch (e) {} }, 400);
      }
    }
    return st;
  }
  var checkTimer = 0;
  function scheduleCheck() {
    if (checkTimer) return;
    checkTimer = setTimeout(function () { checkTimer = 0; try { checkAch(); } catch (e) {} }, 450);
  }

  /* ================= الصفحة والربط ================= */
  function renderPage() {
    var tab = routeTab();
    var body = tab === 'ach' ? achTab() : (tab === 'look' ? lookTab() : (tab === 'card' ? cardTab() : profileTab()));
    var wrap = h('<div class="page ps-page" dir="rtl">' + headHtml() + tabsHtml(tab) + body + '</div>');
    wire(wrap, tab);
    return wrap;
  }

  function wire(wrap, tab) {
    wrap.querySelectorAll('[data-go]').forEach(function (b) {
      b.addEventListener('click', function () { click(); go(b.getAttribute('data-go')); });
    });

    /* الاسم */
    var inp = wrap.querySelector('#psName');
    var save = wrap.querySelector('#psNameSave');
    function commitName() {
      if (!inp) return;
      setName(inp.value);
      inp.value = myName();
      clearCache();
      toast(say('الاسم اتحفظ', 'Name saved'));
      App.render();
    }
    if (save) save.addEventListener('click', function () { click(); commitName(); });
    if (inp) inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { commitName(); } });

    /* الأفاتار */
    wrap.querySelectorAll('[data-av]').forEach(function (b) {
      b.addEventListener('click', function () {
        click();
        setAvatar(b.getAttribute('data-av'));
        wrap.querySelectorAll('[data-av]').forEach(function (x) {
          var on = x === b;
          x.classList.toggle('on', on);
          x.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        var hd = wrap.querySelector('.ps-head-av');
        if (hd) hd.innerHTML = avSvg(myAvatar(), 92) + '<span class="ps-head-badge">' + shownTitle().glyph + '</span>';
        checkAch();
      });
    });

    /* تثبيت لقب */
    wrap.querySelectorAll('[data-pin]').forEach(function (b) {
      b.addEventListener('click', function () {
        click();
        var id = b.getAttribute('data-pin');
        var cur = String(sg(K_TITLE, '') || '');
        ss(K_TITLE, cur === id ? '' : id);
        clearCache();
        App.render();
      });
    });

    /* الإنجازات: فلتر + تفاصيل */
    if (tab === 'ach') {
      var st = achState();
      wrap.querySelectorAll('.ps-chip').forEach(function (chip) {
        chip.addEventListener('click', function () {
          click();
          wrap.querySelectorAll('.ps-chip').forEach(function (c) { c.classList.remove('on'); });
          chip.classList.add('on');
          var f = chip.getAttribute('data-f');
          wrap.querySelectorAll('.ps-ach').forEach(function (t) {
            var open = t.classList.contains('is-open');
            t.hidden = !(f === 'all' || (f === 'open' ? open : !open));
          });
        });
      });
      wrap.querySelectorAll('[data-ach]').forEach(function (t) {
        t.addEventListener('click', function () { click(); openAch(t.getAttribute('data-ach'), st); });
      });
    }

    /* الألوان */
    if (tab === 'look') {
      wrap.querySelectorAll('[data-pal]').forEach(function (b) {
        b.addEventListener('click', function () {
          click();
          var p = palById(b.getAttribute('data-pal'));
          if (!p) return;
          setLook({ on: true, light: p.light, dark: p.dark, w: p.w, b: p.b, piecesOn: p.pieces === true, preset: p.id });
          ss(K_CB, 'off');
          clearCache();
          applyLook();
          App.render();
          toast(say('الباليتة اتطبقت', 'Palette applied'));
        });
      });
      wrap.querySelectorAll('[data-cb]').forEach(function (b) {
        b.addEventListener('click', function () {
          click();
          var id = b.getAttribute('data-cb');
          ss(K_CB, sg(K_CB, '') === id ? 'off' : id);
          clearCache();
          applyLook();
          App.render();
          toast(say('باليتة عمى الألوان اتغيّرت', 'Colour-blind palette changed'));
        });
      });
      var cbOff = wrap.querySelector('#psCbOff');
      if (cbOff) cbOff.addEventListener('click', function () {
        click(); ss(K_CB, 'off'); clearCache(); applyLook(); App.render();
      });

      var onSwitch = wrap.querySelector('#psLookOn');
      if (onSwitch) onSwitch.addEventListener('change', function () {
        var cur = lookState();
        setLook({ on: this.checked, preset: cur.preset || (this.checked ? 'custom' : ''), piecesOn: this.checked ? cur.piecesOn : cur.piecesOn });
        if (this.checked) { ss(K_CB, 'off'); }
        clearCache(); applyLook(); App.render();
        toast(this.checked ? say('ألوانك اتفعّلت', 'Your colours are on') : say('ألوانك اتقفلت', 'Your colours are off'));
      });

      ['light', 'dark', 'w', 'b'].forEach(function (k) {
        var el = wrap.querySelector('#psC-' + k);
        if (!el) return;
        el.addEventListener('input', function () {
          var patch = { on: true, preset: 'custom' };
          patch[k] = hex(this.value, DEFAULTS[k]);
          if (k === 'w' || k === 'b') patch.piecesOn = true;
          setLook(patch);
          ss(K_CB, 'off');
          clearCache();
          applyLook();
          var lab = this.parentNode.querySelector('b');
          if (lab) lab.textContent = String(this.value).toUpperCase();
          var pv = wrap.querySelector('.ps-pv-main');
          if (pv) {
            /* معاينة فورية للمربعات */
            pv.style.setProperty('--board-light', lookState().light);
            pv.style.setProperty('--board-dark', lookState().dark);
          }
          scheduleCheck();
        });
      });

      var reset = wrap.querySelector('#psLookReset');
      if (reset) reset.addEventListener('click', function () {
        click();
        setLook({ on: false, light: DEFAULTS.light, dark: DEFAULTS.dark, w: DEFAULTS.w, b: DEFAULTS.b, piecesOn: false, preset: '' });
        ss(K_CB, 'off');
        ss(K_ZOOM, 100); ss(K_COORD, 9.5);
        clearCache(); applyLook(); App.render();
        toast(say('رجعت للافتراضي', 'Back to default'));
      });

      var zi = wrap.querySelector('#psZoom');
      if (zi) zi.addEventListener('input', function () {
        var v = clamp(Math.round(+this.value), 80, 140);
        ss(K_ZOOM, v);
        document.documentElement.style.setProperty('--ps-scale', String(v / 100));
        document.documentElement.setAttribute('data-ps-zoom', v === 100 ? 'off' : 'on');
        var out = wrap.querySelector('#psZoomVal');
        if (out) out.textContent = v + '%';
        clearCache();
        scheduleCheck();
      });
      var ci = wrap.querySelector('#psCoord');
      if (ci) ci.addEventListener('input', function () {
        var v = clamp(Math.round((+this.value) * 2) / 2, 8, 16);
        ss(K_COORD, v);
        document.documentElement.style.setProperty('--ps-coord', v + 'px');
        var out = wrap.querySelector('#psCoordVal');
        if (out) out.textContent = v + 'px';
        clearCache();
        scheduleCheck();
      });
    }

    /* البطاقة */
    if (tab === 'card') {
      var cv = wrap.querySelector('#psCard');
      if (cv) {
        drawCard(cv).catch(function (e) { if (window.console) console.error('profilesuite card', e); });
        var dl = wrap.querySelector('#psCardDl');
        if (dl) dl.addEventListener('click', function () { click(); downloadCard(); });
        var rd = wrap.querySelector('#psCardRedraw');
        if (rd) rd.addEventListener('click', function () {
          click();
          drawCard(cv).then(function () { toast(say('البطاقة اتحدثت', 'Card refreshed')); })
            .catch(function () { toast(say('مش عارف أعمل الصورة. جرّب تاني.', 'Could not build the image.')); });
        });
      }
    }
  }

  function openAch(id, st) {
    var row = null;
    (st.rows || []).forEach(function (r) { if (r.a.id === id) row = r; });
    if (!row || !window.App || !App.modal) return;
    var a = row.a;
    var html = '<div class="ps-ach-modal" style="--tc:' + esc(a.color) + '">' +
      '<div class="ps-am-ico">' + shapeSvg(a.shape) + '</div>' +
      '<div class="ps-am-state ' + (row.open ? 'is-open' : 'is-locked') + '">' +
        (row.open ? say('مفتوح', 'Unlocked') : say('مقفول', 'Locked')) + '</div>' +
      '<p class="ps-am-desc">' + esc(pick(a.desc)) + '</p>' +
      (row.goal > 1
        ? '<div class="ps-bar"><i style="width:' + row.pct + '%"></i></div><div class="ps-am-num">' + num(row.cur) + ' / ' + num(row.goal) + '</div>'
        : (row.open && row.when ? '<div class="ps-am-num">' + say('اتفتح ', 'Unlocked ') + esc(dText(row.when)) + '</div>' : '')) +
      '</div>';
    App.modal({
      title: isAr() ? a.ar : a.en,
      html: html,
      actions: [
        { label: a.goLabel ? (isAr() ? a.goLabel : 'Go') : say('روح', 'Go'), kind: 'primary', onClick: function () { go(a.go); } },
        { label: say('تمام', 'Done'), kind: 'ghost' }
      ]
    });
  }

  /* ================= التوصيل مع الموقع ================= */
  function mount() {
    var v = view();
    if (!v) return;
    var old = v.querySelector('.ps-page');
    if (old && routeName() === ROUTE) {
      /* نفس الصفحة بتبني نفسها من جديد بعد أي تغيير */
    }
    v.innerHTML = '';
    try {
      v.appendChild(renderPage());
    } catch (e) {
      if (window.console) console.error('profilesuite', e);
      v.innerHTML = '<div class="page ps-page" dir="rtl"><p class="ps-sec-s">' +
        esc(say('مش عارف أفتح الصفحة دلوقتي. جرّب تحديث الصفحة.', 'Could not open the page right now.')) + '</p></div>';
    }
  }

  /* ---------- كارت البروفايل في الرئيسية ---------- */
  function homeInject() {
    var home = document.querySelector('#view .page.home');
    if (!home) return;
    var heroText = home.querySelector('.hero-text');
    if (heroText && !heroText.querySelector('.ps-hero-chip')) {
      var t = shownTitle();
      var chip = h('<a class="ps-hero-chip" href="#/me" style="--tc:' + esc(t.color) + '">' +
        '<span class="ps-hero-av">' + avSvg(myAvatar(), 34) + '</span>' +
        '<span class="ps-hero-title">' + t.glyph + ' ' + esc(isAr() ? t.ar : t.en) + '</span>' +
        '<span class="ps-hero-go">' + esc(say('شخصيتي', 'My profile')) + ' ›</span>' +
        '</a>');
      chip.addEventListener('click', function (e) {
        e.preventDefault();
        click();
        go('#/me');
      });
      var h1 = heroText.querySelector('h1');
      if (h1 && h1.nextSibling) heroText.insertBefore(chip, h1.nextSibling);
      else heroText.appendChild(chip);
    }
    var modes = home.querySelector('.modes');
    if (modes && !home.querySelector('[data-ps-card]')) {
      var t2 = shownTitle();
      var card = h('<button class="mode-card ps-mode" data-ps-card="1">' +
        '<span class="mode-glyph">' + t2.glyph + '</span>' +
        '<span class="mode-title">' + esc(say('شخصيتي', 'My profile')) + '</span>' +
        '<span class="mode-desc">' + esc(say('أفاتارك ولقبك وإنجازاتك وألوانك وبطاقتك', 'Avatar, title, achievements, colours and your card')) + '</span>' +
        '</button>');
      card.addEventListener('click', function () { click(); go('#/me'); });
      modes.appendChild(card);
    }
  }

  /* ---------- زر في الشريط ---------- */
  function injectNav() {
    var nav = document.getElementById('mainNav');
    if (!nav || nav.querySelector('[data-ps-nav]')) return;
    var b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('data-ps-nav', '1');
    b.textContent = say('شخصيتي', 'Me');
    b.addEventListener('click', function () { click(); go('#/' + ROUTE); });
    nav.appendChild(b);
  }
  function syncNav() {
    var b = document.querySelector('[data-ps-nav]');
    if (!b) return;
    var on = routeName() === ROUTE;
    b.classList.toggle('active', on);
    if (on) { try { b.scrollIntoView({ block: 'nearest', inline: 'center' }); } catch (e) {} }
  }

  /* ---------- صف في الإعدادات ---------- */
  function injectSettings() {
    var page = document.querySelector('#view .page.settings');
    if (!page || page.querySelector('#psSetGroup')) return;
    var group = h('<div class="set-group" id="psSetGroup">' +
      '<div class="set-row">' +
        '<div class="set-lab">' + esc(say('شخصيتي', 'My profile')) + '</div>' +
        '<button class="btn" type="button" style="margin-inline-start:auto">' +
        esc(say('الاسم واللقب والألوان', 'Name, title and colours')) + '</button>' +
      '</div>' +
      '<div class="set-hint" style="padding:0 2px 10px">' +
        esc(say('أفاتارك ولقبك وإنجازاتك وألوان اللوحة وبطاقة اللاعب PNG.', 'Your avatar, title, achievements, board colours and the PNG player card.')) +
      '</div></div>');
    group.querySelector('button').addEventListener('click', function () { click(); go('#/me'); });
    var danger = page.querySelector('.set-group.danger');
    if (danger && danger.parentNode) danger.parentNode.insertBefore(group, danger);
    else page.appendChild(group);
  }

  /* ---------- اللف على الراوتر ---------- */
  function hook() {
    if (!window.App || !App.render || App.render.__psWrapped) return;
    var orig = App.render;
    App.render = function () {
      var out = orig.apply(App, arguments);
      var name = routeName();
      try {
        if (name === ROUTE) mount();
        else homeInject();
      } catch (e) { if (window.console) console.error('profilesuite', e); }
      try { injectNav(); syncNav(); injectSettings(); } catch (e) {}
      try { scheduleCheck(); } catch (e) {}
      return out;
    };
    App.render.__psWrapped = 1;
  }

  /* تغييرات في التقدم (مباراة خلصت، لغز اتحل، مرحلة، تمرين اليوم) -->
     نعيد حساب الإنجازات بعدها بشوية، عشان الإشعار يطلع لوحده */
  function hookStore() {
    if (window.Store && typeof Store.set === 'function' && !Store.__psWrapped) {
      var origSet = Store.set;
      Store.set = function (k, v) {
        var out = origSet.call(Store, k, v);
        if (!checking) {
          if (k === 'history' || k === 'daily' || k === 'progress' || k === 'puzzles' || k === 'streakBest') scheduleCheck();
          /* نمط الرقعة من الإعدادات بيقفل ألوانك المخصصة عشان ما يحصلش لبس */
          if (k === 'boardStyle') {
            var lk = obj(K_LOOK);
            if (lk.on === true) {
              lk.on = false;
              lk.preset = '';
              origSet.call(Store, K_LOOK, lk);
              clearCache();
              applyLook();
            }
          }
        }
        return out;
      };
      Store.__psWrapped = 1;
    }
    if (window.Store && typeof Store.patch === 'function' && !Store.__psPatchWrapped) {
      var origPatch = Store.patch;
      Store.patch = function (o) {
        var out = origPatch.call(Store, o);
        if (!checking) {
          if (o && (o.history || o.daily || o.progress || o.puzzles)) scheduleCheck();
          if (o && o.boardStyle) {
            var lk2 = obj(K_LOOK);
            if (lk2.on === true) { lk2.on = false; lk2.preset = ''; origPatch.call(Store, (function () { var x = {}; x[K_LOOK] = lk2; return x; })()); clearCache(); applyLook(); }
          }
        }
        return out;
      };
      Store.__psPatchWrapped = 1;
    }
    if (window.History && typeof History.add === 'function' && !History.__psWrapped) {
      var origAdd = History.add;
      History.add = function () {
        var out = origAdd.apply(History, arguments);
        clearCache();
        scheduleCheck();
        return out;
      };
      History.__psWrapped = 1;
    }
  }

  var PS = {
    owns: function (name) { return name === ROUTE; },
    render: renderPage,
    avatars: AV_ORDER,
    titles: TITLES,
    achievements: ACH,
    state: function () { return ctx(true); },
    achState: function () { return achState(true); },
    title: function () { return shownTitle(); },
    avatar: myAvatar,
    setName: setName,
    setAvatar: setAvatar,
    look: lookState,
    setLook: setLook,
    applyLook: applyLook,
    palettes: PALETTES,
    cbPalettes: CB_PALETTES,
    check: checkAch,
    drawCard: drawCard,
    downloadCard: downloadCard,
    go: function (tab) { go('#/' + ROUTE + '/' + (tab || 'profile')); }
  };
  window.ProfileSuite = PS;

  function boot() {
    applyLook();
    hook();
    hookStore();
    injectNav();
    syncNav();
    injectSettings();
    /* أول تحميل على #/me: App.render اتنفذ قبل التوصيل */
    if (routeName() === ROUTE) { try { mount(); } catch (e) { if (window.console) console.error('profilesuite', e); } }
    else { try { homeInject(); } catch (e) {} }
    try { checkAch(); } catch (e) {}
    if (window.MutationObserver) {
      new MutationObserver(function () {
        try { injectSettings(); injectNav(); syncNav(); } catch (e) {}
      }).observe(document.body, { childList: true, subtree: true });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  window.addEventListener('hashchange', function () { hook(); injectNav(); syncNav(); });
  setTimeout(boot, 300);
})();
