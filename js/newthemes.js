/* ============================================================================
   NEW THEMES (v103+) — self-contained theme packs.

   Each pack is one world: its own twelve pieces (a real drawing, not a recolour
   of another set), its own board pattern, its own site palette and its own
   scene behind the page.  Everything is plain SVG + CSS: no images, no fonts,
   no network, no franchise names or likenesses.

   Shape of a pack:
     id      the style name used in data-board / data-pieces / data-theme
     name    { ar, en }
     shapes  the six piece silhouettes in the same 45x45 box as every other set
     white / black   fill, stroke, stroke width for the two sides
     board   { light, dark } for the two cell colours
     css     extra rules for the board pattern, the pieces and the page scene

   Adding a pack is one entry in PACKS; nothing else in the site changes.
   ========================================================================== */
(function () {
  'use strict';

  var KEYS = ['K', 'Q', 'R', 'B', 'N', 'P'];

  var PACKS = [
    /* ---------------------------------------------------------------- طرفية */
    {
      id: 'terminal',
      name: { ar: 'طرفية', en: 'Terminal' },
      shapes: {
        P: '<rect x="16" y="21" width="13" height="13" rx="1"/><circle cx="22.5" cy="16" r="5"/>',
        R: '<rect x="12" y="17" width="21" height="17"/><rect x="12" y="11" width="6" height="6"/>' +
           '<rect x="19.5" y="11" width="6" height="6"/><rect x="27" y="11" width="6" height="6"/>',
        N: '<polygon points="12,34 12,21 20,11 30,11 35,18 24,23 35,27 35,34"/>',
        B: '<polygon points="22.5,8 31,21 27,26 18,26 14,21"/><rect x="15" y="28" width="15" height="6"/>',
        Q: '<polygon points="9,34 13,15 18,25 22.5,9 27,25 32,15 36,34"/>',
        K: '<polygon points="11,34 11,20 16,20 16,14 20,14 20,7 25,7 25,14 29,14 29,20 34,20 34,34"/>'
      },
      white: { fill: '#7dfcb0', stroke: '#04170d', w: 1.6 },
      black: { fill: '#04140c', stroke: '#39ff88', w: 2.6 },
      board: { light: '#26403a', dark: '#08120e' },
      css: [
        '[data-board="terminal"] .sq-light { background-image: linear-gradient(rgba(57,255,136,.07) 1px, transparent 1px); background-size: 100% 8px; }',
        '[data-board="terminal"] .sq-dark { background-image: linear-gradient(90deg, rgba(57,255,136,.06) 1px, transparent 1px); background-size: 8px 100%; }',
        '[data-board="terminal"] .sq-light, [data-board="terminal"] .sq-dark { box-shadow: inset 0 0 0 1px rgba(57,255,136,.16); }',
        'svg[data-ps="terminal"] { filter: drop-shadow(0 0 2px rgba(57,255,136,.35)); }',
        '[data-theme="terminal"] { --bg: #05080a; --bg-2: #070d10; --panel: #0a1214; --panel-2: #0d181b; --panel-3: #122023; --text: #d6ffe8; --muted: #6fbf94; --line: rgba(57,255,136,.12); --line-2: rgba(57,255,136,.22); --accent: #39ff88; --accent-2: #8affc4; --accent-ink: #04170d; --gold: #b9ff66; --glow: 0 0 0 1px rgba(57,255,136,.22), 0 10px 30px rgba(57,255,136,.12); }',
        'html[data-theme="terminal"] body::before { content: ""; position: fixed; inset: 0; z-index: 0; pointer-events: none;' +
        'background-image: repeating-linear-gradient(0deg, rgba(57,255,136,.045) 0 1px, transparent 1px 3px),' +
        'radial-gradient(120% 80% at 50% -10%, rgba(57,255,136,.10), transparent 60%); }'
      ]
    },

    /* ---------------------------------------------------------------- مجرّة */
    {
      id: 'galaxy',
      name: { ar: 'مجرّة', en: 'Galaxy' },
      shapes: {
        P: '<circle cx="22.5" cy="25" r="6.5"/><ellipse cx="22.5" cy="25" rx="12" ry="3.6" fill="none"/>',
        R: '<rect x="14" y="14" width="17" height="22" rx="4"/><rect x="18" y="7" width="9" height="8" rx="2"/>' +
           '<circle cx="22.5" cy="24" r="3"/>',
        N: '<path d="M7 31 C15 11 30 9 38 15 L28 22 C24 27 17 31 11 34 Z"/><circle cx="34" cy="12" r="4"/>',
        B: '<path d="M28 7 A12.5 12.5 0 1 0 28 35 A9.5 9.5 0 1 1 28 7 Z"/>',
        Q: '<polygon points="22.5,5 26.5,18 39,18 29,25.5 33,38 22.5,30.5 12,38 16,25.5 6,18 18.5,18"/>',
        K: '<polygon points="12,37 15,19 19.5,27 22.5,10 25.5,27 30,19 33,37"/><circle cx="22.5" cy="7.5" r="2.6"/>'
      },
      white: { fill: '#eef1ff', stroke: '#232a55', w: 1.5 },
      black: { fill: '#151a38', stroke: '#9db3ff', w: 2.2 },
      board: { light: '#2b3670', dark: '#080a18' },
      css: [
        '[data-board="galaxy"] .sq-light { background-image: radial-gradient(1.2px 1.2px at 22% 30%, rgba(255,255,255,.75), transparent 60%), radial-gradient(1px 1px at 70% 66%, rgba(190,205,255,.7), transparent 60%); }',
        '[data-board="galaxy"] .sq-dark { background-image: radial-gradient(1px 1px at 40% 20%, rgba(255,255,255,.5), transparent 60%), radial-gradient(1.4px 1.4px at 80% 78%, rgba(160,180,255,.55), transparent 60%); }',
        'svg[data-ps="galaxy"] { filter: drop-shadow(0 0 3px rgba(140,165,255,.45)); }',
        '[data-theme="galaxy"] { --bg: #06060f; --bg-2: #0a0a1a; --panel: #101026; --panel-2: #15152f; --panel-3: #1d1d3d; --text: #e9ecff; --muted: #9aa3d4; --line: rgba(160,180,255,.14); --line-2: rgba(160,180,255,.24); --accent: #8ba6ff; --accent-2: #c4b5fd; --accent-ink: #070a1c; --gold: #ffd76e; --glow: 0 0 0 1px rgba(139,166,255,.22), 0 10px 30px rgba(139,166,255,.16); }',
        'html[data-theme="galaxy"] body::before { content: ""; position: fixed; inset: 0; z-index: 0; pointer-events: none;' +
        'background-image: radial-gradient(1px 1px at 12% 18%, rgba(255,255,255,.8), transparent 60%),' +
        'radial-gradient(1px 1px at 68% 42%, rgba(200,215,255,.7), transparent 60%),' +
        'radial-gradient(1.6px 1.6px at 84% 74%, rgba(255,255,255,.65), transparent 60%),' +
        'radial-gradient(60% 45% at 70% 8%, rgba(120,110,255,.22), transparent 70%),' +
        'radial-gradient(70% 50% at 20% 90%, rgba(60,180,255,.14), transparent 70%); }'
      ]
    },

    /* -------------------------------------------------------- أعماق البحر */
    {
      id: 'deep',
      name: { ar: 'أعماق البحر', en: 'Deep sea' },
      shapes: {
        P: '<circle cx="22.5" cy="20" r="5"/><circle cx="15" cy="29" r="3.4"/><circle cx="30" cy="29" r="2.6"/><circle cx="22.5" cy="33" r="2"/>',
        R: '<path d="M14 36 V20 q0-6 8.5-6 q8.5 0 8.5 6 v16 Z"/><circle cx="18" cy="22" r="1.6"/><circle cx="27" cy="28" r="1.6"/>',
        N: '<path d="M14 36 q2-12 9-14 q6-2 6-9 q0-3 3-3 q3 0 3 4 q0 9-7 12 q-4 2-5 10 Z"/>',
        B: '<path d="M22.5 34 q-12-2-12-13 q0-9 12-13 q12 4 12 13 q0 11-12 13 Z"/><path d="M22.5 14 v16 M17 17 q5 8 10 0" fill="none"/>',
        Q: '<path d="M15 12 h15 v8 q0 10-7.5 12 q-7.5-2-7.5-12 Z"/><path d="M17 33 q-3 5 0 8 M22.5 33 q-3 6 0 9 M28 33 q3 5 0 8" fill="none"/>',
        K: '<path d="M14 36 q0-12 8.5-12 q8.5 0 8.5 12 Z"/><path d="M22.5 6 v14 M15 12 h15" fill="none"/>'
      },
      white: { fill: '#dff7f4', stroke: '#0d3b46', w: 1.5 },
      black: { fill: '#0a2733', stroke: '#5fd6d0', w: 2.2 },
      board: { light: '#17566f', dark: '#04191f' },
      css: [
        '[data-board="deep"] .sq-light { background-image: linear-gradient(200deg, rgba(140,235,255,.18), transparent 55%); }',
        '[data-board="deep"] .sq-dark { background-image: radial-gradient(3px 3px at 70% 30%, rgba(160,240,255,.18), transparent 60%); }',
        'svg[data-ps="deep"] { filter: drop-shadow(0 0 3px rgba(90,220,220,.35)); }',
        '[data-theme="deep"] { --bg: #04141c; --bg-2: #061c26; --panel: #08242f; --panel-2: #0b2d3a; --panel-3: #103846; --text: #dcf6f7; --muted: #7fb3bf; --line: rgba(120,220,225,.14); --line-2: rgba(120,220,225,.24); --accent: #35d6cf; --accent-2: #7ce6ff; --accent-ink: #032027; --gold: #ffd98a; --glow: 0 0 0 1px rgba(53,214,207,.22), 0 10px 30px rgba(53,214,207,.14); }',
        'html[data-theme="deep"] body::before { content: ""; position: fixed; inset: 0; z-index: 0; pointer-events: none;' +
        'background-image: linear-gradient(180deg, rgba(120,230,255,.16), transparent 45%),' +
        'radial-gradient(4px 4px at 18% 72%, rgba(180,250,255,.16), transparent 60%),' +
        'radial-gradient(6px 6px at 62% 84%, rgba(140,240,255,.12), transparent 60%),' +
        'radial-gradient(3px 3px at 84% 58%, rgba(200,255,255,.14), transparent 60%); }'
      ]
    },

    /* --------------------------------------------------------------- مختبر */
    {
      id: 'lab',
      name: { ar: 'مختبر', en: 'Lab' },
      shapes: {
        P: '<path d="M18 10 h9 v10 l7 12 q1 4-3 4 H14 q-4 0-3-4 l7-12 Z"/>',
        R: '<rect x="14" y="12" width="17" height="24" rx="2"/><path d="M14 20 h17 M14 28 h17" fill="none"/>',
        N: '<path d="M12 34 V16 q0-6 7-6 h4 l8 8 v6 h-8 v10 Z"/><circle cx="27" cy="14" r="2"/>',
        B: '<polygon points="22.5,7 31,26 14,26"/><rect x="13" y="29" width="19" height="6" rx="1"/>',
        Q: '<rect x="19" y="6" width="7" height="16" rx="2"/><rect x="12" y="22" width="21" height="5" rx="1"/><rect x="14" y="28" width="17" height="8" rx="2"/>',
        K: '<rect x="15" y="17" width="15" height="21" rx="2"/><path d="M22.5 5 v9 M18 8.5 h9" fill="none" stroke-width="2.4"/>'
      },
      white: { fill: '#e8fbff', stroke: '#123a4a', w: 1.5 },
      black: { fill: '#0d2b38', stroke: '#67e8f9', w: 2.2 },
      board: { light: '#1c4b5b', dark: '#08171e' },
      css: [
        '[data-board="lab"] .sq-light, [data-board="lab"] .sq-dark { background-image: linear-gradient(rgba(120,220,255,.10) 1px, transparent 1px), linear-gradient(90deg, rgba(120,220,255,.10) 1px, transparent 1px); background-size: 11px 11px; }',
        'svg[data-ps="lab"] { filter: drop-shadow(0 0 3px rgba(103,232,249,.35)); }',
        '[data-theme="lab"] { --bg: #061318; --bg-2: #081a21; --panel: #0b222b; --panel-2: #0e2a34; --panel-3: #123540; --text: #e3f7fb; --muted: #86aeb8; --line: rgba(120,220,255,.14); --line-2: rgba(120,220,255,.24); --accent: #22d3ee; --accent-2: #a3e635; --accent-ink: #04161c; --gold: #fde047; --glow: 0 0 0 1px rgba(34,211,238,.22), 0 10px 30px rgba(34,211,238,.14); }',
        'html[data-theme="lab"] body::before { content: ""; position: fixed; inset: 0; z-index: 0; pointer-events: none;' +
        'background-image: linear-gradient(rgba(120,220,255,.05) 1px, transparent 1px), linear-gradient(90deg, rgba(120,220,255,.05) 1px, transparent 1px); background-size: 34px 34px; }'
      ]
    },
    /* --------------------------------------------------------------- أطفال */
    {
      id: 'kids',
      name: { ar: 'أطفال', en: 'Kids' },
      shapes: {
        P: '<circle cx="22.5" cy="19" r="7"/><path d="M22.5 26 v9 q0 3-3 3" fill="none" stroke-width="2.2"/>',
        R: '<rect x="13" y="28" width="19" height="8" rx="3"/><rect x="16" y="20" width="13" height="8" rx="3"/>' +
           '<rect x="19" y="12" width="7" height="8" rx="3"/>',
        N: '<circle cx="27" cy="16" r="7"/><path d="M27 8 q3-4 6-2" fill="none" stroke-width="2.2"/>' +
           '<path d="M22 21 q-4 6-8 13" fill="none" stroke-width="3.4"/>',
        B: '<path d="M18 33 h9 l-2-14 3-4-5.5-6-5.5 6 3 4 Z"/>',
        Q: '<circle cx="22.5" cy="22" r="4.5"/><circle cx="22.5" cy="10" r="4"/><circle cx="12" cy="17" r="4"/>' +
           '<circle cx="33" cy="17" r="4"/><circle cx="13" cy="30" r="4"/><circle cx="32" cy="30" r="4"/>',
        K: '<path d="M12 20 l4-8 4 6 2.5-10 2.5 10 4-6 4 8 Z"/><rect x="14" y="23" width="17" height="11" rx="3"/>' +
           '<circle cx="18.5" cy="28.5" r="1.6"/><circle cx="26.5" cy="28.5" r="1.6"/>'
      },
      white: { fill: '#ffcf4d', stroke: '#8a4a00', w: 2.2 },
      black: { fill: '#7b5cc4', stroke: '#ffe0f2', w: 2.2 },
      board: { light: '#ffe6f3', dark: '#cfe9ff' },
      css: [
        '[data-board="kids"] .sq-light, [data-board="kids"] .sq-dark { border-radius: 7px; }',
        'svg[data-ps="kids"] { filter: drop-shadow(0 2px 0 rgba(0,0,0,.14)); }',
        '[data-theme="kids"] { --bg: #fff7fb; --bg-2: #fff; --panel: #fff; --panel-2: #fff4fa; --panel-3: #ffe9f4; --text: #3a2a44; --muted: #8a7699; --line: rgba(120,80,140,.14); --line-2: rgba(120,80,140,.24); --accent: #ff6fae; --accent-2: #4fc3f7; --accent-ink: #fff; --gold: #ffb703; --glow: 0 0 0 1px rgba(255,111,174,.24), 0 10px 26px rgba(255,111,174,.18); }',
        'html[data-theme="kids"] body::before { content: ""; position: fixed; inset: 0; z-index: 0; pointer-events: none;' +
        'background-image: radial-gradient(70px 70px at 12% 18%, rgba(255,190,220,.5), transparent 70%),' +
        'radial-gradient(80px 80px at 86% 26%, rgba(180,225,255,.55), transparent 70%),' +
        'radial-gradient(90px 90px at 30% 88%, rgba(255,235,170,.5), transparent 70%); }'
      ]
    },

    /* -------------------------------------------------------------- صحراء */
    {
      id: 'desert',
      name: { ar: 'صحراء', en: 'Desert' },
      shapes: {
        P: '<path d="M10 32 q6-11 12.5-11 q6.5 0 12.5 11 Z"/>',
        R: '<path d="M13 35 V15 h19 v20 Z"/><path d="M13 21 h19 M13 28 h19" fill="none"/>' +
           '<rect x="17" y="9" width="11" height="6"/>',
        N: '<path d="M14 35 q1-9 6-12 q3-2 3-6 q0-4 4-4 q4 0 4 4 q0 6-4 9 q-4 3-5 9 Z"/><circle cx="31" cy="15" r="1.8"/>',
        B: '<polygon points="22.5,7 29,34 16,34"/><path d="M19 22 h7" fill="none"/>',
        Q: '<path d="M22.5 34 V18" fill="none" stroke-width="3"/><path d="M22.5 18 q-9-2-11-9 q9 0 11 6 q2-6 11-6 q-2 7-11 9 Z"/>',
        K: '<polygon points="22.5,7 34,35 11,35"/><rect x="18" y="12" width="9" height="4"/>'
      },
      white: { fill: '#f6e6c4', stroke: '#6b4a1e', w: 1.7 },
      black: { fill: '#5a3f22', stroke: '#e8c98a', w: 2.2 },
      board: { light: '#d9b483', dark: '#a97c4a' },
      css: [
        '[data-board="desert"] .sq-light { background-image: repeating-linear-gradient(45deg, rgba(120,80,30,.10) 0 2px, transparent 2px 7px); }',
        '[data-board="desert"] .sq-dark { background-image: repeating-linear-gradient(-45deg, rgba(90,60,20,.14) 0 2px, transparent 2px 8px); }',
        '[data-theme="desert"] { --bg: #1c1408; --bg-2: #241a0c; --panel: #2c2010; --panel-2: #362816; --panel-3: #42311c; --text: #f7ecd6; --muted: #c2a87f; --line: rgba(240,215,170,.14); --line-2: rgba(240,215,170,.24); --accent: #e0a458; --accent-2: #f4d58d; --accent-ink: #241708; --gold: #ffd98a; --glow: 0 0 0 1px rgba(224,164,88,.22), 0 10px 30px rgba(224,164,88,.14); }',
        'html[data-theme="desert"] body::before { content: ""; position: fixed; inset: 0; z-index: 0; pointer-events: none;' +
        'background-image: radial-gradient(120% 60% at 50% 110%, rgba(224,164,88,.22), transparent 60%),' +
        'radial-gradient(80% 40% at 20% 100%, rgba(244,213,141,.14), transparent 65%); }'
      ]
    },

    /* --------------------------------------------------------- ورق مقصوص */
    {
      id: 'paper',
      name: { ar: 'ورق مقصوص', en: 'Papercut' },
      shapes: {
        P: '<polygon points="22.5,8 32,32 13,32"/>',
        R: '<rect x="14" y="12" width="17" height="6"/><rect x="16" y="20" width="13" height="6"/>' +
           '<rect x="18" y="28" width="9" height="6"/>',
        N: '<path d="M13 34 h8 l3-8 6-2 2-7-6-4-6 3-4 8 Z"/>',
        B: '<polygon points="22.5,8 31,20 22.5,34 14,20"/><path d="M22.5 8 v26" fill="none"/>',
        Q: '<circle cx="22.5" cy="22" r="5"/><polygon points="22.5,4 27,13 18,13"/><polygon points="22.5,40 27,31 18,31"/>' +
           '<polygon points="6,22 15,17 15,27"/><polygon points="39,22 30,17 30,27"/>',
        K: '<polygon points="11,16 17,24 22.5,12 28,24 34,16 34,34 11,34"/>'
      },
      white: { fill: '#fffdf5', stroke: '#2f5d5a', w: 1.8 },
      black: { fill: '#1f4443', stroke: '#e8f1ee', w: 1.8 },
      board: { light: '#fffdf6', dark: '#cfded7' },
      css: [
        '[data-board="paper"] .sq-light { background-image: repeating-linear-gradient(0deg, rgba(60,90,85,.07) 0 1px, transparent 1px 5px); }',
        '[data-board="paper"] .sq-dark { background-image: repeating-linear-gradient(90deg, rgba(60,90,85,.08) 0 1px, transparent 1px 6px); }',
        'svg[data-ps="paper"] { filter: drop-shadow(0 2px 1px rgba(30,60,58,.35)); }',
        '[data-theme="paper"] { --bg: #f6f2e8; --bg-2: #fffdf7; --panel: #fffdf7; --panel-2: #f3efe2; --panel-3: #e8e2d2; --text: #223b39; --muted: #6c8380; --line: rgba(40,70,68,.14); --line-2: rgba(40,70,68,.24); --accent: #2f7d74; --accent-2: #d98b5f; --accent-ink: #fff; --gold: #c98a3c; --glow: 0 0 0 1px rgba(47,125,116,.2), 0 10px 26px rgba(47,125,116,.14); }',
        'html[data-theme="paper"] body::before { content: ""; position: fixed; inset: 0; z-index: 0; pointer-events: none;' +
        'background-image: repeating-linear-gradient(0deg, rgba(40,70,68,.035) 0 1px, transparent 1px 4px); }'
      ]
    },

    /* ------------------------------------------------------------- كريستال */
    {
      id: 'crystal',
      name: { ar: 'كريستال', en: 'Crystal' },
      shapes: {
        P: '<polygon points="22.5,10 32,22 22.5,36 13,22"/>',
        R: '<polygon points="14,34 14,16 22.5,10 31,16 31,34"/><path d="M14 22 h17 M22.5 10 v24" fill="none"/>',
        N: '<polygon points="12,34 15,18 24,10 32,14 26,20 34,26 34,34"/>',
        B: '<polygon points="22.5,6 30,22 22.5,36 15,22"/><path d="M15 22 h15" fill="none"/>',
        Q: '<polygon points="22.5,5 28,16 36,18 30,26 32,36 22.5,31 13,36 15,26 9,18 17,16"/>',
        K: '<polygon points="22.5,4 28,14 34,20 30,36 15,36 11,20 17,14"/><path d="M15 24 h15" fill="none"/>'
      },
      white: { fill: '#e8f6ff', stroke: '#4a7f9e', w: 1.6 },
      black: { fill: '#123a4f', stroke: '#9fe6ff', w: 2.0 },
      board: { light: '#2a4a60', dark: '#0a1218' },
      css: [
        '[data-board="crystal"] .sq-light { background-image: linear-gradient(135deg, rgba(160,235,255,.14), transparent 60%); }',
        '[data-board="crystal"] .sq-dark { background-image: linear-gradient(45deg, rgba(160,235,255,.10), transparent 60%); }',
        'svg[data-ps="crystal"] { filter: drop-shadow(0 0 3px rgba(160,235,255,.45)); }',
        '[data-theme="crystal"] { --bg: #070f14; --bg-2: #0b161d; --panel: #0e1c24; --panel-2: #122530; --panel-3: #17303d; --text: #e6f7ff; --muted: #8fb4c4; --line: rgba(160,235,255,.14); --line-2: rgba(160,235,255,.24); --accent: #7fe3ff; --accent-2: #c9f7ff; --accent-ink: #06151c; --gold: #ffe08a; --glow: 0 0 0 1px rgba(127,227,255,.22), 0 10px 30px rgba(127,227,255,.16); }',
        'html[data-theme="crystal"] body::before { content: ""; position: fixed; inset: 0; z-index: 0; pointer-events: none;' +
        'background-image: linear-gradient(115deg, transparent 40%, rgba(160,235,255,.10) 50%, transparent 60%),' +
        'linear-gradient(65deg, transparent 60%, rgba(200,245,255,.08) 70%, transparent 80%); }'
      ]
    },

    /* ------------------------------------------------------------ خط عربي */
    {
      id: 'script',
      name: { ar: 'خط عربي', en: 'Arabic script' },
      shapes: {
        P: '<polygon points="22.5,16 27,22.5 22.5,29 18,22.5"/>',
        R: '<rect x="12" y="12" width="21" height="21"/><path d="M12 18 h21 M12 27 h21 M18 12 v21 M27 12 v21" fill="none" stroke-width="1.2"/>',
        N: '<path d="M12 32 q6-2 8-8 q2-6 8-8 q4-1 5 3 q1 4-3 5 q-5 1-6 4 q-1 3-4 4 Z"/>',
        B: '<path d="M22.5 8 v18" fill="none" stroke-width="3.4"/><path d="M13 28 q9 8 18 0" fill="none" stroke-width="3"/>',
        Q: '<circle cx="22.5" cy="22" r="12" fill="none" stroke-width="2.2"/><circle cx="22.5" cy="22" r="5"/>' +
           '<path d="M22.5 6 v4 M22.5 34 v4 M6 22 h4 M35 22 h4" fill="none" stroke-width="2"/>',
        K: '<path d="M12 34 q4-14 10.5-14 q6.5 0 10.5 14" fill="none" stroke-width="3"/>' +
           '<path d="M22.5 20 v-8 q0-4 4-4 q3 0 3 3" fill="none" stroke-width="2.6"/><circle cx="22.5" cy="10" r="2"/>'
      },
      white: { fill: '#f7ecd2', stroke: '#6b4a2a', w: 1.7 },
      black: { fill: '#3b2a1a', stroke: '#d9b45c', w: 2.2 },
      board: { light: '#efe0c2', dark: '#cbb489' },
      css: [
        '[data-board="script"] .sq-light, [data-board="script"] .sq-dark { background-image: repeating-linear-gradient(0deg, rgba(110,80,40,.10) 0 1px, transparent 1px 9px); }',
        '[data-board="script"] .board-host, [data-board="script"] .th-preview { box-shadow: inset 0 0 0 3px rgba(107,74,42,.35); }',
        '[data-theme="script"] { --bg: #1a1208; --bg-2: #22180c; --panel: #2a1e10; --panel-2: #342615; --panel-3: #40301b; --text: #f6ecd6; --muted: #c3a877; --line: rgba(230,200,150,.14); --line-2: rgba(230,200,150,.24); --accent: #d9b45c; --accent-2: #f0d79a; --accent-ink: #1c1307; --gold: #ffd98a; --glow: 0 0 0 1px rgba(217,180,92,.22), 0 10px 30px rgba(217,180,92,.14); }',
        'html[data-theme="script"] body::before { content: ""; position: fixed; inset: 0; z-index: 0; pointer-events: none;' +
        'background-image: radial-gradient(100% 70% at 50% -10%, rgba(217,180,92,.16), transparent 60%),' +
        'repeating-linear-gradient(90deg, rgba(230,200,150,.05) 0 1px, transparent 1px 26px); }'
      ]
    },

    /* ---------------------------------------------------------------- نيون */
    {
      id: 'neon',
      name: { ar: 'نيون', en: 'Neon' },
      shapes: {
        P: '<circle cx="22.5" cy="17" r="7" fill="none" stroke-width="3"/><path d="M22.5 24 v12" fill="none" stroke-width="3"/>',
        R: '<rect x="13" y="13" width="19" height="22" rx="2" fill="none" stroke-width="3"/>' +
           '<path d="M13 21 h19" fill="none" stroke-width="2"/>',
        N: '<path d="M14 34 l7-11 -5-1 9-12 3 9 5-2 -7 17 Z"/>',
        B: '<path d="M22.5 8 q9 8 9 15 q0 8-9 11 q-9-3-9-11 q0-7 9-15 Z" fill="none" stroke-width="3"/>',
        Q: '<circle cx="22.5" cy="22" r="6" fill="none" stroke-width="2.6"/><circle cx="22.5" cy="22" r="12" fill="none" stroke-width="2.2"/>' +
           '<path d="M22.5 4 v4 M22.5 36 v4" fill="none" stroke-width="2"/>',
        K: '<path d="M12 18 l4-7 3 6 3.5-9 3.5 9 3-6 4 7 v6 H12 Z" fill="none" stroke-width="2.6"/>' +
           '<path d="M15 26 v10 M22.5 26 v10 M30 26 v10" fill="none" stroke-width="2.4"/>'
      },
      white: { fill: '#0a0714', stroke: '#22e8ff', w: 2.6 },
      black: { fill: '#0a0714', stroke: '#ff3d81', w: 2.6 },
      board: { light: '#261240', dark: '#060309' },
      css: [
        '[data-board="neon"] .sq-light, [data-board="neon"] .sq-dark { box-shadow: inset 0 0 0 1px rgba(255,61,129,.20); }',
        '[data-board="neon"] .sq-light { background-image: linear-gradient(rgba(34,232,255,.10) 1px, transparent 1px); background-size: 100% 10px; }',
        '[data-board="neon"] .sq-dark { background-image: linear-gradient(90deg, rgba(255,61,129,.10) 1px, transparent 1px); background-size: 10px 100%; }',
        'svg[data-ps="neon"] { filter: drop-shadow(0 0 4px rgba(34,232,255,.55)) drop-shadow(0 0 8px rgba(255,61,129,.35)); }',
        '[data-theme="neon"] { --bg: #08040f; --bg-2: #0d0618; --panel: #140a24; --panel-2: #1a0d2e; --panel-3: #241240; --text: #f4e9ff; --muted: #a98ccc; --line: rgba(255,61,129,.18); --line-2: rgba(34,232,255,.24); --accent: #ff3d81; --accent-2: #22e8ff; --accent-ink: #0a0410; --gold: #ffe066; --glow: 0 0 0 1px rgba(255,61,129,.28), 0 10px 30px rgba(255,61,129,.20); }',
        'html[data-theme="neon"] body::before { content: ""; position: fixed; inset: 0; z-index: 0; pointer-events: none;' +
        'background-image: radial-gradient(50% 40% at 15% 12%, rgba(255,61,129,.18), transparent 70%),' +

        'radial-gradient(45% 40% at 88% 80%, rgba(34,232,255,.16), transparent 70%); }'
      ]
    },

    /* ----------------------------------------------------------- بطل خارق */
    {
      id: 'hero',
      name: { ar: 'بطل خارق', en: 'Hero' },
      shapes: {
        P: '<path d="M22.5 9 l10 4 v9 q0 9-10 13 q-10-4-10-13 v-9 Z"/>',
        R: '<path d="M13 35 V16 l9.5-7 9.5 7 v19 Z"/><path d="M22.5 20 l2.6 5.4 5.9.8-4.3 4.2 1 5.9-5.2-2.8-5.2 2.8 1-5.9-4.3-4.2 5.9-.8 Z"/>',
        N: '<path d="M10 33 q4-12 12.5-12 q8.5 0 12.5 12 Z"/><path d="M6 20 l8 4 -8 4 Z"/><path d="M39 20 l-8 4 8 4 Z"/>',
        B: '<path d="M22.5 7 q7 8 7 15 q0 8-7 12 q-7-4-7-12 q0-7 7-15 Z"/><path d="M22.5 14 v14" fill="none"/>',
        Q: '<polygon points="22.5,5 26,17 38,17 28.5,24 32,36 22.5,29 13,36 16.5,24 7,17 19,17"/>',
        K: '<path d="M11 36 V19 l11.5-9 11.5 9 v17 Z"/><path d="M22.5 16 l3.4 7 7.6 1-5.5 5.4 1.3 7.6-6.8-3.6-6.8 3.6 1.3-7.6-5.5-5.4 7.6-1 Z"/>'
      },
      white: { fill: '#f2f6ff', stroke: '#16225e', w: 1.6 },
      black: { fill: '#8c1122', stroke: '#ffd166', w: 2.0 },
      board: { light: '#2a3f8f', dark: '#0a1130' },
      css: [
        '[data-board="hero"] .sq-light { background-image: repeating-conic-gradient(from 0deg at 50% 50%, rgba(255,209,102,.10) 0 6deg, transparent 6deg 12deg); }',
        '[data-board="hero"] .sq-dark { background-image: repeating-conic-gradient(from 0deg at 50% 50%, rgba(140,17,34,.18) 0 6deg, transparent 6deg 12deg); }',
        '[data-theme="hero"] { --bg: #070b1c; --bg-2: #0b1330; --panel: #101a3d; --panel-2: #16234c; --panel-3: #1e2e60; --text: #eef3ff; --muted: #9db0dd; --line: rgba(255,209,102,.16); --line-2: rgba(255,209,102,.26); --accent: #ffd166; --accent-2: #ff5d73; --accent-ink: #0b1330; --gold: #ffd166; --glow: 0 0 0 1px rgba(255,209,102,.24), 0 10px 30px rgba(255,93,115,.18); }',
        'html[data-theme="hero"] body::before { content: ""; position: fixed; inset: 0; z-index: 0; pointer-events: none;' +
        'background-image: repeating-conic-gradient(from 200deg at 50% -10%, rgba(255,209,102,.07) 0 5deg, transparent 5deg 11deg),' +
        'radial-gradient(70% 50% at 50% 0%, rgba(140,17,34,.28), transparent 65%); }'
      ]
    },

    /* -------------------------------------------------------- بطل المدينة */
    {
      id: 'knightcity',
      name: { ar: 'بطل المدينة', en: 'City knight' },
      shapes: {
        P: '<polygon points="22.5,10 28,26 22.5,34 17,26"/>',
        R: '<path d="M13 35 V15 h6 v-4 h7 v4 h6 v20 Z"/>',
        N: '<path d="M11 34 l6-14 5 3 5-13 4 9 5-3 4 18 Z"/>',
        B: '<polygon points="22.5,6 31,24 22.5,34 14,24"/><path d="M18 22 h9" fill="none"/>',
        Q: '<path d="M12 34 l3-17 7.5 8 7.5-8 3 17 Z"/><path d="M12 20 l-3-6 7 2 Z"/><path d="M33 20 l3-6 -7 2 Z"/>',
        K: '<path d="M11 35 V18 l6-3 v-6 l5.5 4 5.5-4 v6 l6 3 v17 Z"/>'
      },
      white: { fill: '#eef2f6', stroke: '#05070a', w: 1.8 },
      black: { fill: '#10151b', stroke: '#b9c4cf', w: 2.4 },
      board: { light: '#59636f', dark: '#0a0d10' },
      css: [
        '[data-board="knightcity"] .sq-light { background-image: repeating-linear-gradient(135deg, rgba(139,148,158,.10) 0 1px, transparent 1px 9px); }',
        '[data-board="knightcity"] .sq-dark { background-image: repeating-linear-gradient(45deg, rgba(139,148,158,.08) 0 1px, transparent 1px 11px); }',
        '[data-theme="knightcity"] { --bg: #06080a; --bg-2: #0a0e12; --panel: #10151a; --panel-2: #161c22; --panel-3: #1e262e; --text: #e6ebf0; --muted: #93a1ae; --line: rgba(160,175,190,.14); --line-2: rgba(160,175,190,.24); --accent: #8b949e; --accent-2: #c9d4de; --accent-ink: #06080a; --gold: #d7c48a; --glow: 0 0 0 1px rgba(200,215,230,.18), 0 10px 30px rgba(0,0,0,.5); }',
        'html[data-theme="knightcity"] body::before { content: ""; position: fixed; inset: 0; z-index: 0; pointer-events: none;' +
        'background-image: radial-gradient(60% 45% at 50% -5%, rgba(150,170,190,.10), transparent 70%),' +
        'linear-gradient(180deg, rgba(0,0,0,.4), transparent 40%); }'
      ]
    },

    /* --------------------------------------------------------------- شبكة */
    {
      id: 'web',
      name: { ar: 'شبكة', en: 'Web' },
      shapes: {
        P: '<path d="M22.5 10 q9 6 9 13 q0 8-9 11 q-9-3-9-11 q0-7 9-13 Z" fill-opacity=".9"/><path d="M13.5 23 h18 M16 17 h13 M16 29 h13" fill="none" stroke-width="1.2"/>',
        R: '<rect x="13" y="14" width="19" height="21" rx="2"/><path d="M13 21 h19 M13 28 h19 M19 14 v21 M26 14 v21" fill="none" stroke-width="1.1"/>',
        N: '<path d="M11 34 q3-9 8-11 l3-9 4 6 5-2 -2 8 4 8 Z"/><path d="M17 30 l4-4 M25 30 l-4-4" fill="none" stroke-width="1.2"/>',
        B: '<path d="M22.5 8 q10 9 10 16 q0 7-10 10 q-10-3-10-10 q0-7 10-16 Z"/><path d="M22.5 8 v26 M12.5 24 h20 M15 17 h15 M15 30 h15" fill="none" stroke-width="1.1"/>',
        Q: '<circle cx="22.5" cy="22" r="12" fill="none" stroke-width="2"/><circle cx="22.5" cy="22" r="6"/><path d="M22.5 10 v24 M10.5 22 h24 M14 14 l17 16 M31 14 l-17 16" fill="none" stroke-width="1"/>',
        K: '<path d="M11 20 l4-8 4 6 3.5-9 3.5 9 4-6 4 8 v14 H11 Z"/><path d="M11 26 h23 M11 31 h23" fill="none" stroke-width="1.2"/>'
      },
      white: { fill: '#e9f1ff', stroke: '#12327f', w: 1.6 },
      black: { fill: '#8e1b1b', stroke: '#ffd166', w: 2.0 },
      board: { light: '#29459a', dark: '#0a1338' },
      css: [
        '[data-board="web"] .sq-light { background-image: repeating-conic-gradient(from 0deg at 50% 50%, rgba(255,255,255,.10) 0 4deg, transparent 4deg 20deg), repeating-radial-gradient(circle at 50% 50%, rgba(255,255,255,.10) 0 1px, transparent 1px 7px); }',
        '[data-board="web"] .sq-dark { background-image: repeating-radial-gradient(circle at 50% 50%, rgba(255,209,102,.12) 0 1px, transparent 1px 8px); }',
        '[data-theme="web"] { --bg: #0a0f22; --bg-2: #101a35; --panel: #16224a; --panel-2: #1c2c5c; --panel-3: #24376e; --text: #f0f4ff; --muted: #a3b3d8; --line: rgba(255,209,102,.16); --line-2: rgba(255,209,102,.26); --accent: #ffd166; --accent-2: #ff5d5d; --accent-ink: #0a0f22; --gold: #ffd166; --glow: 0 0 0 1px rgba(255,209,102,.24), 0 10px 30px rgba(140,27,27,.24); }',
        'html[data-theme="web"] body::before { content: ""; position: fixed; inset: 0; z-index: 0; pointer-events: none;' +
        'background-image: repeating-conic-gradient(from 0deg at 50% 0%, rgba(255,209,102,.05) 0 3deg, transparent 3deg 14deg); }'
      ]
    },

    /* --------------------------------------------------------- عالم السحرة */
    {
      id: 'wizard',
      name: { ar: 'عالم السحرة', en: 'Wizard world' },
      shapes: {
        P: '<path d="M13 32 q0-9 9.5-9 q9.5 0 9.5 9 Z"/><path d="M18 20 q4.5-8 4.5-12 q4 6 4.5 12 Z"/>',
        R: '<path d="M14 35 V18 l8.5-7 8.5 7 v17 Z"/><path d="M18 26 q4.5-4 9 0 v9 h-9 Z"/>',
        N: '<path d="M12 34 q2-10 8-12 q4-1 4-6 q0-4 4-4 q5 0 5 5 q0 7-5 10 q-3 2-4 7 Z"/>',
        B: '<path d="M22.5 8 l7 13 -7 12 -7-12 Z"/><circle cx="22.5" cy="21" r="3"/>',
        Q: '<polygon points="22.5,5 26,16 37,16 28,23 31,34 22.5,28 14,34 17,23 8,16 19,16"/>',
        K: '<path d="M12 35 V20 l10.5-8 10.5 8 v15 Z"/><path d="M22.5 15 v10 M17 20 h11" fill="none" stroke-width="2.2"/>'
      },
      white: { fill: '#f7ecd2', stroke: '#3d2456', w: 1.7 },
      black: { fill: '#2b1b45', stroke: '#e0b84f', w: 2.1 },
      board: { light: '#523a80', dark: '#1c1230' },
      css: [
        '[data-board="wizard"] .sq-light { background-image: radial-gradient(1.4px 1.4px at 30% 30%, rgba(224,184,79,.35), transparent 60%), radial-gradient(1px 1px at 70% 70%, rgba(255,240,200,.28), transparent 60%); }',
        '[data-board="wizard"] .sq-dark { background-image: radial-gradient(1.2px 1.2px at 60% 40%, rgba(224,184,79,.24), transparent 60%); }',
        '[data-theme="wizard"] { --bg: #120a20; --bg-2: #1a0f2c; --panel: #231538; --panel-2: #2c1c46; --panel-3: #382455; --text: #f3e9ff; --muted: #b6a1d0; --line: rgba(224,184,79,.18); --line-2: rgba(224,184,79,.28); --accent: #e0b84f; --accent-2: #b388ff; --accent-ink: #1a0f2c; --gold: #f0d68a; --glow: 0 0 0 1px rgba(224,184,79,.26), 0 10px 30px rgba(179,136,255,.18); }',
        'html[data-theme="wizard"] body::before { content: ""; position: fixed; inset: 0; z-index: 0; pointer-events: none;' +
        'background-image: radial-gradient(1.6px 1.6px at 15% 20%, rgba(240,214,138,.55), transparent 60%),' +
        'radial-gradient(1.4px 1.4px at 72% 32%, rgba(255,255,255,.4), transparent 60%),' +
        'radial-gradient(1.8px 1.8px at 86% 78%, rgba(240,214,138,.45), transparent 60%),' +
        'radial-gradient(60% 45% at 50% 110%, rgba(179,136,255,.22), transparent 70%); }'
      ]
    },

    /* --------------------------------------------------------------- كرتون */
    {
      id: 'toon',
      name: { ar: 'كرتون', en: 'Cartoon' },
      shapes: {
        P: '<circle cx="22.5" cy="21" r="8"/><rect x="18" y="28" width="9" height="7" rx="3"/>',
        R: '<rect x="13" y="14" width="19" height="21" rx="4"/><circle cx="19" cy="22" r="2.6"/><circle cx="26" cy="22" r="2.6"/>' +
           '<path d="M18 29 q4.5 3 9 0" fill="none" stroke-width="2"/>',
        N: '<circle cx="25" cy="17" r="8"/><path d="M19 23 q-5 6-8 11" fill="none" stroke-width="4"/>' +
           '<circle cx="23" cy="15" r="1.8"/><circle cx="29" cy="15" r="1.8"/>',
        B: '<path d="M22.5 8 q10 6 10 13 q0 9-10 12 q-10-3-10-12 q0-7 10-13 Z"/><circle cx="19" cy="20" r="1.8"/><circle cx="26" cy="20" r="1.8"/>',
        Q: '<circle cx="22.5" cy="23" r="7"/><circle cx="22.5" cy="10" r="4.6"/><circle cx="10.5" cy="18" r="4.6"/>' +
           '<circle cx="34.5" cy="18" r="4.6"/><circle cx="13" cy="33" r="4.6"/><circle cx="32" cy="33" r="4.6"/>',
        K: '<path d="M11 21 l4.5-9 4 7 3-10 3 10 4-7 4.5 9 Z"/><rect x="13" y="24" width="19" height="12" rx="4"/>' +
           '<circle cx="18" cy="30" r="2"/><circle cx="27" cy="30" r="2"/>'
      },
      white: { fill: '#ffffff', stroke: '#101010', w: 2.8 },
      black: { fill: '#1c1c1c', stroke: '#ffffff', w: 2.8 },
      board: { light: '#ffe66d', dark: '#4ecdc4' },
      css: [
        '[data-board="toon"] .sq-light, [data-board="toon"] .sq-dark { box-shadow: inset 0 0 0 2px rgba(0,0,0,.16); }',
        'svg[data-ps="toon"] { filter: drop-shadow(0 3px 0 rgba(0,0,0,.22)); }',
        '[data-theme="toon"] { --bg: #fffdf3; --bg-2: #ffffff; --panel: #ffffff; --panel-2: #fff8dc; --panel-3: #ffeaa7; --text: #1c1c1c; --muted: #6d6d6d; --line: rgba(0,0,0,.16); --line-2: rgba(0,0,0,.3); --accent: #ff6b6b; --accent-2: #4ecdc4; --accent-ink: #fff; --gold: #f7b731; --glow: 0 0 0 2px rgba(0,0,0,.18), 0 10px 24px rgba(0,0,0,.12); }',
        'html[data-theme="toon"] body::before { content: ""; position: fixed; inset: 0; z-index: 0; pointer-events: none;' +
        'background-image: radial-gradient(80px 80px at 12% 16%, rgba(255,230,109,.5), transparent 70%),' +
        'radial-gradient(90px 90px at 84% 24%, rgba(78,205,196,.4), transparent 70%),' +
        'radial-gradient(100px 100px at 26% 86%, rgba(255,107,107,.3), transparent 70%); }'
      ]
    },

    /* ---------------------------------------------------------- أبيض وأسود */
    {
      id: 'mono',
      name: { ar: 'أبيض وأسود', en: 'Black and white' },
      shapes: {
        P: '<path d="M17 32 q0-8 5.5-8 q5.5 0 5.5 8 Z"/><circle cx="22.5" cy="18" r="4.6"/>',
        R: '<path d="M14 34 V18 h4 v-4 h9 v4 h4 v16 Z"/>',
        N: '<path d="M13 34 q1-9 6-11 q3-1 3-5 q0-4 4-4 q4.5 0 4.5 4.5 q0 6-4.5 9 q-3 2-4 6.5 Z"/>',
        B: '<path d="M22.5 8 q7 8 7 14 q0 8-7 11 q-7-3-7-11 q0-6 7-14 Z"/>',
        Q: '<path d="M12 34 l2.5-15 5 5 3-10 3 10 5-5 2.5 15 Z"/>',
        K: '<path d="M12 34 V19 l4-3 v-5 l3.5 3 3-4 3 4 3.5-3 v5 l4 3 v15 Z"/>'
      },
      white: { fill: '#ffffff', stroke: '#111111', w: 1.8 },
      black: { fill: '#141414', stroke: '#f2f2f2', w: 1.8 },
      board: { light: '#dcdcdc', dark: '#5a5a5a' },
      css: [
        '[data-board="mono"] .sq-light { background-image: repeating-linear-gradient(0deg, rgba(0,0,0,.05) 0 1px, transparent 1px 3px); }',
        '[data-board="mono"] .sq-dark { background-image: repeating-linear-gradient(0deg, rgba(255,255,255,.06) 0 1px, transparent 1px 3px); }',
        'svg[data-ps="mono"] { filter: grayscale(1) contrast(1.05); }',
        '[data-theme="mono"] { --bg: #0d0d0d; --bg-2: #141414; --panel: #1b1b1b; --panel-2: #232323; --panel-3: #2e2e2e; --text: #f4f4f4; --muted: #a8a8a8; --line: rgba(255,255,255,.14); --line-2: rgba(255,255,255,.24); --accent: #f4f4f4; --accent-2: #bdbdbd; --accent-ink: #0d0d0d; --gold: #e8e8e8; --glow: 0 0 0 1px rgba(255,255,255,.2), 0 10px 30px rgba(0,0,0,.6); }',
        'html[data-theme="mono"] body::before { content: ""; position: fixed; inset: 0; z-index: 0; pointer-events: none;' +
        'background-image: repeating-linear-gradient(0deg, rgba(255,255,255,.035) 0 1px, transparent 1px 3px),' +
        'radial-gradient(120% 90% at 50% 50%, transparent 45%, rgba(0,0,0,.65) 100%); }'
      ]
    }
  ];

  /* ---- nothing below here is per-theme ---- */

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
    var el = document.getElementById('pzNewThemesCss');
    if (!el) {
      el = document.createElement('style');
      el.id = 'pzNewThemesCss';
      document.head.appendChild(el);
    }
    el.textContent = CSS;
  }

  function mountPieces() {
    var old = document.getElementById('pzNewThemes');
    if (old && old.parentNode) old.parentNode.removeChild(old);
    var holder = document.createElement('div');
    holder.innerHTML = '<svg id="pzNewThemes" aria-hidden="true" focusable="false" ' +
      'style="position:absolute;width:0;height:0;overflow:hidden;pointer-events:none">' + GROUPS + '</svg>';
    document.body.insertBefore(holder.firstChild, document.body.firstChild);
  }

  /* the settings rows read names from i18n */
  function patchNames() {
    if (!window.I18N || typeof I18N.t !== 'function' || I18N.__newThemeNames) return;
    I18N.__newThemeNames = true;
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
})();
