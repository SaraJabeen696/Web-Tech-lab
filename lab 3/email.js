
const emailInput = document.getElementById("emailInput");
const message = document.getElementById("message");

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

emailInput.addEventListener("input", function() {

    const email = emailInput.value;

    if (email === "") {
        message.textContent = "";
        message.className = "";
        emailInput.className = "";
    }

    else if (emailPattern.test(email)) {
        message.textContent = "Valid email address";
        message.className = "valid";
        emailInput.className = "valid-border";
    }

    else {
        message.textContent = "Invalid email address";
        message.className = "invalid";
        emailInput.className = "invalid-border";
    }
});
