// Dashboard Presenter
// Seluruh logic dashboard (integrasi backend + manipulasi UI) dikerjakan di file ini

const API_BASE_URL = "http://localhost:3000/api";

function getToken() {
  return localStorage.getItem("token");
}

function getUserFromStorage() {
  const raw = localStorage.getItem("user");
  return raw ? JSON.parse(raw) : null;
}

async function fetchUserDashboard() {
  const token = getToken();

  if (!token) {
    throw new Error("Token tidak ditemukan, silakan login kembali.");
  }

  const res = await fetch(`${API_BASE_URL}/user/dashboard`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || "Gagal mengambil data dashboard");
  }

  return res.json();
}

// Fungsi Tampilan Radar Chart berdasarkan Akun Dataset
function updateUserHeader(user) {
  const el = document.getElementById("user-info");
  if (!el) return;

  const displayName = user?.name || user?.full_name || "Student";
  const email = user?.email || "-";
  el.setAttribute("alt", displayName);
  el.setAttribute("title", `${displayName} (${email})`);
}

function buildRadarChart(radarValues) {
  const canvas = document.getElementById("skillChart");
  if (!canvas || !window.Chart) {
    console.error("❌ Canvas atau Chart.js tidak ditemukan!");
    return null;
  }

  const ctx = canvas.getContext("2d");
  const startData = new Array(6).fill(0);

  console.log("📊 Membuat Radar Chart dengan nilai:", radarValues);

  const chart = new Chart(ctx, {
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
        customCanvasBackgroundColor: { color: "white" },
      },
      animation: {
        duration: 1500,
        easing: "easeOutQuart",
      },
    },
    plugins: [
      {
        id: "customCanvasBackgroundColor",
        beforeDraw: (chartInstance, args, options) => {
          const { ctx: c } = chartInstance;
          c.save();
          c.globalCompositeOperation = "destination-over";
          c.fillStyle = options.color || "#ffffff";
          c.fillRect(0, 0, chartInstance.width, chartInstance.height);
          c.restore();
        },
      },
    ],
  });

  setTimeout(() => {
    console.log("🔄 Update chart dengan nilai:", radarValues);
    chart.data.datasets[0].data = radarValues;
    chart.update();
  }, 500);

  window.downloadChart = function downloadChart() {
    const link = document.createElement("a");
    link.download = "statistik-skill.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  return chart;
}

// Fungsi Scroll Reveal Animation
function setupScrollReveal() {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("active");
          observer.unobserve(entry.target);
          setTimeout(() => {
            entry.target.classList.remove(
              "reveal-delay-1",
              "reveal-delay-2",
              "reveal-delay-3"
            );
            entry.target.style.transitionDelay = "0s";
          }, 1000);
        }
      });
    },
    { threshold: 0.15 }
  );

  document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));
}

// Fungsi Progress Bar berdasarkan Akun Dataset
function updateProgressBar(progressRow) {
  console.log("🚀 updateProgressBar dipanggil");

  const bar = document.querySelectorAll(".progress-fill");
  const container = document.querySelectorAll(".progress-container");
  if (!bar || !container || !progressRow) return;

  if (bar.length === 0) return;

  const total = Number(progressRow.active_tutorials) || 0;
  const completed = Number(progressRow.completed_tutorials) || 0;

  console.log(`📊 Data Progress: ${completed} selesai dari ${total} total`);

  let percent = 0;
  if (total > 0) {
    percent = Math.round((completed / total) * 100);
    if (percent > 100) percent = 100;
  }

  container.forEach(container => {
    container.setAttribute("aria-valuenow", String(percent));
    container.setAttribute("aria-valuemin", "0");
    container.setAttribute("aria-valuemax", "100");
  });

  setTimeout(() => {
    bar.forEach(bar => {
      bar.style.width = `${percent}%`;
    });
  }, 500);
}

