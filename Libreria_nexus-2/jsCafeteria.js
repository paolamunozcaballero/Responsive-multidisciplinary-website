const PRODUCTS = [
  { id: "cafe-ame", name: "Café americano", price: 1.8, tag: "Café" },
  { id: "cafe-lat", name: "Café latte", price: 2.2, tag: "Café" },
  { id: "capu", name: "Capuccino", price: 2.4, tag: "Café" },
  { id: "te-verde", name: "Té verde", price: 1.9, tag: "Té" },
  { id: "te-chai", name: "Chai latte", price: 2.6, tag: "Té" },
  { id: "tost-agu", name: "Tostada con aguacate", price: 3.5, tag: "Comida" },
  { id: "crois", name: "Croissant", price: 1.6, tag: "Bollería" },
  { id: "brownie", name: "Brownie", price: 2.3, tag: "Dulce" },
];

const fmtEUR = new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR" });
const STORAGE_KEY = "nexusCafeOrders_v1";

let cart = new Map();
let orders = loadOrders();

const el = {
  grid: document.getElementById("productGrid"),
  search: document.getElementById("search"),
  cartList: document.getElementById("cartList"),
  cartTotal: document.getElementById("cartTotal"),
  placeOrder: document.getElementById("placeOrder"),
  clearCart: document.getElementById("clearCart"),
  history: document.getElementById("orderHistory"),
  clearHistory: document.getElementById("clearHistory"),
};

function loadOrders() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  } catch (e) {
    return [];
  }
}

function saveOrders() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
}

function getCartTotal() {
  let total = 0;

  for (const [id, qty] of cart.entries()) {
    const p = PRODUCTS.find((x) => x.id === id);
    if (p) total += p.price * qty;
  }

  return total;
}

function renderProducts(list) {
  el.grid.innerHTML = list
    .map(
      (p) => `
        <article class="cafe-card tw-flex tw-flex-col tw-gap-3">
          <div class="tw-flex tw-items-start tw-justify-between tw-gap-3">
            <div>
              <h3 class="tw-font-semibold tw-leading-snug">${p.name}</h3>
              <p class="cafe-muted tw-mt-1">
                ${p.tag} · <span class="tw-font-semibold tw-text-neutral-900">${fmtEUR.format(p.price)}</span>
              </p>
            </div>
            <span class="cafe-badge">${p.tag}</span>
          </div>

          <div class="tw-mt-auto tw-flex tw-items-center tw-justify-between tw-gap-2">
            <button class="cafe-btn-outline tw-w-full" type="button" data-add="${p.id}">
              Añadir
            </button>
          </div>
        </article>
      `
    )
    .join("");
}

function renderCart() {
  if (cart.size === 0) {
    el.cartList.innerHTML = `<p class="cafe-muted">Aún no has añadido productos.</p>`;
  } else {
    el.cartList.innerHTML = [...cart.entries()]
      .map(([id, qty]) => {
        const p = PRODUCTS.find((x) => x.id === id);
        if (!p) return "";

        return `
          <div class="tw-flex tw-items-center tw-justify-between tw-gap-3">
            <div class="tw-min-w-0">
              <p class="tw-font-semibold tw-truncate">${p.name}</p>
              <p class="cafe-muted">
                ${fmtEUR.format(p.price)} · <span class="tw-font-semibold">${qty} ud.</span>
              </p>
            </div>

            <div class="tw-flex tw-items-center tw-gap-2">
              <button class="cafe-btn-outline" type="button" data-dec="${id}">−</button>
              <button class="cafe-btn-outline" type="button" data-inc="${id}">+</button>
            </div>
          </div>
        `;
      })
      .join("");
  }

  const total = getCartTotal();
  el.cartTotal.textContent = fmtEUR.format(total);
  el.placeOrder.disabled = total <= 0;
}

function renderHistory() {
  if (orders.length === 0) {
    el.history.innerHTML = `
      <tr>
        <td class="tw-py-3 cafe-muted" colspan="5">No hay pedidos todavía.</td>
      </tr>
    `;
    return;
  }

  el.history.innerHTML = orders
    .slice()
    .reverse()
    .map(
      (o) => `
        <tr class="tw-border-b tw-border-neutral-200">
          <td class="tw-py-2 tw-pr-4 tw-font-semibold">#${o.number}</td>
          <td class="tw-py-2 tw-pr-4 cafe-muted">
            ${new Date(o.createdAt).toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" })}
          </td>
          <td class="tw-py-2 tw-pr-4">${o.itemsCount}</td>
          <td class="tw-py-2 tw-pr-4 tw-font-semibold">${fmtEUR.format(o.total)}</td>
          <td class="tw-py-2"><span class="cafe-badge">${o.status}</span></td>
        </tr>
      `
    )
    .join("");
}

function addToCart(id) {
  cart.set(id, (cart.get(id) || 0) + 1);
  renderCart();
}

function inc(id) {
  cart.set(id, (cart.get(id) || 0) + 1);
  renderCart();
}

function dec(id) {
  const qty = (cart.get(id) || 0) - 1;
  if (qty <= 0) cart.delete(id);
  else cart.set(id, qty);
  renderCart();
}

function clearCart() {
  cart.clear();
  renderCart();
}

function placeOrder() {
  const total = getCartTotal();
  if (total <= 0) return;

  const itemsCount = [...cart.values()].reduce((a, b) => a + b, 0);
  const nextNumber = (orders.at(-1)?.number || 0) + 1;

  const order = {
    number: nextNumber,
    createdAt: Date.now(),
    itemsCount,
    total,
    status: "Preparando",
  };

  orders.push(order);
  saveOrders();
  clearCart();
  renderHistory();
}

function filterProducts(query) {
  const q = query.trim().toLowerCase();
  if (!q) return PRODUCTS;

  return PRODUCTS.filter(
    (p) => p.name.toLowerCase().includes(q) || p.tag.toLowerCase().includes(q)
  );
}

document.addEventListener("click", (e) => {
  const t = e.target;

  if (t?.dataset?.add) addToCart(t.dataset.add);
  if (t?.dataset?.inc) inc(t.dataset.inc);
  if (t?.dataset?.dec) dec(t.dataset.dec);
});

el.clearCart.addEventListener("click", clearCart);
el.placeOrder.addEventListener("click", placeOrder);

el.clearHistory.addEventListener("click", () => {
  orders = [];
  saveOrders();
  renderHistory();
});

el.search.addEventListener("input", () => {
  renderProducts(filterProducts(el.search.value));
});

renderProducts(PRODUCTS);
renderCart();
renderHistory();
