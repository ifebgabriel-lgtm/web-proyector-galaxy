export function initGallery() {
  const main = document.getElementById("galleryMain");
  const track = document.getElementById("galleryTrack");
  const prevBtn = document.getElementById("galleryPrev");
  const nextBtn = document.getElementById("galleryNext");
  const dotsWrap = document.getElementById("galleryDots");
  const thumbs = Array.from(document.querySelectorAll(".gallery__thumb"));
  if (!main || !track) return;

  const slideCount = track.children.length;
  let index = 0;

  // Build dots (used on mobile in place of thumbnails)
  const dots = [];
  for (let i = 0; i < slideCount; i++) {
    const dot = document.createElement("button");
    dot.className = "gallery__dot" + (i === 0 ? " is-active" : "");
    dot.setAttribute("aria-label", `Go to image ${i + 1}`);
    dot.addEventListener("click", () => goTo(i));
    dotsWrap?.appendChild(dot);
    dots.push(dot);
  }

  function goTo(next) {
    index = (next + slideCount) % slideCount;
    track.style.transform = `translateX(-${index * 100}%)`;
    thumbs.forEach((t, i) => t.classList.toggle("is-active", i === index));
    dots.forEach((d, i) => d.classList.toggle("is-active", i === index));
  }

  prevBtn?.addEventListener("click", () => goTo(index - 1));
  nextBtn?.addEventListener("click", () => goTo(index + 1));

  thumbs.forEach((thumb) => {
    thumb.addEventListener("click", () => goTo(Number(thumb.dataset.index)));
  });

  // Touch swipe
  let startX = 0;
  let deltaX = 0;
  let dragging = false;

  main.addEventListener("touchstart", (e) => {
    startX = e.touches[0].clientX;
    dragging = true;
    track.style.transition = "none";
  }, { passive: true });

  main.addEventListener("touchmove", (e) => {
    if (!dragging) return;
    deltaX = e.touches[0].clientX - startX;
  }, { passive: true });

  main.addEventListener("touchend", () => {
    if (!dragging) return;
    dragging = false;
    track.style.transition = "";
    if (Math.abs(deltaX) > 50) {
      goTo(deltaX < 0 ? index + 1 : index - 1);
    } else {
      goTo(index);
    }
    deltaX = 0;
  });

  // Keyboard support when gallery is focused
  main.setAttribute("tabindex", "0");
  main.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") goTo(index - 1);
    if (e.key === "ArrowRight") goTo(index + 1);
  });
}
