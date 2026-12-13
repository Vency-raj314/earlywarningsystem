export const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
export const validEmail = (email) => EMAIL_RE.test(email.trim());

// Same rules as calculate_risk() in the Python app.
export function calculateRisk(attendance, marks) {
  if (attendance < 65 || marks < 50) return "High";
  if (attendance < 75 || marks < 65) return "Medium";
  return "Low";
}

export const RISK_COLORS = { High: "#e45b61", Medium: "#f2b84b", Low: "#36b987" };

export const COURSES = [
  "Computer Science",
  "Information Technology",
  "Electronics",
  "Mechanical Engineering",
  "Civil Engineering",
  "Other",
];

export const round1 = (n) => Math.round(n * 10) / 10;

export function toCsv(rows) {
  if (!rows.length) return "";
  const headers = Object.keys(rows[0]);
  const esc = (v) => {
    const s = String(v ?? "");
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return [headers.join(","), ...rows.map((r) => headers.map((h) => esc(r[h])).join(","))].join("\n");
}

export function downloadFile(filename, content, mime = "text/csv") {
  const url = URL.createObjectURL(new Blob([content], { type: mime }));
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
