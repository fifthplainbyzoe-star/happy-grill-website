/* HAPPY GRILL — Phase 1 interactions + demo menu/cart foundation */
const sampleMenu = [
  { id: 1, name: "Classic Grill Platter", category: "grill", label: "From the grill", price: 129, description: "A hearty sample platter with grilled meat and a side.", image: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=900&q=80" },
  { id: 2, name: "BBQ Rib Plate", category: "grill", label: "From the grill", price: 149, description: "Slow-style barbecue ribs served with a sample side.", image: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=900&q=80" },
  { id: 3, name: "Grilled Chicken", category: "grill", label: "From the grill", price: 99, description: "Seasoned grilled chicken with a choice of sample side.", image: "https://images.unsplash.com/photo-1532550907401-a500c9a57435?auto=format&fit=crop&w=900&q=80" },
  { id: 4, name: "House Burger", category: "burgers", label: "Burgers", price: 89, description: "A classic burger with lettuce, tomato and house-style sauce.", image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=900&q=80" },
  { id: 5, name: "Cheese Burger", category: "burgers", label: "Burgers", price: 99, description: "A sample beef burger topped with melted cheese.", image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=900&q=80" },
  { id: 6, name: "Golden Chips", category: "sides", label: "Sides", price: 35, description: "A portion of crisp golden chips.", image: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=900&q=80" },
  { id: 7, name: "Side Salad", category: "sides", label: "Sides", price: 29, description: "A fresh, colourful sample side salad.", image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=900&q=80" },
  { id: 8, name: "Cold Drink", category: "drinks", label: "Drinks", price: 22, description: "A refreshing cold drink. Brand and size to be confirmed.", image: "https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=900&q=80" },
  { id: 9, name: "Fresh Lemonade", category: "drinks", label: "Drinks", price: 32, description: "A refreshing sample lemonade.", image: "https://images.unsplash.com/photo-1513558161293-cik4a9f9?auto=format&fit=crop&w=900&q=80" }
];

const menuGrid = document.querySelector("#menuGrid");
const categoryTabs = document.querySelectorAll(".category-tab");
const cart = new Map();
const currency = amount => new Intl.NumberFormat("en-ZA", { style: "currency", currency: "ZAR" }).format(amount);

function renderMenu(category = "all") {
  const visibleItems = sampleMenu.filter(item => category === "all" || item.category === category);
  menuGrid.innerHTML = visibleItems.map(item => `
    <article class="menu-card">
      <div class="menu-card-image" style="background-image:url('${item.image}')">
        <span class="menu-card-category">${item.label}</span>
      </div>
      <div class="menu-card-body">
        <div class="menu-card-top"><h3>${item.name}</h3><span class="menu-card-price">${currency(item.price)}</span></div>
        <p>${item.description}</p>
        <button class="add-button" type="button" data-add="${item.id}">ADD TO ORDER +</button>
      </div>
    </article>`).join("");
}

categoryTabs.forEach(tab => {
  tab.addEventListener("click", () => {
    categoryTabs.forEach(button => {
      const selected = button === tab;
      button.classList.toggle("active", selected);
      button.setAttribute("aria-pressed", String(selected));
    });
    renderMenu(tab.dataset.category);
  });
});

menuGrid.addEventListener("click", event => {
  const button = event.target.closest("[data-add]");
  if (!button) return;
  const id = Number(button.dataset.add);
  cart.set(id, (cart.get(id) || 0) + 1);
  renderCart();
  showToast(`${sampleMenu.find(item => item.id === id).name} added to your order`);
});

const cartDrawer = document.querySelector("#cartDrawer");
const cartOverlay = document.querySelector("#cartOverlay");
const cartItems = document.querySelector("#cartItems");
const cartCount = document.querySelector("#cartCount");
const cartTotal = document.querySelector("#cartTotal");
const checkoutButton = document.querySelector("#checkoutButton");

function renderCart() {
  const entries = [...cart.entries()];
  const count = entries.reduce((sum, [, quantity]) => sum + quantity, 0);
  const total = entries.reduce((sum, [id, quantity]) => sum + sampleMenu.find(item => item.id === id).price * quantity, 0);
  cartCount.textContent = count;
  cartTotal.textContent = currency(total);
  checkoutButton.disabled = count === 0;

  if (!entries.length) {
    cartItems.innerHTML = '<p class="empty-cart">Your basket is waiting for something delicious.</p>';
    return;
  }

  cartItems.innerHTML = entries.map(([id, quantity]) => {
    const item = sampleMenu.find(product => product.id === id);
    return `<div class="cart-item">
      <div><strong>${item.name}</strong><small>${currency(item.price)} each</small>
        <div class="cart-item-actions">
          <button class="quantity-button" data-quantity="${id}" data-change="-1" aria-label="Decrease ${item.name} quantity">−</button>
          <span>${quantity}</span>
          <button class="quantity-button" data-quantity="${id}" data-change="1" aria-label="Increase ${item.name} quantity">+</button>
          <button class="remove-item" data-remove="${id}">REMOVE</button>
        </div>
      </div><strong>${currency(item.price * quantity)}</strong>
    </div>`;
  }).join("");
}

cartItems.addEventListener("click", event => {
  const quantityButton = event.target.closest("[data-quantity]");
  const removeButton = event.target.closest("[data-remove]");
  if (quantityButton) {
    const id = Number(quantityButton.dataset.quantity);
    const next = (cart.get(id) || 0) + Number(quantityButton.dataset.change);
    if (next <= 0) cart.delete(id); else cart.set(id, next);
    renderCart();
  }
  if (removeButton) {
    cart.delete(Number(removeButton.dataset.remove));
    renderCart();
  }
});

function openCart() {
  cartDrawer.classList.add("open");
  cartDrawer.setAttribute("aria-hidden", "false");
  cartOverlay.hidden = false;
  document.body.classList.add("no-scroll");
  document.querySelector("#closeCart").focus();
}
function closeCart() {
  cartDrawer.classList.remove("open");
  cartDrawer.setAttribute("aria-hidden", "true");
  cartOverlay.hidden = true;
  document.body.classList.remove("no-scroll");
}
document.querySelector("#openCart").addEventListener("click", openCart);
document.querySelector("#closeCart").addEventListener("click", closeCart);
cartOverlay.addEventListener("click", closeCart);

const checkoutModal = document.querySelector("#checkoutModal");
const checkoutResult = document.querySelector("#checkoutResult");
function openCheckout() {
  checkoutModal.hidden = false;
  checkoutResult.hidden = true;
  document.querySelector("#customerName").focus();
}
function closeCheckout() { checkoutModal.hidden = true; }
checkoutButton.addEventListener("click", openCheckout);
document.querySelector("#closeCheckout").addEventListener("click", closeCheckout);
checkoutModal.addEventListener("click", event => {
  if (event.target === checkoutModal) closeCheckout();
});

document.querySelector("#checkoutForm").addEventListener("submit", event => {
  event.preventDefault();
  const formData = new FormData(event.currentTarget);
  const name = String(formData.get("customerName")).trim();
  const service = String(formData.get("serviceType"));
  if (!name) return;

  const lines = [...cart.entries()].map(([id, quantity]) => {
    const item = sampleMenu.find(product => product.id === id);
    return `${quantity} × ${item.name} — ${currency(item.price * quantity)}`;
  });
  const total = [...cart.entries()].reduce((sum, [id, quantity]) => sum + sampleMenu.find(item => item.id === id).price * quantity, 0);
  checkoutResult.innerHTML = `<strong>Thank you, ${escapeHtml(name)}.</strong><br>
    Service: ${escapeHtml(service)}<br><br>${lines.map(escapeHtml).join("<br>")}<br><br>
    <strong>Estimated total: ${currency(total)}</strong><br><br>
    <em>This is a demonstration only. Your order has not been sent to Happy Grill.</em>`;
  checkoutResult.hidden = false;
});

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, character => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" }[character]));
}

let toastTimer;
function showToast(message) {
  const toast = document.querySelector("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
}

// Mobile navigation
const menuToggle = document.querySelector("#menuToggle");
const mainNav = document.querySelector("#mainNav");
menuToggle.addEventListener("click", () => {
  const isOpen = mainNav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
});
mainNav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
  mainNav.classList.remove("open");
  menuToggle.setAttribute("aria-expanded", "false");
}));

// Close overlays with Escape and set footer year.
document.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    closeCart();
    closeCheckout();
    mainNav.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
  }
});
document.querySelector("#year").textContent = new Date().getFullYear();

renderMenu();
renderCart();
