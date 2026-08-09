/**
 * Product buy box: quantity stepper + Ajax add-to-cart / buy-now.
 * Works for every `[data-product-form]` on the page (product page and any
 * featured-product sections on the homepage).
 */
(function () {
  function initQuantity(form) {
    var input = form.querySelector('[data-qty-input]');
    var minus = form.querySelector('[data-qty-decrease]');
    var plus = form.querySelector('[data-qty-increase]');
    if (!input) return { get: function () { return 1; } };

    var min = parseInt(input.min, 10) || 1;
    var max = input.max ? parseInt(input.max, 10) : Infinity;

    function clamp(v) { return Math.min(max, Math.max(min, v || min)); }
    function set(v) { input.value = clamp(v); }

    if (minus) minus.addEventListener('click', function () { set(parseInt(input.value, 10) - 1); });
    if (plus) plus.addEventListener('click', function () { set(parseInt(input.value, 10) + 1); });
    input.addEventListener('change', function () { set(parseInt(input.value, 10)); });

    return { get: function () { return clamp(parseInt(input.value, 10)); } };
  }

  function showToast(message) {
    var toast = document.getElementById('Toast');
    var msg = document.getElementById('ToastMessage');
    if (!toast || !msg) return;
    msg.textContent = message;
    toast.classList.add('is-visible');
    clearTimeout(toast._timer);
    toast._timer = setTimeout(function () { toast.classList.remove('is-visible'); }, 2800);
  }

  function setLoading(form, loading) {
    var buttons = form.querySelectorAll('[data-add-to-cart], [data-buy-now]');
    buttons.forEach(function (btn) { btn.classList.toggle('is-loading', loading); btn.disabled = loading; });
  }

  function addToCart(form) {
    var idInput = form.querySelector('[name="id"]');
    var qty = form._qty ? form._qty.get() : 1;
    if (!idInput || !idInput.value) return Promise.reject(new Error('No variant selected'));

    return fetch('/cart/add.js', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ id: idInput.value, quantity: qty }),
    }).then(function (r) {
      if (!r.ok) return r.json().then(function (err) { throw new Error(err.description || 'Could not add to cart'); });
      return r.json();
    });
  }

  function initForm(form) {
    form._qty = initQuantity(form);
    var cartType = document.body.getAttribute('data-cart-type') || 'drawer';

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      setLoading(form, true);
      addToCart(form)
        .then(function (item) {
          setLoading(form, false);
          if (window.StorefrontCart) window.StorefrontCart.refresh();
          if (cartType === 'drawer' && window.StorefrontCart) {
            window.StorefrontCart.open();
          } else if (cartType === 'page') {
            window.location.href = (window.theme && window.theme.routes.cart_url) || '/cart';
            return;
          } else {
            showToast((item.quantity || 1) + ' × ' + item.product_title + ' added to cart');
          }
        })
        .catch(function (err) {
          setLoading(form, false);
          showToast(err.message || 'Something went wrong. Please try again.');
        });
    });

    var buyNow = form.querySelector('[data-buy-now]');
    if (buyNow) {
      buyNow.addEventListener('click', function () {
        setLoading(form, true);
        addToCart(form)
          .then(function () {
            window.location.href = '/checkout';
          })
          .catch(function (err) {
            setLoading(form, false);
            showToast(err.message || 'Something went wrong. Please try again.');
          });
      });
    }
  }

  document.querySelectorAll('[data-product-form]').forEach(initForm);
})();
