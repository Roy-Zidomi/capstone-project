import express from "express";
import { searchCourses, getCourseById } from "../controllers/courseController.js";

const router = express.Router();

router.get("/search", searchCourses);
router.get("/:id", getCourseById);

export default router;
