/**
 * Cart drawer + cart page + Shopify Ajax Cart API integration.
 * Talks to /cart.js and /cart/change.js — no custom payment logic,
 * Shopify owns checkout entirely. Any element marked [data-cart-items]
 * (the drawer body, the /cart page list) is kept in sync together.
 */
(function () {
  var drawer = document.getElementById('CartDrawer');
  var overlay = drawer ? drawer.querySelector('.cart-drawer__overlay') : null;
  var closers = drawer ? drawer.querySelectorAll('[data-cart-close]') : [];
  var openers = document.querySelectorAll('[data-cart-open]');
  var cartType = document.body.getAttribute('data-cart-type') || 'drawer';

  function moneyFormat(cents) {
    if (window.Shopify && window.Shopify.formatMoney) {
      return window.Shopify.formatMoney(cents, window.theme && window.theme.moneyFormat);
    }
    return '$' + (cents / 100).toFixed(2);
  }

  function openDrawer() {
    if (!drawer) return;
    drawer.classList.add('is-open');
    document.body.style.overflow = 'hidden';
  }

  function closeDrawer() {
    if (!drawer) return;
    drawer.classList.remove('is-open');
    document.body.style.overflow = '';
  }

  openers.forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      if (cartType !== 'drawer' || btn.hasAttribute('data-cart-open-page')) return;
      e.preventDefault();
      openDrawer();
      refreshCart();
    });
  });
  closers.forEach(function (el) { el.addEventListener('click', closeDrawer); });
  if (overlay) overlay.addEventListener('click', closeDrawer);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && drawer && drawer.classList.contains('is-open')) closeDrawer();
  });

  function lineItemTemplate(item) {
    var image = item.image
      ? '<img src="' + item.image.replace(/(\.[a-z]+)(\?|$)/i, '_160x160$1$2') + '" alt="' + (item.title || '').replace(/"/g, '&quot;') + '" loading="lazy" width="76" height="76">'
      : '';
    var variantTitle = item.variant_title && item.variant_title !== 'Default Title'
      ? '<div class="cart-line__variant">' + item.variant_title + '</div>'
      : '';
    return (
      '<div class="cart-line" data-line-key="' + item.key + '">' +
      '<div class="cart-line__image">' + image + '</div>' +
      '<div class="cart-line__main">' +
      '<div class="cart-line__title">' + item.product_title + '</div>' +
      variantTitle +
      '<div class="cart-line__price">' + moneyFormat(item.final_price) + '</div>' +
      '<div class="cart-line__qty-row">' +
      '<div class="quantity-selector quantity-selector--sm">' +
      '<button type="button" data-qty-decrease aria-label="Decrease quantity">&minus;</button>' +
      '<input type="number" min="0" value="' + item.quantity + '" data-qty-input aria-label="Quantity">' +
      '<button type="button" data-qty-increase aria-label="Increase quantity">&plus;</button>' +
      '</div>' +
      '<button type="button" class="cart-line__remove" data-line-remove>Remove</button>' +
      '</div>' +
      '</div>' +
      '<div class="cart-line__total">' + moneyFormat(item.final_line_price) + '</div>' +
      '</div>'
    );
  }

  function emptyStateTemplate() {
    var root = (window.theme && window.theme.routes.root) || '/';
    return (
      '<div class="cart-drawer__empty">' +
      '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4H5L6.4 14.2C6.55 15.25 7.45 16 8.5 16H17.2C18.22 16 19.1 15.28 19.28 14.27L20.6 7H6" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="9" cy="20" r="1.4" fill="currentColor"/><circle cx="17.5" cy="20" r="1.4" fill="currentColor"/></svg>' +
      '<p>Your cart is empty</p>' +
      '<a href="' + root + '" class="btn btn--secondary" data-cart-close>Continue Shopping</a>' +
      '</div>'
    );
  }

  function renderCart(cart) {
    var itemContainers = document.querySelectorAll('[data-cart-items]');
    var footers = document.querySelectorAll('[data-cart-footer]');
    var subtotals = document.querySelectorAll('[data-cart-subtotal]');

    itemContainers.forEach(function (el) {
      el.innerHTML = cart.items.length ? cart.items.map(lineItemTemplate).join('') : emptyStateTemplate();
    });
    footers.forEach(function (el) { el.hidden = cart.items.length === 0; });
    subtotals.forEach(function (el) { el.textContent = moneyFormat(cart.total_price); });

    document.querySelectorAll('[data-cart-count-bubble]').forEach(function (el) {
      el.textContent = cart.item_count;
      el.classList.toggle('is-visible', cart.item_count > 0);
    });

    document.dispatchEvent(new CustomEvent('cart:updated', { detail: { cart: cart } }));
  }

  function refreshCart() {
    return fetch('/cart.js', { headers: { Accept: 'application/json' } })
      .then(function (r) { return r.json(); })
      .then(renderCart)
      .catch(function () {});
  }

  function changeLine(key, quantity) {
    return fetch('/cart/change.js', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ id: key, quantity: quantity }),
    })
      .then(function (r) { return r.json(); })
      .then(renderCart);
  }

  document.addEventListener('click', function (e) {
    var line = e.target.closest('.cart-line');
    if (!line || !line.closest('[data-cart-items]')) return;
    var key = line.getAttribute('data-line-key');
    var input = line.querySelector('[data-qty-input]');

    if (e.target.closest('[data-qty-increase]')) {
      changeLine(key, parseInt(input.value, 10) + 1);
    } else if (e.target.closest('[data-qty-decrease]')) {
      changeLine(key, Math.max(0, parseInt(input.value, 10) - 1));
    } else if (e.target.closest('[data-line-remove]')) {
      changeLine(key, 0);
    }
  });

  document.addEventListener('change', function (e) {
    if (!e.target.matches('[data-qty-input]')) return;
    var line = e.target.closest('.cart-line');
    if (!line || !line.closest('[data-cart-items]')) return;
    var key = line.getAttribute('data-line-key');
    changeLine(key, Math.max(0, parseInt(e.target.value, 10) || 0));
  });

  // Hydrate cart count on every page load (also fills the /cart page list
  // with live-formatted totals; the server-rendered markup remains as a
  // no-JS fallback until this resolves).
  refreshCart();

  window.StorefrontCart = {
    open: openDrawer,
    close: closeDrawer,
    refresh: refreshCart,
    changeLine: changeLine,
  };
})();
