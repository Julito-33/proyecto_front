import { products } from "./data.js";

/* =========================
   CONFIG
========================= */
const CART_KEY = "cart";

/* =========================
   STATE
========================= */
const state = {
  category: "all",
  query: "",
  sort: "relevance", // price-asc | price-desc | name-asc | name-desc
};

/* =========================
   CARRITO (localStorage)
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

function addToCart(productId, qty = 1) {
  const cart = getCart();
  const item = cart.find((x) => x.id === productId);
  if (item) item.qty += qty;
  else cart.push({ id: productId, qty });
  saveCart(cart);
  updateCartCount();
}

/* =========================
   UTIL
========================= */
function formatPYG(value) {
  return "₲ " + new Intl.NumberFormat("es-PY").format(Number(value) || 0);
}

function setYear() {
  const y = document.getElementById("year");
  if (y) y.textContent = String(new Date().getFullYear());
}

function slugCategory(cat) {
  return String(cat || "").trim().toLowerCase();
}

function prettyCategory(cat) {
  const c = slugCategory(cat);
  return c.charAt(0).toUpperCase() + c.slice(1);
}

function normalizeText(s) {
  return String(s || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function debounce(fn, wait = 250) {
  let t;
  return (...args) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...args), wait);
  };
}

/* =========================
   CATEGORIES UI
========================= */
function getCategories(list) {
  const cats = new Set(list.map((p) => slugCategory(p.category)));
  return ["all", ...Array.from(cats)];
}

function renderCategoryChips(categories, active) {
  const wrap = document.getElementById("categoryChips");
  if (!wrap) return;

  wrap.innerHTML = categories
    .map((c) => {
      const label = c === "all" ? "Todos" : prettyCategory(c);
      const isActive = c === active ? "chip--active" : "";
      return `<button class="chip-btn ${isActive}" data-cat="${c}" type="button">${label}</button>`;
    })
    .join("");
}

/* =========================
   SORT
========================= */
function sortProducts(list) {
  const s = state.sort;

  const safePrice = (p) => Number(p.price) || 0;
  const safeName = (p) => String(p.name || "").toLowerCase();

  if (s === "relevance") {
    const q = normalizeText(state.query);
    if (!q) return list;

    const score = (p) => {
      const name = normalizeText(p.name);
      const brand = normalizeText(p.brand ?? "");
      const desc = normalizeText(p.description ?? "");
      const cat = normalizeText(p.category ?? "");

      let pts = 0;
      if (name.includes(q)) pts += 3;
      if (brand.includes(q)) pts += 2;
      if (cat.includes(q)) pts += 2;
      if (desc.includes(q)) pts += 1;
      return pts;
    };

    return [...list].sort((a, b) => score(b) - score(a));
  }

  if (s === "price-asc") return [...list].sort((a, b) => safePrice(a) - safePrice(b));
  if (s === "price-desc") return [...list].sort((a, b) => safePrice(b) - safePrice(a));
  if (s === "name-asc") return [...list].sort((a, b) => safeName(a).localeCompare(safeName(b)));
  if (s === "name-desc") return [...list].sort((a, b) => safeName(b).localeCompare(safeName(a)));

  return list;
}

/* =========================
   RENDER PRODUCTS
========================= */
function stockBadge(stock) {
  const s = Number(stock) || 0;
  if (s <= 0) return `<span class="badge badge--danger">Sin stock</span>`;
  if (s <= 5) return `<span class="badge badge--warn">Últimas unidades</span>`;
  return `<span class="badge badge--ok">En stock</span>`;
}

function productCardHTML(p) {
  const cat = slugCategory(p.category);
  const s = Number(p.stock) || 0;
  const disabled = s <= 0 ? "disabled" : "";

  // Como aún no tenés imágenes, dejamos placeholder fijo
  const img = "../assets/img/placeholder.jpg";

  return `
    <article class="card product-card">
      <div class="product-card__media">
        <img class="product-card__img" src="${img}" alt="${p.name}" loading="lazy" />
        <div class="product-card__badge">
          ${stockBadge(s)}
        </div>
      </div>

      <div class="product-card__body">
        <p class="product-card__cat">${prettyCategory(cat)}</p>
        <h3 class="product-card__title">${p.name}</h3>
        <p class="product-card__price">${formatPYG(p.price)}</p>

        <div class="product-card__actions">
          <a class="btn btn--ghost btn--sm" href="./product-detail.html?id=${p.id}">Ver</a>
          <button class="btn btn--primary btn--sm" data-add="${p.id}" type="button" ${disabled}>
            ${s <= 0 ? "Agotado" : "Agregar"}
          </button>
        </div>

        <p class="muted" style="margin-top:.6rem;font-size:.9rem;">
          Stock: <strong>${s}</strong>
        </p>
      </div>
    </article>
  `;
}


function renderProducts(list) {
  const grid = document.getElementById("productsGrid");
  if (!grid) return;

  if (!Array.isArray(list) || list.length === 0) {
    grid.innerHTML = `
      <div class="card">
        <p class="muted">No hay resultados para tu filtro/búsqueda.</p>
      </div>
    `;
    return;
  }

  grid.innerHTML = list.map(productCardHTML).join("");
}

/* =========================
   FILTERS (category + search + sort)
========================= */
function applyFilters() {
  const cat = slugCategory(state.category);
  const q = normalizeText(state.query);

  let list = products;

  // category
  if (cat !== "all") {
    list = list.filter((p) => slugCategory(p.category) === cat);
  }

  // search
  if (q) {
    list = list.filter((p) => {
      const hay = normalizeText(
        `${p.name} ${p.brand ?? ""} ${p.category ?? ""} ${p.description ?? ""}`
      );
      return hay.includes(q);
    });
  }

  // sort
  list = sortProducts(list);

  // render
  renderProducts(list);

  // chips state
  renderCategoryChips(getCategories(products), cat);

  // URL hash por categoría
  if (cat === "all") history.replaceState(null, "", location.pathname);
  else location.hash = cat;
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
  setupNavToggle();

  const categories = getCategories(products);

  // init category from hash
  const initialCat = location.hash ? slugCategory(location.hash.slice(1)) : "all";
  state.category = categories.includes(initialCat) ? initialCat : "all";

  // init UI
  renderCategoryChips(categories, state.category);
  applyFilters();

  // category chips
  document.getElementById("categoryChips")?.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-cat]");
    if (!btn) return;
    state.category = btn.getAttribute("data-cat");
    applyFilters();
  });

  // search
  const input = document.getElementById("searchInput");
  const debounced = debounce((value) => {
    state.query = value;
    applyFilters();
  }, 250);

  input?.addEventListener("input", (e) => {
    debounced(e.target.value.trim());
  });

  // clear search
  document.getElementById("clearSearchBtn")?.addEventListener("click", () => {
    state.query = "";
    if (input) input.value = "";
    applyFilters();
    input?.focus();
  });

  // sort select
  document.getElementById("sortSelect")?.addEventListener("change", (e) => {
    state.sort = e.target.value;
    applyFilters();
  });

  // add to cart
  document.getElementById("productsGrid")?.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-add]");
    if (!btn) return;

    const id = Number(btn.getAttribute("data-add"));
    if (!Number.isFinite(id)) return;
    const product = products.find((p) => p.id === id);
if (!product) return;

const stock = Number(product.stock) || 0;
if (stock <= 0) return;

    addToCart(id, 1);

    btn.textContent = "Agregado ✓";
    btn.disabled = true;
    setTimeout(() => {
      btn.textContent = "Agregar";
      btn.disabled = false;
    }, 800);
  });
});
