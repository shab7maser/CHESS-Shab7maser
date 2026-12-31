/* ============================================================================
   THEMES 2 (v115) — twelve more worlds, each one a different drawing.

   نفس فكرة newthemes.js: كل باك = ١٢ قطعة (شكل مختلف فعلاً مش تلوين)، لون
   رقعة، لون صفحة، ومشهد ورا الصفحة. كلها SVG و CSS صافي: مفيش صور ولا خطوط
   ولا نت. إضافة باك = سطر واحد في PACKS.

   الفرق بين الباكات هنا إن طريقة الرسم نفسها مختلفة: زجاج معشق (مثلثات)،
   خيزران (كبسولات)، سبج (شظايا)، حلوى (دوائر)، دوائر إلكترونية (مستطيلات)،
   رخام وذهب (منحنيات)، رمل (أفقي)، حبر (فرشاة)، شعاب (فقاعات)، فولاذ
   (ألواح)، أوريغامي (طيّات)، شفق (شرايط).
   ========================================================================== */
(function () {
  'use strict';

  var KEYS = ['K', 'Q', 'R', 'B', 'N', 'P'];

  var PACKS = [

    /* ------------------------------------------------ ١ زجاج معشق */
    {
      id: 'stained',
      name: { ar: 'زجاج معشق', en: 'Stained glass' },
      shapes: {
        P: '<path d="M22.5 10 l6.5 7.5 -3.2 11.5 h-6.6 L15.9 17.5 Z"/><path d="M15 31.5 h15 l2 4.5 h-19 Z"/>',
        R: '<path d="M13.5 13 h4.5 v4 h3 v-4 h3 v4 h3 v-4 h4.5 v21 h-18 Z"/><path d="M17 22 l5.5-3 5.5 3 v6 h-11 Z"/>',
        N: '<path d="M14 34.5 l2.5-11.5 6-4.5 2-6.5 5.5 3 -1.5 6.5 4 4.5 -3.5 8.5 Z"/>',
        B: '<path d="M22.5 8 l7.5 10 -7.5 6 -7.5-6 Z"/><path d="M16 26 h13 l1.5 8.5 h-16 Z"/>',
        Q: '<path d="M11.5 34 l2.5-15 4.5 6.5 4-10 4 10 4.5-6.5 2.5 15 Z"/><path d="M17 24 l5.5-4 5.5 4 -5.5 3 Z"/>',
        K: '<path d="M12.5 34.5 v-13 l4.5-3.5 v-4 h3 v-4.5 h5 v4.5 h3 v4 l4.5 3.5 v13 Z"/><path d="M18 24 l4.5-3 4.5 3 v5 h-9 Z"/>'
      },
      white: { fill: '#eaf2ff', stroke: '#1b2b4a', w: 1.6 },
      black: { fill: '#22345a', stroke: '#9fc0ff', w: 1.6 },
      board: { light: '#e6eefc', dark: '#3a5590' },
      css: [
        '[data-board="stained"] .sq-light, [data-board="stained"] .sq-dark { background-image: linear-gradient(135deg, rgba(255,255,255,.16) 0 2px, transparent 2px 26px), linear-gradient(-135deg, rgba(0,0,0,.12) 0 2px, transparent 2px 26px); }',
        '[data-theme="stained"] { --bg: #0b1226; --bg-2: #101a34; --panel: #16223f; --panel-2: #1d2b4c; --panel-3: #26365c; --text: #eef3ff; --muted: #9db0d4; --line: rgba(160,190,255,.16); --line-2: rgba(160,190,255,.28); --accent: #6ea8ff; --accent-2: #a98bff; --accent-ink: #08122b; --gold: #ffd479; --glow: 0 0 0 1px rgba(140,180,255,.25), 0 12px 34px rgba(6,14,38,.7); }',
        'html[data-theme="stained"] body::before { content:""; position:fixed; inset:0; z-index:0; pointer-events:none;' +
        'background-image: conic-gradient(from 210deg at 20% 10%, rgba(110,168,255,.10), transparent 30%),' +
        'conic-gradient(from 30deg at 80% 0%, rgba(169,139,255,.10), transparent 32%),' +
        'repeating-linear-gradient(60deg, rgba(255,255,255,.045) 0 1px, transparent 1px 46px),' +
        'repeating-linear-gradient(-60deg, rgba(255,255,255,.045) 0 1px, transparent 1px 46px); }'
      ]
    },

    /* ------------------------------------------------ ٢ خيزران */
    {
      id: 'bamboo',
      name: { ar: 'خيزران', en: 'Bamboo' },
      shapes: {
        P: '<rect x="19" y="15" width="7" height="17" rx="3.5"/><circle cx="22.5" cy="11.5" r="3.6"/><path d="M17.5 21 h10" stroke-width="1.1"/>',
        R: '<rect x="15" y="13" width="15" height="21" rx="3"/><path d="M15 20 h15 M15 27 h15" stroke-width="1.1"/><rect x="13" y="10" width="19" height="4" rx="2"/>',
        N: '<path d="M16 34.5 q0-9 5-11.5 q4-2 3.5-6.5 q-.4-4 3.6-4 q4 0 4 4 q0 6-4 9 q-2.5 2-3 9 Z"/><circle cx="27" cy="14" r="1.2"/>',
        B: '<rect x="19" y="14" width="7" height="18" rx="3.5"/><path d="M22.5 6 q5 5 5 9 q0 4-5 5 q-5-1-5-5 q0-4 5-9 Z"/><path d="M17.5 22 h10" stroke-width="1.1"/>',
        Q: '<path d="M13 34 q0-12 4-16 q2-2 5-2 q3 0 5 2 q4 4 4 16 Z"/><circle cx="22.5" cy="12" r="3.2"/><path d="M17 24 h11 M16 29 h13" stroke-width="1.1"/>',
        K: '<rect x="15" y="17" width="15" height="17" rx="3.5"/><rect x="20.5" y="7" width="4" height="10" rx="2"/><path d="M18 11 h9 M15 24 h15" stroke-width="1.1"/>'
      },
      white: { fill: '#f2f7e8', stroke: '#3f5c2a', w: 1.5 },
      black: { fill: '#3f5c2a', stroke: '#d9ecb8', w: 1.5 },
      board: { light: '#eef3df', dark: '#8fae5e' },
      css: [
        '[data-board="bamboo"] .sq-light, [data-board="bamboo"] .sq-dark { background-image: repeating-linear-gradient(90deg, rgba(0,0,0,.05) 0 2px, transparent 2px 12px); }',
        '[data-theme="bamboo"] { --bg: #0f1a12; --bg-2: #142219; --panel: #1a2b1f; --panel-2: #22382a; --panel-3: #2c4635; --text: #eef6e6; --muted: #a3bd9b; --line: rgba(190,230,170,.14); --line-2: rgba(190,230,170,.26); --accent: #8fce63; --accent-2: #c9e88a; --accent-ink: #12220f; --gold: #e8d79a; --glow: 0 0 0 1px rgba(150,210,120,.22), 0 12px 32px rgba(6,16,9,.7); }',
        'html[data-theme="bamboo"] body::before { content:""; position:fixed; inset:0; z-index:0; pointer-events:none;' +
        'background-image: repeating-linear-gradient(96deg, rgba(143,206,99,.10) 0 3px, transparent 3px 34px),' +
        'repeating-linear-gradient(96deg, rgba(143,206,99,.05) 0 3px, transparent 3px 58px),' +
        'radial-gradient(120% 80% at 50% 100%, rgba(0,0,0,.55), transparent 60%); }'
      ]
    },

    /* ------------------------------------------------ ٣ سبج */
    {
      id: 'obsidian',
      name: { ar: 'سبج', en: 'Obsidian' },
      shapes: {
        P: '<path d="M22.5 8 l7 13 -4 13 h-6 l-4-13 Z"/><path d="M22.5 8 l-2 14 2 12" stroke-width=".9" fill="none"/>',
        R: '<path d="M14 12 l4 4 3-3 2 3 3-4 4 4 v18 h-16 Z"/>',
        N: '<path d="M13.5 34.5 l3-13 6-3 2-7 6 4 -2 6 4 3 -3 10 Z"/><path d="M22 18 l-2 8" stroke-width=".9" fill="none"/>',
        B: '<path d="M22.5 6 l8 12 -8 9 -8-9 Z"/><path d="M16 27 h13 l1 7.5 h-15 Z"/><path d="M22.5 18 l0 9" stroke-width=".9" fill="none"/>',
        Q: '<path d="M11 34 l3-16 4 7 4.5-11 4.5 11 4-7 3 16 Z"/><path d="M22.5 14 l0 20" stroke-width=".9" fill="none"/>',
        K: '<path d="M12 34.5 v-12 l5-4 v-4 h3 v-5 h5 v5 h3 v4 l5 4 v12 Z"/><path d="M22.5 14 v20" stroke-width=".9" fill="none"/>'
      },
      white: { fill: '#e8ecf2', stroke: '#0a0d12', w: 1.7 },
      black: { fill: '#12161d', stroke: '#ff8a4c', w: 1.5 },
      board: { light: '#c9d0da', dark: '#1b2129' },
      css: [
        '[data-board="obsidian"] .sq-light, [data-board="obsidian"] .sq-dark { background-image: linear-gradient(128deg, rgba(255,255,255,.10) 0 1px, transparent 1px 18px), linear-gradient(-52deg, rgba(255,255,255,.06) 0 1px, transparent 1px 22px); }',
        '[data-theme="obsidian"] { --bg: #07090d; --bg-2: #0c1016; --panel: #12171f; --panel-2: #191f29; --panel-3: #232b38; --text: #eef1f6; --muted: #96a0b0; --line: rgba(255,255,255,.10); --line-2: rgba(255,255,255,.2); --accent: #ff8a4c; --accent-2: #ffc078; --accent-ink: #1a0c03; --gold: #ffb066; --glow: 0 0 0 1px rgba(255,138,76,.24), 0 12px 34px rgba(0,0,0,.75); }',
        'html[data-theme="obsidian"] body::before { content:""; position:fixed; inset:0; z-index:0; pointer-events:none;' +
        'background-image: radial-gradient(60% 40% at 50% 0%, rgba(255,138,76,.12), transparent 60%),' +
        'repeating-linear-gradient(118deg, rgba(255,255,255,.035) 0 1px, transparent 1px 40px),' +
        'repeating-linear-gradient(62deg, rgba(255,255,255,.025) 0 1px, transparent 1px 55px); }'
      ]
    },

    /* ------------------------------------------------ ٤ حلوى */
    {
      id: 'candy',
      name: { ar: 'حلوى', en: 'Candy' },
      shapes: {
        P: '<circle cx="22.5" cy="14" r="5.2"/><path d="M17.5 34 q0-9 5-9 q5 0 5 9 Z"/><circle cx="22.5" cy="26" r="2.4"/>',
        R: '<rect x="15" y="14" width="15" height="20" rx="7"/><circle cx="18.5" cy="11" r="3.4"/><circle cx="26.5" cy="11" r="3.4"/><circle cx="22.5" cy="11" r="3.4"/>',
        N: '<circle cx="22.5" cy="12" r="4.6"/><path d="M17 34 q1-8 5.5-8 q4.5 0 5.5 8 Z"/><circle cx="17.5" cy="17.5" r="2.6"/><circle cx="27.5" cy="17.5" r="2.6"/>',
        B: '<circle cx="22.5" cy="12" r="5"/><path d="M22.5 17 q6 4 6 9 q0 6-6 8 q-6-2-6-8 q0-5 6-9 Z"/>',
        Q: '<circle cx="22.5" cy="11" r="4"/><path d="M13 34 q0-13 4.5-13 h10 q4.5 0 4.5 13 Z"/><circle cx="17" cy="16" r="2.4"/><circle cx="28" cy="16" r="2.4"/>',
        K: '<rect x="16" y="16" width="13" height="18" rx="6.5"/><circle cx="22.5" cy="11" r="4.4"/><path d="M22.5 5.5 v3 M21 7 h3" stroke-width="1.4"/>'
      },
      white: { fill: '#fff6fa', stroke: '#c14b86', w: 1.6 },
      black: { fill: '#c14b86', stroke: '#ffe6f2', w: 1.6 },
      board: { light: '#ffeef6', dark: '#e88ab6' },
      css: [
        '[data-board="candy"] .sq-light, [data-board="candy"] .sq-dark { background-image: radial-gradient(circle at 30% 30%, rgba(255,255,255,.55) 0 2px, transparent 2px), radial-gradient(circle at 70% 70%, rgba(255,255,255,.35) 0 2px, transparent 2px); background-size: 14px 14px; }',
        '[data-theme="candy"] { --bg: #1d1020; --bg-2: #261428; --panel: #2e1a31; --panel-2: #3a2240; --panel-3: #482b50; --text: #ffeef8; --muted: #d3a9c6; --line: rgba(255,200,230,.16); --line-2: rgba(255,200,230,.3); --accent: #ff7fbc; --accent-2: #9ff0d8; --accent-ink: #2a0a1c; --gold: #ffd9ec; --glow: 0 0 0 1px rgba(255,127,188,.28), 0 12px 34px rgba(40,8,30,.7); }',
        'html[data-theme="candy"] body::before { content:""; position:fixed; inset:0; z-index:0; pointer-events:none;' +
        'background-image: radial-gradient(circle at 12% 18%, rgba(255,127,188,.16) 0 90px, transparent 92px),' +
        'radial-gradient(circle at 88% 12%, rgba(159,240,216,.12) 0 70px, transparent 72px),' +
        'radial-gradient(circle at 76% 82%, rgba(255,214,120,.10) 0 110px, transparent 112px); }'
      ]
    },

    /* ------------------------------------------------ ٥ دوائر إلكترونية */
    {
      id: 'circuit',
      name: { ar: 'دوائر إلكترونية', en: 'Circuit' },
      shapes: {
        P: '<rect x="18.5" y="16" width="8" height="16" rx="1"/><rect x="20.5" y="9" width="4" height="5" rx="1"/><path d="M14 21 h4 M27 21 h4 M14 28 h4 M27 28 h4" stroke-width="1.1"/>',
        R: '<rect x="14.5" y="12" width="16" height="21" rx="1.5"/><path d="M14.5 19 h16 M14.5 26 h16 M20 12 v21 M25 12 v21" stroke-width=".9"/><circle cx="18" cy="16" r="1"/><circle cx="27" cy="16" r="1"/>',
        N: '<path d="M14 34.5 v-9 h4 v-5 h4 v-5 h6 v5 h4 v14 Z"/><circle cx="17" cy="30" r="1.1"/><circle cx="28" cy="30" r="1.1"/>',
        B: '<path d="M22.5 8 l7 11 -7 7 -7-7 Z"/><rect x="16.5" y="27" width="12" height="7" rx="1"/><path d="M22.5 19 v8" stroke-width="1"/>',
        Q: '<rect x="13" y="20" width="19" height="14" rx="1.5"/><path d="M17 20 v-6 h3 v6 M25 20 v-9 h3 v9" stroke-width="1.1"/><circle cx="18.5" cy="27" r="1.2"/><circle cx="26.5" cy="27" r="1.2"/>',
        K: '<rect x="15" y="17" width="15" height="17" rx="1.5"/><path d="M22.5 6 v11 M18 11 h9" stroke-width="1.3"/><path d="M15 24 h15" stroke-width=".9"/>'
      },
      white: { fill: '#e6fff8', stroke: '#0d5c4d', w: 1.5 },
      black: { fill: '#0d3b34', stroke: '#43e0bb', w: 1.5 },
      board: { light: '#dff5ee', dark: '#1d6b5c' },
      css: [
        '[data-board="circuit"] .sq-light, [data-board="circuit"] .sq-dark { background-image: linear-gradient(0deg, rgba(67,224,187,.16) 0 1px, transparent 1px 11px), linear-gradient(90deg, rgba(67,224,187,.16) 0 1px, transparent 1px 11px); }',
        '[data-theme="circuit"] { --bg: #05130f; --bg-2: #081a15; --panel: #0c241d; --panel-2: #113028; --panel-3: #173d33; --text: #e6fff8; --muted: #8fc0b3; --line: rgba(67,224,187,.16); --line-2: rgba(67,224,187,.3); --accent: #43e0bb; --accent-2: #ffb454; --accent-ink: #04211a; --gold: #ffcf7a; --glow: 0 0 0 1px rgba(67,224,187,.26), 0 12px 34px rgba(0,14,10,.8); }',
        'html[data-theme="circuit"] body::before { content:""; position:fixed; inset:0; z-index:0; pointer-events:none;' +
        'background-image: linear-gradient(0deg, rgba(67,224,187,.07) 0 1px, transparent 1px 34px),' +
        'linear-gradient(90deg, rgba(67,224,187,.07) 0 1px, transparent 1px 34px),' +
        'radial-gradient(60% 40% at 80% 0%, rgba(67,224,187,.12), transparent 60%); }'
      ]
    },

    /* ------------------------------------------------ ٦ رخام وذهب */
    {
      id: 'marblegold',
      name: { ar: 'رخام وذهب', en: 'Marble & gold' },
      shapes: {
        P: '<path d="M22.5 9 q5.5 4.5 5.5 9 q0 5-5.5 6 q-5.5-1-5.5-6 q0-4.5 5.5-9 Z"/><path d="M17 26 h11 l2 8 h-15 Z"/>',
        R: '<path d="M15 12 h4 v4 h3 v-4 h3 v4 h3 v-4 h4 v21 h-17 Z"/><path d="M19 21 q3.5-2 7 0" stroke-width="1" fill="none"/>',
        N: '<path d="M14 34.5 q1-10 6-12 q3-1.2 3-5 q0-4.5 4.5-4.5 q4.5 0 4.5 4.5 q0 6-4.5 9 q-3 2-4 8 Z"/>',
        B: '<path d="M22.5 6 q8 9 8 15 q0 8-8 12 q-8-4-8-12 q0-6 8-15 Z"/><path d="M22.5 14 v13" stroke-width="1" fill="none"/>',
        Q: '<path d="M12 34 q0-14 3-17 q2.5-2 7.5-2 q5 0 7.5 2 q3 3 3 17 Z"/><circle cx="22.5" cy="10.5" r="3"/><path d="M16 22 q6.5-3 13 0" stroke-width="1" fill="none"/>',
        K: '<path d="M12.5 34.5 v-13 q0-3 4.5-5 v-4 h3 v-4 h5 v4 h3 v4 q4.5 2 4.5 5 v13 Z"/><path d="M22.5 12 v9" stroke-width="1" fill="none"/>'
      },
      white: { fill: '#fbf8f2', stroke: '#a9852f', w: 1.6 },
      black: { fill: '#2b2622', stroke: '#e8c877', w: 1.6 },
      board: { light: '#f4efe4', dark: '#7c6a52' },
      css: [
        '[data-board="marblegold"] .sq-light, [data-board="marblegold"] .sq-dark { background-image: linear-gradient(115deg, rgba(255,255,255,.22) 0 1px, transparent 1px 16px), linear-gradient(-65deg, rgba(0,0,0,.10) 0 1px, transparent 1px 23px); }',
        '[data-theme="marblegold"] { --bg: #12100e; --bg-2: #17140f; --panel: #1e1a15; --panel-2: #272119; --panel-3: #332a20; --text: #f6efe3; --muted: #c0ac92; --line: rgba(232,200,119,.18); --line-2: rgba(232,200,119,.32); --accent: #e8c877; --accent-2: #f6e3b0; --accent-ink: #21180a; --gold: #e8c877; --glow: 0 0 0 1px rgba(232,200,119,.3), 0 12px 34px rgba(10,8,4,.75); }',
        'html[data-theme="marblegold"] body::before { content:""; position:fixed; inset:0; z-index:0; pointer-events:none;' +
        'background-image: linear-gradient(118deg, rgba(232,200,119,.08) 0 1px, transparent 1px 52px),' +
        'linear-gradient(-62deg, rgba(255,255,255,.035) 0 1px, transparent 1px 78px),' +
        'radial-gradient(70% 45% at 50% 0%, rgba(232,200,119,.10), transparent 62%); }'
      ]
    },

    /* ------------------------------------------------ ٧ رمل */
    {
      id: 'sandstorm',
      name: { ar: 'رمل', en: 'Sandstorm' },
      shapes: {
        P: '<path d="M13 33 q3-10 9.5-10 q6.5 0 9.5 10 Z"/><circle cx="22.5" cy="16" r="4"/>',
        R: '<path d="M12 34 h21 v-6 q-4 2-10.5 2 q-6.5 0-10.5-2 Z"/><path d="M14 24 q4-3 8.5-3 q4.5 0 8.5 3 l-1 4 h-15 Z"/>',
        N: '<path d="M12 34 q2-9 8-10 q4-.8 4-5 q0-4 4.5-4 q4.5 0 4.5 4.5 q0 5-4.5 7.5 q-3 2-3.5 7 Z"/>',
        B: '<path d="M22.5 8 q7 7 7 13 q0 7-7 10 q-7-3-7-10 q0-6 7-13 Z"/><path d="M12 31 q5-2 10.5-2 q5.5 0 10.5 2 v3 h-21 Z"/>',
        Q: '<path d="M11 34 q1-9 5-11 q3-1.5 6.5-1.5 q3.5 0 6.5 1.5 q4 2 5 11 Z"/><circle cx="22.5" cy="12" r="3.4"/><path d="M15 26 q7.5-3 15 0" stroke-width="1" fill="none"/>',
        K: '<path d="M12 34.5 q1-11 5-13 v-3 h3 v-4 h5 v4 h3 v3 q4 2 5 13 Z"/><path d="M17 24 q5.5-2 11 0" stroke-width="1" fill="none"/>'
      },
      white: { fill: '#fdf4e0', stroke: '#8a5a22', w: 1.6 },
      black: { fill: '#5a3a16', stroke: '#f0cf94', w: 1.6 },
      board: { light: '#f7e6c6', dark: '#b07a3c' },
      css: [
        '[data-board="sandstorm"] .sq-light, [data-board="sandstorm"] .sq-dark { background-image: repeating-linear-gradient(168deg, rgba(255,255,255,.14) 0 1px, transparent 1px 9px); }',
        '[data-theme="sandstorm"] { --bg: #1a130a; --bg-2: #21180c; --panel: #2a1f10; --panel-2: #352717; --panel-3: #43321e; --text: #fdf3e0; --muted: #c8ab80; --line: rgba(240,207,148,.16); --line-2: rgba(240,207,148,.3); --accent: #e5a24a; --accent-2: #f3cd8a; --accent-ink: #2a1706; --gold: #f0cf94; --glow: 0 0 0 1px rgba(229,162,74,.26), 0 12px 34px rgba(16,10,3,.75); }',
        'html[data-theme="sandstorm"] body::before { content:""; position:fixed; inset:0; z-index:0; pointer-events:none;' +
        'background-image: radial-gradient(120% 50% at 50% 100%, rgba(229,162,74,.16), transparent 60%),' +
        'repeating-linear-gradient(172deg, rgba(240,207,148,.05) 0 1px, transparent 1px 26px),' +
        'radial-gradient(50% 30% at 15% 12%, rgba(240,207,148,.08), transparent 60%); }'
      ]
    },

    /* ------------------------------------------------ ٨ حبر */
    {
      id: 'inkbrush',
      name: { ar: 'حبر', en: 'Ink' },
      shapes: {
        P: '<path d="M22 10 q3.4 4 4.6 9.5 q1.4 6-4.1 7.4 q-5.5-1.4-4.1-7.4 q1.2-5.5 3.6-9.5 Z" stroke-width="1.2"/><path d="M17 28 q5.5 2.4 11 0 q1.4 4-1 6 q-4.5 1.4-9 0 q-2.4-2-1-6 Z"/>',
        R: '<path d="M14.5 13 q4-1.4 8 0 q4 1.4 8 0 q1.4 10 .6 21 q-4.2 1.2-8.4 0 q-4.2-1.2-8.2 0 q-.8-11 0-21 Z"/><path d="M18 19 q4.5 1.6 9 0 M18 25 q4.5 1.6 9 0" stroke-width=".9" fill="none"/>',
        N: '<path d="M14 34 q.4-10 5.6-12.4 q3.4-1.6 3.4-5.6 q0-4.4 4.6-4.4 q4.6 0 4.6 4.6 q0 6.2-4.6 9 q-3 1.8-4 8.8 Z"/><path d="M18 30 q4.6 1.8 9.2 0" stroke-width=".9" fill="none"/>',
        B: '<path d="M22.5 7 q7.6 8.6 7.6 14.6 q0 7.6-7.6 11.4 q-7.6-3.8-7.6-11.4 q0-6 7.6-14.6 Z"/><path d="M18 24 q4.5 1.8 9 0" stroke-width=".9" fill="none"/>',
        Q: '<path d="M12 34 q.6-13 3.4-16.4 q2.6-2.4 7.1-2.4 q4.5 0 7.1 2.4 q2.8 3.4 3.4 16.4 q-5 1.6-10.5 0 q-5.5 1.6-10.5 0 Z"/><path d="M22.5 8 q2.6 2.6 0 5.4 q-2.6-2.8 0-5.4 Z"/>',
        K: '<path d="M12.5 34.5 q.4-12 4.6-14.4 v-4 h3.4 v-4.6 h4 v4.6 h3.4 v4 q4.2 2.4 4.6 14.4 q-5 1.8-10 0 q-5 1.8-10 0 Z"/><path d="M18 25 q4.5 1.8 9 0" stroke-width=".9" fill="none"/>'
      },
      white: { fill: '#fdfcf7', stroke: '#14110e', w: 1.7 },
      black: { fill: '#14110e', stroke: '#fdfcf7', w: 1.2 },
      board: { light: '#f5f2e9', dark: '#2b2723' },
      css: [
        '[data-board="inkbrush"] .sq-light, [data-board="inkbrush"] .sq-dark { background-image: radial-gradient(circle at 50% 50%, rgba(0,0,0,.07) 0 1px, transparent 1px); background-size: 9px 9px; }',
        '[data-theme="inkbrush"] { --bg: #0e0d0b; --bg-2: #14120f; --panel: #1a1815; --panel-2: #221f1b; --panel-3: #2d2924; --text: #f5f1e8; --muted: #b3a99a; --line: rgba(245,241,232,.12); --line-2: rgba(245,241,232,.24); --accent: #e8e2d4; --accent-2: #b9ae9a; --accent-ink: #12100d; --gold: #d9c9a8; --glow: 0 0 0 1px rgba(245,241,232,.2), 0 12px 34px rgba(0,0,0,.7); }',
        'html[data-theme="inkbrush"] body::before { content:""; position:fixed; inset:0; z-index:0; pointer-events:none;' +
        'background-image: radial-gradient(60% 40% at 85% 8%, rgba(245,241,232,.07), transparent 60%),' +
        'radial-gradient(50% 35% at 10% 90%, rgba(245,241,232,.05), transparent 62%),' +
        'repeating-linear-gradient(90deg, rgba(245,241,232,.02) 0 1px, transparent 1px 60px); }'
      ]
    },

    /* ------------------------------------------------ ٩ شعاب */
    {
      id: 'coralreef',
      name: { ar: 'شعاب', en: 'Coral reef' },
      shapes: {
        P: '<circle cx="22.5" cy="13" r="4.4"/><path d="M17.6 32 q0-8 4.9-8 q4.9 0 4.9 8 Z"/><circle cx="22.5" cy="24" r="2.2"/><circle cx="22.5" cy="29" r="2"/>',
        R: '<rect x="15" y="14" width="15" height="20" rx="5"/><circle cx="18.5" cy="11" r="2.8"/><circle cx="26.5" cy="11" r="2.8"/><circle cx="22.5" cy="9" r="2.4"/>',
        N: '<path d="M15 34 q1-8 6-9 q3.4-.8 3.4-4.6 q0-4 4.4-4 q4.4 0 4.4 4.4 q0 5.6-4.4 8 q-2.6 1.6-3.4 5.2 Z"/><circle cx="29" cy="12" r="1.8"/>',
        B: '<path d="M22.5 8 q6.6 7 6.6 12.6 q0 7.4-6.6 11 q-6.6-3.6-6.6-11 q0-5.6 6.6-12.6 Z"/><circle cx="22.5" cy="20" r="2.6"/><circle cx="22.5" cy="27" r="2.2"/>',
        Q: '<path d="M12 34 q0-13 3.6-16.4 q2.8-2.6 6.9-2.6 q4.1 0 6.9 2.6 q3.6 3.4 3.6 16.4 Z"/><circle cx="22.5" cy="9" r="3"/><circle cx="16.5" cy="16" r="2.2"/><circle cx="28.5" cy="16" r="2.2"/>',
        K: '<rect x="15" y="17" width="15" height="17" rx="6"/><circle cx="22.5" cy="11" r="4"/><path d="M22.5 6 v2.6 M21.2 7.3 h2.6" stroke-width="1.3"/><circle cx="18.5" cy="25" r="2"/><circle cx="26.5" cy="25" r="2"/>'
      },
      white: { fill: '#f4fdfa', stroke: '#0e6a5c', w: 1.5 },
      black: { fill: '#0e6a5c', stroke: '#a8f0dc', w: 1.5 },
      board: { light: '#e8fbf5', dark: '#1f8f7c' },
      css: [
        '[data-board="coralreef"] .sq-light, [data-board="coralreef"] .sq-dark { background-image: radial-gradient(circle at 50% 50%, rgba(255,255,255,.32) 0 2px, transparent 2px); background-size: 13px 13px; }',
        '[data-theme="coralreef"] { --bg: #04140f; --bg-2: #071c16; --panel: #0a2620; --panel-2: #0e3229; --panel-3: #144134; --text: #eafdf6; --muted: #8dc4b4; --line: rgba(168,240,220,.16); --line-2: rgba(168,240,220,.3); --accent: #35d6b0; --accent-2: #ff9a76; --accent-ink: #03201a; --gold: #ffcf9a; --glow: 0 0 0 1px rgba(53,214,176,.26), 0 12px 34px rgba(0,14,11,.8); }',
        'html[data-theme="coralreef"] body::before { content:""; position:fixed; inset:0; z-index:0; pointer-events:none;' +
        'background-image: radial-gradient(45% 35% at 85% 8%, rgba(53,214,176,.14), transparent 62%),' +
        'radial-gradient(40% 30% at 8% 78%, rgba(255,154,118,.10), transparent 62%),' +
        'repeating-radial-gradient(circle at 50% 120%, rgba(168,240,220,.05) 0 2px, transparent 2px 30px); }'
      ]
    },

    /* ------------------------------------------------ ١٠ فولاذ */
    {
      id: 'steel',
      name: { ar: 'فولاذ', en: 'Steel' },
      shapes: {
        P: '<path d="M17.5 34 h10 l1-9 h-12 Z"/><rect x="19.5" y="12" width="6" height="11" rx="1"/><circle cx="22.5" cy="10" r="3.4"/><circle cx="20.5" cy="27" r=".9"/><circle cx="24.5" cy="27" r=".9"/>',
        R: '<path d="M14 34 v-19 h17 v19 Z"/><path d="M14 15 l3-4 h13 l1 4" /><circle cx="17.5" cy="19" r="1"/><circle cx="27.5" cy="19" r="1"/><circle cx="17.5" cy="30" r="1"/><circle cx="27.5" cy="30" r="1"/>',
        N: '<path d="M14 34.5 l2-12 6-3.5 2.5-7 6 3.5 -1.5 6 4 4 -3 9 Z"/><circle cx="18" cy="30" r="1"/>',
        B: '<path d="M22.5 7 l7 11 -7 8 -7-8 Z"/><path d="M16.5 27 h12 l1.5 7.5 h-15 Z"/><circle cx="22.5" cy="20" r="1"/>',
        Q: '<path d="M11.5 34 l2-15 4.5 6 4.5-10 4.5 10 4.5-6 2 15 Z"/><path d="M15 27 h15" stroke-width=".9"/><circle cx="22.5" cy="15" r="1.1"/>',
        K: '<path d="M12.5 34.5 v-13 h19 v13 Z"/><path d="M16 21.5 v-6 h4 v6 M25 21.5 v-6 h4 v6 M22.5 15.5 v-9 M19.5 9 h6" /><circle cx="16" cy="30" r="1"/><circle cx="29" cy="30" r="1"/>'
      },
      white: { fill: '#e9edf2', stroke: '#20262e', w: 1.7 },
      black: { fill: '#2b323b', stroke: '#ff9f43', w: 1.5 },
      board: { light: '#cdd4dd', dark: '#39424d' },
      css: [
        '[data-board="steel"] .sq-light, [data-board="steel"] .sq-dark { background-image: linear-gradient(160deg, rgba(255,255,255,.16) 0 1px, transparent 1px 6px), linear-gradient(20deg, rgba(0,0,0,.12) 0 1px, transparent 1px 6px); }',
        '[data-theme="steel"] { --bg: #0b0e12; --bg-2: #10141a; --panel: #161b22; --panel-2: #1e242d; --panel-3: #29313c; --text: #eef2f7; --muted: #9aa6b4; --line: rgba(200,215,235,.12); --line-2: rgba(200,215,235,.24); --accent: #ff9f43; --accent-2: #8fb4d9; --accent-ink: #201003; --gold: #ffc078; --glow: 0 0 0 1px rgba(255,159,67,.24), 0 12px 34px rgba(0,0,0,.7); }',
        'html[data-theme="steel"] body::before { content:""; position:fixed; inset:0; z-index:0; pointer-events:none;' +
        'background-image: repeating-linear-gradient(0deg, rgba(200,215,235,.04) 0 1px, transparent 1px 22px),' +
        'repeating-linear-gradient(90deg, rgba(200,215,235,.03) 0 1px, transparent 1px 22px),' +
        'radial-gradient(60% 40% at 20% 0%, rgba(255,159,67,.10), transparent 60%); }'
      ]
    },

    /* ------------------------------------------------ ١١ أوريغامي */
    {
      id: 'origami',
      name: { ar: 'أوريغامي', en: 'Origami' },
      shapes: {
        P: '<path d="M22.5 9 l6 8 -3 8 h-6 l-3-8 Z"/><path d="M22.5 9 l-3 8 3 8 3-8 Z" fill-opacity=".35"/><path d="M17 27 h11 l2 7 h-15 Z"/>',
        R: '<path d="M15 13 h6 l-3 4 Z"/><path d="M24 13 h6 l-3 4 Z"/><path d="M14.5 17 h16 v17 h-16 Z"/><path d="M14.5 17 l8 17 -8 0 Z" fill-opacity=".3"/>',
        N: '<path d="M14 34 l3-12 6-3 2-7 6 3 -2 7 4 4 -4 8 Z"/><path d="M22 18 l-2 8 6-8 Z" fill-opacity=".35"/>',
        B: '<path d="M22.5 7 l7 11 -7 8 -7-8 Z"/><path d="M22.5 7 l-7 11 7 8 Z" fill-opacity=".35"/><path d="M16 28 h13 l1.5 6.5 h-16 Z"/>',
        Q: '<path d="M12 34 l3-15 4 6 3.5-10 3.5 10 4-6 3 15 Z"/><path d="M22.5 15 l-3.5 10 3.5 9 3.5-9 Z" fill-opacity=".32"/>',
        K: '<path d="M13 34.5 v-13 l5-4 v-4 h3 v-4.5 h3 v4.5 h3 v4 l5 4 v13 Z"/><path d="M13 21.5 l9.5 13 -9.5 0 Z" fill-opacity=".3"/>'
      },
      white: { fill: '#ffffff', stroke: '#3a3f46', w: 1.4 },
      black: { fill: '#2e3339', stroke: '#ffffff', w: 1.3 },
      board: { light: '#f2f4f7', dark: '#4b525a' },
      css: [
        '[data-board="origami"] .sq-light, [data-board="origami"] .sq-dark { background-image: linear-gradient(135deg, rgba(255,255,255,.5) 0 50%, rgba(0,0,0,.07) 50% 100%); }',
        '[data-theme="origami"] { --bg: #0f1114; --bg-2: #14171b; --panel: #1a1e23; --panel-2: #23282f; --panel-3: #2e343c; --text: #f4f6f9; --muted: #a7b0bb; --line: rgba(255,255,255,.12); --line-2: rgba(255,255,255,.24); --accent: #f5f6f8; --accent-2: #d64545; --accent-ink: #14171b; --gold: #e6c67a; --glow: 0 0 0 1px rgba(255,255,255,.2), 0 12px 34px rgba(0,0,0,.68); }',
        'html[data-theme="origami"] body::before { content:""; position:fixed; inset:0; z-index:0; pointer-events:none;' +
        'background-image: linear-gradient(135deg, rgba(255,255,255,.05) 0 50%, transparent 50%),' +
        'linear-gradient(-135deg, rgba(255,255,255,.035) 0 50%, transparent 50%); background-size: 120px 120px, 90px 90px; }'
      ]
    },

    /* ------------------------------------------------ ١٢ شفق */
    {
      id: 'aurora',
      name: { ar: 'شفق', en: 'Aurora' },
      shapes: {
        P: '<path d="M22.5 8 q4.5 6 4.5 11 q0 5.5-4.5 7.5 q-4.5-2-4.5-7.5 q0-5 4.5-11 Z"/><path d="M17 27 q5.5 3 11 0 l1 7.5 h-13 Z"/>',
        R: '<path d="M15 13 q4 2 7.5 0 q3.5-2 7 0 v21 h-14.5 Z"/><path d="M19 19 q4 2 8 0 M19 26 q4 2 8 0" stroke-width=".9" fill="none"/>',
        N: '<path d="M14 34 q0-10 5-12 q3.6-1.6 3.6-5.4 q0-4.6 4.6-4.6 q4.6 0 4.6 4.6 q0 6-4.6 8.6 q-3 1.8-3.6 8.8 Z"/><path d="M18 29 q5 2 10 0" stroke-width=".9" fill="none"/>',
        B: '<path d="M22.5 6 q7.5 9 7.5 15 q0 8-7.5 12 q-7.5-4-7.5-12 q0-6 7.5-15 Z"/><path d="M22.5 13 v14" stroke-width=".9" fill="none"/>',
        Q: '<path d="M11 34 q0-14 3.5-17.5 q3-3 8-3 q5 0 8 3 q3.5 3.5 3.5 17.5 Z"/><path d="M22.5 6 q3 3.5 0 7 q-3-3.5 0-7 Z"/><path d="M16 22 q6.5-3 13 0" stroke-width=".9" fill="none"/>',
        K: '<path d="M12.5 34.5 v-12 q0-4 4.5-6 v-4 h3.5 v-4.5 h4 v4.5 h3.5 v4 q4.5 2 4.5 6 v12 Z"/><path d="M17 24 q5.5-2.5 11 0" stroke-width=".9" fill="none"/>'
      },
      white: { fill: '#e9fff6', stroke: '#1d6b57', w: 1.5 },
      black: { fill: '#1a2f52', stroke: '#9ff0d0', w: 1.5 },
      board: { light: '#dff6ec', dark: '#2f5a7a' },
      css: [
        '[data-board="aurora"] .sq-light, [data-board="aurora"] .sq-dark { background-image: linear-gradient(180deg, rgba(159,240,208,.16) 0 1px, transparent 1px 12px); }',
        '[data-theme="aurora"] { --bg: #061019; --bg-2: #08161f; --panel: #0c1e2b; --panel-2: #112837; --panel-3: #173445; --text: #e6fbf5; --muted: #8fb9c9; --line: rgba(159,240,208,.16); --line-2: rgba(159,240,208,.3); --accent: #5ce6b8; --accent-2: #a98bff; --accent-ink: #04221a; --gold: #bfe8ff; --glow: 0 0 0 1px rgba(92,230,184,.24), 0 12px 34px rgba(0,10,16,.8); }',
        'html[data-theme="aurora"] body::before { content:""; position:fixed; inset:0; z-index:0; pointer-events:none;' +
        'background-image: linear-gradient(102deg, transparent 18%, rgba(92,230,184,.12) 30%, transparent 42%),' +
        'linear-gradient(78deg, transparent 55%, rgba(169,139,255,.10) 68%, transparent 80%),' +
        'radial-gradient(120% 60% at 50% 110%, rgba(0,0,0,.6), transparent 55%); }'
      ]
    },

    /* ------------------------------------------------ ١٣ كريسماس (مفتوح من الأول) */
    {
      id: 'christmas',
      name: { ar: 'كريسماس', en: 'Christmas' },
      shapes: {
        P: '<path d="M20.5 12 q0-3 2-3 q2 0 2 3 v3 q3 1 3 4 v3 h-10 v-3 q0-3 3-4 Z"/><path d="M17 22 h11 l1 8 h-13 Z"/><path d="M22.5 9.5 q1.5 0 1.5 1.5" stroke-width="1"/>',
        R: '<path d="M15 15 h15 v19 h-15 Z"/><path d="M15 15 l3.5-4 h8 l3.5 4"/><path d="M22.5 15 v19 M15 22 h15" stroke-width="1"/><path d="M18 19 l4 4 -4 4 4 4" stroke-width="1.1" fill="none"/>',
        N: '<path d="M14 34 q1-9 6-11 q3-1.2 3-5 q0-4.4 4.4-4.4 q4.4 0 4.4 4.4 q0 6-4.4 8.6 q-2.6 1.6-3.4 7.4 Z"/><path d="M27 12 l4-4 M30 8 l1.6-.6" stroke-width="1.2" fill="none"/>',
        B: '<path d="M22.5 8 l6.5 9 -6.5 5 -6.5-5 Z"/><path d="M16 25 h13 l1.5 9 h-16 Z"/><path d="M22.5 12 v6" stroke-width="1"/>',
        Q: '<path d="M12 34 l3-15 4 6 3.5-10 3.5 10 4-6 3 15 Z"/><path d="M22.5 5 l1.6 3.2 3.4.4 -2.5 2.4 .6 3.4 -3.1-1.7 -3.1 1.7 .6-3.4 -2.5-2.4 3.4-.4 Z"/>',
        K: '<path d="M12.5 34.5 v-13 l5-4 v-4 h3 v-4.5 h5 v4.5 h3 v4 l5 4 v13 Z"/><circle cx="22.5" cy="9" r="2"/><path d="M16 25 q6.5-2.5 13 0" stroke-width="1" fill="none"/>'
      },
      white: { fill: '#f7fdf9', stroke: '#1f6b3a', w: 1.6 },
      black: { fill: '#8e1b25', stroke: '#ffe1a8', w: 1.6 },
      board: { light: '#f4faf5', dark: '#1f6b3a' },
      css: [
        '[data-board="christmas"] .sq-light, [data-board="christmas"] .sq-dark { background-image: radial-gradient(circle at 30% 30%, rgba(255,255,255,.45) 0 1.4px, transparent 1.6px); background-size: 15px 15px; }',
        '[data-theme="christmas"] { --bg: #08140d; --bg-2: #0c1c13; --panel: #10261a; --panel-2: #163322; --panel-3: #1d412c; --text: #f4fdf7; --muted: #9cc2ab; --line: rgba(255,225,168,.16); --line-2: rgba(255,225,168,.3); --accent: #e2464f; --accent-2: #ffd479; --accent-ink: #260609; --gold: #ffd479; --glow: 0 0 0 1px rgba(226,70,79,.28), 0 12px 34px rgba(0,12,6,.8); }',
        'html[data-theme="christmas"] body::before { content:""; position:fixed; inset:0; z-index:0; pointer-events:none;' +
        'background-image: radial-gradient(circle at 12% 14%, rgba(255,255,255,.35) 0 1.6px, transparent 2px),' +
        'radial-gradient(circle at 74% 8%, rgba(255,255,255,.28) 0 1.4px, transparent 1.8px),' +
        'radial-gradient(circle at 42% 30%, rgba(255,255,255,.22) 0 1.2px, transparent 1.6px),' +
        'radial-gradient(80% 50% at 50% 0%, rgba(226,70,79,.12), transparent 62%); background-size: 90px 90px, 130px 130px, 70px 70px, 100% 100%; }'
      ]
    }
  ];

  /* ---- مفيش حاجة تحت كده خاصة بباك ---- */
  function isAr() {
    var l = 'ar';
    try { l = window.I18N && I18N.getLang ? I18N.getLang() : 'ar'; } catch (e) {}
    return String(l) === 'eg' || String(l).indexOf('ar') === 0;
  }

  function groupsFor(pack) {
    var out = '';
    KEYS.forEach(function (k) {
      ['w', 'b'].forEach(function (color) {
        var c = color === 'w' ? pack.white : pack.black;
        out += '<g id="pz-' + pack.id + '-' + color + k + '" fill="' + c.fill + '" stroke="' + c.stroke +
          '" stroke-width="' + c.w + '" stroke-linejoin="round">' + pack.shapes[k] + '</g>';
      });
    });
    return out;
  }

  function cssFor(pack) {
    var rules = [
      '[data-board="' + pack.id + '"] { --board-light: ' + pack.board.light + '; --board-dark: ' + pack.board.dark + '; }',
      '[data-board="' + pack.id + '"] .board-host, [data-board="' + pack.id + '"] .th-preview, .th-mini[data-board="' + pack.id + '"] { background: ' + pack.board.dark + '; }',
      'svg[data-ps="' + pack.id + '"] .pz > use[data-s="' + pack.id + '"] { display: inline; }'
    ];
    return rules.concat(pack.css || []).join('\n');
  }

  var GROUPS = PACKS.map(groupsFor).join('');
  var CSS = PACKS.map(cssFor).join('\n');

  function style() {
    var el = document.getElementById('pzThemes2Css');
    if (!el) {
      el = document.createElement('style');
      el.id = 'pzThemes2Css';
      document.head.appendChild(el);
    }
    el.textContent = CSS;
  }

  function mountPieces() {
    var old = document.getElementById('pzThemes2');
    if (old && old.parentNode) old.parentNode.removeChild(old);
    var holder = document.createElement('div');
    holder.innerHTML = '<svg id="pzThemes2" aria-hidden="true" focusable="false" ' +
      'style="position:absolute;width:0;height:0;overflow:hidden;pointer-events:none">' + GROUPS + '</svg>';
    document.body.insertBefore(holder.firstChild, document.body.firstChild);
  }

  function patchNames() {
    if (!window.I18N || typeof I18N.t !== 'function' || I18N.__themes2Names) return;
    I18N.__themes2Names = true;
    var map = {};
    PACKS.forEach(function (p) { map['th.' + p.id] = p.name; });
    var orig = I18N.t;
    I18N.t = function (key) {
      var hit = map[key];
      if (hit) return isAr() ? hit.ar : hit.en;
      return orig.apply(I18N, arguments);
    };
  }

  function hookApp() {
    var App = window.App;
    if (!App) {
      hookApp.n = (hookApp.n || 0) + 1;
      if (hookApp.n < 200) setTimeout(hookApp, 50);
      return;
    }
    PACKS.forEach(function (p) {
      [App.boardThemes, App.pieceThemes, App.siteThemes].forEach(function (list) {
        if (list && list.indexOf(p.id) < 0) list.push(p.id);
      });
    });
    style();
    mountPieces();
  }

  function boot() {
    style();
    mountPieces();
    patchNames();
    hookApp();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  window.addEventListener('load', function () { setTimeout(boot, 200); });

  window.THEMES2 = { packs: PACKS };
})();