// Fungsi Jadwal Belajar
function setupScheduleNotification() {
  const scheduleList = document.querySelector(".schedule-list");
  if (!scheduleList) return;

  let infoEl = document.querySelector(".schedule-info");
  if (!infoEl) {
    infoEl = document.createElement("div");
    infoEl.className = "schedule-info";
    infoEl.style.marginTop = "12px";
    infoEl.style.fontSize = "0.8rem";
    infoEl.style.color = "#555";
    scheduleList.parentElement.appendChild(infoEl);
  }

  const updateInfo = () => {
    const activeDays = [];
    scheduleList
      .querySelectorAll(".schedule-item")
      .forEach((item) => {
        const label = item.querySelector("span");
        const checkbox = item.querySelector('input[type="checkbox"]');
        if (checkbox && checkbox.checked && label) {
          activeDays.push(label.textContent.trim());
        }
      });

    if (activeDays.length === 0) {
      infoEl.textContent =
        "Tidak ada hari belajar yang diaktifkan. Aktifkan switch untuk menerima notifikasi pengingat belajar.";
    } else {
      infoEl.textContent = `Notifikasi belajar aktif untuk: ${activeDays.join(
        ", "
      )}. Web akan mengingatkanmu di hari-hari tersebut.`;
    }
  };

  scheduleList
    .querySelectorAll('input[type="checkbox"]')
    .forEach((checkbox) => {
      checkbox.addEventListener("change", () => {
        if (checkbox.checked) {
          alert("Jadwal belajar hari ini diaktifkan. Jangan lupa belajar ya!");
        }
        updateInfo();
      });
    });

  updateInfo();

  const toggles = scheduleList.querySelectorAll('input[type="checkbox"]');

  toggles.forEach(t => t.checked = false);
  updateInfo();

  toggles.forEach((toggle, index) => {

    if (index < 6) {
      setTimeout(() => {
        toggle.checked = true;
        updateInfo();
      }, 1000 + (index * 200));
    }
  });
}

// Fungsi Rekomendasi Belajar
function updateRecommendation(progressRow) {
  const section = document.querySelector(".section-rekomendasi");
  if (!section || !progressRow) return;

  const examScore = progressRow.exam_score ?? 0;
  const submissionRating = progressRow.submission_rating ?? 0;

  const targetGood = examScore >= 80 && submissionRating >= 4;

  const title = section.querySelector("h3");
  const list = section.querySelector("ul");

  if (!title || !list) return;

  if (targetGood) {
    title.textContent = "Status Belajar";
    list.innerHTML =
      '<li>Selamat! Semua target belajar kamu sudah tercapai 🎉</li>' +
      "<li>Tidak ada rekomendasi tambahan, kamu bisa mempertahankan ritme belajar saat ini.</li>";
  } else {
    title.textContent = "Rekomendasi Belajar";
    const courseName = progressRow.course_name || "Kelas Rekomendasi Dicoding";
    const courseLink =
      "https://www.dicoding.com/academies/list";

    list.innerHTML =
      `<li>Fokus menyelesaikan kelas: <b>${courseName}</b></li>` +
      "<li>Tingkatkan kualitas submission dan latihan kuis.</li>" +
      `<li><a href="${courseLink}" target="_blank" style="color:#4A90E2;">Lihat course rekomendasi di Dicoding</a></li>`;
  }
}

// Fungsi Riwayat Perkembangan
function updateHistoryCards(progressRow) {
  if (!progressRow) return;

  const cards = document.querySelectorAll(".cards-list .stat-card");
  if (cards.length < 3) return;

  const examScore = progressRow.exam_score ?? 0;
  const submissionRating = progressRow.submission_rating ?? 0;
  const total = progressRow.active_tutorials || 0;
  const completed = progressRow.completed_tutorials || 0;
  const completionPercent =
    total > 0 ? Math.round((completed / total) * 100) : 0;

  const theoryCard = cards[0];
  const submissionCard = cards[1];
  const assessmentCard = cards[2];

  theoryCard.querySelector("h3").textContent = "Teori";
  theoryCard.querySelector("p").textContent =
    total > 0
      ? `Kamu telah menyelesaikan sekitar ${completionPercent}% materi teori dari total ${total} tutorial.`
      : "Data teori belum tersedia untuk akun ini.";

  submissionCard.querySelector("h3").textContent = "Submission";
  if (submissionRating) {
    submissionCard.querySelector(
      "p"
    ).textContent = `Rata-rata nilai submission kamu adalah ${submissionRating}/5. Pertahankan dan terus perbaiki kualitas kode.`;
  } else {
    submissionCard.querySelector(
      "p"
    ).textContent = "Belum ada data penilaian submission yang tercatat.";
  }

  assessmentCard.querySelector("h3").textContent = "Assessment";
  if (examScore) {
    assessmentCard.querySelector(
      "p"
    ).textContent = `Skor ujian akhir kamu adalah ${examScore}.`;
  } else {
    assessmentCard.querySelector(
      "p"
    ).textContent = "Belum ada data ujian akhir yang tercatat.";
  }
}

