import mysql from "mysql2/promise";
import dotenv from "dotenv";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

dotenv.config();
const here = path.dirname(fileURLToPath(import.meta.url));
export const pool = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME || "Early Warning System",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

export const mysqlConfig = {
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME || "Early Warning System",
};

export async function initializeDatabase() {
  const schema = await fs.readFile(path.join(here, "schema.sql"), "utf8");
  for (const statement of schema.split(";").map((part) => part.trim()).filter(Boolean)) {
    await pool.query(statement);
  }
  await pool.query("SELECT 1");
}

pool.on("error", (error) => console.error("MySQL pool error:", error.message));
