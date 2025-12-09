import dotenv from "dotenv";
dotenv.config();

import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import app from "./src/app.js";

//(pakai ES Modules)
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const server = express();

// CORS configuration for development and production
const allowedOrigins = process.env.ALLOWED_ORIGINS
  ? process.env.ALLOWED_ORIGINS.split(',')
  : ['http://localhost:5502', 'http://localhost:5503', 'http://127.0.0.1:5502', 'http://127.0.0.1:5503'];

server.use(cors({
  origin: function (origin, callback) {
    // Allow requests with no origin (like mobile apps or curl requests)
    if (!origin) return callback(null, true);

    if (allowedOrigins.indexOf(origin) !== -1 || process.env.NODE_ENV !== 'production') {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  methods: ["GET", "POST", "PUT", "DELETE"],
  credentials: true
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
