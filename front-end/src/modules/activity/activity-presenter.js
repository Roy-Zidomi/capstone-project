// Activity Presenter
// Logic untuk halaman Aktivitas Belajar

const API_BASE_URL = "http://localhost:3000/api";

function getToken() {
  return localStorage.getItem("token");
}

function getUserFromStorage() {
  const raw = localStorage.getItem("user");
  return raw ? JSON.parse(raw) : null;
}

async function fetchUserActivities() {
  const token = getToken();
  if (!token) {
    throw new Error("Token tidak ditemukan, silakan login kembali.");
  }

  const res = await fetch(`${API_BASE_URL}/user/activities`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || "Gagal mengambil data aktivitas");
  }

  return res.json();
}

function updateUserHeader(user) {
  const el = document.getElementById("user-info");
  if (!el) return;

  const displayName = user?.name || user?.full_name || "Student";
  const email = user?.email || "-";
  el.setAttribute("alt", displayName);
  el.setAttribute("title", `${displayName} (${email})`);
}

function formatDate(dateString) {
  if (!dateString) return "-";
  const date = new Date(dateString);
  return date.toLocaleDateString("id-ID", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function calculateProgress(completed, total) {
  if (!total || total === 0) return 0;
  return Math.round((completed / total) * 100);
}

function getStatusBadge(isGraduated, completionPercent) {
  if (isGraduated) {
    return '<span style="background: #6bcb77; color: white; padding: 6px 14px; border-radius: 12px; font-size: 0.85rem; font-weight: 600; white-space: nowrap; display: inline-block; flex-shrink: 0;">✅ Lulus</span>';
  } else if (completionPercent >= 80) {
    return '<span style="background: #4a90e2; color: white; padding: 6px 14px; border-radius: 12px; font-size: 0.85rem; font-weight: 600; white-space: nowrap; display: inline-block; flex-shrink: 0;">🔄 Hampir Selesai</span>';
  } else if (completionPercent >= 50) {
    return '<span style="background: #ffa500; color: white; padding: 6px 14px; border-radius: 12px; font-size: 0.85rem; font-weight: 600; white-space: nowrap; display: inline-block; flex-shrink: 0;">📚 Sedang Berjalan</span>';
  } else {
    return '<span style="background: #ff6b6b; color: white; padding: 6px 14px; border-radius: 12px; font-size: 0.85rem; font-weight: 600; white-space: nowrap; display: inline-block; flex-shrink: 0;">🆕 Baru Mulai</span>';
  }
}

function renderActivityCard(activity, index) {
  const progressPercent = calculateProgress(
    activity.completed_tutorials,
    activity.active_tutorials
  );
  const statusBadge = getStatusBadge(activity.is_graduated, progressPercent);

  return `
    <article class="stat-card" style="
      background: white;
      border-radius: 16px;
      padding: 25px;
      margin-bottom: 20px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
      transition: transform 0.3s ease, box-shadow 0.3s ease;
    " onmouseover="this.style.transform='translateY(-5px)'; this.style.boxShadow='0 8px 20px rgba(0, 0, 0, 0.1)'"
       onmouseout="this.style.transform='translateY(0)'; this.style.boxShadow='0 4px 12px rgba(0, 0, 0, 0.05)'">
      
           <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; margin-bottom: 15px; flex-wrap: wrap;">
        <div style="flex: 1; min-width: 0;">
          <h3 style="font-size: 1.2rem; font-weight: 700; margin-bottom: 8px; color: var(--text-main); word-wrap: break-word; overflow-wrap: break-word; line-height: 1.4;">
            ${activity.course_name || "Course Tidak Diketahui"}
          </h3>
          <p style="font-size: 0.9rem; color: var(--text-muted); margin-bottom: 10px; word-wrap: break-word; overflow-wrap: break-word;">
            ${activity.email || ""}
          </p>
        </div>
        <div style="flex-shrink: 0; align-self: flex-start;">
          ${statusBadge}
        </div>
      </div>

      <div style="margin-bottom: 15px;">
        <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
          <span style="font-size: 0.9rem; color: var(--text-muted);">Progress Belajar</span>
          <span style="font-size: 0.9rem; font-weight: 600; color: var(--primary-blue);">${progressPercent}%</span>
        </div>
        <div class="progress-container" style="
          background-color: #eee;
          height: 10px;
          border-radius: 5px;
          width: 100%;
          overflow: hidden;
        ">
          <div class="progress-fill" style="
            height: 100%;
            background-color: var(--primary-blue);
            width: ${progressPercent}%;
            border-radius: 5px;
            transition: width 1s ease;
          "></div>
        </div>
      </div>

      <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 15px; margin-top: 20px;">
        <div style="
          background: #f8f9fa;
          padding: 15px;
          border-radius: 12px;
        ">
          <div style="font-size: 0.85rem; color: var(--text-muted); margin-bottom: 5px;">Tutorial Selesai</div>
          <div style="font-size: 1.5rem; font-weight: 700; color: var(--primary-blue);">
            ${activity.completed_tutorials || 0}
            <span style="font-size: 0.9rem; font-weight: 400; color: var(--text-muted);">
              / ${activity.active_tutorials || 0}
            </span>
          </div>
        </div>

        <div style="
          background: #f8f9fa;
          padding: 15px;
          border-radius: 12px;
        ">
          <div style="font-size: 0.85rem; color: var(--text-muted); margin-bottom: 5px;">Nilai Ujian</div>
          <div style="font-size: 1.5rem; font-weight: 700; color: ${activity.exam_score ? (activity.exam_score >= 80 ? '#6bcb77' : activity.exam_score >= 60 ? '#ffa500' : '#ff6b6b') : 'var(--text-muted)'};">
            ${activity.exam_score != null ? activity.exam_score : "-"}
            ${activity.exam_score != null ? "/ 100" : ""}
          </div>
        </div>
      </div>

      ${activity.submission_rating ? `
        <div style="margin-top: 15px; padding: 12px; background: #fff4e5; border-radius: 8px; border-left: 4px solid #ffa500;">
          <div style="font-size: 0.9rem; color: var(--text-muted); margin-bottom: 5px;">Rating Submission</div>
          <div style="font-size: 1.1rem; font-weight: 600; color: #ffa500;">
            ${"⭐".repeat(activity.submission_rating)} ${activity.submission_rating}/5
          </div>
        </div>
      ` : ""}

    </article>
  `;
}

function renderHistory(activities) {
  if (!activities || activities.length === 0) {
    return `
      <div style="text-align: center; padding: 40px; color: var(--text-muted);">
        <p>Belum ada riwayat perkembangan</p>
      </div>
    `;
  }

  // Ambil 3 aktivitas terbaru untuk history
  const recentActivities = activities.slice(0, 3);

  return `
    <ul class="cards-list" style="grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));">
      ${recentActivities.map((activity, index) => {
        const progressPercent = calculateProgress(
          activity.completed_tutorials,
          activity.active_tutorials
        );
        
        let cardClass = "bg-black";
        let cardTitle = "Teori";
        let cardIcon = "◯◯◯";
        let cardDesc = `${activity.course_name || "Course"}`;

        if (index === 0) {
          cardClass = "bg-black";
          cardTitle = "Teori";
          cardIcon = progressPercent >= 80 ? "◯◯◯" : progressPercent >= 50 ? "◯◯" : "◯";
        } else if (index === 1) {
          cardClass = "bg-red";
          cardTitle = "Submission";
          cardIcon = activity.submission_rating 
            ? "⭐".repeat(activity.submission_rating) + "◯".repeat(5 - activity.submission_rating)
            : "◇◯□";
        } else {
          cardClass = "bg-green";
          cardTitle = "Assessment";
          cardIcon = activity.exam_score 
            ? activity.exam_score >= 80 ? "/_" : activity.exam_score >= 60 ? "/" : "_"
            : "/_";
        }

        return `
          <li>
            <article class="stat-card ${cardClass} reveal reveal-delay-${index + 1}">
              <h3 style="margin:0 0 5px 0; font-size:1rem;">${cardTitle}</h3><br />
              <div style="font-size:2rem; opacity:0.5;" aria-hidden="true">${cardIcon}</div><br />
              <div>
                <p style="font-size:0.8rem; opacity:0.8;">${cardDesc}</p>
                ${activity.exam_score != null ? `<p style="font-size:0.8rem; opacity:0.8; margin-top:5px;">Nilai: ${activity.exam_score}/100</p>` : ""}
              </div>
            </article>
          </li>
        `;
      }).join("")}
    </ul>
  `;
}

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

// Variabel global untuk menyimpan interval ID
let refreshIntervalId = null;
let isRefreshing = false;

async function loadActivities(showLoading = true) {
  const loadingEl = document.getElementById("loading-state");
  const emptyEl = document.getElementById("empty-state");
  const activityListEl = document.getElementById("activity-list");
  const historyEl = document.getElementById("history-content");
  const refreshIndicator = document.getElementById("refresh-indicator");

  if (showLoading && !isRefreshing) {
    loadingEl.style.display = "block";
    emptyEl.style.display = "none";
    activityListEl.style.display = "none";
  }

  if (isRefreshing && refreshIndicator) {
    refreshIndicator.style.display = "inline-block";
  }

  try {
    const data = await fetchUserActivities();
    const { user, activities } = data;

    if (user) {
      updateUserHeader(user);
    }

    if (showLoading && !isRefreshing) {
      loadingEl.style.display = "none";
    }

    if (refreshIndicator) {
      refreshIndicator.style.display = "none";
    }

    if (!activities || activities.length === 0) {
      emptyEl.style.display = "block";
      activityListEl.style.display = "none";
      historyEl.innerHTML = `
        <div style="text-align: center; padding: 40px; color: var(--text-muted);">
          <p>Belum ada riwayat perkembangan</p>
        </div>
      `;
      return;
    }

    emptyEl.style.display = "none";
    activityListEl.style.display = "block";

    // Render activity cards
    activityListEl.innerHTML = activities
      .map((activity, index) => renderActivityCard(activity, index))
      .join("");

    // Render history
    historyEl.innerHTML = renderHistory(activities);

    // Animate progress bars
    setTimeout(() => {
      document.querySelectorAll(".progress-fill").forEach((bar) => {
        const width = bar.style.width;
        bar.style.width = "0%";
        setTimeout(() => {
          bar.style.width = width;
        }, 100);
      });
    }, 300);

    setupScrollReveal();

    // Log update time
    const updateTimeEl = document.getElementById("last-update-time");
    if (updateTimeEl) {
      const now = new Date();
      updateTimeEl.textContent = `Terakhir diperbarui: ${now.toLocaleTimeString("id-ID")}`;
    }

  } catch (err) {
    console.error("Error loading activities:", err);
    if (showLoading && !isRefreshing) {
      loadingEl.style.display = "none";
      emptyEl.style.display = "block";
      emptyEl.innerHTML = `
        <div style="text-align: center; padding: 60px;">
          <div style="font-size: 4rem; margin-bottom: 20px;">❌</div>
          <h3 style="font-size: 1.3rem; margin-bottom: 10px; color: var(--text-main);">Gagal memuat data</h3>
          <p style="color: var(--text-muted);">${err.message || "Terjadi kesalahan saat memuat aktivitas belajar"}</p>
        </div>
      `;
    }
    if (refreshIndicator) {
      refreshIndicator.style.display = "none";
    }
  } finally {
    isRefreshing = false;
  }
}

function setupAutoRefresh() {
  // Hapus interval sebelumnya jika ada
  if (refreshIntervalId) {
    clearInterval(refreshIntervalId);
  }

  // Auto-refresh setiap 30 detik (30000 ms)
  // Bisa diubah sesuai kebutuhan: 30000 = 30 detik, 60000 = 1 menit
  refreshIntervalId = setInterval(() => {
    if (!document.hidden) {
      // Hanya refresh jika tab/window tidak tersembunyi
      console.log("🔄 Auto-refresh aktivitas belajar...");
      isRefreshing = true;
      loadActivities(false); // false = tidak tampilkan loading state
    }
  }, 30000); // 30 detik

  console.log("✅ Auto-refresh diaktifkan (setiap 30 detik)");
}

function setupVisibilityRefresh() {
  // Refresh data saat user kembali ke tab/window
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) {
      console.log("👁️ Tab aktif, refresh data...");
      isRefreshing = true;
      loadActivities(false);
    }
  });
}

function setupManualRefresh() {
  const refreshBtn = document.getElementById("refresh-btn");
  if (refreshBtn) {
    refreshBtn.addEventListener("click", () => {
      console.log("🔄 Manual refresh...");
      isRefreshing = true;
      loadActivities(true);
    });
  }
}

export async function initActivity() {
  const storedUser = getUserFromStorage();
  if (!storedUser) {
    window.location.href = "login.html";
    return;
  }

  updateUserHeader(storedUser);
  setupScrollReveal();

  // Load data pertama kali
  await loadActivities(true);

  // Setup real-time updates
  setupAutoRefresh();
  setupVisibilityRefresh();
  setupManualRefresh();

  // Cleanup saat halaman ditutup
  window.addEventListener("beforeunload", () => {
    if (refreshIntervalId) {
      clearInterval(refreshIntervalId);
    }
  });
}

