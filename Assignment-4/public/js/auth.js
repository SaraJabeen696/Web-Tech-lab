// The JWT is stored in an HttpOnly cookie by the server, not in localStorage.
async function getCurrentUser() {
    try {
        const response = await fetch("/api/auth/me");
        return response.ok ? (await response.json()).user : null;
    } catch {
        return null;
    }
}

async function updateAccountNav() {
    const user = await getCurrentUser();
    if (!user) return;
    document.getElementById("loginLink").hidden = true;
    document.getElementById("registerLink").hidden = true;
    const account = document.getElementById("accountName");
    account.textContent = "Hi, " + user.name;
    account.hidden = false;
    document.getElementById("logoutButton").hidden = false;
}
updateAccountNav();

document.getElementById("logoutButton")?.addEventListener("click", async () => {
    try {
        const response = await fetch("/api/auth/logout", { method: "POST" });
        if (!response.ok) throw new Error();
        location.href = "/";
    } catch {
        alert("Unable to log out. Please try again.");
    }
});

const authForm = document.getElementById("authForm");
if (authForm) {
   
    const checkout = new URLSearchParams(location.search).get("next") === "checkout";
    const suffix = checkout ? "?next=checkout" : "";
    const authSwitch = document.getElementById("authSwitch");
    authSwitch.href += suffix;
    authForm.addEventListener("submit", async event => {
        event.preventDefault();
        const message = document.getElementById("authMessage");
        const button = authForm.querySelector("button");
        const action = authForm.dataset.action;
        button.disabled = true;
        message.textContent = "Please wait...";
        message.className = "";
        try {
            const response = await fetch("/api/auth/" + action, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(Object.fromEntries(new FormData(authForm)))
            });
            const result = await response.json();
            if (!response.ok) throw new Error(result.message);
            message.textContent = result.message;
            message.className = "success-message";
            if (action === "register") {
                authForm.reset();
                setTimeout(() => { location.href = "/login" + suffix; }, 600);
            } else {
                location.href = checkout ? "/html/checkout.html" : "/";
            }
        } catch (error) {
            message.textContent = error.message || "Request failed.";
            message.className = "field-error";
            button.disabled = false;
        }
    });
}
