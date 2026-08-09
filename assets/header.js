/**
 * Sticky header shadow-on-scroll + mobile navigation drawer.
 */
(function () {
  var header = document.getElementById('SiteHeader');
  if (header) {
    var setScrolled = function () { header.classList.toggle('is-scrolled', window.scrollY > 24); };
    setScrolled();
    window.addEventListener('scroll', setScrolled, { passive: true });
  }

  var menu = document.getElementById('MobileMenu');
  var toggle = document.getElementById('MobileMenuToggle');
  if (!menu || !toggle) return;

  var closers = menu.querySelectorAll('[data-menu-close]');
  var lastFocused = null;

  function open() {
    lastFocused = document.activeElement;
    menu.classList.add('is-open');
    toggle.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
    var closeBtn = menu.querySelector('.mobile-menu__close');
    if (closeBtn) closeBtn.focus();
  }

  function close() {
    menu.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
    (lastFocused || toggle).focus();
  }

  toggle.addEventListener('click', function () {
    menu.classList.contains('is-open') ? close() : open();
  });
  closers.forEach(function (el) { el.addEventListener('click', close); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && menu.classList.contains('is-open')) close();
  });
})();
