import CONFIG from '../config.js';

document.addEventListener('DOMContentLoaded', async function () {
    const activeClassesContainer = document.getElementById('active-classes-container');
    const recommendationContainer = document.getElementById('recommendation-container');
    const token = localStorage.getItem('token');

    // Cek Login
    if (!token) {
        console.warn("Token tidak ditemukan, user belum login.");
        return;
    }

    try {
        const response = await fetch(`${CONFIG.API_BASE}/user/learning-plan`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            }
        });

        if (!response.ok) throw new Error("Gagal mengambil data learning plan");

        const db = await response.json();

        // Variabel penampung
        const activeCourses = [];
        const seenCourseIds = new Set();
        const today = new Date();
        const STUDY_HOURS_PER_DAY = 2;

        // loop data progress milik user
        if (db.studentProgress && Array.isArray(db.studentProgress)) {
            db.studentProgress.forEach(progressRow => {

                const pName = progressRow.course_name ? progressRow.course_name.trim().toLowerCase() : "";

                // Cari kursus yang cocok di database master 'courses'
                const courseDef = db.courses.find(c => {
                    const cName = c.course_name.trim().toLowerCase();
                    return cName === pName;
                });

                if (courseDef) {
                    if (seenCourseIds.has(courseDef.course_id)) return;
                    seenCourseIds.add(courseDef.course_id);

                    // Hitung Persentase
                    let percent = 0;
                    if (progressRow.active_tutorials && progressRow.completed_tutorials) {
                        const total = Number(progressRow.active_tutorials);
                        const completed = Number(progressRow.completed_tutorials);
                        if (total > 0) percent = Math.round((completed / total) * 100);
                    }
                    if (percent > 100) percent = 100;

                    // Hitung Target Date
                    let targetDateObj = new Date();
                    if (progressRow.target_date) {
                        targetDateObj = new Date(progressRow.target_date);
                    } else {
                        // Estimasi otomatis
                        const totalHours = courseDef.hours_to_study || 5;
                        const daysNeeded = Math.ceil(totalHours / STUDY_HOURS_PER_DAY);
                        // Sisa hari = (Sisa persen / 100) * total hari
                        const remainingDays = Math.ceil(daysNeeded * ((100 - percent) / 100));
                        targetDateObj.setDate(today.getDate() + remainingDays);
                    }

                    // Generator Gambar Placeholder (Warna-warni)
                    const safeName = encodeURIComponent(courseDef.course_name);
                    const placeholderImg = `https://ui-avatars.com/api/?name=${safeName}&background=random&color=fff&size=300&font-size=0.33`;

                    // Masukkan ke daftar 'Active Courses'
                    if (percent < 100) {
                        activeCourses.push({
                            title: courseDef.course_name,
                            thumbnail: placeholderImg,
                            progress: percent,
                            targetDate: targetDateObj,
                            originalId: courseDef.course_id
                        });
                    }
                }
            });
        }

        activeClassesContainer.innerHTML = "";

        if (activeCourses.length === 0) {
            activeClassesContainer.innerHTML = `
                <div style="grid-column: 1/-1; padding: 20px; color: #777;">
                    <p>Belum ada kelas yang sedang aktif. Silakan pilih dari rekomendasi di bawah.</p>
                </div>`;
        } else {
            activeCourses.forEach(course => {
                const isLate = today > course.targetDate;
                const dateStr = course.targetDate.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });

                activeClassesContainer.innerHTML += `
                    <div class="course-card">
                        <div class="thumbnail" style="background-image: url('${course.thumbnail}')"></div>
                        <div class="info">
                            <h3>${course.title}</h3>
                            <div class="progress-bar-container">
                                <div class="progress-bar" style="
                                    width: ${course.progress}%;
                                    height: 100%;
                                    background-color: var(--primary-blue);
                                    border-radius: 5px;
                                    transition: width 1s ease;
                                "></div>
                            </div>
                            <div class="meta-row">
                                <span>Target: ${dateStr}</span>
                                ${isLate ? '<span class="badge badge-danger">Terlambat</span>' : '<span class="badge badge-success">On Track</span>'}
                            </div>
                            <div style="margin-top: 5px; font-size: 0.8em; color: #888;">Progress: ${course.progress}%</div>
                        </div>
                    </div>
                `;

                setTimeout(() => {
                    document.querySelectorAll(".progress-bar").forEach((bar) => {
                        const width = bar.style.width;
                        bar.style.width = "0%";
                        setTimeout(() => {
                            bar.style.width = width;
                        }, 1000);
                    }, 0);
                });
            });
        }

        // Course Rekomendasi
        const recommendedCourses = db.courses.filter(c => {
            const cName = c.course_name.trim().toLowerCase();
            // Cek apakah nama kursus ini ada di history user
            const isTaken = db.studentProgress.some(p =>
                p.course_name && p.course_name.trim().toLowerCase() === cName
            );
            return !isTaken;
        });

        recommendationContainer.innerHTML = "";

        // Tampilkan maksimal 3 rekomendasi
        if (recommendedCourses.length === 0) {
            recommendationContainer.innerHTML = `<p style="padding:20px;">Semua kelas sudah diambil!</p>`;
        } else {
            recommendedCourses.slice(0, 3).forEach(course => {
                const safeName = encodeURIComponent(course.course_name);
                const placeholderImg = `https://ui-avatars.com/api/?name=${safeName}&background=random&color=fff&size=300&font-size=0.33`;
                const level = course.course_level_str || 'Dasar';

                recommendationContainer.innerHTML += `
                    <div class="course-card recommendation-card">
                        <div class="thumbnail" style="background-image: url('${placeholderImg}')"></div>
                        <div class="info">
                            <h3>${course.course_name}</h3>
                            <div class="meta-row">
                                <span>Level: <b>${level}</b></span>
                                <span>${course.hours_to_study || 10} Jam</span>
                            </div>
                            <a href="#" class="btn-start">Mulai Belajar</a>
                        </div>
                    </div>
                `;
            });
        }

    } catch (error) {
        console.error("Terjadi Kesalahan:", error);
        activeClassesContainer.innerHTML = `<p style="color:red; padding:20px;">Gagal memuat data. Pastikan server backend berjalan.</p>`;
    }

    // Fungsi untuk mendeteksi scroll
    function setupScrollAnimation() {
        const reveals = document.querySelectorAll('.reveal');

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                // Jika elemen masuk ke layar (viewport)
                if (entry.isIntersecting) {
                    entry.target.classList.add('active');
                    // Hentikan observasi setelah muncul (biar tidak animasi ulang saat scroll naik)
                    observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.15
        });

        reveals.forEach(element => {
            observer.observe(element);
        });
    }

    setupScrollAnimation();

});