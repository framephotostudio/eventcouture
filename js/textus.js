/* "Text us" button (Dec 12, 2026): bottom-right on every web page, one tap opens a text to 713-534-3603.
   Not shown in the phone app build or on guest-facing invitation and event pages. */
(function () {
  function go() {
    var C = window.EC_CONFIG || {};
    if (C.app || document.querySelector('.ec-text')) return;
    var a = document.createElement('a');
    a.className = 'ec-text'; a.href = 'sms:+17135343603'; a.setAttribute('aria-label', 'Text us at 713-534-3603');
    a.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#e8c06a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.9A8 8 0 1 1 21 12z"/></svg>Text us';
    document.body.appendChild(a);
    function upd() { a.hidden = /^#\/(e|i|admin)\//.test(location.hash);   /* not on guest pages or the owner-only admin pages */ }
    upd(); addEventListener('hashchange', upd);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();
