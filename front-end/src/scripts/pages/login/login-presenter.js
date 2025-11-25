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
    const response = await fetch("http://localhost:3000/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    const data = await response.json();

    if (!response.ok) {
      // Jika password salah / user tidak ditemukan
      alert("Login gagal: " + (data.error || "Terjadi kesalahan"));
    } else {
      // JIKA SUKSES

      // Menyimpan Token (Kunci masuk)
      localStorage.setItem("token", data.token);

      // Menyimpan Data User (Agar dashboard bisa menyapa nama user)
      // Mengubah objek user menjadi string biar bisa masuk localStorage
      localStorage.setItem("user", JSON.stringify(data.user));

      alert("Login berhasil! Selamat datang, " + data.user.name);

      // Pindah ke Dashboard
      window.location.href = "dashboard.html";
    }
  } catch (err) {
    alert("Gagal terhubung ke Server Backend (Pastikan server nyala!)");
    console.error(err);
  }

  // Mengembalikan tombol seperti semula
  loginBtn.textContent = "Masuk";
  loginBtn.disabled = false;
});
