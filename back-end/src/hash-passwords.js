import dotenv from "dotenv";
import pkg from "pg";
import bcrypt from "bcrypt";

dotenv.config();

const { Pool } = pkg;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

async function hashAllUsers() {
  try {
    const users = await pool.query("SELECT id, full_name FROM users");

    for (const u of users.rows) {
      const plainPassword = `${u.full_name.split(" ")[0].toLowerCase()}12345`;
      const hash = await bcrypt.hash(plainPassword, 10);

      await pool.query(
        "UPDATE users SET password_hash=$1 WHERE id=$2",
        [hash, u.id]
      );

      console.log(`Password hashed for: ${u.full_name}`);
    }

    console.log("✔ Semua password berhasil di-hash!");
    process.exit();
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

hashAllUsers();
