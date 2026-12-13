import { Router } from "express";
import { pool } from "../db.js";
import { createStudent, deleteStudent, listRisk, listStudents, updateStudent } from "../controllers/students.js";

const router = Router();
router.get("/students", listStudents);
router.post("/students", createStudent);
router.put("/students/:id", updateStudent);
router.delete("/students/:id", deleteStudent);
router.get("/risk", listRisk);

router.get("/dashboard", async (_req, res, next) => {
  try {
    const [[s]] = await pool.query("SELECT COUNT(*) total, SUM(risk='High') high, SUM(risk='Medium') medium, SUM(risk='Low') low, COALESCE(ROUND(AVG(attendance),1),0) avgAttendance, COALESCE(ROUND(AVG(marks),1),0) avgMarks FROM students");
    const [[a]] = await pool.query("SELECT COUNT(*) activeAlerts FROM alerts WHERE status='active'");
    res.json({ total: Number(s.total), high: Number(s.high || 0), medium: Number(s.medium || 0), low: Number(s.low || 0), avgAttendance: Number(s.avgAttendance), avgMarks: Number(s.avgMarks), activeAlerts: Number(a.activeAlerts) });
  } catch (e) { next(e); }
});
router.get("/analytics", async (_req, res, next) => {
  try {
    const [rows] = await pool.query("SELECT * FROM students ORDER BY id DESC");
    const [[stats]] = await pool.query("SELECT COUNT(*) total, SUM(risk='High') high, SUM(risk='Medium') medium, SUM(risk='Low') low, COALESCE(ROUND(AVG(attendance),1),0) avgAttendance, COALESCE(ROUND(AVG(marks),1),0) avgMarks FROM students");
    res.json({ students: rows.map((r) => ({ ID:r.id, Name:r.name, Attendance:Number(r.attendance), Marks:Number(r.marks), Risk:r.risk })), stats: { ...stats, total:Number(stats.total), high:Number(stats.high||0), medium:Number(stats.medium||0), low:Number(stats.low||0), avgAttendance:Number(stats.avgAttendance), avgMarks:Number(stats.avgMarks) } });
  } catch (e) { next(e); }
});
router.get("/alerts", async (req, res, next) => {
  try { const status = req.query.status; const [rows] = status ? await pool.execute("SELECT a.*,s.name,s.attendance,s.marks FROM alerts a JOIN students s ON s.id=a.student_id WHERE a.status=? ORDER BY a.created_at DESC", [status]) : await pool.query("SELECT a.*,s.name,s.attendance,s.marks FROM alerts a JOIN students s ON s.id=a.student_id ORDER BY a.created_at DESC"); res.json(rows); } catch (e) { next(e); }
});
router.post("/alerts", async (req, res, next) => {
  try {
    const { studentId, risk, message } = req.body;
    if (!studentId || !["High","Medium"].includes(risk) || !String(message || "").trim()) return res.status(400).json({ message:"studentId, High/Medium risk and message are required." });
    const [r] = await pool.execute("INSERT INTO alerts (student_id,risk,message) VALUES (?,?,?)", [studentId,risk,String(message).trim()]);
    const [[row]] = await pool.execute("SELECT * FROM alerts WHERE id=?", [r.insertId]); res.status(201).json(row);
  } catch (e) { next(e); }
});
router.patch("/alerts/:id", async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!["active","resolved"].includes(status)) return res.status(400).json({ message:"Status must be active or resolved." });
    const [r] = await pool.execute("UPDATE alerts SET status=? WHERE id=?", [status,req.params.id]);
    if (!r.affectedRows) return res.status(404).json({ message:"Alert not found." });
    const [[row]] = await pool.execute("SELECT * FROM alerts WHERE id=?", [req.params.id]); res.json(row);
  } catch (e) { next(e); }
});
router.delete("/alerts/:id", async (req, res, next) => {
  try { const [r] = await pool.execute("DELETE FROM alerts WHERE id=?", [req.params.id]); if (!r.affectedRows) return res.status(404).json({ message:"Alert not found." }); res.status(204).end(); } catch (e) { next(e); }
});
export default router;
