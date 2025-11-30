import express from "express";
import authMiddleware from "./auth.js";
import { getUserDashboard, getUserProfile, updateUserProfile, getUserActivities, getLearningPlan } from "../controllers/userController.js";
import auth from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/dashboard", auth, getUserDashboard);
router.get("/profile", auth, getUserProfile);
router.put("/profile", auth, updateUserProfile);
router.get("/activities", auth, getUserActivities);
router.get("/learning-plan", auth, getLearningPlan);

export default router;
