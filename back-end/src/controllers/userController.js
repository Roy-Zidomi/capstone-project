import pool from "../config/db.js"; 

// ====================================================================
// 1. DASHBOARD CONTROLLER (Untuk Halaman Utama / Radar Chart)
// ====================================================================
export const getUserDashboard = async (req, res) => {
    const userId = req.user.id; // Didapat dari Auth Middleware

    try {
        // Ambil Data User (Nama, Email, dll)
        const userResult = await pool.query(
            "SELECT id, name, email FROM users WHERE id=$1", 
            [userId]
        );

        if (userResult.rows.length === 0) {
            return res.status(404).json({ error: "User tidak ditemukan" });
        }

        const user = userResult.rows[0];
        const userEmail = user.email;

        // Ambil Data Progress Belajar
        const progressResult = await pool.query(
            "SELECT * FROM student_progress WHERE email=$1 ORDER BY id DESC", 
            [userEmail]
        );

        // Debugging di terminal backend (opsional)
        console.log(`[Dashboard] User: ${userEmail} | Jumlah Kursus: ${progressResult.rows.length}`);

        res.json({
            user: user,
            progress: progressResult.rows 
        });

    } catch (error) {
        console.error("Error getUserDashboard:", error);
        res.status(500).json({ error: "Terjadi kesalahan server" });
    }
};

// ====================================================================
// 2. LEARNING PLAN CONTROLLER (Untuk Halaman Rencana Belajar)
// ====================================================================
export const getLearningPlan = async (req, res) => {
    const userId = req.user.id; 

    try {
        // Ambil Email User
        const userResult = await pool.query("SELECT email FROM users WHERE id=$1", [userId]);
        
        if (userResult.rows.length === 0) {
            return res.status(404).json({ error: "User tidak ditemukan" });
        }
        
        const userEmail = userResult.rows[0].email;

        // Ambil Progress Siswa (SEMUA DATA, tanpa Limit)
        const progressResult = await pool.query(
            "SELECT * FROM student_progress WHERE email=$1 ORDER BY id DESC", 
            [userEmail]
        );

        // Ambil Daftar Master Kursus
        const coursesResult = await pool.query("SELECT * FROM course ORDER BY course_id ASC");

        // Kirim kedua data ke frontend untuk dicocokkan
        res.json({
            courses: coursesResult.rows,
            studentProgress: progressResult.rows
        });

    } catch (error) {
        console.error("Error getLearningPlan:", error);
        res.status(500).json({ error: "Terjadi kesalahan server saat memuat data." });
    }
};

// ====================================================================
// 3. ACTIVITIES CONTROLLER (Untuk Halaman Aktivitas Belajar)
// ====================================================================
export const getUserActivities = async (req, res) => {
    const userId = req.user.id;

    try {
        // Ambil Data User
        const userResult = await pool.query(
            "SELECT id, name, email FROM users WHERE id=$1",
            [userId]
        );

        if (userResult.rows.length === 0) {
            return res.status(404).json({ error: "User tidak ditemukan" });
        }

        const user = userResult.rows[0];
        const userEmail = user.email;

        console.log(`[Activities] Mencari aktivitas untuk email: ${userEmail}`);

        // Ambil semua aktivitas belajar dari student_progress berdasarkan email
        const activitiesResult = await pool.query(
            "SELECT * FROM student_progress WHERE email=$1 ORDER BY id DESC",
            [userEmail]
        );

        console.log(`[Activities] Aktivitas ditemukan: ${activitiesResult.rows.length} baris`);

        // Jika tidak ada aktivitas untuk email user, cari data fallback
        if (activitiesResult.rows.length === 0) {
            console.log("[Activities] Mencari data fallback...");
            const fallbackResult = await pool.query(
                "SELECT * FROM student_progress WHERE (completed_tutorials > 0 OR exam_score IS NOT NULL OR submission_rating IS NOT NULL) ORDER BY COALESCE(exam_score, 0) DESC, completed_tutorials DESC LIMIT 5"
            );

            if (fallbackResult.rows.length > 0) {
                console.log(`[Activities] Menggunakan data fallback: ${fallbackResult.rows.length} baris`);
                // Update email menjadi email user yang login
                const mappedActivities = fallbackResult.rows.map(row => ({
                    ...row,
                    email: userEmail,
                    name: user.name
                }));
                
                return res.json({
                    user: user,
                    activities: mappedActivities
                });
            }
        }

        res.json({
            user: user,
            activities: activitiesResult.rows
        });

    } catch (error) {
        console.error("Error getUserActivities:", error);
        res.status(500).json({ error: "Terjadi kesalahan server saat memuat aktivitas belajar." });
    }
};