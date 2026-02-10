// js/cartStore.js
const CART_KEY = "cart";

export function getCart() {
  try {
    const raw = localStorage.getItem(CART_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

export function cartCount() {
  return getCart().reduce((acc, item) => acc + item.qty, 0);
}

export function addToCart(productId, qty = 1) {
  const cart = getCart();
  const item = cart.find((x) => x.id === productId);
  if (item) item.qty += qty;
  else cart.push({ id: productId, qty });
  saveCart(cart);
}

export function setQty(productId, qty) {
  const cart = getCart();
  const item = cart.find((x) => x.id === productId);
  if (!item) return;
  item.qty = Math.max(1, Math.min(99, qty));
  saveCart(cart);
}

export function removeFromCart(productId) {
  saveCart(getCart().filter((x) => x.id !== productId));
}

export function clearCart() {
  saveCart([]);
}
