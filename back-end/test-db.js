import pool from "./src/config/db.js";

console.log("Testing database connection...");

pool.query("SELECT NOW()", (err, res) => {
    if (err) {
        console.error("❌ Database connection error:", err.message);
        process.exit(1);
    }
    console.log("✅ Database connected successfully!");
    console.log("Current time from DB:", res.rows[0]);
    process.exit(0);
});
