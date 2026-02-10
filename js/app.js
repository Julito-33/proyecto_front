import { products } from "./data.js";

console.log("✅ app.js cargó");

/* =========================
   CONFIG
========================= */
const CART_KEY = "cart";

/* =========================
   CARRITO (localStorage)
========================= */
function getCart() {
  try {
    const raw = localStorage.getItem(CART_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.error("❌ Error leyendo carrito:", e);
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

function addToCart(productId, qty = 1) {
  const cart = getCart();
  const item = cart.find((x) => x.id === productId);

  if (item) item.qty += qty;
  else cart.push({ id: productId, qty });

  saveCart(cart);
  updateCartCount();
}

function cartCount() {
  return getCart().reduce((acc, item) => acc + item.qty, 0);
}

function updateCartCount() {
  const el = document.getElementById("cartCount");
  if (!el) return;
  el.textContent = String(cartCount());
}

/* =========================
   UTIL
========================= */
function formatPYG(value) {
  return new Intl.NumberFormat("es-PY").format(Number(value) || 0);
}

/* =========================
   RENDER DESTACADOS
========================= */
function renderFeatured() {
  const grid = document.getElementById("featuredGrid");
  if (!grid) {
    console.error("❌ No existe #featuredGrid en el HTML");
    return;
  }

  if (!Array.isArray(products) || products.length === 0) {
    console.error("❌ products está vacío o no es un array. Revisá data.js");
    return;
  }

  grid.innerHTML = "";

  const featured = products.slice(0, 4);

  featured.forEach((p) => {
    const card = document.createElement("article");
    card.className = "card";

    card.innerHTML = `
      <h3>${p.name}</h3>
      <p>₲ ${formatPYG(p.price)}</p>
      <p style="color:#9aa0c4">${p.category}</p>
      <button class="btn btn--primary" data-add="${p.id}">Agregar</button>
    `;

    grid.appendChild(card);
  });

  // Evento para agregar al carrito (delegación)
  grid.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-add]");
    if (!btn) return;

    const id = Number(btn.getAttribute("data-add"));
    if (!Number.isFinite(id)) return;

    addToCart(id, 1);

    // feedback visual rápido
    const old = btn.textContent;
    btn.textContent = "Agregado ✓";
    btn.disabled = true;
    setTimeout(() => {
      btn.textContent = old;
      btn.disabled = false;
    }, 800);
  });

  console.log("✅ Destacados renderizados:", featured.length);
}

/* =========================
   FOOTER YEAR
========================= */
function setYear() {
  const y = document.getElementById("year");
  if (y) y.textContent = String(new Date().getFullYear());
}

/* =========================
   NAV TOGGLE (OPCIONAL)
========================= */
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
   INIT
========================= */
window.addEventListener("DOMContentLoaded", () => {
  setYear();
  updateCartCount();
  renderFeatured();
  setupNavToggle();
});
