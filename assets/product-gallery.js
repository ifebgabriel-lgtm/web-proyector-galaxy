/**
 * Product media gallery: prev/next, thumbnails, dots, touch swipe, and
 * jumping to a specific image when a variant with a featured image is
 * selected (via the `gallery:select-image` event from variant-picker.js).
 */
(function () {
  function initGallery(gallery) {
    var main = gallery.querySelector('[data-gallery-main]');
    var track = gallery.querySelector('[data-gallery-track]');
    var prevBtn = gallery.querySelector('[data-gallery-prev]');
    var nextBtn = gallery.querySelector('[data-gallery-next]');
    var dotsWrap = gallery.querySelector('[data-gallery-dots]');
    var thumbs = Array.prototype.slice.call(gallery.querySelectorAll('[data-gallery-thumb]'));
    if (!main || !track) return;

    var slides = Array.prototype.slice.call(track.children);
    var slideCount = slides.length;
    var index = 0;
    var dots = [];

    if (dotsWrap) {
      slides.forEach(function (_, i) {
        var dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'gallery__dot' + (i === 0 ? ' is-active' : '');
        dot.setAttribute('aria-label', 'Go to image ' + (i + 1));
        dot.addEventListener('click', function () { goTo(i); });
        dotsWrap.appendChild(dot);
        dots.push(dot);
      });
    }

    function goTo(next) {
      if (!slideCount) return;
      index = (next + slideCount) % slideCount;
      track.style.transform = 'translateX(-' + index * 100 + '%)';
      thumbs.forEach(function (t, i) { t.classList.toggle('is-active', i === index); });
      dots.forEach(function (d, i) { d.classList.toggle('is-active', i === index); });
    }

    if (prevBtn) prevBtn.addEventListener('click', function () { goTo(index - 1); });
    if (nextBtn) nextBtn.addEventListener('click', function () { goTo(index + 1); });
    thumbs.forEach(function (thumb, i) {
      thumb.addEventListener('click', function () { goTo(i); });
    });

    var startX = 0, deltaX = 0, dragging = false;
    main.addEventListener('touchstart', function (e) {
      startX = e.touches[0].clientX;
      dragging = true;
      track.style.transition = 'none';
    }, { passive: true });
    main.addEventListener('touchmove', function (e) {
      if (!dragging) return;
      deltaX = e.touches[0].clientX - startX;
    }, { passive: true });
    main.addEventListener('touchend', function () {
      if (!dragging) return;
      dragging = false;
      track.style.transition = '';
      if (Math.abs(deltaX) > 50) goTo(deltaX < 0 ? index + 1 : index - 1);
      else goTo(index);
      deltaX = 0;
    });

    main.setAttribute('tabindex', '0');
    main.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') goTo(index - 1);
      if (e.key === 'ArrowRight') goTo(index + 1);
    });

    gallery.addEventListener('gallery:select-image', function (e) {
      var imageId = e.detail && e.detail.imageId;
      if (!imageId) return;
      var matchIndex = slides.findIndex(function (slide) {
        return slide.getAttribute('data-image-id') === String(imageId);
      });
      if (matchIndex > -1) goTo(matchIndex);
    });
  }

  document.querySelectorAll('[data-gallery]').forEach(initGallery);
})();
