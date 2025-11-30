import pool from "../config/db.js";

export const searchCourses = async (req, res) => {
    const { q } = req.query;

    if (!q || q.trim().length === 0) {
        return res.json({ success: true, data: [] });
    }

    try {
        const searchQuery = `
      SELECT 
        c.course_id,
        c.course_name,
        c.course_level_str,
        c.hours_to_study,
        lp.learning_path_name
      FROM course c
      JOIN learning_path lp ON c.learning_path_id = lp.learning_path_id
      WHERE 
        LOWER(c.course_name) LIKE LOWER($1)
        OR LOWER(lp.learning_path_name) LIKE LOWER($1)
      ORDER BY c.course_name
      LIMIT 10
    `;

        const searchPattern = `%${q}%`;
        const result = await pool.query(searchQuery, [searchPattern]);

        res.json({
            success: true,
            data: result.rows,
            count: result.rows.length
        });

    } catch (err) {
        console.error("Error searching courses:", err);
        res.status(500).json({
            success: false,
            error: "Failed to search courses"
        });
    }
};
