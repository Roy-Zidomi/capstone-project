import express from "express";
import cors from "cors";
import authRoutes from "./routes/auth.js";
import userRoutes from "./routes/user.js";
import skillKeywordRoutes from "./routes/skillKeyword.js";
import progressRoutes from "./routes/progress.js";
import courseRoutes from "./routes/course.js";

const app = express();

app.use(cors());
app.use(express.json());

// Routes
app.use("/auth", authRoutes);
app.use("/user", userRoutes);
app.use("/skill-keywords", skillKeywordRoutes);
app.use("/progress", progressRoutes);
app.use("/courses", courseRoutes);

export default app;
