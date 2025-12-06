// Progress Presenter
// Fetch and display student progress data

import { renderProgressCards } from "./progress-view.js";

const API_BASE_URL = "http://localhost:3000/api";

function getToken() {
    return localStorage.getItem("token");
}

function getUserFromStorage() {
    const raw = localStorage.getItem("user");
    return raw ? JSON.parse(raw) : null;
}

async function fetchMyProgress() {
    const token = getToken();
    console.log("🔑 Mengambil token dari storage:", token);

    if (!token) {
        throw new Error("Token tidak ditemukan, silakan login kembali.");
    }

    const res = await fetch(`${API_BASE_URL}/progress/me`, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });

    if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || "Gagal mengambil data progress");
    }

    return res.json();
}

async function fetchProgressStats() {
    const token = getToken();

    if (!token) {
        throw new Error("Token tidak ditemukan, silakan login kembali.");
    }

    const res = await fetch(`${API_BASE_URL}/progress/stats`, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });

    if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || "Gagal mengambil statistik");
    }

    return res.json();
}

function updateStatistics(stats) {
    document.getElementById("stat-total").textContent = stats.total_courses || 0;
    document.getElementById("stat-completed").textContent = stats.completed_courses || 0;
    document.getElementById("stat-inprogress").textContent = stats.in_progress_courses || 0;
    document.getElementById("stat-avgscore").textContent = stats.avg_exam_score || 0;
}

function calculateProgressPercentage(completed, total) {
    if (!total || total === 0) return 0;
    const percent = Math.round((completed / total) * 100);
    return percent > 100 ? 100 : percent;
}

function renderProgressTable(progressData) {
    const tbody = document.getElementById("progress-tbody");
    const table = document.getElementById("progress-table");
    const emptyState = document.getElementById("empty-state");

    tbody.innerHTML = "";

    if (!progressData || progressData.length === 0) {
        table.style.display = "none";
        emptyState.style.display = "block";
        return;
    }

    table.style.display = "table";
    emptyState.style.display = "none";

    progressData.forEach((progress) => {
        const row = document.createElement("tr");

        const progressPercent = calculateProgressPercentage(
            progress.completed_tutorials,
            progress.active_tutorials
        );

        const statusBadge = progress.is_graduated
            ? '<span class="badge completed">✓ Lulus</span>'
            : '<span class="badge in-progress">⏳ Berjalan</span>';

        const certificateBadge = progress.already_generated_certificate
            ? '<span class="badge completed">✓ Sudah</span>'
            : '<span class="badge in-progress">Belum</span>';

        row.innerHTML = `
      <td>
        <strong>${progress.course_name || "N/A"}</strong><br>
        <small style="color: #999;">${progress.completed_tutorials || 0} / ${progress.active_tutorials || 0} tutorial</small>
      </td>
      <td>
        <div class="progress-bar-container">
          <div class="progress-bar-fill" style="width: ${progressPercent}%"></div>
        </div>
        <small style="color: #666; font-size: 0.8rem;">${progressPercent}%</small>
      </td>
      <td>${statusBadge}</td>
      <td>
        ${progress.exam_score != null ? `<strong>${progress.exam_score}</strong>` : '<span style="color: #ccc;">-</span>'}
      </td>
      <td>
        ${progress.submission_rating != null
                ? `<strong>${progress.submission_rating}/5</strong>`
                : '<span style="color: #ccc;">-</span>'}
      </td>
      <td>${certificateBadge}</td>
    `;

        tbody.appendChild(row);
    });
}

function showLoading(show) {
    const loading = document.getElementById("loading");
    const table = document.getElementById("progress-table");
    const emptyState = document.getElementById("empty-state");

    if (show) {
        loading.style.display = "block";
        table.style.display = "none";
        emptyState.style.display = "none";
    } else {
        loading.style.display = "none";
    }
}

function updateUserHeader(user) {
    const el = document.getElementById("user-info");
    if (!el) return;

    const displayName = user?.name || user?.full_name || "Student";
    const email = user?.email || "-";
    el.setAttribute("alt", displayName);
    el.setAttribute("title", `${displayName} (${email})`);
}

export async function initProgress() {
    const storedUser = getUserFromStorage();
    if (!storedUser) {
        window.location.href = "login.html";
        return;
    }

    updateUserHeader(storedUser);

    try {
        showLoading(true);

        // Fetch progress data and statistics in parallel
        const [progressResponse, statsResponse] = await Promise.all([
            fetchMyProgress(),
            fetchProgressStats(),
        ]);

        console.log("📊 Progress Data:", progressResponse);
        console.log("📈 Stats Data:", statsResponse);

        showLoading(false);

        if (statsResponse.success && statsResponse.data) {
            updateStatistics(statsResponse.data);
        }

        if (progressResponse.success && progressResponse.data) {
            renderProgressTable(progressResponse.data);
            renderProgressCards(progressResponse.data);
        } else {
            renderProgressTable([]);
            renderProgressCards([]);
        }

    } catch (err) {
        console.error("❌ Error saat memuat progress:", err);
        showLoading(false);
        alert(err.message || "Terjadi kesalahan saat memuat data progress");

        // Show empty state on error
        document.getElementById("empty-state").style.display = "block";
        document.getElementById("progress-table").style.display = "none";
    }
}

