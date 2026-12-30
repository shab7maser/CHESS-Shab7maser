/* «شارة المستوى» — جنب الاسم في صفحة البروفايل (#/me/...): المستوى اللي
   وصلته من XP، وشريط صغير للـ XP اللي فاضل للمستوى الجاي.
   ملف جديد بالكامل: بيقرا المستوى من js/xptree.js (XPTree.level) وبيرسم
   الشارة بعد ما صفحة البروفايل ترسم نفسها، ومابيلمسش أي ملف تاني. */
(function () {
  'use strict';

  function h(html) {
    var d = document.createElement('div');
    d.innerHTML = String(html).trim();
    return d.firstElementChild;
  }
  function routeName() { return (location.hash || '').replace(/^#\/?/, '').split('/')[0] || 'home'; }

  function levelInfo() {
    try {
      if (window.XPTree && XPTree.level) {
        var l = XPTree.level();
        if (l && typeof l.level === 'number') {
          return {
            level: l.level,
            into: Math.round(l.into || 0),
            span: Math.max(1, Math.round(l.span || 100)),
            pct: Math.max(0, Math.min(100, Math.round(l.pct || 0)))
          };
        }
      }
    } catch (e) {}
    var xp = 0;
    try { if (window.Progress && Progress.xp) xp = Math.max(0, Math.round(Progress.xp() || 0)); } catch (e) { xp = 0; }
    var lvl = Math.floor(xp / 100) + 1;
    return { level: lvl, into: xp % 100, span: 100, pct: xp % 100 };
  }

  function badgeHtml(lv) {
    var left = Math.max(0, lv.span - lv.into);
    var title = 'مستوى ' + lv.level + ' — ناقصك ' + left + ' XP للمستوى ' + (lv.level + 1);
    return '<span class="lv-badge" data-sig="' + lv.level + '|' + lv.into + '" title="' + title + '" aria-label="' + title + '">' +
      '<span class="lv-lab">مستوى</span>' +
      '<span class="lv-shield" aria-hidden="true">' +
      '  <svg viewBox="0 0 24 24"><path d="M12 2.1 20.2 5v6.6c0 5.1-3.5 8.5-8.2 10.3-4.7-1.8-8.2-5.2-8.2-10.3V5z"/></svg>' +
      '  <b>' + lv.level + '</b>' +
      '</span>' +
      '<i class="lv-bar" aria-hidden="true"><u style="width:' + lv.pct + '%"></u></i>' +
      '</span>';
  }

  function inject() {
    var page = document.querySelector('#view .ps-page');
    if (!page) return;
    var name = page.querySelector('.ps-name');
    if (!name) return;
    var lv = levelInfo();
    var row = (name.parentNode && name.parentNode.classList && name.parentNode.classList.contains('lv-namerow')) ? name.parentNode : null;
    if (row) {
      var old = row.querySelector('.lv-badge');
      if (old && old.getAttribute('data-sig') === (lv.level + '|' + lv.into)) return;
      if (old && old.parentNode) old.parentNode.removeChild(old);
      row.appendChild(h(badgeHtml(lv)));
      return;
    }
    var wrap = document.createElement('div');
    wrap.className = 'lv-namerow';
    name.parentNode.insertBefore(wrap, name);
    wrap.appendChild(name);
    wrap.appendChild(h(badgeHtml(lv)));
  }

  var watched = false;
  function watch() {
    var v = document.getElementById('view');
    if (!v || watched) return;
    watched = true;
    if (!window.MutationObserver) return;
    var pend = false;
    new MutationObserver(function () {
      if (pend) return;
      pend = true;
      setTimeout(function () {
        pend = false;
        if (routeName() === 'me') { try { inject(); } catch (e) {} }
      }, 0);
    }).observe(v, { childList: true });
  }

  function boot() {
    watch();
    if (routeName() === 'me') {
      try { inject(); } catch (e) {}
      setTimeout(function () { try { inject(); } catch (e) {} }, 120);
    }
  }

  window.addEventListener('hashchange', function () { setTimeout(boot, 0); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  setTimeout(boot, 400);
  setInterval(function () { if (routeName() === 'me') { try { inject(); } catch (e) {} } }, 4000);

  window.LevelBadge = { info: levelInfo, inject: inject };
})();
