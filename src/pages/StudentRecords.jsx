import { useState } from "react";
import { Alert, StudentTable } from "../components/ui";
import { downloadFile, toCsv } from "../utils";

export default function StudentRecords({ students, onUpdate, onDelete }) {
  const [search, setSearch] = useState("");

  if (!students.length)
    return (
      <>
        <h1>All Student Records</h1>
        <Alert type="info">No student records found. Please register students first.</Alert>
      </>
    );

  const q = search.toLowerCase();
  const filtered = q
    ? students.filter((s) => s.Name.toLowerCase().includes(q) || s["Roll Number"].toLowerCase().includes(q))
    : students;

  return (
    <>
      <h1>All Student Records</h1>
      <div className="field">
        <label>🔍 Search by student name or roll number</label>
        <input value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>
      <StudentTable rows={filtered} onEdit={(student) => {
        const name = window.prompt("Student name", student.Name); if (name === null) return;
        const roll = window.prompt("Roll number", student["Roll Number"]); if (roll === null) return;
        const email = window.prompt("Email", student.Email); if (email === null) return;
        const course = window.prompt("Course", student.Course); if (course === null) return;
        const attendance = window.prompt("Attendance (0–100)", student.Attendance); if (attendance === null) return;
        const marks = window.prompt("Marks (0–100)", student.Marks); if (marks === null) return;
        onUpdate(student.ID, { Name:name, "Roll Number":roll, Email:email, Course:course, Attendance:Number(attendance), Marks:Number(marks) });
      }} onDelete={(student) => { if (window.confirm(`Delete ${student.Name}?`)) onDelete(student.ID); }} />
      <div style={{ margin: "16px 0 8px", maxWidth: 300 }}>
        <button className="btn" onClick={() => downloadFile("student_records.csv", toCsv(students))}>
          📥 Download Student Records
        </button>
      </div>
      <p className="caption">Student records are saved in the connected database.</p>
    </>
  );
}
