import { useState } from "react";
import { Alert, Field } from "../components/ui";
import { COURSES, calculateRisk, validEmail } from "../utils";

const EMPTY = { name: "", roll: "", course: COURSES[0], email: "", attendance: 80, marks: 70 };

export default function AddStudent({ onAdd }) {
  const [form, setForm] = useState(EMPTY);
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const clamp = (v) => Math.min(100, Math.max(0, Number(v) || 0));

  async function submit(e) {
    e.preventDefault();
    if (!form.name.trim()) return setMsg({ type: "error", text: "Please enter the student's name." });
    if (form.email.trim() && !validEmail(form.email))
      return setMsg({ type: "error", text: "Please enter a valid student email address." });

    const attendance = clamp(form.attendance);
    const marks = clamp(form.marks);
    const risk = calculateRisk(attendance, marks);
    setBusy(true);
    const saved = await onAdd({
      "Roll Number": form.roll.trim(),
      Name: form.name.trim(),
      Email: form.email.trim(),
      Course: form.course,
      Attendance: attendance,
      Marks: marks,
      Risk: risk,
      "Support Status": risk !== "Low" ? "Pending" : "Monitoring",
    });
    setBusy(false);
    if (saved) {
      setMsg({ type: "success", text: `${form.name.trim()} registered successfully! Risk level: ${risk}` });
      setForm(EMPTY);
    } else setMsg({ type: "error", text: "Unable to save the student. Check the API connection and try again." });
  }

  return (
    <>
      <h1>Register a New Student</h1>
      <p>Enter the student's academic details below. The system will automatically calculate the risk level.</p>
      <h3 style={{ marginTop: 16 }}>Student Information</h3>

      <form className="form-card" onSubmit={submit}>
        <div className="grid grid-2">
          <div>
            <Field label="Full Name *">
              <input placeholder="Enter student name" value={form.name} onChange={set("name")} />
            </Field>
            <Field label="Roll Number">
              <input placeholder="Enter roll number" value={form.roll} onChange={set("roll")} />
            </Field>
            <Field label="Course">
              <select value={form.course} onChange={set("course")}>
                {COURSES.map((c) => <option key={c}>{c}</option>)}
              </select>
            </Field>
          </div>
          <div>
            <Field label="Email Address">
              <input type="email" placeholder="student@example.com" value={form.email} onChange={set("email")} />
            </Field>
            <Field label="Attendance (%)">
              <input type="number" min="0" max="100" value={form.attendance} onChange={set("attendance")} />
            </Field>
            <Field label="Academic Marks (%)">
              <input type="number" min="0" max="100" value={form.marks} onChange={set("marks")} />
            </Field>
          </div>
        </div>
        <button className="btn" disabled={busy}>{busy ? "Saving…" : "➕ Register Student"}</button>
      </form>

      {msg && <Alert type={msg.type}>{msg.text}</Alert>}

      <hr style={{ margin: "28px 0", border: 0, borderTop: "1px solid var(--border-color)" }} />
      <h3>Risk Calculation Rules</h3>
      <div className="grid grid-3">
        <Alert type="error"><b>HIGH RISK</b>{"\n\n"}Attendance below 65% OR marks below 50%</Alert>
        <Alert type="warning"><b>MEDIUM RISK</b>{"\n\n"}Attendance below 75% OR marks below 65%</Alert>
        <Alert type="success"><b>LOW RISK</b>{"\n\n"}All other students</Alert>
      </div>
    </>
  );
}
