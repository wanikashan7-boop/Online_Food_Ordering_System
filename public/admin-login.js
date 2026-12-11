
const loginForm = document.getElementById("adminLoginForm");
const message = document.getElementById("message");
const loginButton = document.getElementById("loginButton");

loginForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value;

    message.style.color = "#ff829d";
    message.textContent = "Checking login...";

    loginButton.disabled = true;

    try {
        const response = await fetch("/api/admin/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                username: username,
                password: password
            })
        });

        const responseText = await response.text();

        let result;

        try {
            result = JSON.parse(responseText);
        } catch {
            throw new Error(
                "Server returned HTML instead of JSON. Please check the admin login API route in server.js."
            );
        }

        if (!response.ok) {
            throw new Error(result.message || "Login failed.");
        }

        message.style.color = "#72e6a1";
        message.textContent = "Login successful!";

        window.location.href = "/admin.html";

    } catch (error) {
        message.style.color = "#ff829d";
        message.textContent = error.message;

    } finally {
        loginButton.disabled = false;
    }
});
