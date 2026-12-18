import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { signIn } from "../lib/auth";

const ROLES = {
  admin: {
    label: "Admin",
    title: "Admin Login",
    sub: "Federation administrators and officials.",
    placeholder: "Admin",
  },
  club: {
    label: "Club Manager",
    title: "Club Manager Login",
    sub: "For club managers only. Your login is issued by IOFF.",
    placeholder: "Your club username",
  },
  referee: {
    label: "Referee",
    title: "Referee Login",
    sub: "For official IOFF referees. Your login is issued by IOFF.",
    placeholder: "Your referee username",
  },
};

export default function Login() {
  const [role, setRole] = useState("admin");
  const [form, setForm] = useState({ email: "", password: "" });
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);
  const r = ROLES[role];

  const switchRole = (next) => { setRole(next); setMsg(null); setForm({ email: "", password: "" }); };
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setMsg(null);
    const res = await signIn({ role, ...form });
    setBusy(false);
    if (res.ok) { window.location.hash = "#/dashboard"; return; }
    setMsg(res);
  };

  return (
    <div className="login-page">
      <motion.div
        className="login-card"
        initial={{ opacity: 0, y: 40, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
      >
        <img src="/ioff-emblem.png" alt="IOFF emblem" className="login-emblem" />
        <h1>Welcome Back</h1>
        <p className="login-sub">International Online Football Federation</p>

        <div className="role-tabs" role="tablist">
          {Object.entries(ROLES).map(([key, v]) => (
            <button key={key} role="tab" aria-selected={role === key} className={role === key ? "on" : ""} onClick={() => switchRole(key)} type="button">
              {role === key && <motion.span layoutId="tab-pill" className="pill" transition={{ type: "spring", stiffness: 400, damping: 32 }} />}
              <span className="tab-label">{v.label}</span>
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.form
            key={role}
            onSubmit={submit}
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -30 }}
            transition={{ duration: 0.3 }}
          >
            <h2>{r.title}</h2>
            <p className="form-sub">{r.sub}</p>

            <label>
              Username
              <input type="text" required autoComplete="username" placeholder={r.placeholder} value={form.email} onChange={set("email")} />
            </label>
            <label>
              Password
              <div className="pw">
                <input type={show ? "text" : "password"} required autoComplete="current-password" placeholder="••••••••" value={form.password} onChange={set("password")} />
                <button type="button" onClick={() => setShow(!show)} aria-label={show ? "Hide password" : "Show password"}>{show ? "Hide" : "Show"}</button>
              </div>
            </label>

            {msg && <p className={`login-msg ${msg.ok ? "ok" : ""}`} role="alert">{msg.message}</p>}

            <button className="btn btn-gold submit" disabled={busy}>
              {busy ? "Signing in…" : `Sign in as ${r.label}`}
            </button>
          </motion.form>
        </AnimatePresence>

        <a href="#/" className="back">← Back to home</a>
      </motion.div>
    </div>
  );
}
