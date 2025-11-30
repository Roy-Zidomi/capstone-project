import express from "express";
import authMiddleware from "./auth.js";
import { getUserDashboard, getUserProfile, updateUserProfile } from "../controllers/userController.js";
import auth from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/dashboard", auth, getUserDashboard);
router.get("/profile", auth, getUserProfile);
router.put("/profile", auth, updateUserProfile);

export default router;
