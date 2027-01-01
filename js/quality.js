/* ============================================================================
   QUALITY + BOARD LIGHT (v123)
   Store: quality = high|med|low · boardLight = calm|normal|bright
   بيتطبقوا على <html> فورًا (data-quality / data-boardlight) من غير reload.
   لو الجهاز ضعيف واللاعب مختارش حاجة، بنبدأ medium أوتوماتيك.
   ============================================================================ */
(function () {
  'use strict';

  function get(k, d) { try { return (window.Store && Store.get(k)) || d; } catch (e) { return d; } }

  function apply() {
    var q = get('quality', '');
    var de = document.documentElement;
    if (!q) { q = autoQuality(); try { Store.set('quality', q); } catch (e) {} }
    de.setAttribute('data-quality', q);
    de.setAttribute('data-boardlight', get('boardLight', 'normal'));
  }

  /* جهاز ضعيف؟ نبدأ أخف من غير ما نسأل */
  function autoQuality() {
    var cores = (navigator.hardwareConcurrency || 4);
    var mem = navigator.deviceMemory || 4;
    var save = false;
    try { save = !!(navigator.connection && navigator.connection.saveData); } catch (e) {}
    if (save || cores <= 2 || mem <= 1) return 'low';
    return 'high';
  }

  function setQuality(q) {
    try { Store.set('quality', q); } catch (e) {}
    apply();
    return q;
  }
  function setLight(v) {
    try { Store.set('boardLight', v); } catch (e) {}
    apply();
    return v;
  }

  window.Quality = { apply: apply, set: setQuality, light: setLight, auto: autoQuality, current: function () { return document.documentElement.getAttribute('data-quality'); } };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', apply);
  else apply();
})();