// Fungsi Feedback berdasarkan hasil dari Riwayat Perkembangan
function updateFeedback(progressRow) {
  const article = document.querySelector(".feedback-article");
  if (!article) return;

  const p = article.querySelector("p");
  if (!p || !progressRow) return;

  const examScore = progressRow.exam_score ?? 0;
  const submissionRating = progressRow.submission_rating ?? 0;
  const total = progressRow.active_tutorials || 0;
  const completed = progressRow.completed_tutorials || 0;
  const completionPercent =
    total > 0 ? Math.round((completed / total) * 100) : 0;

  if (examScore >= 80 && submissionRating >= 4 && completionPercent >= 80) {
    p.textContent =
      "Keren! Kamu berhasil mencapai hampir semua target belajar. Pertahankan ritme dan mulai eksplor materi lanjutan.";
  } else if (examScore >= 60 || submissionRating >= 3) {
    p.textContent =
      "Progresmu sudah cukup baik, tapi masih ada ruang untuk perbaikan. Fokus menyelesaikan materi yang tersisa dan perbaiki submission-mu.";
  } else {
    p.textContent =
      "Belajarmu baru mulai. Cobalah menyelesaikan lebih banyak modul teori dan latihan kecil setiap hari. Konsistensi adalah kunci.";
  }
}

// Fungsi Progress Bar dan Radar Chart
function mapProgressToRadar(progressRow) {
  if (!progressRow) {
    console.warn("⚠️ mapProgressToRadar: progressRow is null/undefined");
    return [0, 0, 0, 0, 0, 0];
  }

  // Ambil nilai langsung dari dataset SkillRadarDB.sql
  const total = Number(progressRow.active_tutorials) || 0;
  const completed = Number(progressRow.completed_tutorials) || 0;
  const completionPercent =
    total > 0 ? Math.round((completed / total) * 100) : 0;

  // exam_score dari dataset (0-100 atau NULL)
  const examScore = progressRow.exam_score != null ? Number(progressRow.exam_score) : 0;

  // submission_rating dari dataset (1-5 atau NULL), convert ke 0-100
  const submissionRating = progressRow.submission_rating != null ? Number(progressRow.submission_rating) : 0;
  const submissionScore = submissionRating > 0 ? Math.round((submissionRating / 5) * 100) : 0;

  // is_graduated: bonus jika sudah lulus
  const isGraduated = progressRow.is_graduated === true || progressRow.is_graduated === 'true';
  const graduationBonus = isGraduated ? 10 : 0;

  console.log("🔢 Mapping Progress to Radar:");
  console.log("   - Total Tutorials:", total);
  console.log("   - Completed:", completed);
  console.log("   - Completion %:", completionPercent);
  console.log("   - Exam Score:", examScore);
  console.log("   - Submission Rating:", submissionRating, "→ Score:", submissionScore);
  console.log("   - Is Graduated:", isGraduated, "→ Bonus:", graduationBonus);

  // Mapping skill berdasarkan nilai dataset yang sebenarnya:

  // HTML: berdasarkan completion percentage (frontend skill)
  const htmlSkill = Math.min(completionPercent + graduationBonus, 100);

  // UI/UX: kombinasi completion dan submission (karena UI/UX dinilai dari submission)
  const uiuxSkill = Math.min(
    Math.round(completionPercent * 0.6 + submissionScore * 0.4) + graduationBonus,
    100
  );

  // Database: berdasarkan exam_score (ujian biasanya menguji pemahaman database)
  const dbSkill = Math.min(examScore + graduationBonus, 100);

  // Version Control: berdasarkan completion (karena biasanya dipelajari di course)
  const vcsSkill = Math.min(completionPercent + graduationBonus, 100);

  // Programming: kombinasi completion dan exam (skill programming diuji di ujian)
  const progSkill = Math.min(
    Math.round(completionPercent * 0.4 + examScore * 0.6) + graduationBonus,
    100
  );

  // Backend: kombinasi submission dan exam (backend skill dinilai dari submission & ujian)
  const backendSkill = Math.min(
    Math.round(submissionScore * 0.5 + examScore * 0.5) + graduationBonus,
    100
  );

  return [
    htmlSkill,
    uiuxSkill,
    dbSkill,
    vcsSkill,
    progSkill,
    backendSkill,
  ];
}

