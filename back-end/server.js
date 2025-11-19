import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import app from "./src/app.js";

// Fix __dirname (karena pakai ES Modules)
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

//jalankan server
server.listen(3000, () => {
  console.log("Server running at http://localhost:3000");
});
