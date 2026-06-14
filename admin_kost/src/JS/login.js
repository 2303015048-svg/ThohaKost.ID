document.addEventListener("DOMContentLoaded", () => {
    const loginForm = document.getElementById("loginForm");
    const btnGuest = document.getElementById("btnGuest");
    const usernameInput = document.getElementById("username");
    const passwordInput = document.getElementById("password");

    // Create and append an error message container dynamically
    const errorDiv = document.createElement("div");
    errorDiv.className = "error-message";
    errorDiv.style.color = "#ff4d4d";
    errorDiv.style.fontSize = "0.9rem";
    errorDiv.style.fontWeight = "600";
    errorDiv.style.marginTop = "10px";
    errorDiv.style.display = "none";
    errorDiv.style.textAlign = "center";
    loginForm.appendChild(errorDiv);

    // Form Submit Event (Admin Login)
    loginForm.addEventListener("submit", (e) => {
        e.preventDefault();
        
        const username = usernameInput.value.trim();
        const password = passwordInput.value;

        // Reset error message
        errorDiv.style.display = "none";
        errorDiv.textContent = "";

        // Simulated validation
        const user = KostDB.authenticate(username, password);
        if (user) {
            // Save admin session in localStorage
            localStorage.setItem("userRole", user.role);
            localStorage.setItem("userName", user.name);
            
            // Show feedback
            const submitBtn = loginForm.querySelector(".btn-login");
            submitBtn.textContent = "Menghubungkan...";
            submitBtn.disabled = true;

            setTimeout(() => {
                window.location.href = "../../index.html";
            }, 1000);
        } else {
            // Show error message
            errorDiv.textContent = "Username atau password salah!";
            errorDiv.style.display = "block";
            
            // Add a small shake animation to the form on error
            loginForm.classList.add("shake");
            setTimeout(() => {
                loginForm.classList.remove("shake");
            }, 500);
        }
    });

    // Guest Button Event
    if (btnGuest) {
        btnGuest.addEventListener("click", () => {
            // Save guest session in localStorage
            localStorage.setItem("userRole", "guest");
            localStorage.setItem("userName", "Pengunjung");

            btnGuest.textContent = "Masuk...";
            btnGuest.disabled = true;

            setTimeout(() => {
                window.location.href = "../../index.html";
            }, 800);
        });
    }
});
