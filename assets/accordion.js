/**
 * Accessible accordion (FAQ). Toggles aria-expanded independently per item.
 */
(function () {
  document.querySelectorAll('[data-accordion] .accordion-item__trigger').forEach(function (trigger) {
    trigger.addEventListener('click', function () {
      var isOpen = trigger.getAttribute('aria-expanded') === 'true';
      trigger.setAttribute('aria-expanded', String(!isOpen));
    });
  });
})();
