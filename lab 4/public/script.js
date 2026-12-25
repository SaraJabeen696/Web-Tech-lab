
const productList = document.getElementById("productList");
const statusMessage = document.getElementById("status");

async function fetchProducts() {
    try {
        const response = await fetch("/api/products");

        if (!response.ok) {
            throw new Error("Failed to fetch products");
        }

        const products = await response.json();

        products.forEach(function(product) {
            const card = document.createElement("div");

            card.className = "product-card";

            card.innerHTML = `
                <p class="product-id">Product #${product.id}</p>
                <h2>${product.name}</h2>
                <p class="price">
                    Rs. ${product.price.toLocaleString()}
                </p>
            `;

            productList.appendChild(card);
        });

        statusMessage.textContent = "Products loaded successfully";
        statusMessage.className = "success";

    } catch (error) {
        statusMessage.textContent = "Error loading products";
        statusMessage.className = "error";

        console.error(error);
    }
}

fetchProducts();
