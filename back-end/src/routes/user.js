import express from "express";
import authMiddleware from "./auth.js";
import { getUserDashboard } from "../controllers/userController.js";
import auth from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/dashboard", auth, getUserDashboard);

export default router;
