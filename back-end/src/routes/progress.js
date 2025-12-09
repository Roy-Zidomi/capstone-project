import express from "express";
import {
    getAllProgress,
    getProgressById,
    getMyProgress,
    upsertProgress,
    deleteProgress,
    getProgressStats,
} from "../controllers/progressController.js";
import auth from "../middleware/authMiddleware.js";

const router = express.Router();

// All routes require authentication
router.use(auth);

// Get current user's progress
router.get("/me", getMyProgress);

// Get progress statistics
router.get("/stats", getProgressStats);

// Get all progress (filtered by user)
router.get("/", getAllProgress);

// Get specific progress by ID
router.get("/:id", getProgressById);

// Create or update progress
router.post("/", upsertProgress);

// Delete progress
router.delete("/:id", deleteProgress);

export default router;
