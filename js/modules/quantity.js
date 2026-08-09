const MIN_QTY = 1;
const MAX_QTY = 10;

export function initQuantity() {
  const input = document.getElementById("qtyInput");
  const minus = document.getElementById("qtyMinus");
  const plus = document.getElementById("qtyPlus");
  if (!input || !minus || !plus) return { getQuantity: () => 1 };

  const clamp = (value) => Math.min(MAX_QTY, Math.max(MIN_QTY, value));

  const setValue = (value) => {
    input.value = String(clamp(value));
  };

  minus.addEventListener("click", () => setValue(Number(input.value) - 1));
  plus.addEventListener("click", () => setValue(Number(input.value) + 1));
  input.addEventListener("change", () => setValue(Number(input.value) || MIN_QTY));

  return {
    getQuantity: () => clamp(Number(input.value) || MIN_QTY),
  };
}
