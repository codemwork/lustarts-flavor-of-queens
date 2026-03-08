const cartItems = [];
const cartItemsEl = document.getElementById("cartItems");
const cartTotalEl = document.getElementById("cartTotal");
const clearCartBtn = document.getElementById("clearCart");
const closeCartBtn = document.getElementById("closeCart");
const sendWhatsAppBtn = document.getElementById("sendWhatsApp");
const customerNameEl = document.getElementById("customerName");
const customerAddressEl = document.getElementById("customerAddress");
const orderNotesEl = document.getElementById("orderNotes");
const cartToggleBtn = document.getElementById("cartToggle");
const cartBackdrop = document.getElementById("cartBackdrop");
const tabButtons = document.querySelectorAll(".tab-btn");
const tabContents = document.querySelectorAll(".tab-content");
const reviewsGrid = document.getElementById("reviewsGrid");
const reviewsLoading = document.getElementById("reviewsLoading");

const WHATSAPP_NUMBER = "5215585178016";

const formatCurrency = (value) => `$${value}`;

const getItemKey = (name, meta) => `${name}__${meta || ""}`;

const updateCartUI = () => {
  cartItemsEl.innerHTML = "";

  if (cartItems.length === 0) {
    const empty = document.createElement("p");
    empty.className = "cart__empty";
    empty.textContent = "Aun no agregas productos.";
    cartItemsEl.appendChild(empty);
    cartTotalEl.textContent = "$0";
    if (cartToggleBtn) {
      cartToggleBtn.textContent = "Ver carrito";
    }
    return;
  }

  let total = 0;
  let count = 0;

  cartItems.forEach((item) => {
    total += item.total;
    count += item.qty;

    const card = document.createElement("div");
    card.className = "cart-item";

    const title = document.createElement("div");
    title.className = "cart-item__title";
    title.textContent = item.name;

    const meta = document.createElement("div");
    meta.className = "cart-item__meta";
    meta.textContent = item.meta;
    if (!item.meta) {
      meta.style.display = "none";
    }

    const actions = document.createElement("div");
    actions.className = "cart-item__actions";

    const qtyControls = document.createElement("div");
    qtyControls.className = "qty-controls";

    const minusBtn = document.createElement("button");
    minusBtn.type = "button";
    minusBtn.textContent = "-";
    minusBtn.addEventListener("click", () => updateQty(item.key, -1));

    const qtyText = document.createElement("span");
    qtyText.textContent = item.qty;

    const plusBtn = document.createElement("button");
    plusBtn.type = "button";
    plusBtn.textContent = "+";
    plusBtn.addEventListener("click", () => updateQty(item.key, 1));

    qtyControls.append(minusBtn, qtyText, plusBtn);

    const price = document.createElement("span");
    price.textContent = formatCurrency(item.total);

    actions.append(qtyControls, price);

    card.append(title, meta, actions);
    cartItemsEl.appendChild(card);
  });

  cartTotalEl.textContent = formatCurrency(total);
  if (cartToggleBtn) {
    cartToggleBtn.textContent = `Carrito (${count}) - ${formatCurrency(total)}`;
  }
};

const updateQty = (key, delta) => {
  const item = cartItems.find((entry) => entry.key === key);
  if (!item) {
    return;
  }

  item.qty += delta;
  if (item.qty <= 0) {
    const index = cartItems.findIndex((entry) => entry.key === key);
    cartItems.splice(index, 1);
  } else {
    item.total = item.qty * item.unitPrice;
  }

  updateCartUI();
};

const addToCart = ({ name, unitPrice, meta }) => {
  const key = getItemKey(name, meta);
  const existing = cartItems.find((item) => item.key === key);

  if (existing) {
    existing.qty += 1;
    existing.total = existing.qty * existing.unitPrice;
  } else {
    cartItems.push({
      key,
      name,
      unitPrice,
      qty: 1,
      meta,
      total: unitPrice,
    });
  }

  updateCartUI();
};

const buildMeta = (itemEl) => {
  const parts = [];
  const sauceSelect = itemEl.querySelector(".sauce-select");
  const baconOption = itemEl.querySelector(".bacon-option");
  const wedgesOption = itemEl.querySelector(".wedges-option");
  const notesInput = itemEl.querySelector(".item-notes");

  if (sauceSelect && sauceSelect.value) {
    parts.push(`Aderezo: ${sauceSelect.value}`);
  }

  if (baconOption && baconOption.checked) {
    parts.push("Con tocino (+$10)");
  }

  if (wedgesOption && wedgesOption.checked) {
    parts.push("Papas gajo (+$10)");
  }

  if (notesInput && notesInput.value.trim()) {
    parts.push(`Notas: ${notesInput.value.trim()}`);
  }

  return parts.length ? parts.join(" | ") : "";
};

const calculateUnitPrice = (basePrice, itemEl) => {
  let price = basePrice;
  const baconOption = itemEl.querySelector(".bacon-option");
  const wedgesOption = itemEl.querySelector(".wedges-option");

  if (baconOption && baconOption.checked) {
    price += 10;
  }

  if (wedgesOption && wedgesOption.checked) {
    price += 10;
  }

  return price;
};

