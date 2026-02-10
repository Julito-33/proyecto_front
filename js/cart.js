// js/cart.js
import { products } from "./data.js";

/* =========================
   CONFIG
========================= */
const CART_KEY = "cart";

/* =========================
   STORAGE
========================= */
function getCart() {
  try {
    const raw = localStorage.getItem(CART_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

function cartCount() {
  return getCart().reduce((acc, item) => acc + item.qty, 0);
}

function updateCartCount() {
  const el = document.getElementById("cartCount");
  if (el) el.textContent = String(cartCount());
}

/* =========================
   HELPERS
========================= */
function formatPYG(value) {
  return "₲ " + new Intl.NumberFormat("es-PY").format(Number(value) || 0);
}

function setYear() {
  const y = document.getElementById("year");
  if (y) y.textContent = String(new Date().getFullYear());
}

function setupNavToggle() {
  const toggle = document.getElementById("navToggle");
  const links = document.getElementById("navLinks");
  if (!toggle || !links) return;

  toggle.addEventListener("click", () => {
    const isOpen = links.style.display === "flex";
    links.style.display = isOpen ? "none" : "flex";
    links.style.flexDirection = "column";
    links.style.gap = "1rem";
    links.style.position = "absolute";
    links.style.top = "70px";
    links.style.right = "4%";
    links.style.background = "rgba(11,15,26,.95)";
    links.style.border = "1px solid rgba(255,255,255,.08)";
    links.style.padding = "1rem";
    links.style.borderRadius = "14px";
    links.style.backdropFilter = "blur(10px)";
  });
}

/* =========================
   CART LOGIC
========================= */
function buildCartView() {
  const cart = getCart();

  // join: carrito (id, qty) + productos (name, price, etc.)
  const map = new Map(products.map((p) => [p.id, p]));
  const items = cart
    .map((c) => {
      const p = map.get(c.id);
      if (!p) return null;
      return { ...p, qty: c.qty };
    })
    .filter(Boolean);

  return items;
}

function calcSubtotal(items) {
  return items.reduce((acc, it) => acc + (Number(it.price) || 0) * it.qty, 0);
}

function shippingCost(subtotal) {
  // simple: envío gratis desde 500.000
  if (subtotal === 0) return 0;
  if (subtotal >= 500000) return 0;
  return 25000;
}

function setQty(productId, qty) {
  const cart = getCart();
  const item = cart.find((x) => x.id === productId);
  if (!item) return;

  const next = Math.max(1, Math.min(99, qty));
  item.qty = next;

  saveCart(cart);
  updateCartCount();
  render();
}

function incQty(productId) {
  const cart = getCart();
  const item = cart.find((x) => x.id === productId);
  if (!item) return;

  item.qty = Math.min(99, item.qty + 1);
  saveCart(cart);
  updateCartCount();
  render();
}

function decQty(productId) {
  const cart = getCart();
  const item = cart.find((x) => x.id === productId);
  if (!item) return;

  item.qty = Math.max(1, item.qty - 1);
  saveCart(cart);
  updateCartCount();
  render();
}

function removeItem(productId) {
  const cart = getCart().filter((x) => x.id !== productId);
  saveCart(cart);
  updateCartCount();
  render();
}

function clearCart() {
  saveCart([]);
  updateCartCount();
  render();
}

/* =========================
   RENDER
========================= */
function render() {
  const cartItemsEl = document.getElementById("cartItems");
  const emptyEl = document.getElementById("cartEmpty");
  const subtotalEl = document.getElementById("subtotal");
  const shippingEl = document.getElementById("shipping");
  const totalEl = document.getElementById("total");

  const items = buildCartView();

  if (!cartItemsEl || !emptyEl || !subtotalEl || !shippingEl || !totalEl) return;

  // Vacío
  if (items.length === 0) {
    cartItemsEl.innerHTML = "";
    emptyEl.style.display = "block";
    subtotalEl.textContent = formatPYG(0);
    shippingEl.textContent = formatPYG(0);
    totalEl.textContent = formatPYG(0);
    return;
  }

  emptyEl.style.display = "none";

  cartItemsEl.innerHTML = items
    .map((it) => {
      const line = (Number(it.price) || 0) * it.qty;
      return `
        <div class="cart-item" data-id="${it.id}">
          <div class="cart-item__img" aria-label="${it.name}"></div>

          <div class="cart-item__info">
            <div class="cart-item__top">
              <h4 class="cart-item__title">${it.name}</h4>
              <button class="icon-btn" data-remove="${it.id}" aria-label="Eliminar">✕</button>
            </div>

            <p class="muted cart-item__meta">${it.category} • ${it.brand ?? ""}</p>

            <div class="cart-item__bottom">
              <div class="qty">
                <button class="qty__btn" data-dec="${it.id}" aria-label="Disminuir">−</button>
                <input class="qty__input" type="number" min="1" max="99" value="${it.qty}" data-qty="${it.id}" />
                <button class="qty__btn" data-inc="${it.id}" aria-label="Aumentar">+</button>
              </div>

              <div class="cart-item__prices">
                <span class="muted">${formatPYG(it.price)} c/u</span>
                <strong>${formatPYG(line)}</strong>
              </div>
            </div>
          </div>
        </div>
      `;
    })
    .join("");

  const subtotal = calcSubtotal(items);
  const ship = shippingCost(subtotal);
  const total = subtotal + ship;

  subtotalEl.textContent = formatPYG(subtotal);
  shippingEl.textContent = formatPYG(ship);
  totalEl.textContent = formatPYG(total);
}

/* =========================
   EVENTS
========================= */
function wireEvents() {
  // Vaciar
  document.getElementById("clearCartBtn")?.addEventListener("click", clearCart);

  // Delegación para +, -, remove, input
  document.getElementById("cartItems")?.addEventListener("click", (e) => {
    const inc = e.target.closest("[data-inc]");
    if (inc) return incQty(Number(inc.getAttribute("data-inc")));

    const dec = e.target.closest("[data-dec]");
    if (dec) return decQty(Number(dec.getAttribute("data-dec")));

    const rem = e.target.closest("[data-remove]");
    if (rem) return removeItem(Number(rem.getAttribute("data-remove")));
  });

  document.getElementById("cartItems")?.addEventListener("change", (e) => {
    const input = e.target.closest("[data-qty]");
    if (!input) return;

    const id = Number(input.getAttribute("data-qty"));
    const qty = Number(input.value);
    if (!Number.isFinite(id) || !Number.isFinite(qty)) return;

    setQty(id, qty);
  });
}

/* =========================
   INIT
========================= */
window.addEventListener("DOMContentLoaded", () => {
  setYear();
  setupNavToggle();
  updateCartCount();
  wireEvents();
  render();
});
