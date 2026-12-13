import { useCallback, useEffect, useState } from "react";
import Sidebar from "./components/Sidebar";
import Dashboard from "./pages/Dashboard";
import AddStudent from "./pages/AddStudent";
import StudentRecords from "./pages/StudentRecords";
import RiskMonitoring from "./pages/RiskMonitoring";
import EarlyAlerts from "./pages/EarlyAlerts";
import Analytics from "./pages/Analytics";
import AuthPage from "./components/AuthPage";
import { createStudent as apiCreate, deleteStudent as apiDelete, getAlerts, getDashboard, getSession, getStudents, logout as apiLogout, updateAlert, updateStudent as apiUpdate } from "./api";

const emptyStats = { total: 0, high: 0, medium: 0, low: 0, avgAttendance: 0, avgMarks: 0 };
export default function App() {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState("");
  const [students, setStudents] = useState([]);
  const [stats, setStats] = useState(emptyStats);
  const [alerts, setAlerts] = useState([]);
  const [page, setPage] = useState("Dashboard");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    try {
      const [studentRows, dashboard, alertRows] = await Promise.all([getStudents(), getDashboard(), getAlerts("active")]);
      setStudents(studentRows); setStats(dashboard); setAlerts(alertRows); setError("");
    } catch (e) { setError(e.message); if (e.status === 401) setUser(null); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => {
    let active = true;
    getSession().then((result) => { if (active) setUser(result.user); })
      .catch((e) => { if (active && e.status !== 401) setAuthError(e.message); })
      .finally(() => { if (active) setAuthLoading(false); });
    return () => { active = false; };
  }, []);
  useEffect(() => { if (user) refresh(); }, [user, refresh]);

  const addStudent = async (student) => { try { await apiCreate(student); await refresh(); return true; } catch (e) { setError(e.message); return false; } };
  const editStudent = async (id, student) => { try { await apiUpdate(id, student); await refresh(); return true; } catch (e) { setError(e.message); return false; } };
  const removeStudent = async (id) => { try { await apiDelete(id); await refresh(); } catch (e) { setError(e.message); } };
  const resolveAlert = async (id) => { try { await updateAlert(id, "resolved"); await refresh(); } catch (e) { setError(e.message); } };
  const signOut = async () => { try { await apiLogout(); setUser(null); setStudents([]); setStats(emptyStats); setAlerts([]); setPage("Dashboard"); setError(""); } catch (e) { setError(e.message); } };

  if (authLoading) return <div className="auth-wrap" role="status">Checking your session…</div>;
  if (!user) return <AuthPage onLogin={(signedInUser) => { setAuthError(""); setUser(signedInUser); }} initialError={authError} />;

  const pages = {
    Dashboard: <Dashboard students={students} stats={stats} />,
    "Add Student": <AddStudent onAdd={addStudent} />,
    "Student Records": <StudentRecords students={students} onUpdate={editStudent} onDelete={removeStudent} />,
    "Risk Monitoring": <RiskMonitoring students={students} stats={stats} />,
    "Early Alerts": <EarlyAlerts alerts={alerts} onResolve={resolveAlert} />,
    Analytics: <Analytics students={students} stats={stats} />,
  };
  return (
    <div className="app">
      <Sidebar user={user} page={page} onNavigate={setPage} onLogout={signOut} />
      <main className="main"><div className="container">
        <div className="page-header"><h1>{page}</h1><p>EduPulse / {page}</p></div>
        {loading ? <p role="status">Loading student data…</p> : null}
        {error ? <div className="alert error" role="alert">{error} <button onClick={refresh}>Retry</button></div> : null}
        {pages[page]}
        <div className="footer">EduPulse | Student Early Warning &amp; Support System</div>
      </div></main>
    </div>
  );
}
