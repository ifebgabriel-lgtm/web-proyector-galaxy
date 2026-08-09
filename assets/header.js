/**
 * Sticky header: adds a solid/blurred background once the page scrolls
 * past the transparent hero area.
 */
(function () {
  var header = document.getElementById('SiteHeader');
  if (!header) return;
  var setScrolled = function () { header.classList.toggle('is-scrolled', window.scrollY > 24); };
  setScrolled();
  window.addEventListener('scroll', setScrolled, { passive: true });
})();
