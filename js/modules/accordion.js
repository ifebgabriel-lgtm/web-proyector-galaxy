export function initAccordion() {
  const triggers = document.querySelectorAll(".accordion-item__trigger");

  triggers.forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const isOpen = trigger.getAttribute("aria-expanded") === "true";
      trigger.setAttribute("aria-expanded", String(!isOpen));
    });
  });
}
