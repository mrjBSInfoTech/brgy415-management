import mysql from "mysql2";
import dotenv from "dotenv";

dotenv.config();

const db = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: Number(process.env.DB_PORT),
  waitForConnections: true,
  connectionLimit: 10,
  enableKeepAlive: true,
  keepAliveInitialDelay: 0,
});

const verifyConnection = (attempt = 1) => {
  db.query("SELECT 1", (err) => {
    if (err) {
      console.error(`❌ Failed to connect to MySQL (attempt ${attempt}):`, err.message);
      if (attempt < 5) {
        setTimeout(() => verifyConnection(attempt + 1), 3000);
      }
      return;
    }
    console.log("✅ Connected to MySQL!");
  });
};

verifyConnection();

export default db;
