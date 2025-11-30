import express from "express";
import authMiddleware from "./auth.js";
import { getUserDashboard, getUserActivities } from "../controllers/userController.js";
import auth from "../middleware/authMiddleware.js";
import { getLearningPlan } from "../controllers/userController.js";

const router = express.Router();

router.get("/dashboard", auth, getUserDashboard);
router.get("/activities", auth, getUserActivities);
router.get("/learning-plan", auth, getLearningPlan);

export default router;
