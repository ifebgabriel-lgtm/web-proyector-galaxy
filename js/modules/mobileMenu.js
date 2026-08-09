export function initMobileMenu() {
  const menu = document.getElementById("mobileMenu");
  const toggle = document.getElementById("menuToggle");
  if (!menu || !toggle) return;

  const closers = menu.querySelectorAll("[data-menu-close]");
  let lastFocused = null;

  const open = () => {
    lastFocused = document.activeElement;
    menu.classList.add("is-open");
    toggle.setAttribute("aria-expanded", "true");
    document.body.style.overflow = "hidden";
    menu.querySelector(".mobile-menu__close")?.focus();
  };

  const close = () => {
    menu.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
    (lastFocused || toggle).focus();
  };

  toggle.addEventListener("click", () => {
    menu.classList.contains("is-open") ? close() : open();
  });

  closers.forEach((el) => el.addEventListener("click", close));

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && menu.classList.contains("is-open")) close();
  });
}
