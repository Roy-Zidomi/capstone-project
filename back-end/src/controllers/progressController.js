import pool from "../config/db.js";

// =========================
// GET ALL STUDENT PROGRESS (Admin only or for specific user)
// =========================
export const getAllProgress = async (req, res) => {
    try {
        // If user is logged in, only show their progress
        // Admin can see all progress
        const userId = req.user?.id;
        const userEmail = req.user?.email;

        let query;
        let params = [];

        if (userEmail) {
            query = "SELECT * FROM student_progress WHERE email=$1 ORDER BY id DESC";
            params = [userEmail];
        } else {
            query = "SELECT * FROM student_progress ORDER BY id DESC";
        }

        const result = await pool.query(query, params);

        res.json({
            success: true,
            count: result.rows.length,
            data: result.rows,
        });
    } catch (err) {
        console.error("❌ Error getting student progress:", err);
        res.status(500).json({
            success: false,
            error: "Server error while fetching student progress",
        });
    }
};

// =========================
// GET PROGRESS BY ID
// =========================
export const getProgressById = async (req, res) => {
    const { id } = req.params;

    try {
        const result = await pool.query(
            "SELECT * FROM student_progress WHERE id=$1",
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                error: "Progress record not found",
            });
        }

        res.json({
            success: true,
            data: result.rows[0],
        });
    } catch (err) {
        console.error("❌ Error getting progress:", err);
        res.status(500).json({
            success: false,
            error: "Server error while fetching progress",
        });
    }
};

// =========================
// GET CURRENT USER'S PROGRESS
// =========================
export const getMyProgress = async (req, res) => {
    const userEmail = req.user.email;

    try {
        const result = await pool.query(
            "SELECT * FROM student_progress WHERE email=$1 ORDER BY id DESC",
            [userEmail]
        );

        res.json({
            success: true,
            count: result.rows.length,
            data: result.rows,
        });
    } catch (err) {
        console.error("❌ Error getting user progress:", err);
        res.status(500).json({
            success: false,
            error: "Server error while fetching your progress",
        });
    }
};

// =========================
// CREATE/UPDATE PROGRESS
// =========================
export const upsertProgress = async (req, res) => {
    const {
        name,
        email,
        course_name,
        active_tutorials,
        completed_tutorials,
        is_graduated,
        already_generated_certificate,
        final_submission_id,
        submission_rating,
        final_exam_id,
        exam_score,
    } = req.body;

    // Validation
    if (!course_name) {
        return res.status(400).json({
            success: false,
            error: "Course name is required",
        });
    }

    const userEmail = email || req.user.email;
    const userName = name || req.user.name;

    try {
        // Check if progress already exists for this user and course
        const existing = await pool.query(
            "SELECT * FROM student_progress WHERE email=$1 AND course_name=$2",
            [userEmail, course_name]
        );

        let result;

        if (existing.rows.length > 0) {
            // UPDATE existing progress
            result = await pool.query(
                `UPDATE student_progress 
         SET name=$1, 
             active_tutorials=$2, 
             completed_tutorials=$3,
             is_graduated=$4,
             already_generated_certificate=$5,
             final_submission_id=$6,
             submission_rating=$7,
             final_exam_id=$8,
             exam_score=$9
         WHERE email=$10 AND course_name=$11
         RETURNING *`,
                [
                    userName,
                    active_tutorials,
                    completed_tutorials,
                    is_graduated || false,
                    already_generated_certificate || 0,
                    final_submission_id || null,
                    submission_rating || null,
                    final_exam_id || null,
                    exam_score || null,
                    userEmail,
                    course_name,
                ]
            );

            res.json({
                success: true,
                message: "Progress updated successfully",
                data: result.rows[0],
            });
        } else {
            // INSERT new progress
            result = await pool.query(
                `INSERT INTO student_progress 
         (name, email, course_name, active_tutorials, completed_tutorials, 
          is_graduated, already_generated_certificate, final_submission_id, 
          submission_rating, final_exam_id, exam_score)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
         RETURNING *`,
                [
                    userName,
                    userEmail,
                    course_name,
                    active_tutorials || 0,
                    completed_tutorials || 0,
                    is_graduated || false,
                    already_generated_certificate || 0,
                    final_submission_id || null,
                    submission_rating || null,
                    final_exam_id || null,
                    exam_score || null,
                ]
            );

            res.status(201).json({
                success: true,
                message: "Progress created successfully",
                data: result.rows[0],
            });
        }
    } catch (err) {
        console.error("❌ Error upserting progress:", err);
        res.status(500).json({
            success: false,
            error: "Server error while saving progress",
        });
    }
};

// =========================
// DELETE PROGRESS
// =========================
export const deleteProgress = async (req, res) => {
    const { id } = req.params;

    try {
        const result = await pool.query(
            "DELETE FROM student_progress WHERE id=$1 RETURNING *",
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                error: "Progress record not found",
            });
        }

        res.json({
            success: true,
            message: "Progress deleted successfully",
            data: result.rows[0],
        });
    } catch (err) {
        console.error("❌ Error deleting progress:", err);
        res.status(500).json({
            success: false,
            error: "Server error while deleting progress",
        });
    }
};

// =========================
// GET PROGRESS STATISTICS
// =========================
export const getProgressStats = async (req, res) => {
    const userEmail = req.user.email;

    try {
        const result = await pool.query(
            `SELECT 
        COUNT(*) as total_courses,
        SUM(CASE WHEN is_graduated = true THEN 1 ELSE 0 END) as completed_courses,
        AVG(exam_score) as avg_exam_score,
        AVG(submission_rating) as avg_submission_rating,
        SUM(completed_tutorials) as total_tutorials_completed
       FROM student_progress 
       WHERE email=$1`,
            [userEmail]
        );

        const stats = result.rows[0];

        res.json({
            success: true,
            data: {
                total_courses: parseInt(stats.total_courses) || 0,
                completed_courses: parseInt(stats.completed_courses) || 0,
                in_progress_courses:
                    parseInt(stats.total_courses) - parseInt(stats.completed_courses) || 0,
                avg_exam_score: parseFloat(stats.avg_exam_score).toFixed(1) || 0,
                avg_submission_rating: parseFloat(stats.avg_submission_rating).toFixed(1) || 0,
                total_tutorials_completed: parseInt(stats.total_tutorials_completed) || 0,
            },
        });
    } catch (err) {
        console.error("❌ Error getting progress stats:", err);
        res.status(500).json({
            success: false,
            error: "Server error while calculating statistics",
        });
    }
};
