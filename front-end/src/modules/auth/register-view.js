import { showToast } from "../../utils/notification.js";
import CONFIG from '../config.js';

// PASSWORD & CONFIRM PASSWORD TOGGLE
function setupPasswordToggle(toggleId, inputId, iconId) {
    const toggle = document.getElementById(toggleId);
    const input = document.getElementById(inputId);
    const icon = document.getElementById(iconId);

    input.addEventListener("input", () => {
        toggle.classList.toggle("visible", input.value.length > 0);
    });

    toggle.addEventListener("click", () => {
        const type = input.type === "password" ? "text" : "password";
        input.type = type;

        icon.innerHTML =
            type === "text"
                ? '<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line>'
                : '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle>';
    });
}

// Hubungkan ID toggle + input + icon
setupPasswordToggle("togglePassword1", "password", "eyeIcon1");
setupPasswordToggle("togglePassword2", "confirmPassword", "eyeIcon2");

// REGISTER FORM HANDLER
const registerForm = document.getElementById("registerForm");
const registerBtn = document.getElementById("registerBtn");

registerForm.addEventListener("submit", async function (e) {
    e.preventDefault();

    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    const confirmPassword =
        document.getElementById("confirmPassword").value;

    // VALIDASI PASSWORD 
    if (password !== confirmPassword) {
        showToast("Password dan konfirmasi password tidak cocok!");
        return;
    }

    registerBtn.textContent = "Memproses...";
    registerBtn.disabled = true;

    try {
        const response = await fetch(
            `${CONFIG.API_BASE}/auth/register`,
            {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name, email, password }),
            }
        );

        const data = await response.json();

        if (!response.ok) {
            showToast("Registrasi gagal: " + (data.error || data.message));
        } else {
            showToast("Registrasi berhasil! Silakan login.");
            setTimeout(() => {
                window.location.href = "login.html";
            }, 1000);
        }
    } catch (err) {
        showToast("Terjadi kesalahan koneksi!");
        console.error(err);
    }


    // Reset button state
    registerBtn.textContent = "Daftar";
    registerBtn.disabled = false;
});

// INPUT FOCUS ANIMATION
const inputs = document.querySelectorAll("input");
inputs.forEach((input) => {
    input.addEventListener("focus", function () {
        this.parentElement.style.transform = "scale(1.02)";
    });

    input.addEventListener("blur", function () {
        this.parentElement.style.transform = "scale(1)";
    });
});