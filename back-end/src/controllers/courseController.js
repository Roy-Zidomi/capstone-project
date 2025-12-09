import pool from "../config/db.js";

// GET COURSE BY ID WITH TUTORIALS
export const getCourseById = async (req, res) => {
    const { id } = req.params;

    try {
        // Get course data with learning path
        const courseQuery = `
            SELECT 
                c.course_id,
                c.course_name,
                c.course_level_str,
                c.hours_to_study,
                lp.learning_path_name
            FROM course c
            JOIN learning_path lp ON c.learning_path_id = lp.learning_path_id
            WHERE c.course_id = $1
        `;
        const courseResult = await pool.query(courseQuery, [id]);

        if (courseResult.rows.length === 0) {
            return res.status(404).json({
                success: false,
                error: "Course not found"
            });
        }

        // Get tutorials list for this course
        const tutorialQuery = `
            SELECT tutorial_id, tutorial_title 
            FROM tutorials 
            WHERE course_id = $1 
            ORDER BY tutorial_id
        `;
        const tutorialResult = await pool.query(tutorialQuery, [id]);

        res.json({
            success: true,
            data: {
                ...courseResult.rows[0],
                tutorials: tutorialResult.rows,
                total_tutorials: tutorialResult.rows.length
            }
        });

    } catch (err) {
        console.error("Error getting course by ID:", err);
        res.status(500).json({
            success: false,
            error: "Failed to get course details"
        });
    }
};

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
