
let quantity = 1;

const display = document.getElementById("quantity");
const plus = document.getElementById("plus");
const minus = document.getElementById("minus");

plus.addEventListener("click", function() {
    quantity++;
    display.textContent = quantity;
});

minus.addEventListener("click", function() {
    if (quantity > 1) {
        quantity--;
        display.textContent = quantity;
    }
});
