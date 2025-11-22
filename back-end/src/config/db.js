import pg from "pg";

// Memasukkan alamat langsung di sini agar PASTI terbaca
const connectionString = "postgres://postgres:capstone123@localhost:5432/Skill_Radar";

const pool = new pg.Pool({
  connectionString: connectionString,
});

export default pool;