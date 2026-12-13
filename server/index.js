import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";
import api from "./routes/api.js";
import auth from "./routes/auth.js";
import session from "express-session";
import MySQLStoreFactory from "express-mysql-session";
import { initializeDatabase, mysqlConfig, pool } from "./db.js";

dotenv.config();
const app = express();
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distPath = path.resolve(__dirname, "../dist");

if (process.env.NODE_ENV === "production") app.set("trust proxy", 1);
app.use(cors());
app.use(express.json());
app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
const MySQLStore = MySQLStoreFactory(session);
const sessionStore = new MySQLStore({
  ...mysqlConfig,
  createDatabaseTable: true,
  clearExpired: true,
  checkExpirationInterval: 15 * 60 * 1000,
  expiration: 8 * 60 * 60 * 1000,
});
app.use(
  session({
    name: "edupulse.sid",
    secret: process.env.SESSION_SECRET || "",
    store: sessionStore,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: 8 * 60 * 60 * 1000,
      path: "/",
    },
  })
);
app.use("/api/auth", auth);
app.use(
  "/api",
  (req, res, next) => {
    if (!req.session?.userId) return res.status(401).json({ message: "Please sign in to continue." });
    next();
  },
  api
);

app.use(express.static(distPath));
app.get("*", (_req, res) => {
  res.sendFile(path.join(distPath, "index.html"));
});

app.use((err, _req, res, _next) => {
  console.error("API error:", err.message);
  res.status(err.status || 500).json({ message: err.status ? err.message : "The request could not be completed." });
});

const port = Number(process.env.PORT || 3001);
try {
  if (!process.env.SESSION_SECRET || process.env.SESSION_SECRET.length < 32) {
    throw new Error("SESSION_SECRET must be configured with at least 32 characters.");
  }
  await initializeDatabase();
  await sessionStore.onReady();
  const connection = await pool.getConnection();
  connection.release();
  app.listen(port, () => console.log(`EduPulse API listening on http://localhost:${port}`));
} catch (error) {
  console.error("Unable to connect to MySQL or initialize schema:", error.message);
  process.exitCode = 1;
  sessionStore.close();
  await pool.end();
}