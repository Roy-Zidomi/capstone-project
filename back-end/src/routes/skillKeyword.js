import express from "express";
import {
    getAllSkillKeywords,
    getSkillKeywordById,
    createSkillKeyword,
    updateSkillKeyword,
    deleteSkillKeyword,
    searchSkillKeywords,
} from "../controllers/skillKeywordController.js";
import auth from "../middleware/authMiddleware.js";

const router = express.Router();

// Public routes (read-only)
router.get("/", getAllSkillKeywords);
router.get("/search", searchSkillKeywords);
router.get("/:id", getSkillKeywordById);

// Protected routes (require authentication)
router.post("/", auth, createSkillKeyword);
router.put("/:id", auth, updateSkillKeyword);
router.delete("/:id", auth, deleteSkillKeyword);

export default router;
