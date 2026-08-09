/**
 * Variant selection: matches selected option pills/swatches/select against
 * product.variants (embedded as JSON) and updates price, availability,
 * hidden `id` input and (optionally) the gallery's featured image.
 */
(function () {
  function moneyFormat(cents, format) {
    if (window.Shopify && window.Shopify.formatMoney) return window.Shopify.formatMoney(cents, format);
    return '$' + (cents / 100).toFixed(2);
  }

  function initPicker(root) {
    var jsonTag = root.querySelector('[data-variant-json]');
    if (!jsonTag) return;
    var variants;
    try {
      variants = JSON.parse(jsonTag.textContent);
    } catch (e) {
      return;
    }

    var form = root.closest('[data-product-form]') || document.getElementById(root.getAttribute('data-form-target'));
    var idInput = form ? form.querySelector('[name="id"]') : null;
    var priceEl = document.querySelector('[data-price-target="' + root.getAttribute('data-target') + '"]');
    var comparePriceEl = document.querySelector('[data-compare-price-target="' + root.getAttribute('data-target') + '"]');
    var addBtn = form ? form.querySelector('[data-add-to-cart]') : null;
    var buyBtn = form ? form.querySelector('[data-buy-now]') : null;
    var stockEl = document.querySelector('[data-stock-target="' + root.getAttribute('data-target') + '"]');
    var gallery = document.querySelector('[data-gallery-target="' + root.getAttribute('data-target') + '"]');

    var optionGroups = Array.prototype.slice.call(root.querySelectorAll('[data-option-index]'));

    function currentSelection() {
      return optionGroups.map(function (group) {
        var checked = group.querySelector('input:checked');
        if (checked) return checked.value;
        var select = group.querySelector('select');
        return select ? select.value : null;
      });
    }

    function findVariant(selection) {
      return variants.filter(function (v) {
        return v.options.every(function (opt, i) { return selection[i] === undefined || opt === selection[i]; });
      })[0];
    }

    function updateLabelValue(group, value) {
      var labelValue = group.querySelector('[data-selected-value]');
      if (labelValue) labelValue.textContent = value;
    }

    function updateDom(variant) {
      if (!variant) {
        if (addBtn) { addBtn.disabled = true; addBtn.textContent = addBtn.getAttribute('data-unavailable-text') || 'Unavailable'; }
        if (buyBtn) buyBtn.disabled = true;
        return;
      }

      if (idInput) idInput.value = variant.id;

      if (priceEl) priceEl.textContent = moneyFormat(variant.price);
      if (comparePriceEl) {
        if (variant.compare_at_price && variant.compare_at_price > variant.price) {
          comparePriceEl.textContent = moneyFormat(variant.compare_at_price);
          comparePriceEl.hidden = false;
        } else {
          comparePriceEl.hidden = true;
        }
      }

      if (addBtn) {
        if (variant.available) {
          addBtn.disabled = false;
          addBtn.textContent = addBtn.getAttribute('data-default-text') || 'Add to Cart';
        } else {
          addBtn.disabled = true;
          addBtn.textContent = addBtn.getAttribute('data-unavailable-text') || 'Sold Out';
        }
      }
      if (buyBtn) buyBtn.disabled = !variant.available;

      if (stockEl) {
        stockEl.classList.toggle('product__stock--in', variant.available);
        stockEl.classList.toggle('product__stock--out', !variant.available);
        var label = stockEl.querySelector('[data-stock-label]');
        if (label) label.textContent = variant.available ? (stockEl.getAttribute('data-in-stock-text') || 'In Stock') : (stockEl.getAttribute('data-out-stock-text') || 'Sold Out');
      }

      if (gallery && variant.featured_image) {
        var event = new CustomEvent('gallery:select-image', { detail: { imageId: variant.featured_image.id } });
        gallery.dispatchEvent(event);
      }

      root.dispatchEvent(new CustomEvent('variant:change', { detail: { variant: variant } }));
    }

    optionGroups.forEach(function (group) {
      group.addEventListener('change', function (e) {
        var value = e.target.value;
        updateLabelValue(group, value);
        var variant = findVariant(currentSelection());
        updateDom(variant);
      });
    });

    // Initial state
    var initial = findVariant(currentSelection());
    if (initial) updateDom(initial);
  }

  document.querySelectorAll('[data-variant-picker]').forEach(initPicker);
})();
