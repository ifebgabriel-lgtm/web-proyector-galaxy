import { initNavbarScroll } from "./modules/navbarScroll.js";
import { initMobileMenu } from "./modules/mobileMenu.js";
import { initAccordion } from "./modules/accordion.js";
import { initGallery } from "./modules/gallery.js";
import { initQuantity } from "./modules/quantity.js";
import { initCart } from "./modules/cart.js";
import { initScrollReveal } from "./modules/scrollReveal.js";

document.addEventListener("DOMContentLoaded", () => {
  initNavbarScroll();
  initMobileMenu();
  initAccordion();
  initGallery();
  const { getQuantity } = initQuantity();
  initCart(getQuantity);
  initScrollReveal();
});
