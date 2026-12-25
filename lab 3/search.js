
const searchInput = document.getElementById("searchInput");
const products = document.querySelectorAll("#productList li");
const noResults = document.getElementById("noResults");

searchInput.addEventListener("input", function() {

    const searchText = searchInput.value.toLowerCase();
    let found = false;

    products.forEach(function(product) {

        const productName = product.textContent.toLowerCase();

        if (productName.includes(searchText)) {
            product.style.display = "block";
            found = true;
        } else {
            product.style.display = "none";
        }

    });

    noResults.hidden = found;
});
