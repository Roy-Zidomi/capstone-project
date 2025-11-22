import dotenv from "dotenv"; 
dotenv.config();

import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import app from "./src/app.js";

// Memperbaiki __dirname (karena pakai ES Modules)
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const server = express();

// CORS agar login.html bisa fetch ke backend
server.use(cors({
  origin: "*", 
  methods: ["GET", "POST", "PUT", "DELETE"],
}));

server.use(express.json());

//server halaman login 
server.use("/", express.static(path.join(__dirname, "../front-end/src")));

//routh api
server.use("/api", app);

const PORT = process.env.PORT || 3000;

// Menjalankan server
server.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
