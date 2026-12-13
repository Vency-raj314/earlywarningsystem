import { useState } from "react";
import { login, signup } from "../api";
import { validEmail } from "../utils";
import { Alert, Field } from "./ui";

export default function AuthPage({ onLogin, initialError = "" }) {
  const [tab, setTab] = useState("login");
  const [msg, setMsg] = useState(initialError ? { type: "error", text: initialError } : null); // { type, text }
  const [busy, setBusy] = useState(false);
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [showSignupPassword, setShowSignupPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [lf, setLf] = useState({ email: "", password: "" });
  const [sf, setSf] = useState({ name: "", email: "", password: "", confirm: "" });

  const switchTab = (t) => { setTab(t); setMsg(null); };

  async function submitLogin(e) {
    e.preventDefault();
    if (!lf.email.trim() || !lf.password) return setMsg({ type: "error", text: "Please enter both email and password." });
    if (!validEmail(lf.email)) return setMsg({ type: "error", text: "Please enter a valid email address." });
    setBusy(true);
    try {
      const res = await login(lf.email, lf.password);
      onLogin(res.user);
    } catch (error) { setMsg({ type: "error", text: error.message }); }
    finally { setBusy(false); }
  }

  async function submitSignup(e) {
    e.preventDefault();
    const { name, email, password, confirm } = sf;
    if (!name.trim() || !email.trim()) return setMsg({ type: "error", text: "Please fill in your name and email address." });
    if (!validEmail(email)) return setMsg({ type: "error", text: "Please enter a valid email address." });
    if (password.length < 8) return setMsg({ type: "error", text: "Password must contain at least 8 characters." });
    if (!/[A-Za-z]/.test(password) || !/\d/.test(password))
      return setMsg({ type: "error", text: "Use a password containing at least one letter and one number." });
    if (password !== confirm) return setMsg({ type: "error", text: "Passwords do not match." });
    setBusy(true);
    try {
      const res = await signup(name, email, password);
      setMsg({ type: "success", text: res.message });
      setSf({ name: "", email: "", password: "", confirm: "" });
    } catch (error) { setMsg({ type: "error", text: error.message }); }
    finally { setBusy(false); }
  }

  return (
    <div className="auth-wrap">
      <div className="auth-head">
        <div className="logo">🎓</div>
        <h1>EduPulse</h1>
        <p className="muted">Student Early Warning &amp; Support System</p>
      </div>

      <div className="auth-card">
        <div className="tabs">
          <button className={tab === "login" ? "active" : ""} onClick={() => switchTab("login")}>Login</button>
          <button className={tab === "signup" ? "active" : ""} onClick={() => switchTab("signup")}>Create Account</button>
        </div>

        {tab === "login" ? (
          <>
            <h3>Welcome back</h3>
            <p>Log in to continue to your dashboard.</p>
            <form className="form-card" onSubmit={submitLogin}>
              <Field label="Email address">
                <input type="email" placeholder="you@example.com" value={lf.email}
                  onChange={(e) => setLf({ ...lf, email: e.target.value })} />
              </Field>
              <Field label="Password">
                <div className="password-input"><input type={showLoginPassword ? "text" : "password"} placeholder="Enter your password" value={lf.password}
                  onChange={(e) => setLf({ ...lf, password: e.target.value })} /><button type="button" className="password-toggle" aria-label={showLoginPassword ? "Hide password" : "Show password"} onClick={() => setShowLoginPassword((shown) => !shown)}>👁</button></div>
              </Field>
              <button className="btn" disabled={busy}>{busy ? "Logging in…" : "Login"}</button>
            </form>
          </>
        ) : (
          <>
            <h3>Create your EduPulse account</h3>
            <p>Register to access student monitoring tools.</p>
            <form className="form-card" onSubmit={submitSignup}>
              <Field label="Full name">
                <input placeholder="Enter your full name" value={sf.name}
                  onChange={(e) => setSf({ ...sf, name: e.target.value })} />
              </Field>
              <Field label="Email address">
                <input type="email" placeholder="you@example.com" value={sf.email}
                  onChange={(e) => setSf({ ...sf, email: e.target.value })} />
              </Field>
              <Field label="Password">
                <div className="password-input"><input type={showSignupPassword ? "text" : "password"} placeholder="At least 8 characters" value={sf.password}
                  onChange={(e) => setSf({ ...sf, password: e.target.value })} /><button type="button" className="password-toggle" aria-label={showSignupPassword ? "Hide password" : "Show password"} onClick={() => setShowSignupPassword((shown) => !shown)}>👁</button></div>
              </Field>
              <Field label="Confirm password">
                <div className="password-input"><input type={showConfirmPassword ? "text" : "password"} placeholder="Re-enter your password" value={sf.confirm}
                  onChange={(e) => setSf({ ...sf, confirm: e.target.value })} /><button type="button" className="password-toggle" aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"} onClick={() => setShowConfirmPassword((shown) => !shown)}>👁</button></div>
              </Field>
              <button className="btn" disabled={busy}>{busy ? "Creating…" : "Create Account"}</button>
            </form>
          </>
        )}

        {msg && <Alert type={msg.type}>{msg.text}</Alert>}
      </div>

      <p className="caption" style={{ textAlign: "center", marginTop: 24 }}>EduPulse | Secure account access</p>
    </div>
  );
}
