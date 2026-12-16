// ---------- Testimonial form (index.html) ----------
const form = document.getElementById('testimonialForm');
const success = document.getElementById('success');

if (form) {
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form).entries());
    if (!data.name || !data.name.trim()) {
      alert('Please enter your name.');
      return;
    }
    const stored = JSON.parse(localStorage.getItem('testimonials') || '[]');
    stored.push({ ...data, submittedAt: new Date().toISOString() });
    localStorage.setItem('testimonials', JSON.stringify(stored));
    form.reset();
    success.hidden = false;
    setTimeout(() => success.hidden = true, 4000);
  });
}

// ---------- Cart + checkout dropdown (products.html) ----------
const cartToggle = document.getElementById('cartToggle');
const cartDropdown = document.getElementById('cartDropdown');
const cartItemsEl = document.getElementById('cartItems');
const cartEmptyEl = document.getElementById('cartEmpty');
const cartCountEl = document.getElementById('cartCount');
const cartTotalEl = document.getElementById('cartTotal');
const checkoutBtn = document.getElementById('checkoutBtn');
const checkoutSuccess = document.getElementById('checkoutSuccess');

if (cartToggle) {
  let cart = JSON.parse(localStorage.getItem('cart') || '[]');

  const save = () => localStorage.setItem('cart', JSON.stringify(cart));

  const render = () => {
    cartItemsEl.innerHTML = '';
    const count = cart.reduce((n, i) => n + i.qty, 0);
    const total = cart.reduce((s, i) => s + i.price * i.qty, 0);
    cartCountEl.textContent = count;
    cartTotalEl.textContent = '$' + total;
    cartEmptyEl.hidden = cart.length > 0;
    checkoutBtn.disabled = cart.length === 0;

    cart.forEach((item, idx) => {
      const li = document.createElement('li');
      li.innerHTML = `
        <span class="ci-name">${item.name}</span>
        <span class="ci-qty">×${item.qty}</span>
        <span class="ci-price">$${item.price * item.qty}</span>
        <button type="button" class="ci-remove" aria-label="Remove">×</button>
      `;
      li.querySelector('.ci-remove').addEventListener('click', () => {
        cart.splice(idx, 1);
        save();
        render();
      });
      cartItemsEl.appendChild(li);
    });
  };

  document.querySelectorAll('.add-to-cart').forEach((btn) => {
    btn.addEventListener('click', () => {
      const card = btn.closest('.product-card');
      const id = card.dataset.id;
      const name = card.dataset.name;
      const price = Number(card.dataset.price);
      const existing = cart.find((i) => i.id === id);
      if (existing) existing.qty += 1;
      else cart.push({ id, name, price, qty: 1 });
      save();
      render();
      cartDropdown.hidden = false;
      cartToggle.setAttribute('aria-expanded', 'true');
    });
  });

  cartToggle.addEventListener('click', () => {
    const open = !cartDropdown.hidden;
    cartDropdown.hidden = open;
    cartToggle.setAttribute('aria-expanded', String(!open));
  });

  document.addEventListener('click', (e) => {
    if (!cartDropdown.hidden && !e.target.closest('.cart-wrap')) {
      cartDropdown.hidden = true;
      cartToggle.setAttribute('aria-expanded', 'false');
    }
  });

  checkoutBtn.addEventListener('click', () => {
    if (cart.length === 0) return;
    const orders = JSON.parse(localStorage.getItem('orders') || '[]');
    orders.push({ items: cart, total: cart.reduce((s, i) => s + i.price * i.qty, 0), placedAt: new Date().toISOString() });
    localStorage.setItem('orders', JSON.stringify(orders));
    cart = [];
    save();
    render();
    checkoutSuccess.hidden = false;
    setTimeout(() => checkoutSuccess.hidden = true, 4000);
  });

  render();
}
