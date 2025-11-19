import pool from "../config/db.js";

export const getUserDashboard = async (req, res) => {
  const userId = req.user.id;

  try {
    const user = await pool.query(
      "SELECT id, name, email FROM users WHERE id=$1",
      [userId]
    );

    const progress = await pool.query(
      "SELECT * FROM student_progress WHERE email=$1",
      [user.rows[0].email]
    );

    res.json({
      user: user.rows[0],
      progress: progress.rows
    });

  } catch (err) {
    console.log(err);
    res.status(500).json({ error: "Server error" });
  }
};
