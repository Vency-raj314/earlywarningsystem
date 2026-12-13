export const PAGES = ["Dashboard", "Add Student", "Student Records", "Risk Monitoring", "Early Alerts", "Analytics"];

export default function Sidebar({ user, page, onNavigate, onLogout }) {
  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="logo">🎓</div>
        <h2>EduPulse</h2>
        <p>STUDENT EARLY WARNING SYSTEM</p>
      </div>
      <div className="caption">Signed in as: {user.full_name}</div>
      <div className="caption" style={{ marginBottom: 12 }}>{user.email}</div>
      <button className="btn" onClick={onLogout}>Sign out</button>
      <hr />
      <div className="menu-label">MAIN MENU</div>
      <nav className="nav">
        {PAGES.map((p) => (
          <button key={p} className={p === page ? "active" : ""} onClick={() => onNavigate(p)}>{p}</button>
        ))}
      </nav>
      <hr />
      <div className="caption">Academic monitoring and student support</div>
    </aside>
  );
}
