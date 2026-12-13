import { Router } from "express";
import bcrypt from "bcryptjs";
import { pool } from "../db.js";

const router = Router();
const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const safeUser = (row) => ({ id: row.id, full_name: row.full_name, email: row.email });

router.post("/register", async (req, res, next) => {
  const fullName = String(req.body?.fullName ?? "").trim();
  const email = String(req.body?.email ?? "").trim().toLowerCase();
  const password = String(req.body?.password ?? "");
  if (!fullName || !email || !password) return res.status(400).json({ message: "Please complete all required fields." });
  if (!EMAIL_RE.test(email)) return res.status(400).json({ message: "Please enter a valid email address." });
  if (password.length < 8) return res.status(400).json({ message: "Password must contain at least 8 characters." });
  try {
    const passwordHash = await bcrypt.hash(password, 12);
    await pool.execute("INSERT INTO users (full_name,email,password_hash) VALUES (?,?,?)", [fullName,email,passwordHash]);
    res.status(201).json({ message: "Account created successfully. Please log in." });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") return res.status(409).json({ message: "An account with this email already exists." });
    next(error);
  }
});

router.post("/login", async (req, res, next) => {
  const email = String(req.body?.email ?? "").trim().toLowerCase();
  const password = String(req.body?.password ?? "");
  if (!email || !password) return res.status(400).json({ message: "Please enter both email and password." });
  if (!EMAIL_RE.test(email)) return res.status(400).json({ message: "Please enter a valid email address." });
  try {
    const [rows] = await pool.execute("SELECT id,full_name,email,password_hash FROM users WHERE email=? LIMIT 1", [email]);
    const row = rows[0];
    if (!row || !(await bcrypt.compare(password, row.password_hash))) return res.status(401).json({ message: "Invalid email or password." });
    req.session.regenerate((error) => {
      if (error) return next(error);
      req.session.userId = row.id;
      req.session.save((saveError) => {
        if (saveError) return next(saveError);
        res.json({ user: safeUser(row) });
      });
    });
  } catch (error) { next(error); }
});

router.get("/session", async (req, res, next) => {
  if (!req.session?.userId) return res.status(401).json({ message: "Not signed in." });
  try {
    const [rows] = await pool.execute("SELECT id,full_name,email FROM users WHERE id=? LIMIT 1", [req.session.userId]);
    if (!rows[0]) return req.session.destroy(() => res.status(401).json({ message: "Not signed in." }));
    res.json({ user: safeUser(rows[0]) });
  } catch (error) { next(error); }
});

router.post("/logout", (req, res, next) => {
  req.session.destroy((error) => {
    if (error) return next(error);
    res.clearCookie("edupulse.sid", { path: "/", httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production" });
    res.status(204).end();
  });
});

export default router;
