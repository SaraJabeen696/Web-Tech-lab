const CART_KEY = "technest-cart";
let cart = [];

try {
    const storedCart = JSON.parse(localStorage.getItem(CART_KEY));
    if (Array.isArray(storedCart)) {
        cart = storedCart.filter(item =>
            item && Number.isInteger(item.id) &&
            Number.isInteger(item.quantity) && item.quantity > 0 &&
            Number.isFinite(item.price) && item.price >= 0
        );
    }
} catch (error) {
    cart = [];
}

function formatPrice(price) {
    return "Rs. " + price.toLocaleString("en-PK");
}

function cartTotal() {
    return cart.reduce((total, item) => total + item.price * item.quantity, 0);
}

function updateCartCount() {
    const count = document.getElementById("cartCount");
    if (count) {
        count.textContent = cart.reduce((total, item) => total + item.quantity, 0);
    }
}

function saveCart() {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    updateCartCount();
}

function addToCart(product, quantity = 1, color = product.id === 1 ? "black" : "") {
    const key = product.id + ":" + color;
    const existing = cart.find(item => item.key === key);

    if (existing) {
        existing.quantity = Math.min(99, existing.quantity + quantity);
    } else {
        cart.push({
            key,
            id: product.id,
            name: product.name,
            price: product.price,
            image: product.image,
            color,
            quantity
        });
    }

    saveCart();
}

function escapeHTML(value) {
    const element = document.createElement("span");
    element.textContent = String(value ?? "");
    return element.innerHTML.replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

updateCartCount();

const cartItems = document.getElementById("cartItems");
const totalDisplay = document.getElementById("cartTotal");
const checkoutLink = document.getElementById("checkoutLink");

function renderCart() {
    if (cart.length === 0) {
        cartItems.innerHTML = '<p class="empty-cart">Your cart is empty.</p>';
    } else {
        cartItems.innerHTML = cart.map(item => `
            <article class="cart-item">
                <img src="${escapeHTML(item.image)}" alt="${escapeHTML(item.name)}">
                <div>
                    <h2>${escapeHTML(item.name)}</h2>
                    ${item.color ? '<p>Color: ' + escapeHTML(item.color) + '</p>' : ''}
                    <p>${formatPrice(item.price)} each</p>
                </div>
                <div class="quantity-controls">
                    <button type="button" data-action="minus" data-key="${escapeHTML(item.key)}" aria-label="Decrease quantity" ${item.quantity === 1 ? "disabled" : ""}>−</button>
                    <span aria-label="Quantity">${item.quantity}</span>
                    <button type="button" data-action="plus" data-key="${escapeHTML(item.key)}" aria-label="Increase quantity">+</button>
                </div>
                <strong>${formatPrice(item.price * item.quantity)}</strong>
                <button type="button" class="remove-button" data-action="remove" data-key="${escapeHTML(item.key)}">Remove</button>
            </article>
        `).join("");
    }

    totalDisplay.textContent = formatPrice(cartTotal());
    checkoutLink.hidden = cart.length === 0;
}

if (cartItems) {
    cartItems.addEventListener("click", event => {
        const button = event.target.closest("button[data-action]");
        if (!button) return;

        const key = button.dataset.key;
        const item = cart.find(product => product.key === key);

        if (button.dataset.action === "remove") {
            cart = cart.filter(product => product.key !== key);
        } else if (item && button.dataset.action === "plus") {
            item.quantity = Math.min(99, item.quantity + 1);
        } else if (item && button.dataset.action === "minus" && item.quantity > 1) {
            item.quantity--;
        }

        saveCart();
        renderCart();
    });
    renderCart();
}
