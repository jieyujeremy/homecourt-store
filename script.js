const products = [
  { id: 'tee', name: 'Everyday Court Tee', type: 'apparel', detail: 'Heavyweight organic cotton', price: 38, symbol: '👕', color: 'olive', tag: 'Bestseller' },
  { id: 'shorts', name: 'Baseline Shorts', type: 'apparel', detail: 'Lightweight, built to move', price: 54, symbol: '🩳', color: 'clay', tag: 'New' },
  { id: 'ball', name: 'Run It Back Ball', type: 'equipment', detail: 'Indoor / outdoor · Size 7', price: 42, symbol: '🏀', color: 'gold', tag: '' },
  { id: 'socks', name: 'All-Day Crew Socks', type: 'apparel', detail: 'Cushioned 2-pack', price: 22, symbol: '🧦', color: 'sky', tag: '' }
];

const cart = new Map();
let activeFilter = 'all';
let searchTerm = '';
const productGrid = document.querySelector('#product-grid');
const emptyState = document.querySelector('#empty-state');
const cartDrawer = document.querySelector('#cart-drawer');
const backdrop = document.querySelector('#drawer-backdrop');

function formatPrice(amount) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(amount);
}

function visibleProducts() {
  return products.filter((product) => {
    const matchesFilter = activeFilter === 'all' || product.type === activeFilter;
    const matchesSearch = `${product.name} ${product.detail} ${product.type}`.toLowerCase().includes(searchTerm);
    return matchesFilter && matchesSearch;
  });
}

function renderProducts() {
  const shown = visibleProducts();
  productGrid.innerHTML = shown.map((product) => `
    <article class="product-card">
      <div class="product-art ${product.color}">
        ${product.tag ? `<span class="product-tag">${product.tag}</span>` : ''}
        <span class="product-symbol" aria-hidden="true">${product.symbol}</span>
      </div>
      <div class="product-info"><div><h3>${product.name}</h3><p>${product.detail}</p></div><span class="product-price">${formatPrice(product.price)}</span></div>
      <button class="add-button" type="button" data-add="${product.id}">Add to bag <span aria-hidden="true">+</span></button>
    </article>`).join('');
  emptyState.hidden = shown.length > 0;
  document.querySelector('#result-count').textContent = `${shown.length} ${shown.length === 1 ? 'piece' : 'pieces'}`;
}

function renderCart() {
  const entries = [...cart.entries()];
  const itemCount = entries.reduce((sum, [, quantity]) => sum + quantity, 0);
  const subtotal = entries.reduce((sum, [id, quantity]) => sum + products.find((product) => product.id === id).price * quantity, 0);
  document.querySelector('#cart-count').textContent = itemCount;
  document.querySelector('#drawer-count').textContent = `(${itemCount})`;
  document.querySelector('#cart-subtotal').textContent = formatPrice(subtotal);
  cartDrawer.classList.toggle('empty', itemCount === 0);
  document.querySelector('#cart-items').innerHTML = entries.map(([id, quantity]) => {
    const product = products.find((item) => item.id === id);
    return `<article class="cart-line"><div class="cart-thumb" aria-hidden="true">${product.symbol}</div><div><h3>${product.name}</h3><p>${formatPrice(product.price)}</p><div class="quantity-control"><button type="button" data-quantity="${id}" data-change="-1" aria-label="Remove one ${product.name}">−</button><span>${quantity}</span><button type="button" data-quantity="${id}" data-change="1" aria-label="Add one ${product.name}">+</button><button type="button" class="remove-button" data-remove="${id}">Remove</button></div></div><span class="cart-line-price">${formatPrice(product.price * quantity)}</span></article>`;
  }).join('');
}

function setCartOpen(open) {
  cartDrawer.classList.toggle('open', open);
  cartDrawer.setAttribute('aria-hidden', String(!open));
  backdrop.hidden = !open;
  document.body.style.overflow = open ? 'hidden' : '';
  if (open) document.querySelector('#close-cart').focus();
}

productGrid.addEventListener('click', (event) => {
  const button = event.target.closest('[data-add]');
  if (!button) return;
  const id = button.dataset.add;
  cart.set(id, (cart.get(id) || 0) + 1);
  renderCart();
  setCartOpen(true);
});

document.querySelector('.filters').addEventListener('click', (event) => {
  const button = event.target.closest('[data-filter]');
  if (!button) return;
  activeFilter = button.dataset.filter;
  document.querySelectorAll('.filter-button').forEach((filter) => {
    const selected = filter === button;
    filter.classList.toggle('active', selected);
    filter.setAttribute('aria-pressed', String(selected));
  });
  renderProducts();
});

document.querySelector('#search-input').addEventListener('input', (event) => {
  searchTerm = event.target.value.trim().toLowerCase();
  renderProducts();
});

document.querySelector('#cart-items').addEventListener('click', (event) => {
  const quantityButton = event.target.closest('[data-quantity]');
  const removeButton = event.target.closest('[data-remove]');
  if (removeButton) cart.delete(removeButton.dataset.remove);
  if (quantityButton) {
    const id = quantityButton.dataset.quantity;
    const next = (cart.get(id) || 0) + Number(quantityButton.dataset.change);
    if (next <= 0) cart.delete(id);
    else cart.set(id, next);
  }
  renderCart();
});

document.querySelector('#cart-trigger').addEventListener('click', () => setCartOpen(true));
document.querySelector('#close-cart').addEventListener('click', () => setCartOpen(false));
document.querySelector('#continue-shopping').addEventListener('click', () => setCartOpen(false));
backdrop.addEventListener('click', () => setCartOpen(false));
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && cartDrawer.classList.contains('open')) setCartOpen(false);
});

document.querySelector('.menu-toggle').addEventListener('click', (event) => {
  const button = event.currentTarget;
  const nav = document.querySelector('#main-nav');
  const open = button.getAttribute('aria-expanded') !== 'true';
  button.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('open', open);
});
document.querySelectorAll('#main-nav a').forEach((link) => link.addEventListener('click', () => {
  document.querySelector('.menu-toggle').setAttribute('aria-expanded', 'false');
  document.querySelector('#main-nav').classList.remove('open');
}));

document.querySelector('#newsletter-form').addEventListener('submit', (event) => {
  event.preventDefault();
  document.querySelector('#newsletter-message').textContent = 'You’re on the list. See you out there!';
  event.currentTarget.reset();
});

document.querySelector('#year').textContent = new Date().getFullYear();
renderProducts();
renderCart();
