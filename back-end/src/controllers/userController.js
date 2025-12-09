import pool from "../config/db.js";

// ====================================================================
// 1. DASHBOARD CONTROLLER (Untuk Halaman Utama / Radar Chart)
// ====================================================================
export const getUserDashboard = async (req, res) => {
  const userId = req.user.id; // Didapat dari Auth Middleware

  try {
    // Ambil Data User (Nama, Email, dll)
    const userResult = await pool.query(
      "SELECT id, full_name as name, email FROM users WHERE id=$1",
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

// =========================
// GET USER PROFILE
// =========================
export const getUserProfile = async (req, res) => {
  const userId = req.user.id;

  try {
    // 1. Get User Info
    const userResult = await pool.query(
      "SELECT id, full_name as name, email, created_at FROM users WHERE id=$1",
      [userId]
    );

    if (userResult.rows.length === 0) {
      return res.status(404).json({ success: false, error: "User not found" });
    }

    const user = userResult.rows[0];

    // 2. Get User Stats from student_progress
    const statsResult = await pool.query(
      `SELECT 
        COUNT(*) as total_courses,
        SUM(CASE WHEN is_graduated = true THEN 1 ELSE 0 END) as completed_courses,
        AVG(exam_score) as avg_score,
        SUM(completed_tutorials) as total_tutorials
       FROM student_progress 
       WHERE email=$1`,
      [user.email]
    );

    const stats = statsResult.rows[0];

    // 3. Calculate Badges
    const badges = [];
    const totalCourses = parseInt(stats.total_courses) || 0;
    const completedCourses = parseInt(stats.completed_courses) || 0;

    if (totalCourses >= 1) badges.push("Starter");
    if (completedCourses >= 1) badges.push("Achiever");
    if (completedCourses >= 5) badges.push("Master");
    if (parseFloat(stats.avg_score) >= 90) badges.push("Genius");

    // 4. Construct Response
    const profileData = {
      info: {
        name: user.name,
        email: user.email,
        joined_at: user.created_at
      },
      stats: {
        total_courses: totalCourses,
        completed_courses: completedCourses,
        in_progress: totalCourses - completedCourses,
        avg_score: parseFloat(stats.avg_score || 0).toFixed(1),
        total_tutorials: parseInt(stats.total_tutorials) || 0
      },
      badges: badges
    };

    res.json({
      success: true,
      data: profileData
    });

  } catch (err) {
    console.error("❌ Error getting user profile:", err);
    res.status(500).json({ success: false, error: "Server error" });
  }
};

// =========================
// UPDATE USER PROFILE
// =========================
export const updateUserProfile = async (req, res) => {
  const userId = req.user.id;
  const { name } = req.body;

  if (!name) {
    return res.status(400).json({ success: false, error: "Name is required" });
  }

  try {
    const result = await pool.query(
      "UPDATE users SET full_name=$1 WHERE id=$2 RETURNING id, full_name as name, email",
      [name, userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: "User not found" });
    }

    res.json({
      success: true,
      message: "Profile updated successfully",
      data: result.rows[0]
    });

  } catch (err) {
    console.error("❌ Error updating profile:", err);
    res.status(500).json({ success: false, error: "Server error" });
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
      "SELECT id, full_name as name, email FROM users WHERE id=$1",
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
