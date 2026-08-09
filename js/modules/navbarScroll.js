export function initNavbarScroll() {
  const navbar = document.getElementById("navbar");
  if (!navbar) return;

  const setState = () => {
    navbar.classList.toggle("is-scrolled", window.scrollY > 24);
  };

  setState();
  window.addEventListener("scroll", setState, { passive: true });
}
