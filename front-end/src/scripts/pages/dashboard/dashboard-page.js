const user = JSON.parse(localStorage.getItem("user"));
if (!user) {
  window.location.href = "login.html";
}

document.getElementById("user-info").innerText = `Welcome, ${user.full_name} (${user.email})`;

// Data dan Konfigurasi Chart.js dengan Animasi Muncul
document.addEventListener("DOMContentLoaded", function () {
  // Data Asli yang ingin ditampilkan
  const realData = [80, 90, 60, 70, 85, 75];
  // Data Awal (Semua Nol agar mulai dari titik pusat)
  const startData = [0, 0, 0, 0, 0, 0];

  /* KONFIGURASI CHART */
  const ctx = document.getElementById("skillChart").getContext("2d");

  const skillChart = new Chart(ctx, {
    type: "radar",
    data: {
      labels: [
        "HTML",
        "UI/UX",
        "Database",
        "Version Control",
        "Programming",
        "Backend",
      ],
      datasets: [
        {
          label: "Curah Skill",
          data: startData,
          fill: true,
          backgroundColor: "rgba(74, 144, 226, 0.2)",
          borderColor: "rgba(74, 144, 226, 1)",
          borderWidth: 2,
          pointBackgroundColor: "rgba(74, 144, 226, 1)",
          pointBorderColor: "#fff",
          pointHoverBackgroundColor: "#fff",
          pointHoverBorderColor: "rgba(74, 144, 226, 1)",
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        r: {
          beginAtZero: true,
          angleLines: { display: true, color: "#afafaf" },
          grid: { color: "#afafaf" },
          ticks: { display: false, stepSize: 20 },
          suggestedMin: 0,
          suggestedMax: 100,
        },
      },
      plugins: {
        legend: { display: false },
        // Plugin background putih untuk hasil download
        customCanvasBackgroundColor: { color: "white" },
      },
      // Konfigurasi animasi update
      animation: {
        duration: 1500,
        easing: "easeOutQuart",
      },
    },
    plugins: [
      {
        id: "customCanvasBackgroundColor",
        beforeDraw: (chart, args, options) => {
          const { ctx } = chart;
          ctx.save();
          ctx.globalCompositeOperation = "destination-over";
          ctx.fillStyle = options.color || "#ffffff";
          ctx.fillRect(0, 0, chart.width, chart.height);
          ctx.restore();
        },
      },
    ],
  });
  setTimeout(() => {
    skillChart.data.datasets[0].data = realData;
    skillChart.update();
  }, 500);

  /* (Download & Scroll) */
  // Fungsi Download
  window.downloadChart = function () {
    const canvas = document.getElementById("skillChart");
    const link = document.createElement("a");
    link.download = "statistik-skill.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  // Fungsi Scroll Reveal
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          // Mengaktifkan animasi muncul
          entry.target.classList.add("active");

          // STOP Memantau agar ringan
          observer.unobserve(entry.target);
          setTimeout(() => {
            entry.target.classList.remove(
              "reveal-delay-1",
              "reveal-delay-2",
              "reveal-delay-3"
            );
            // Memaksa reset properti transisi ke default CSS (.stat-card)
            entry.target.style.transitionDelay = "0s";
          }, 1000);
        }
      });
    },
    { threshold: 0.15 }
  );

  document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));

  /* ANIMASI PROGRESS BAR */
  // Mengambil elemen bar
  const progressBar = document.querySelector(".progress-fill");

  // Mengambil target lebar dari atribut 'data-width' (yaitu 75%)
  const targetWidth = progressBar.getAttribute("data-width");

  // setTimeout agar ada jeda sedikit saat halaman baru terbuka
  setTimeout(() => {
    progressBar.style.width = targetWidth;
  }, 500);

  /* ANIMASI CHECKBOX BERTAHAP (DOMINO EFFECT) */
  // Mengambil semua checkbox yang ada di dalam list jadwal
  const toggles = document.querySelectorAll(
    '.schedule-list input[type="checkbox"]'
  );

  // Diloop setiap checkbox
  toggles.forEach((toggle, index) => {
    // Index 6 (Minggu) biarkan mati/libur
    if (index < 6) {
      setTimeout(() => {
        toggle.checked = true;

        // Memicu event 'change' jika nanti ada fungsi lain yang memantau
        toggle.dispatchEvent(new Event("change"));
      }, 1000 + index * 200);
    }
  });
});