// Simpan chart instance global agar bisa di-update
let globalChartInstance = null;

export async function initDashboard() {
  const storedUser = getUserFromStorage();
  if (!storedUser) {
    window.location.href = "login.html";
    return;
  }

  updateUserHeader(storedUser);
  setupScrollReveal();
  setupScheduleNotification();

  try {
    // Mengambil dataset dari database untuk penyesuaian dashboard
    const dashboardData = await fetchUserDashboard();

    const { user, progress } = dashboardData;

    if (user) {
      updateUserHeader(user);
    }

    const progressRow = Array.isArray(progress) && progress.length > 0 ? progress[0] : null;

    const userPathFromDB = user?.learning_path || (progressRow ? progressRow.course_name : "") || "";

    //Fungsi auto-select dropdow learning path
    const dropdown = document.getElementById('roleDropdown');

    const pathLower = userPathFromDB ? userPathFromDB.toLowerCase() : "";

    // Logika pendeteksi kata kunci
    console.log("🔍 Menganalisa Keyword pada:", pathLower);

    let targetValue = "";

    if (pathLower.includes("machine") || pathLower.includes("ai") || pathLower.includes("deep")) {
      targetValue = "deep";
    }
    else if (pathLower.includes("data") || pathLower.includes("machine") || pathLower.includes("python") || pathLower.includes("analisis")) {
      targetValue = "data";
    }
    else if (pathLower.includes("android") || pathLower.includes("mobile") || pathLower.includes("solid") || pathLower.includes("kotlin")) {
      targetValue = "android";
    }
    else if (pathLower.includes("back-end") || pathLower.includes("javascript") || pathLower.includes("python") || pathLower.includes("aws")) {
      targetValue = "back-end";
    }
    else if (pathLower.includes("devops") || pathLower.includes("jaringan") || pathLower.includes("arsitektur") || pathLower.includes("sysadmin") || pathLower.includes("ci") || pathLower.includes("micro")) {
      targetValue = "devops";
    }
    else if (pathLower.includes("front-end") || pathLower.includes("front") || pathLower.includes("web") || pathLower.includes("javascript")) {
      targetValue = "front-end";
    }
    else if (pathLower.includes("machine") || pathLower.includes("ai") || pathLower.includes("deep")) {
      targetValue = "gen";
    }
    else if (pathLower.includes("google") || pathLower.includes("javascript") || pathLower.includes("cloud")) {
      targetValue = "google";
    }
    else if (pathLower.includes("ios") || pathLower.includes("iphone") || pathLower.includes("apple") || pathLower.includes("solid") || pathLower.includes("swift")) {
      targetValue = "ios";
    }
    else if (pathLower.includes("python") || pathLower.includes("ai") || pathLower.includes("deep") || pathLower.includes("machine")) {
      targetValue = "mlops";
    }
    else if (pathLower.includes("flutter") || pathLower.includes("solid") || pathLower.includes("dart")) {
      targetValue = "multi";
    }
    else if (pathLower.includes("react") || pathLower.includes("javascript") || pathLower.includes("web")) {
      targetValue = "react";
    }

    if (targetValue) {
      console.log("🎯 Keyword ditemukan! Target Value:", targetValue);

      // Mengambil semua value yang tersedia di dropdown HTML
      const availableOptions = Array.from(dropdown.options).map(o => o.value);

      // Cek apakah HTML punya opsi tersebut?
      if (availableOptions.includes(targetValue)) {
        dropdown.value = targetValue;
        console.log("✅ SUKSES: Dropdown otomatis memilih", targetValue);

        // Trigger change event agar chart ikut berubah (jika ada listener)
        dropdown.dispatchEvent(new Event('change'));
      } else {
        console.error(`❌ GAGAL: Logika mendeteksi '${targetValue}', tapi di HTML tidak ada <option value="${targetValue}">.`);
        console.log("📋 Opsi HTML yang tersedia:", availableOptions);
      }
    } else {
      console.warn("⚠️ Tidak ada keyword yang cocok dengan learning path user.");
    }

    // Logika progress bar dan chart radar jika akun dataset tidak valid (menjadi default)
    if (!progressRow) {
      console.warn("⚠️ Tidak ada data progress ditemukan, menggunakan nilai default");
      const defaultRadar = [0, 0, 0, 0, 0, 0];
      globalChartInstance = buildRadarChart(defaultRadar);
      return;
    }

    const radarValues = mapProgressToRadar(progressRow);
    console.log("🎯 Radar Values yang dihitung:", radarValues);
    console.log("   - Nilai akhir radar:", radarValues.join(", "));

    if (globalChartInstance) {
      globalChartInstance.destroy();
    }
    globalChartInstance = buildRadarChart(radarValues);

    updateProgressBar(progressRow);
    updateRecommendation(progressRow);
    updateHistoryCards(progressRow);
    updateFeedback(progressRow);
  } catch (err) {
    console.error("❌ Error saat memuat dashboard:", err);
    alert(err.message || "Terjadi kesalahan saat memuat dashboard");
    if (globalChartInstance) {
      globalChartInstance.destroy();
    }
    const defaultRadar = [50, 50, 50, 50, 50, 50];
    globalChartInstance = buildRadarChart(defaultRadar);
  }

  // Menambahkan fungsi helper ini agar dropdown manual bisa jalan
  function updateChartData(newValues) {
    if (globalChartInstance) {
      globalChartInstance.data.datasets[0].data = newValues;
      globalChartInstance.update();
    }
  }

  const dropdown = document.getElementById('roleDropdown');

  const otherPaths = {
    "web": [90, 80, 70, 85, 90, 95],
    "ios": [50, 85, 60, 70, 95, 60]
  };

  dropdown.addEventListener('change', function () {
    const selected = this.value;
    if (otherPaths[selected]) {
      updateChartData(otherPaths[selected]);
    } else {
      fetchUserDashboard();
    }
  });

  // Fungsi dropdown
  function setupCustomDropdown() {
    const trigger = document.getElementById('customTrigger');
    const optionsMenu = document.getElementById('customOptions');
    const options = optionsMenu.querySelectorAll('li');
    const selectedText = document.getElementById('selectedText');
    const realSelect = document.getElementById('roleDropdown');

    // Toggle Menu saat diklik
    trigger.addEventListener('click', (e) => {
      e.stopPropagation(); // Mencegah event bubbling
      optionsMenu.classList.toggle('show');
      trigger.classList.toggle('active');
    });

    // Logika saat Opsi dipilih
    options.forEach(option => {
      option.addEventListener('click', () => {
        // Ambil value dari item yang diklik
        const value = option.getAttribute('data-value');
        const text = option.textContent.trim();

        // Update UI Kustom
        selectedText.textContent = text;
        optionsMenu.classList.remove('show'); // Tutup menu
        trigger.classList.remove('active');

        // Reset warna terpilih
        options.forEach(opt => opt.classList.remove('selected'));
        option.classList.add('selected');

        // Ini agar logika Chart Anda mendeteksi perubahan
        realSelect.value = value;

        // Agar listener chart Anda ("dropdown.addEventListener('change', ...)") bereaksi
        realSelect.dispatchEvent(new Event('change'));
      });
    });

    // Menutup menu jika klik di luar area
    document.addEventListener('click', (e) => {
      if (!trigger.contains(e.target) && !optionsMenu.contains(e.target)) {
        optionsMenu.classList.remove('show');
        trigger.classList.remove('active');
      }
    });

    // Jika backend sudah memilihkan value otomatis, update UI kustomnya juga
    setTimeout(() => {
      const currentVal = realSelect.value;
      const matchingOption = optionsMenu.querySelector(`li[data-value="${currentVal}"]`);
      if (matchingOption) {
        selectedText.textContent = matchingOption.textContent.trim();
        matchingOption.classList.add('selected');
      }
    }, 50);
  }

  setupCustomDropdown();
}

