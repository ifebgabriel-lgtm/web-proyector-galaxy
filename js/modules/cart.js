export function initCart(getQuantity) {
  const addBtn = document.getElementById("addToCartBtn");
  const buyBtn = document.getElementById("buyNowBtn");
  const countBadge = document.getElementById("cartCount");
  const toast = document.getElementById("toast");
  const toastMessage = document.getElementById("toastMessage");
  if (!addBtn || !buyBtn) return;

  let cartCount = 0;
  let toastTimer = null;

  function showToast(message) {
    if (!toast || !toastMessage) return;
    toastMessage.textContent = message;
    toast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 2600);
  }

  function updateCartBadge() {
    if (!countBadge) return;
    countBadge.textContent = String(cartCount);
    countBadge.classList.toggle("is-visible", cartCount > 0);
  }

  addBtn.addEventListener("click", () => {
    const qty = getQuantity();
    cartCount += qty;
    updateCartBadge();
    showToast(`Added ${qty} ${qty === 1 ? "item" : "items"} to cart`);
  });

  buyBtn.addEventListener("click", () => {
    // No payment backend is connected in this build — this is a UI-only
    // placeholder so the purchase flow can be reviewed end-to-end.
    showToast("Demo store — checkout isn't connected yet");
  });
}
