(() => {
  const grid = document.querySelector("#bookGrid");
  if (!grid) return;

  const searchInput = document.querySelector("#searchInput");
  const sortSelect = document.querySelector("#sortSelect");

  const openCartBtn = document.querySelector("#openCartBtn");
  const closeCartBtn = document.querySelector("#closeCartBtn");
  const cartDrawer = document.querySelector("#cartDrawer");
  const cartOverlay = document.querySelector("#cartOverlay");
  const cartItemsEl = document.querySelector("#cartItems");
  const cartTotalEl = document.querySelector("#cartTotal");
  const cartCountEl = document.querySelector("#cartCount");
  const checkoutBtn = document.querySelector("#checkoutBtn");

  const STORAGE_KEY = "nexus_cart";

  const getCart = () => {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? []; }
    catch { return []; }
  };

  const saveCart = (cart) => localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));

  const formatEUR = (n) =>
    n.toLocaleString("es-ES", { style: "currency", currency: "EUR" });

  const cartCount = (cart) => cart.reduce((acc, it) => acc + it.qty, 0);
  const cartTotal = (cart) => cart.reduce((acc, it) => acc + it.qty * it.price, 0);

  const openCart = () => {
    cartDrawer.classList.add("is-open");
    cartDrawer.setAttribute("aria-hidden", "false");
    cartOverlay.hidden = false;
  };

  const closeCart = () => {
    cartDrawer.classList.remove("is-open");
    cartDrawer.setAttribute("aria-hidden", "true");
    cartOverlay.hidden = true;
  };

  const renderCart = () => {
    const cart = getCart();

    cartCountEl.textContent = String(cartCount(cart));
    cartTotalEl.textContent = formatEUR(cartTotal(cart));

    if (cart.length === 0) {
      cartItemsEl.innerHTML = `<p style="color:#666; margin:0;">Tu carrito está vacío.</p>`;
      return;
    }

    cartItemsEl.innerHTML = cart.map(item => `
      <div class="cart-item" data-id="${item.id}">
        <div class="cart-item-top">
          <div>
            <p class="cart-item-title">${item.title}</p>
            <p class="cart-item-sub">${formatEUR(item.price)} / unidad</p>
          </div>
          <strong>${formatEUR(item.price * item.qty)}</strong>
        </div>

        <div class="cart-item-actions">
          <div class="qty" aria-label="Cantidad">
            <button type="button" data-action="dec" aria-label="Quitar uno">−</button>
            <span>${item.qty}</span>
            <button type="button" data-action="inc" aria-label="Añadir uno">+</button>
          </div>
          <button class="remove" type="button" data-action="remove">Eliminar</button>
        </div>
      </div>
    `).join("");
  };

  const addToCart = (id, title, price) => {
    const cart = getCart();
    const found = cart.find(it => it.id === id);

    if (found) found.qty += 1;
    else cart.push({ id, title, price: Number(price), qty: 1 });

    saveCart(cart);
    renderCart();
  };

  const updateQty = (id, delta) => {
    const cart = getCart();
    const item = cart.find(it => it.id === id);
    if (!item) return;

    item.qty += delta;
    if (item.qty <= 0) {
      const next = cart.filter(it => it.id !== id);
      saveCart(next);
    } else {
      saveCart(cart);
    }
    renderCart();
  };

  const removeItem = (id) => {
    const cart = getCart().filter(it => it.id !== id);
    saveCart(cart);
    renderCart();
  };

  // Añadir libro
  document.addEventListener("click", (e) => {
    const btn = e.target.closest(".add-to-cart");
    if (!btn) return;

    addToCart(
      btn.dataset.id,
      btn.dataset.title,
      btn.dataset.price
    );
  });

  // Abrir/Cerrar carrito
  openCartBtn?.addEventListener("click", () => { renderCart(); openCart(); });
  closeCartBtn?.addEventListener("click", closeCart);
  cartOverlay?.addEventListener("click", closeCart);

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeCart();
  });

  // Acciones dentro del carrito (delegación)
  cartItemsEl?.addEventListener("click", (e) => {
    const itemEl = e.target.closest(".cart-item");
    if (!itemEl) return;

    const id = itemEl.dataset.id;
    const action = e.target.dataset.action;

    if (action === "inc") updateQty(id, +1);
    if (action === "dec") updateQty(id, -1);
    if (action === "remove") removeItem(id);
  });

  // Buscar / filtrar cards (por título o autor)
  const applySearch = () => {
    const q = (searchInput?.value ?? "").trim().toLowerCase();
    const cards = [...document.querySelectorAll(".book-card")];

    cards.forEach(card => {
      const title = (card.dataset.title ?? "").toLowerCase();
      const author = (card.dataset.author ?? "").toLowerCase();
      const match = title.includes(q) || author.includes(q);
      card.style.display = match ? "" : "none";
    });
  };

  // Ordenar cards
  const applySort = () => {
    const value = sortSelect?.value ?? "featured";
    const cards = [...document.querySelectorAll(".book-card")];

    const sorted = cards.sort((a, b) => {
      const at = a.dataset.title ?? "";
      const bt = b.dataset.title ?? "";
      const ap = Number(a.dataset.price ?? "0");
      const bp = Number(b.dataset.price ?? "0");

      if (value === "title-asc") return at.localeCompare(bt, "es");
      if (value === "price-asc") return ap - bp;
      if (value === "price-desc") return bp - ap;

      return 0; // featured = orden actual
    });

    sorted.forEach(card => grid.appendChild(card));
  };

  searchInput?.addEventListener("input", applySearch);
  sortSelect?.addEventListener("change", applySort);

  // Pintar carrito al cargar (contador)
  renderCart();
})();
