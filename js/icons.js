/* ============================================================================
   ICONS (v122) — أيقونات SVG مرسومة inline بدل الإيموجي.
   نفس السماكة (1.6px)، نفس المقاس (20×20)، واللون من currentColor عشان
   تشتغل في الثيم الغامق والفاتح. مفيش خط إيموجي في السكة، فمفيش وميض ولا
   اختفاء وقت التحميل، والـwidth/height صريحين فمفيش إزاحة في التخطيط.
   ============================================================================ */
(function () {
  'use strict';

  var BOX = '0 0 24 24';

  /* كل أيقونة: مسار واحد أو أكتر بنفس السماكة */
  var P = {
    search:   '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
    sound:    '<path d="M4 9.5h3.2L12 5.5v13L7.2 14.5H4z"/><path d="M15.5 9a4 4 0 0 1 0 6"/><path d="M18 6.5a7.5 7.5 0 0 1 0 11"/>',
    leaf:     '<path d="M5 19c0-7 5-12 14-13 1 9-4 14-11 14H5z"/><path d="M9 15c2-3 4-5 7-6"/>',
    fire:     '<path d="M12 3c3 3.5 5 6 5 9a5 5 0 0 1-10 0c0-2 1-3.5 2.5-5 .5 1.5 1 2 2 2.5C11.5 7.5 11.5 5 12 3z"/>',
    smirk:    '<circle cx="12" cy="12" r="8.5"/><path d="M8.5 10h1.5M14 10h1.5"/><path d="M8.5 15c1.5 1.5 4.5 1.5 6-.5"/>',
    school:   '<path d="M3 10l9-4 9 4-9 4-9-4z"/><path d="M7 12.5V17c2.5 1.5 7.5 1.5 10 0v-4.5"/>',
    book:     '<path d="M5 4.5h6a3 3 0 0 1 3 3V20a3 3 0 0 0-3-3H5z"/><path d="M19 4.5h-2a3 3 0 0 0-3 3V20a3 3 0 0 1 3-3h2z"/>',
    flask:    '<path d="M9 3.5h6"/><path d="M10 3.5v5L6 17a2 2 0 0 0 1.8 3h8.4A2 2 0 0 0 18 17l-4-8.5v-5"/><path d="M8 14h8"/>',
    notebook: '<rect x="5" y="3.5" width="13" height="17" rx="2"/><path d="M9 3.5v17"/><path d="M12 8h3.5M12 12h3.5"/>',
    gear:     '<circle cx="12" cy="12" r="3"/><path d="M19.4 13.6a7.6 7.6 0 0 0 0-3.2l1.8-1.2-1.9-3.3-2 .8a7.6 7.6 0 0 0-2.8-1.6L14.2 2.8h-3.8l-.3 2.3a7.6 7.6 0 0 0-2.8 1.6l-2-.8L3.4 9.2l1.8 1.2a7.6 7.6 0 0 0 0 3.2l-1.8 1.2 1.9 3.3 2-.8a7.6 7.6 0 0 0 2.8 1.6l.3 2.3h3.8l.3-2.3a7.6 7.6 0 0 0 2.8-1.6l2 .8 1.9-3.3z"/>',
    archive:  '<rect x="3.5" y="4.5" width="17" height="15.5" rx="2"/><path d="M3.5 9.5h17"/><path d="M10 13.5h4"/>',
    warn:     '<path d="M12 4l8.5 15H3.5z"/><path d="M12 9.5v4.5"/><circle cx="12" cy="16.8" r=".8" fill="currentColor" stroke="none"/>',
    star:     '<path d="M12 3.8l2.6 5.3 5.9.8-4.3 4.1 1 5.8-5.2-2.8-5.2 2.8 1-5.8L3.5 9.9l5.9-.8z"/>',
    medal:    '<circle cx="12" cy="14.5" r="5"/><path d="M8.5 3.5l2 5M15.5 3.5l-2 5"/><path d="M12 12.3l.9 1.8 2 .3-1.5 1.4.4 2-1.8-1-1.8 1 .4-2-1.5-1.4 2-.3z" stroke-width="1.1"/>',
    check:    '<path d="M5 12.5l4.5 4.5L19 7"/>',
    trophy:   '<path d="M8 4.5h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H5.5a2.5 2.5 0 0 0 2.5 4"/><path d="M16 6h2.5a2.5 2.5 0 0 1-2.5 4"/><path d="M12 13.5V17M9 19.5h6"/>',
    calendar: '<rect x="4" y="5.5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3.5v4M15 3.5v4"/>',
    person:   '<circle cx="12" cy="8.5" r="3.5"/><path d="M5 20c0-3.6 3.1-6 7-6s7 2.4 7 6"/>',
    save:     '<path d="M5 4.5h11L19.5 8v11.5h-14z"/><path d="M8.5 4.5v5h7v-5"/><rect x="8.5" y="13" width="7" height="6.5"/>',
    bank:     '<path d="M3.5 9.5L12 4l8.5 5.5z"/><path d="M6 10v7M10 10v7M14 10v7M18 10v7"/><path d="M3.5 20h17"/>',
    handshake:'<path d="M9.5 14.5l-2.5-2.5a2 2 0 0 1 0-2.8l3-3a2 2 0 0 1 2.8 0l1.2 1.2"/><path d="M14.5 9.5l2.5 2.5a2 2 0 0 1 0 2.8l-3 3a2 2 0 0 1-2.8 0l-1.2-1.2"/><path d="M4 12h3M17 12h3"/>',
    mail:     '<rect x="3.5" y="5.5" width="17" height="13" rx="2"/><path d="M4 7l8 6 8-6"/>',
    tools:    '<path d="M6 4.5l4 4-2 2-4-4z"/><path d="M14 10.5l5 5a2 2 0 0 1-3 3l-5-5"/><path d="M4 20l4-4"/>',
    puzzle:   '<path d="M5 5h5.2v1.9a2.1 2.1 0 1 0 4.2 0V5h5.1v5.2h-1.9a2.1 2.1 0 1 0 0 4.2h1.9V20h-5.2v-1.9a2.1 2.1 0 1 0-4.2 0V20H5v-5.2h1.9a2.1 2.1 0 1 0 0-4.2H5z"/>',
    palette:  '<path d="M12 4a8 8 0 1 0 0 16c1.4 0 2-1 2-2s-1-1.6-1-2.6c0-.9.8-1.4 1.8-1.4H17a3 3 0 0 0 3-3C20 6.9 16.4 4 12 4z"/><circle cx="8.5" cy="10" r="1"/><circle cx="12" cy="8" r="1"/><circle cx="15.5" cy="10.5" r="1"/>',
    camera:   '<rect x="3.5" y="7" width="17" height="12" rx="2.5"/><circle cx="12" cy="13" r="3.5"/><path d="M9 7l1.5-2.5h3L15 7"/>',
    bolt:     '<path d="M13.5 3.5L6 13.5h5l-1 7 8-10.5h-5z"/>',
    mic:      '<rect x="9" y="3.5" width="6" height="10" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0"/><path d="M12 18v2.5M9 20.5h6"/>',
    note:     '<path d="M9 17.5V6l9-1.5v11"/><circle cx="6.8" cy="18" r="2.3"/><circle cx="15.8" cy="16.2" r="2.3"/>',
    sun:      '<circle cx="12" cy="12" r="4"/><path d="M12 3.2v2M12 18.8v2M3.2 12h2M18.8 12h2M5.8 5.8l1.4 1.4M16.8 16.8l1.4 1.4M5.8 18.2l1.4-1.4M16.8 7.2l1.4-1.4"/>',
    idcard:   '<rect x="3.5" y="5.5" width="17" height="13" rx="2.5"/><circle cx="9" cy="11" r="2"/><path d="M6 16c.6-1.6 1.7-2.4 3-2.4s2.4.8 3 2.4"/><path d="M14.5 10h3.5M14.5 13.5h3.5"/>',
    frame:    '<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><path d="M4 16l4.5-4.5 3.5 3.5 3-3 5 5"/><circle cx="9" cy="9" r="1.3"/>',
    flag:     '<path d="M6 20V4.5"/><path d="M6 5h10l-1.8 3.5L16 12H6"/>',
    grid:     '<rect x="4" y="4" width="7" height="7" rx="1"/><rect x="13" y="4" width="7" height="7" rx="1"/><rect x="4" y="13" width="7" height="7" rx="1"/><rect x="13" y="13" width="7" height="7" rx="1"/>',
    /* قطع الشطرنج */
    pawn:   '<circle cx="12" cy="6.2" r="2.7"/><path d="M9.4 10.2h5.2l-.8 4.4H10.2z"/><rect x="6.9" y="15.2" width="10.2" height="2.1" rx="1"/><rect x="6.1" y="18.2" width="11.8" height="2.1" rx="1"/>',
    knight:   '<path d="M17.4 20v-7.6c0-2.7-1-5-2.7-6.8l-.6 2.7-2.4-1.3-1.9 3.1 2.6 1.6-3.6 2.7c-1 .8-1.6 2-1.6 3.4V20z"/>',
    rook:   '<path d="M6.2 4h2.9v2.3h1.9V4h2v2.3h1.9V4h2.9v5.2l-1.4 1.4v5.2H7.6v-5.2L6.2 9.2z"/><rect x="6.6" y="17.2" width="10.8" height="2.1" rx="1"/><rect x="6" y="19.4" width="12" height="1.6" rx=".8"/>',
    bishop:   '<path d="M12 3.4c2.7 2.4 4.1 5.1 4.1 7.9 0 1.4-.4 2.6-1 3.5H8.9c-.6-.9-1-2.1-1-3.5 0-2.8 1.4-5.5 4.1-7.9z"/><circle cx="12" cy="2.5" r="1.2"/><rect x="6.9" y="15.2" width="10.2" height="2.1" rx="1"/><rect x="6.1" y="18.2" width="11.8" height="2.1" rx="1"/>',
    queen:   '<path d="M5.2 9.4l1.1-5.2 3 3.3L12 3.8l2.7 3.7 3-3.3 1.1 5.2z"/><path d="M7.2 9.4h9.6l-1 5.6H8.2z"/><rect x="6.9" y="15.6" width="10.2" height="2.1" rx="1"/><rect x="6.1" y="18.4" width="11.8" height="2" rx="1"/>',
    king:   '<path d="M11.1 2.2h1.8v1.9h1.9v1.8h-1.9v1.9h-1.8V5.9H9.2V4.1h1.9z"/><path d="M12 8.4c2.9 2.1 4.2 4.6 4.2 7.6H7.8c0-3 1.3-5.5 4.2-7.6z"/><rect x="6.9" y="16.4" width="10.2" height="2.1" rx="1"/><rect x="6.1" y="19" width="11.8" height="1.8" rx=".9"/>',
    '🔊': 'sound', '🔈': 'sound', '🔇': 'sound', '🎵': 'note', '♪': 'note',
    '🌿': 'leaf', '🍃': 'leaf',
    '🔥': 'fire', '⚡': 'bolt', '⚡️': 'bolt',
    '😏': 'smirk', '🙂': 'smirk',
    '🏫': 'school', '📖': 'book', '📕': 'notebook', '📓': 'notebook', '📔': 'notebook',
    '⚗': 'flask', '⚗️': 'flask', '⚙': 'gear', '⚙️': 'gear', '🗄': 'archive', '🗃': 'archive',
    '⚠': 'warn', '⚠️': 'warn', '★': 'star', '☆': 'star', '✦': 'star', '✷': 'star',
    '🎖': 'medal', '🏅': 'medal', '✓': 'check', '✔': 'check', '✔️': 'check',
    '🏆': 'trophy', '📅': 'calendar', '📆': 'calendar', '👤': 'person', '💾': 'save',
    '🏛': 'bank', '🤝': 'handshake', '✉': 'mail', '✉️': 'mail', '📧': 'mail',
    '🧰': 'tools', '🛠': 'tools', '🧩': 'puzzle', '🎨': 'palette', '🖌': 'palette',
    '📷': 'camera', '📸': 'camera', '🎙': 'mic', '🎙️': 'mic', '🎤': 'mic',
    '✎': 'note', '✏': 'note', '▦': 'grid',
    '☀': 'sun', '☀️': 'sun', '🪪': 'idcard', '🖼': 'frame', '🖼️': 'frame', '🎓': 'school', '⚑': 'flag', '♟': 'pawn', '♙': 'pawn', '♞': 'knight', '♘': 'knight',
    '♜': 'rook', '♖': 'rook', '♝': 'bishop', '♗': 'bishop',
    '♛': 'queen', '♕': 'queen', '♚': 'king', '♔': 'king'
  };

  /* الإيموجي اللي كان في الواجهة → الأيقونة المقابلة بنفس المعنى */
  var MAP = {
    '🔍': 'search', '🔎': 'search',
    '🔊': 'sound', '🔈': 'sound', '🔇': 'sound', '🎵': 'note', '♪': 'note',
    '🌿': 'leaf', '🍃': 'leaf',
    '🔥': 'fire', '⚡': 'bolt', '⚡️': 'bolt',
    '😏': 'smirk', '🙂': 'smirk',
    '🏫': 'school', '🎓': 'school', '📖': 'book', '📕': 'notebook', '📓': 'notebook', '📔': 'notebook',
    '⚗': 'flask', '⚗️': 'flask', '⚙': 'gear', '⚙️': 'gear', '🗄': 'archive', '🗃': 'archive',
    '⚠': 'warn', '⚠️': 'warn', '★': 'star', '☆': 'star', '✦': 'star', '✷': 'star',
    '🎖': 'medal', '🏅': 'medal', '✓': 'check', '✔': 'check', '✔️': 'check',
    '🏆': 'trophy', '📅': 'calendar', '📆': 'calendar', '👤': 'person', '💾': 'save',
    '🏛': 'bank', '🤝': 'handshake', '✉': 'mail', '✉️': 'mail', '📧': 'mail',
    '🧰': 'tools', '🛠': 'tools', '🧩': 'puzzle', '🎨': 'palette', '🖌': 'palette',
    '📷': 'camera', '📸': 'camera', '🎙': 'mic', '🎙️': 'mic', '🎤': 'mic',
    '✎': 'note', '✏': 'note', '▦': 'grid',
    '☀': 'sun', '☀️': 'sun', '🪪': 'idcard', '🖼': 'frame', '🖼️': 'frame', '⚑': 'flag',
    '♟': 'pawn', '♙': 'pawn', '♞': 'knight', '♘': 'knight',
    '♜': 'rook', '♖': 'rook', '♝': 'bishop', '♗': 'bishop',
    '♛': 'queen', '♕': 'queen', '♚': 'king', '♔': 'king'
  };

  var FILLED = { pawn: 1, knight: 1, rook: 1, bishop: 1, queen: 1, king: 1 };

  function svg(name, size) {
    var body = P[name] || P.grid;
    var s = size || 20;
    var filled = !!FILLED[name];
    return '<svg class="ic ic-' + name + '" viewBox="' + BOX + '" width="' + s + '" height="' + s + '"' +
      ' fill="' + (filled ? 'currentColor' : 'none') + '" stroke="' + (filled ? 'none' : 'currentColor') + '"' +
      ' stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"' +
      ' aria-hidden="true" focusable="false">' + body + '</svg>';
  }

  var EMOJI = new RegExp('(' + Object.keys(MAP).map(function (e) {
    return e.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }).join('|') + ')', 'g');

  /* استبدال داخل عقدة نص واحدة */
  function swapText(node) {
    var t = node.nodeValue;
    if (!t || !EMOJI.test(t)) return 0;
    EMOJI.lastIndex = 0;
    var parts = t.split(EMOJI);
    if (parts.length < 3) return 0;
    var frag = document.createDocumentFragment();
    var n = 0;
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      if (!p) continue;
      var ic = MAP[p];
      if (ic) {
        var holder = document.createElement('span');
        holder.className = 'ic-holder';
        holder.innerHTML = svg(ic);
        var el = holder.firstChild;
        frag.appendChild(el);
        n++;
      } else {
        frag.appendChild(document.createTextNode(p));
      }
    }
    if (n && node.parentNode) node.parentNode.replaceChild(frag, node);
    return n;
  }

  function walk(root, total) {
    if (!root) return total || 0;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        var p = n.parentNode;
        if (!p) return NodeFilter.FILTER_REJECT;
        var tag = p.nodeName;
        if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'TEXTAREA' || tag === 'svg' || tag === 'SVG') return NodeFilter.FILTER_REJECT;
        EMOJI.lastIndex = 0;
        return EMOJI.test(n.nodeValue || '') ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
      }
    });
    var nodes = [], n;
    while ((n = w.nextNode())) nodes.push(n);
    for (var i = 0; i < nodes.length; i++) total = (total || 0) + swapText(nodes[i]);
    return total || 0;
  }

  var count = 0;
  function run() { count = walk(document.body, 0); return count; }

  /* مراقب: أي محتوى جديد بيترسم بنفس الفريم، فمفيش وميض إيموجي قبل الاستبدال */
  function watch() {
    if (!window.MutationObserver) return;
    var mo = new MutationObserver(function (list) {
      for (var i = 0; i < list.length; i++) {
        var m = list[i];
        if (m.type === 'childList') {
          for (var j = 0; j < m.addedNodes.length; j++) {
            var a = m.addedNodes[j];
            if (a.nodeType === 1) { if (!a.classList || !a.classList.contains('ic')) walk(a, 0); }
            else if (a.nodeType === 3) swapText(a);
          }
        }
      }
    });
    mo.observe(document.body, { childList: true, subtree: true });
  }

  window.Icons = {
    svg: svg,
    run: run,
    walk: walk,
    count: function () { return count; },
    map: MAP,
    paths: P
  };

  function boot() {
    run();
    watch();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
