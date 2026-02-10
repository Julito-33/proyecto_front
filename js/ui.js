// js/ui.js
export function formatPYG(value) {
  return "₲ " + new Intl.NumberFormat("es-PY").format(Number(value) || 0);
}

export function setYear() {
  const y = document.getElementById("year");
  if (y) y.textContent = String(new Date().getFullYear());
}

export function updateCartBadge() {
  // Import dinámico para evitar ciclos
  import("./cartStore.js").then(({ cartCount }) => {
    const el = document.getElementById("cartCount");
    if (el) el.textContent = String(cartCount());
  });
}

export function setupNavToggle() {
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
