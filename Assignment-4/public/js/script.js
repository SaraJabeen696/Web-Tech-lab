const productGrid = document.getElementById("productGrid");
const productStatus = document.getElementById("productStatus");

async function getProducts() {
    const response = await fetch("/api/products");
    if (!response.ok) throw new Error("Failed to load products");
    return response.json();
}

async function loadProducts() {
    try {
        const products = await getProducts();

        productGrid.innerHTML = products.map(product => `
            <article class="bg-white p-4 rounded shadow hover:bg-gray-100 transition duration-300">
                <a href="/products/${product.id}">
                    <img src="${escapeHTML(product.image)}" alt="${escapeHTML(product.name)}" class="product-image">
                </a>
                <h3 class="text-lg text-gray-600 mt-4">${escapeHTML(product.name)}</h3>
                <p class="text-gray-600 mt-2">Price: ${formatPrice(product.price)}</p>
                <button type="button" data-id="${product.id}" class="add-to-cart bg-cyan-800 text-white py-2 px-4 rounded hover:bg-cyan-700 mt-4">
                    Add to Cart
                </button>
            </article>
        `).join("");

        productStatus.textContent = "";

        productGrid.addEventListener("click", event => {
            const button = event.target.closest(".add-to-cart");
            if (!button) return;

            const product = products.find(item => item.id === Number(button.dataset.id));

            if (product) {
                addToCart(product);
                button.textContent = "Added to Cart ✓";
                setTimeout(() => {
                    button.textContent = "Add to Cart";
                }, 1000);
            }
        });
    } catch (error) {
        productStatus.textContent = "Unable to load products. Please refresh.";
        console.error(error);
    }
}


const detailButton = document.getElementById("detailAdd");
const detailStatus = document.getElementById("detailStatus");

async function enableProduct() {
    try {
        const response = await fetch("/api/products/" + detailButton.dataset.id);
        if (!response.ok) throw new Error("Product not found");
        const product = await response.json();
        if (!product) throw new Error("Product not found");

        detailButton.disabled = false;
        detailButton.addEventListener("click", () => {
            const quantity = Number(document.getElementById("quantity").value);
            const color = document.getElementById("color")?.value || "";

            addToCart(product, quantity, color);
            detailStatus.textContent = quantity + " item(s) added to your cart.";
        });
    } catch (error) {
        detailStatus.textContent = "Unable to load this product.";
        console.error(error);
    }
}


if (productGrid) {
    loadProducts();
}

if (detailButton) {
    detailButton.disabled = true;
    enableProduct();
}
