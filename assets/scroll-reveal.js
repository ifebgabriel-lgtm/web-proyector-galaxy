/**
 * Scroll-triggered fade/rise-in for elements marked [data-reveal].
 * Elements inside a [data-reveal-group] get a staggered delay via
 * the --reveal-index custom property (consumed in theme.css).
 */
(function () {
  document.querySelectorAll('[data-reveal-group]').forEach(function (group) {
    Array.prototype.forEach.call(group.children, function (child, i) {
      child.style.setProperty('--reveal-index', i);
    });
  });

  var targets = document.querySelectorAll('[data-reveal]');

  if (!('IntersectionObserver' in window)) {
    targets.forEach(function (el) { el.classList.add('is-visible'); });
    return;
  }

  var observer = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15, rootMargin: '0px 0px -40px 0px' }
  );

  targets.forEach(function (el) { observer.observe(el); });

  var stickyAtc = document.querySelector('[data-sticky-atc]');
  var buyBox = document.querySelector('[data-purchase-box]');
  if (stickyAtc && buyBox && 'IntersectionObserver' in window) {
    var atcObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          stickyAtc.classList.toggle('is-visible', !entry.isIntersecting && entry.boundingClientRect.top < 0);
        });
      },
      { threshold: 0 }
    );
    atcObserver.observe(buyBox);
  }
})();
