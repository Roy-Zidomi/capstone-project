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