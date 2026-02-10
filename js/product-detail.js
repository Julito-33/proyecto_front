import { products } from "./data.js";
import { addToCart } from "./cartStore.js";
import { formatPYG, setYear, updateCartBadge, setupNavToggle } from "./ui.js";

function getProductId() {
  const params = new URLSearchParams(location.search);
  const id = Number(params.get("id"));
  return Number.isFinite(id) ? id : null;
}

function stockLabel(stock) {
  if (stock <= 0) return `<span class="pill pill--danger">Sin stock</span>`;
  if (stock <= 5) return `<span class="pill pill--warn">Últimas unidades</span>`;
  return `<span class="pill pill--ok">En stock</span>`;
}

function renderProduct(p) {
  const el = document.getElementById("productPage");
  const crumb = document.getElementById("crumbName");
  if (!el) return;

  if (!p) {
    el.innerHTML = `
      <div class="card" style="padding:1.25rem;">
        <h3>Producto no encontrado</h3>
        <p class="muted">Volvé al catálogo y elegí otro producto.</p>
        <a class="btn btn--primary" href="./products.html">Ir al catálogo</a>
      </div>
    `;
    return;
  }

  document.title = `NeonGear | ${p.name}`;
  if (crumb) crumb.textContent = p.name;

  el.innerHTML = `
    <div class="product-detail">
      <div class="product-detail__media">
        <div class="product-detail__img" aria-label="${p.name}">
          <!-- Si querés imagen real, reemplazá por <img src="${p.image}" alt="${p.name}"> -->
        </div>
      </div>

      <div class="product-detail__info">
        <div class="product-detail__top">
          <h1 class="product-detail__title">${p.name}</h1>
          <div class="product-detail__meta">
            <span class="muted">${p.brand ?? ""}</span>
            <span class="muted">•</span>
            <span class="muted">${p.category}</span>
          </div>
        </div>

        <div class="product-detail__badges">
          ${stockLabel(Number(p.stock) || 0)}
          <span class="pill">Garantía</span>
          <span class="pill">Soporte</span>
        </div>

        <p class="product-detail__price">${formatPYG(p.price)}</p>
        <p class="muted">${p.description ?? "Descripción no disponible."}</p>

        <div class="product-detail__buy">
          <div class="qty">
            <button class="qty__btn" id="decQty" aria-label="Disminuir">−</button>
            <input class="qty__input" id="qtyInput" type="number" min="1" max="99" value="1">
            <button class="qty__btn" id="incQty" aria-label="Aumentar">+</button>
          </div>

          <button class="btn btn--primary" id="addBtn" ${Number(p.stock) <= 0 ? "disabled" : ""}>
            Agregar al carrito
          </button>

          <a class="btn btn--ghost" href="./cart.html">Ver carrito</a>
        </div>

        <div class="product-detail__foot muted">
          <span>Envíos en PY</span> • <span>Pagos simples</span> • <span>Devoluciones</span>
        </div>

        <div id="toast" class="toast" style="display:none;"></div>
      </div>
    </div>
  `;

  let qty = 1;
  const qtyInput = document.getElementById("qtyInput");
  const dec = document.getElementById("decQty");
  const inc = document.getElementById("incQty");
  const add = document.getElementById("addBtn");

  const sync = () => {
    qtyInput.value = String(qty);
  };

  dec?.addEventListener("click", () => {
    qty = Math.max(1, qty - 1);
    sync();
  });

  inc?.addEventListener("click", () => {
    qty = Math.min(99, qty + 1);
    sync();
  });

  qtyInput?.addEventListener("change", () => {
    const v = Number(qtyInput.value);
    qty = Number.isFinite(v) ? Math.max(1, Math.min(99, v)) : 1;
    sync();
  });

  add?.addEventListener("click", () => {
    addToCart(p.id, qty);
    updateCartBadge();
    showToast(`Agregado: ${p.name} (x${qty})`);
  });
}

function showToast(msg) {
  const t = document.getElementById("toast");
  if (!t) return;
  t.textContent = msg;
  t.style.display = "block";
  setTimeout(() => (t.style.display = "none"), 1400);
}

function renderRelated(p) {
  const grid = document.getElementById("relatedGrid");
  if (!grid || !p) return;

  const related = products
    .filter((x) => x.id !== p.id && x.category === p.category)
    .slice(0, 4);

  grid.innerHTML = related.length
    ? related.map((r) => `
      <article class="card product-card">
        <div class="product-card__img" aria-label="${r.name}"></div>
        <div class="product-card__body">
          <p class="product-card__cat">${r.category}</p>
          <h3 class="product-card__title">${r.name}</h3>
          <p class="product-card__price">${formatPYG(r.price)}</p>
          <div class="product-card__actions">
            <a class="btn btn--ghost btn--sm" href="./product-detail.html?id=${r.id}">Ver</a>
            <button class="btn btn--primary btn--sm" data-add="${r.id}">Agregar</button>
          </div>
        </div>
      </article>
    `).join("")
    : `<div class="card"><p class="muted">No hay relacionados para este producto.</p></div>`;

  grid.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-add]");
    if (!btn) return;
    const id = Number(btn.getAttribute("data-add"));
    addToCart(id, 1);
    updateCartBadge();
  });
}

window.addEventListener("DOMContentLoaded", () => {
  setYear();
  setupNavToggle();
  updateCartBadge();

  const id = getProductId();
  const p = id ? products.find((x) => x.id === id) : null;

  renderProduct(p);
  renderRelated(p);
});
    