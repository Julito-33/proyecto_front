import { products } from "./data.js";

const CART_KEY = "cart";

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

function setYear() {
  const y = document.getElementById("year");
  if (y) y.textContent = String(new Date().getFullYear());
}

function formatPYG(value) {
  return "₲ " + new Intl.NumberFormat("es-PY").format(Number(value) || 0);
}

function buildCartView() {
  const cart = getCart();
  const map = new Map(products.map((p) => [p.id, p]));

  return cart
    .map((c) => {
      const p = map.get(c.id);
      if (!p) return null;
      return { ...p, qty: c.qty };
    })
    .filter(Boolean);
}

function calcSubtotal(items) {
  return items.reduce((acc, it) => acc + (Number(it.price) || 0) * it.qty, 0);
}

function shippingCost(subtotal, shippingMode) {
  if (subtotal === 0) return 0;

  if (shippingMode === "express") return 45000;

  // standard
  if (subtotal >= 500000) return 0;
  return 25000;
}

function renderSummary() {
  const itemsWrap = document.getElementById("summaryItems");
  const subtotalEl = document.getElementById("subtotal");
  const shippingEl = document.getElementById("shippingCost");
  const totalEl = document.getElementById("total");

  const shippingSelect = document.getElementById("shipping");
  const mode = shippingSelect?.value || "standard";

  const items = buildCartView();

  if (!itemsWrap || !subtotalEl || !shippingEl || !totalEl) return;

  if (items.length === 0) {
    itemsWrap.innerHTML = `
      <div class="card">
        <p class="muted">Tu carrito está vacío.</p>
        <a class="btn btn--primary" href="./products.html">Ir al catálogo</a>
      </div>
    `;
    subtotalEl.textContent = formatPYG(0);
    shippingEl.textContent = formatPYG(0);
    totalEl.textContent = formatPYG(0);
    return;
  }

  itemsWrap.innerHTML = items
    .map((it) => {
      const line = (Number(it.price) || 0) * it.qty;
      return `
        <div class="summary-item">
          <div>
            <strong class="summary-item__name">${it.name}</strong>
            <div class="muted summary-item__meta">${it.qty} x ${formatPYG(it.price)}</div>
          </div>
          <strong>${formatPYG(line)}</strong>
        </div>
      `;
    })
    .join("");

  const subtotal = calcSubtotal(items);
  const ship = shippingCost(subtotal, mode);
  const total = subtotal + ship;

  subtotalEl.textContent = formatPYG(subtotal);
  shippingEl.textContent = formatPYG(ship);
  totalEl.textContent = formatPYG(total);
}

function showMsg(text, kind = "ok") {
  const el = document.getElementById("formMsg");
  if (!el) return;
  el.style.display = "block";
  el.textContent = text;
  el.className = "form-msg " + (kind === "error" ? "form-msg--error" : "form-msg--ok");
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

window.addEventListener("DOMContentLoaded", () => {
  setYear();
  setupNavToggle();
  updateCartCount();
  renderSummary();

  document.getElementById("shipping")?.addEventListener("change", renderSummary);

  document.getElementById("checkoutForm")?.addEventListener("submit", (e) => {
    e.preventDefault();

    const items = buildCartView();
    if (items.length === 0) {
      showMsg("Tu carrito está vacío. Agregá productos antes de continuar.", "error");
      return;
    }

    const form = e.target;
    const data = Object.fromEntries(new FormData(form).entries());

    // validación mínima (HTML required ya ayuda, esto es refuerzo)
    if (!data.fullName || !data.phone || !data.email || !data.city || !data.address || !data.payment || !data.shipping) {
      showMsg("Completá todos los campos obligatorios.", "error");
      return;
    }

    // Simular confirmación: vaciar carrito
    saveCart([]);
    updateCartCount();
    renderSummary();

    showMsg("✅ Pedido confirmado (simulado). Tu carrito fue vaciado.", "ok");
    form.reset();
  });
});
