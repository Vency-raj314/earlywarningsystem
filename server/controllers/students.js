import { pool } from "../db.js";

export const riskFor = (attendance, marks) => attendance < 65 || marks < 50 ? "High" : attendance < 75 || marks < 65 ? "Medium" : "Low";
export function present(row) {
  return { ID: row.id, "Roll Number": row.roll_number, Name: row.name, Email: row.email,
    Course: row.course, Attendance: Number(row.attendance), Marks: Number(row.marks),
    Risk: row.risk, "Support Status": row.support_status };
}
const fields = (b) => {
  const attendance = Number(b.Attendance ?? b.attendance);
  const marks = Number(b.Marks ?? b.marks);
  const name = String(b.Name ?? b.name ?? "").trim();
  const course = String(b.Course ?? b.course ?? "").trim();
  if (!name || !course || !Number.isFinite(attendance) || !Number.isFinite(marks) || attendance < 0 || attendance > 100 || marks < 0 || marks > 100)
    throw Object.assign(new Error("Name, course, attendance (0–100) and marks (0–100) are required."), { status: 400 });
  const risk = riskFor(attendance, marks);
  return { roll: String(b["Roll Number"] ?? b.roll_number ?? "").trim(), name,
    email: String(b.Email ?? b.email ?? "").trim(), course, attendance, marks, risk,
    support: String(b["Support Status"] ?? b.support_status ?? (risk === "Low" ? "Monitoring" : "Pending")) };
};
async function syncAlert(conn, id, risk) {
  if (risk === "Low") {
    await conn.execute("UPDATE alerts SET status='resolved' WHERE student_id=? AND status='active'", [id]);
    return;
  }
  const [rows] = await conn.execute("SELECT id FROM alerts WHERE student_id=? AND status='active' LIMIT 1", [id]);
  const message = risk === "High" ? "Arrange immediate counselling and academic support." : "Arrange regular mentoring and progress checks.";
  if (rows.length) await conn.execute("UPDATE alerts SET risk=?, message=? WHERE id=?", [risk, message, rows[0].id]);
  else await conn.execute("INSERT INTO alerts (student_id,risk,message) VALUES (?,?,?)", [id, risk, message]);
}

export async function listStudents(req, res, next) {
  try { const [rows] = await pool.execute("SELECT * FROM students ORDER BY id DESC"); res.json(rows.map(present)); } catch (e) { next(e); }
}
export async function createStudent(req, res, next) {
  let d; try { d = fields(req.body); } catch (e) { return next(e); }
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [result] = await conn.execute("INSERT INTO students (roll_number,name,email,course,attendance,marks,risk,support_status) VALUES (?,?,?,?,?,?,?,?)", [d.roll,d.name,d.email,d.course,d.attendance,d.marks,d.risk,d.support]);
    await syncAlert(conn, result.insertId, d.risk);
    const [[row]] = await conn.execute("SELECT * FROM students WHERE id=?", [result.insertId]);
    await conn.commit(); res.status(201).json(present(row));
  } catch (e) { await conn.rollback(); next(e); } finally { conn.release(); }
}
export async function updateStudent(req, res, next) {
  let d; try { d = fields(req.body); } catch (e) { return next(e); }
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [result] = await conn.execute("UPDATE students SET roll_number=?,name=?,email=?,course=?,attendance=?,marks=?,risk=?,support_status=? WHERE id=?", [d.roll,d.name,d.email,d.course,d.attendance,d.marks,d.risk,d.support,req.params.id]);
    if (!result.affectedRows) { await conn.rollback(); return res.status(404).json({ message: "Student not found." }); }
    await syncAlert(conn, req.params.id, d.risk);
    const [[row]] = await conn.execute("SELECT * FROM students WHERE id=?", [req.params.id]);
    await conn.commit(); res.json(present(row));
  } catch (e) { await conn.rollback(); next(e); } finally { conn.release(); }
}
export async function deleteStudent(req, res, next) {
  try { const [r] = await pool.execute("DELETE FROM students WHERE id=?", [req.params.id]); if (!r.affectedRows) return res.status(404).json({ message: "Student not found." }); res.status(204).end(); } catch (e) { next(e); }
}
export async function listRisk(req, res, next) {
  try { const [rows] = await pool.execute("SELECT * FROM students ORDER BY FIELD(risk,'High','Medium','Low'), name"); res.json(rows.map(present)); } catch (e) { next(e); }
}
