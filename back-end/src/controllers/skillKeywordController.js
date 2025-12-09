import pool from "../config/db.js";

// =========================
// GET ALL SKILL KEYWORDS
// =========================
export const getAllSkillKeywords = async (req, res) => {
    try {
        const result = await pool.query(
            "SELECT * FROM skill_keywords ORDER BY id ASC"
        );

        res.json({
            success: true,
            count: result.rows.length,
            data: result.rows,
        });
    } catch (err) {
        console.error("❌ Error getting skill keywords:", err);
        res.status(500).json({
            success: false,
            error: "Server error while fetching skill keywords"
        });
    }
};

// =========================
// GET SKILL KEYWORD BY ID
// =========================
export const getSkillKeywordById = async (req, res) => {
    const { id } = req.params;

    try {
        const result = await pool.query(
            "SELECT * FROM skill_keywords WHERE id=$1",
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                error: "Skill keyword not found",
            });
        }

        res.json({
            success: true,
            data: result.rows[0],
        });
    } catch (err) {
        console.error("❌ Error getting skill keyword:", err);
        res.status(500).json({
            success: false,
            error: "Server error while fetching skill keyword",
        });
    }
};

// =========================
// CREATE SKILL KEYWORD
// =========================
export const createSkillKeyword = async (req, res) => {
    const { keyword } = req.body;

    // Validation
    if (!keyword || keyword.trim() === "") {
        return res.status(400).json({
            success: false,
            error: "Keyword is required",
        });
    }

    try {
        // Check if keyword already exists
        const checkExisting = await pool.query(
            "SELECT * FROM skill_keywords WHERE LOWER(keyword)=$1",
            [keyword.toLowerCase()]
        );

        if (checkExisting.rows.length > 0) {
            return res.status(400).json({
                success: false,
                error: "Keyword already exists",
            });
        }

        const result = await pool.query(
            "INSERT INTO skill_keywords (keyword) VALUES ($1) RETURNING *",
            [keyword]
        );

        res.status(201).json({
            success: true,
            message: "Skill keyword created successfully",
            data: result.rows[0],
        });
    } catch (err) {
        console.error("❌ Error creating skill keyword:", err);
        res.status(500).json({
            success: false,
            error: "Server error while creating skill keyword",
        });
    }
};

// =========================
// UPDATE SKILL KEYWORD
// =========================
export const updateSkillKeyword = async (req, res) => {
    const { id } = req.params;
    const { keyword } = req.body;

    // Validation
    if (!keyword || keyword.trim() === "") {
        return res.status(400).json({
            success: false,
            error: "Keyword is required",
        });
    }

    try {
        // Check if keyword exists
        const checkExisting = await pool.query(
            "SELECT * FROM skill_keywords WHERE id=$1",
            [id]
        );

        if (checkExisting.rows.length === 0) {
            return res.status(404).json({
                success: false,
                error: "Skill keyword not found",
            });
        }

        // Check if new keyword already exists (excluding current id)
        const checkDuplicate = await pool.query(
            "SELECT * FROM skill_keywords WHERE LOWER(keyword)=$1 AND id!=$2",
            [keyword.toLowerCase(), id]
        );

        if (checkDuplicate.rows.length > 0) {
            return res.status(400).json({
                success: false,
                error: "Keyword already exists",
            });
        }

        const result = await pool.query(
            "UPDATE skill_keywords SET keyword=$1 WHERE id=$2 RETURNING *",
            [keyword, id]
        );

        res.json({
            success: true,
            message: "Skill keyword updated successfully",
            data: result.rows[0],
        });
    } catch (err) {
        console.error("❌ Error updating skill keyword:", err);
        res.status(500).json({
            success: false,
            error: "Server error while updating skill keyword",
        });
    }
};

// =========================
// DELETE SKILL KEYWORD
// =========================
export const deleteSkillKeyword = async (req, res) => {
    const { id } = req.params;

    try {
        const result = await pool.query(
            "DELETE FROM skill_keywords WHERE id=$1 RETURNING *",
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                error: "Skill keyword not found",
            });
        }

        res.json({
            success: true,
            message: "Skill keyword deleted successfully",
            data: result.rows[0],
        });
    } catch (err) {
        console.error("❌ Error deleting skill keyword:", err);
        res.status(500).json({
            success: false,
            error: "Server error while deleting skill keyword",
        });
    }
};

// =========================
// SEARCH SKILL KEYWORDS
// =========================
export const searchSkillKeywords = async (req, res) => {
    const { q } = req.query;

    if (!q || q.trim() === "") {
        return res.status(400).json({
            success: false,
            error: "Search query is required",
        });
    }

    try {
        const result = await pool.query(
            "SELECT * FROM skill_keywords WHERE keyword ILIKE $1 ORDER BY keyword ASC",
            [`%${q}%`]
        );

        res.json({
            success: true,
            count: result.rows.length,
            data: result.rows,
        });
    } catch (err) {
        console.error("❌ Error searching skill keywords:", err);
        res.status(500).json({
            success: false,
            error: "Server error while searching skill keywords",
        });
    }
};