const bindMenuButtons = () => {
  const menuItems = document.querySelectorAll(".menu-item");

  menuItems.forEach((itemEl) => {
    const actions = itemEl.querySelector(".menu-item__actions");
    if (actions && !itemEl.querySelector(".item-notes")) {
      const notesInput = document.createElement("input");
      notesInput.type = "text";
      notesInput.className = "item-notes";
      notesInput.placeholder = "Notas: sin picante, sin cebolla";
      actions.prepend(notesInput);
    }

    const addBtn = itemEl.querySelector(".add-btn");
    addBtn.addEventListener("click", () => {
      const name = itemEl.dataset.name;
      const basePrice = Number(itemEl.dataset.price);
      const unitPrice = calculateUnitPrice(basePrice, itemEl);
      const meta = buildMeta(itemEl);

      addToCart({ name, unitPrice, meta });

      const notesInput = itemEl.querySelector(".item-notes");
      if (notesInput) {
        notesInput.value = "";
      }
    });
  });
};

const buildWhatsAppMessage = () => {
  if (cartItems.length === 0) {
    return "";
  }

  const lines = ["Pedido desde el menu web:"];

  cartItems.forEach((item) => {
    const metaText = item.meta ? ` (${item.meta})` : "";
    lines.push(
      `- ${item.qty} x ${item.name}${metaText} = ${formatCurrency(item.total)}`
    );
  });

  lines.push(`Total: ${cartTotalEl.textContent}`);

  const name = customerNameEl.value.trim();
  const address = customerAddressEl.value.trim();
  const notes = orderNotesEl.value.trim();

  if (name) {
    lines.push(`Nombre: ${name}`);
  }

  if (address) {
    lines.push(`Direccion: ${address}`);
  }

  if (notes) {
    lines.push(`Notas: ${notes}`);
  }

  return lines.join("\n");
};

sendWhatsAppBtn.addEventListener("click", () => {
  const message = buildWhatsAppMessage();
  if (!message) {
    alert("Agrega productos al carrito primero.");
    return;
  }

  const encoded = encodeURIComponent(message);
  const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encoded}`;
  window.open(url, "_blank");
});

clearCartBtn.addEventListener("click", () => {
  cartItems.splice(0, cartItems.length);
  updateCartUI();
});

const openCart = () => {
  document.body.classList.add("cart-open");
};

const closeCart = () => {
  document.body.classList.remove("cart-open");
};

if (cartToggleBtn) {
  cartToggleBtn.addEventListener("click", () => {
    if (document.body.classList.contains("cart-open")) {
      closeCart();
    } else {
      openCart();
    }
  });
}

if (closeCartBtn) {
  closeCartBtn.addEventListener("click", closeCart);
}

if (cartBackdrop) {
  cartBackdrop.addEventListener("click", closeCart);
}

bindMenuButtons();
updateCartUI();

tabButtons.forEach((button) => {
  button.addEventListener("click", () => {
    tabButtons.forEach((btn) => {
      const isActive = btn === button;
      btn.classList.toggle("is-active", isActive);
      btn.setAttribute("aria-selected", isActive ? "true" : "false");
    });

    tabContents.forEach((content) => {
      const isActive = content.id === button.dataset.tab;
      content.classList.toggle("is-active", isActive);
    });

    if (document.body.classList.contains("cart-open")) {
      closeCart();
    }
  });
});

const renderStars = (rating) => {
  const safeRating = Math.max(0, Math.min(5, Number(rating) || 0));
  const filled = "★".repeat(safeRating);
  const empty = "☆".repeat(5 - safeRating);
  return `${filled}${empty}`;
};

const renderReviews = (reviews) => {
  if (!reviewsGrid) {
    return;
  }

  reviewsGrid.innerHTML = "";

  if (!reviews || reviews.length === 0) {
    const empty = document.createElement("p");
    empty.className = "helper";
    empty.textContent = "Aun no hay reseñas.";
    reviewsGrid.appendChild(empty);
    return;
  }

  reviews.forEach((review) => {
    const card = document.createElement("article");
    card.className = "review-card";

    const stars = document.createElement("div");
    stars.className = "review-card__stars";
    stars.setAttribute("aria-label", `${review.rating} estrellas`);
    stars.textContent = renderStars(review.rating);

    const name = document.createElement("h3");
    name.textContent = review.name || "Cliente";

    const comment = document.createElement("p");
    comment.textContent = review.comment || "";

    card.append(stars, name, comment);
    reviewsGrid.appendChild(card);
  });
};

const loadReviews = async () => {
  if (!reviewsGrid) {
    return;
  }

  try {
    const response = await fetch("reviews.json", { cache: "no-store" });
    if (!response.ok) {
      throw new Error("No se pudo cargar reviews.json");
    }
    const data = await response.json();
    renderReviews(data);
  } catch (error) {
    if (reviewsLoading) {
      reviewsLoading.textContent = "No se pudieron cargar las reseñas.";
    }
  }
};

loadReviews();
