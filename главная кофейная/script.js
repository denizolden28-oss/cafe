// ===== Бургер-меню (мобильные) =====
let navOpen = false;
const burger = document.getElementById('burger');
const mainNav = document.getElementById('mainNav');
if (burger && mainNav) {
  burger.addEventListener('click', () => {
    navOpen = !mainNav.classList.contains('open');
    mainNav.classList.toggle('open', navOpen);
    burger.classList.toggle('open', navOpen);
  });

  // закрываем меню при клике по ссылке
  mainNav.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      mainNav.classList.remove('open');
      burger.classList.remove('open');
    });
  });
}

// ===== Тёмная тема (двойной клик по логотипу) =====
const logo = document.querySelector('.logo');
if (logo) {
  logo.addEventListener('dblclick', () => {
    document.body.classList.toggle('dark');
  });
}

// ===== Слайдер (работает только там, где он есть) =====
const slides = document.querySelectorAll('.slide');
if (slides.length > 0) {
  const dotsContainer = document.querySelector('.dots');
  let current = 0;

  slides.forEach((_, i) => {
    const dot = document.createElement('span');
    if (i === 0) dot.classList.add('active');
    dot.addEventListener('click', () => showSlide(i));
    dotsContainer.appendChild(dot);
  });

  const dots = dotsContainer.querySelectorAll('span');

  function showSlide(i) {
    slides[current].classList.remove('active');
    dots[current].classList.remove('active');
    current = (i + slides.length) % slides.length;
    slides[current].classList.add('active');
    dots[current].classList.add('active');
  }

  document.querySelector('.slider-btn.prev').addEventListener('click', () => showSlide(current - 1));
  document.querySelector('.slider-btn.next').addEventListener('click', () => showSlide(current + 1));

  setInterval(() => showSlide(current + 1), 6000);
}

// ===== Корзина =====
const CART_KEY = 'coffee-cart';

function getCart() {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY)) || [];
  } catch {
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateCartBadge();
}

function addToCart(name, price) {
  const cart = getCart();
  const item = cart.find(i => i.name === name);
  if (item) {
    item.qty += 1;
  } else {
    cart.push({ name, price, qty: 1 });
  }
  saveCart(cart);
}

function removeItem(name) {
  saveCart(getCart().filter(i => i.name !== name));
  renderCart();
}

function updateCartBadge() {
  const badge = document.getElementById('cartBadge');
  if (!badge) return;
  const total = getCart().reduce((sum, i) => sum + i.qty, 0);
  badge.textContent = total;
}

// Кнопки «В корзину» на странице меню
document.querySelectorAll('.add-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    addToCart(btn.dataset.name, Number(btn.dataset.price));
    const original = btn.textContent;
    btn.textContent = 'Добавлено ✓';
    btn.disabled = true;
    setTimeout(() => {
      btn.textContent = original;
      btn.disabled = false;
    }, 800);
  });
});

// Клик по корзине в шапке — переход на страницу заказа
const cartBtn = document.getElementById('cartBtn');
if (cartBtn) {
  cartBtn.addEventListener('click', () => {
    window.location.href = 'order.html';
  });
}

// ===== Отрисовка корзины на странице заказа =====
function renderCart() {
  const list = document.getElementById('cartItems');
  if (!list) return;

  const cart = getCart();
  const emptyMsg = document.getElementById('cartEmpty');
  const totalEl = document.getElementById('cartTotal');

  list.innerHTML = '';

  if (cart.length === 0) {
    emptyMsg.style.display = 'block';
    totalEl.textContent = '0 ₽';
    return;
  }

  emptyMsg.style.display = 'none';
  let total = 0;

  cart.forEach(item => {
    total += item.price * item.qty;

    const row = document.createElement('div');
    row.className = 'cart-item';
    row.innerHTML = `
      <span class="cart-name">${item.name}</span>
      <span class="cart-price">${item.price} ₽</span>
      <span class="cart-controls">
        <button class="qty-btn" data-name="${item.name}" data-action="minus">−</button>
        <span class="qty">${item.qty}</span>
        <button class="qty-btn" data-name="${item.name}" data-action="plus">+</button>
      </span>
      <span class="cart-sum">${item.price * item.qty} ₽</span>
      <button class="remove-btn" data-name="${item.name}" title="Удалить">✕</button>
    `;
    list.appendChild(row);
  });

  totalEl.textContent = total + ' ₽';
}

// Кнопки «+», «−» и «удалить» внутри корзины
const cartList = document.getElementById('cartItems');
if (cartList) {
  cartList.addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;

    const name = btn.dataset.name;
    const cart = getCart();

    if (btn.classList.contains('qty-btn')) {
      const item = cart.find(i => i.name === name);
      if (!item) return;

      if (btn.dataset.action === 'plus') {
        item.qty += 1;
      } else {
        item.qty -= 1;
        if (item.qty <= 0) {
          removeItem(name);
          return;
        }
      }
      saveCart(cart);
      renderCart();
    }

    if (btn.classList.contains('remove-btn')) {
      removeItem(name);
    }
  });
}

// Оформление заказа
const orderForm = document.getElementById('orderForm');
if (orderForm) {
  orderForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const msg = document.getElementById('message');

    if (getCart().length === 0) {
      msg.textContent = 'Сначала добавьте что-нибудь из меню 🙂';
      return;
    }

    saveCart([]);
    renderCart();
    updateCartBadge();
    msg.textContent = 'Заказ принят! Мы уже варим кофе ☕';
    orderForm.reset();
  });
}

// Начальная отрисовка
updateCartBadge();
renderCart();
