const checkoutForm = document.getElementById("checkoutForm");
const placeOrder = document.getElementById("placeOrder");
const orderMessage = document.getElementById("orderMessage");
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phonePattern = /^(?:03\d{9}|\+923\d{9})$/;
const namePattern = /^[\p{L}][\p{L}\p{M} .'-]{1,}$/u;

document.getElementById("checkoutTotal").textContent = formatPrice(cartTotal());

if (cart.length === 0) {
    document.getElementById("checkoutEmpty").hidden = false;
    placeOrder.disabled = true;
}

function showError(id, message) {
    const field = document.getElementById(id);
    document.getElementById(id + "Error").textContent = message;
    field.setAttribute("aria-invalid", message ? "true" : "false");
    return !message;
}

function validateField(id) {
    const value = document.getElementById(id).value.trim();

    if (id === "name") {
        return showError(id, namePattern.test(value) ? "" : "Enter your full name.");
    }

    if (id === "email") {
        return showError(id, emailPattern.test(value) ? "" : "Enter a valid email address.");
    }

    if (id === "phone") {
        return showError(id, phonePattern.test(value.replace(/[ -]/g, "")) ? "" : "Enter a valid Pakistani mobile number (03XXXXXXXXX or +923XXXXXXXXX).");
    }

    return showError(id, value.length >= 5 ? "" : "Enter your delivery address.");
}

const fields = ["name", "email", "phone", "address"];

fields.forEach(id => {
    const field = document.getElementById(id);
    field.addEventListener("blur", () => validateField(id));
    field.addEventListener("input", () => {
        if (field.hasAttribute("aria-invalid")) validateField(id);
    });
});

checkoutForm.addEventListener("submit", async event => {
    event.preventDefault();

    const results = fields.map(validateField);
    if (results.includes(false)) {
        orderMessage.textContent = "Please correct the highlighted fields.";
        orderMessage.className = "field-error";
        document.getElementById(fields[results.indexOf(false)]).focus();
        return;
    }

    if (cart.length === 0) return;

    placeOrder.disabled = true;
    orderMessage.textContent = "Placing order...";
    orderMessage.className = "";
    try {
        const response = await fetch("/api/orders", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                cart: cart.map(item => ({ id: item.id, color: item.color, quantity: item.quantity })),
                delivery: Object.fromEntries(fields.map(id => [id, document.getElementById(id).value.trim()]))
            })
        });
        const result = await response.json();
        if (!response.ok) {
            if (response.status === 401) document.getElementById("loginNotice").hidden = false;
            throw new Error(result.message || "Order failed.");
        }
        cart = [];
        saveCart();
        checkoutForm.reset();
        fields.forEach(id => showError(id, ""));
        document.getElementById("checkoutTotal").textContent = formatPrice(0);
        orderMessage.textContent = result.message + " Order ID: " + result.orderId +
            ". Total: " + formatPrice(result.total);
        orderMessage.className = "success-message";
    } catch (error) {
        orderMessage.textContent = error.message;
        orderMessage.className = "field-error";
        placeOrder.disabled = !document.getElementById("loginNotice").hidden;
    }
});

async function checkCheckoutLogin() {
    const user = await getCurrentUser();
    if (!user) {
        document.getElementById("loginNotice").hidden = false;
        return;
    }
    document.getElementById("name").value = user.name;
    document.getElementById("email").value = user.email;
    placeOrder.disabled = cart.length === 0;
}
checkCheckoutLogin();
