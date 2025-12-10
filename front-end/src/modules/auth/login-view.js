// Import notification utility
import { showToast } from '../../utils/notification.js';
import CONFIG from '../config.js';

// Visibilitas Password
const togglePassword = document.getElementById("togglePassword");
const passwordInput = document.getElementById("password");
const eyeIcon = document.getElementById("eyeIcon");

// Tampilkan/sembunyikan ikon berdasarkan input
passwordInput.addEventListener("input", function () {
  if (this.value.length > 0) {
    togglePassword.classList.add("visible");
  } else {
    togglePassword.classList.remove("visible");
  }
});

// Alihkan visibilitas password
togglePassword.addEventListener("click", function () {
  const type = passwordInput.type === "password" ? "text" : "password";
  passwordInput.type = type;

  // Ubah ikon
  if (type === "text") {
    eyeIcon.innerHTML =
      '<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line>';
  } else {
    eyeIcon.innerHTML =
      '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle>';
  }
});

// FORM LOGIN BACKEND
const loginForm = document.getElementById("loginForm");
const loginBtn = document.getElementById("loginBtn");

loginForm.addEventListener("submit", async function (e) {
  e.preventDefault();

  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;

  // Ubah tombol biar user tahu sedang loading
  loginBtn.textContent = "Memproses...";
  loginBtn.disabled = true;

  try {
    // Menyesuaikan URL ini dengan backend
    const response = await fetch(`${CONFIG.API_BASE}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    const data = await response.json();

    if (!response.ok) {
      // Jika password salah / user tidak ditemukan
      showToast("Login gagal: " + (data.error || "Terjadi kesalahan"), "error");
    } else {
      // JIKA SUKSES

      // Menyimpan Token (Kunci masuk)
      localStorage.setItem("token", data.token);

      // Menyimpan Data User (Agar dashboard bisa menyapa nama user)
      // Mengubah objek user menjadi string biar bisa masuk localStorage
      localStorage.setItem("user", JSON.stringify(data.user));

      showToast("Login berhasil! Selamat datang, " + data.user.name, "success");

      // Pindah ke Dashboard setelah 1 detik (biar user sempat lihat notifikasi)
      setTimeout(() => {
        window.location.href = "dashboard.html";
      }, 1000);
    }
  } catch (err) {
    showToast("Gagal terhubung ke Server Backend (Pastikan server nyala!)", "error");
    console.error(err);
  }

  // Mengembalikan tombol seperti semula
  loginBtn.textContent = "Masuk";
  loginBtn.disabled = false;
});
