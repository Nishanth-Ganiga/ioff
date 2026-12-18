import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { fetchClubs } from "../lib/clubs";
import { createLogin, generatePassword, listLogins, updateLogin } from "../lib/logins";
import { useLoad } from "../lib/useLoad";
import { ErrorNote, Loading } from "./Status";

const ease = [0.16, 1, 0.3, 1];

function PasswordField({ value, onChange, optional }) {
  const [show, setShow] = useState(false);
  return (
    <label>Password {optional && <em className="opt">(leave empty to keep the current one)</em>}
      <div className="pw">
        <input type={show ? "text" : "password"} minLength={optional && !value ? undefined : 8} required={!optional} autoComplete="new-password" placeholder="At least 8 characters" value={value} onChange={(e) => onChange(e.target.value)} />
        <button type="button" onClick={() => setShow(!show)}>{show ? "Hide" : "Show"}</button>
      </div>
      <button type="button" className="linkish gen" onClick={() => { onChange(generatePassword()); setShow(true); }}>Generate a strong password</button>
    </label>
  );
}

function AddLogin({ clubs, onDone }) {
  const [f, setF] = useState({ role: "manager", name: "", email: "", password: "", clubId: "" });
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);
  const [created, setCreated] = useState(null);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setMsg(null);
    try {
      await createLogin(f);
      setCreated({ email: f.email.trim().toLowerCase(), password: f.password, role: f.role });
      setF({ role: f.role, name: "", email: "", password: "", clubId: "" });
      onDone();
    } catch (err) { setMsg(err.message); }
    setBusy(false);
  };

  return (
    <form className="reg-card" onSubmit={submit}>
      <h2>Add login</h2>
      <label>Type
        <select value={f.role} onChange={set("role")}><option value="manager">Club Manager</option><option value="referee">Referee</option></select>
      </label>
      {f.role === "manager" && (
        <label>Club
          <select required value={f.clubId} onChange={set("clubId")}>
            <option value="">— Choose club —</option>
            {clubs.map((c) => <option key={c.id} value={c.id}>{c.name} ({c.uid})</option>)}
          </select>
        </label>
      )}
      <label>Name<input required value={f.name} onChange={set("name")} placeholder="Full name" maxLength={60} /></label>
      <label>Email (used to log in)<input required type="email" value={f.email} onChange={set("email")} placeholder="name@example.com" /></label>
      <PasswordField value={f.password} onChange={(password) => setF({ ...f, password })} />
      {msg && <p className="login-msg" role="alert">{msg}</p>}
      <div className="form-actions"><button className="btn btn-gold" disabled={busy}>{busy ? "Creating…" : "Create login"}</button></div>
      <AnimatePresence>
        {created && (
          <motion.div className="login-msg ok creds" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <strong>Login created.</strong> Share these details privately:<br />
            Email: <code>{created.email}</code><br />Password: <code>{created.password}</code>
            <button type="button" className="linkish" onClick={() => { navigator.clipboard?.writeText(`Email: ${created.email}\nPassword: ${created.password}`); }}> Copy</button>
          </motion.div>
        )}
      </AnimatePresence>
    </form>
  );
}

function Row({ l, onSaved }) {
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({ name: l.name, email: l.email, password: "" });
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);

  const save = async (e) => {
    e.preventDefault(); setBusy(true); setMsg(null);
    try {
      await updateLogin(l.id, f);
      setMsg({ ok: true, text: f.password ? `Saved. New password: ${f.password}` : "Saved." });
      setF({ ...f, password: "" }); onSaved();
    } catch (err) { setMsg({ ok: false, text: err.message }); }
    setBusy(false);
  };

  return (
    <article className="login-row">
      <div className="lr-main">
        <span className="uid">{l.ioffId}</span>
        <div><strong>{l.name}</strong><span>{l.role === "manager" ? `Manager · ${l.clubName}` : "Referee"}</span><span className="lr-email">{l.email}</span></div>
        <button className="btn btn-ghost" onClick={() => setOpen(!open)}>{open ? "Close" : "Edit"}</button>
      </div>
      {open && (
        <form onSubmit={save} className="lr-edit">
          <label>Name<input required value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} maxLength={60} /></label>
          <label>Email (login)<input required type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></label>
          <PasswordField optional value={f.password} onChange={(password) => setF({ ...f, password })} />
          {msg && <p className={`login-msg ${msg.ok ? "ok" : ""}`} role="alert">{msg.text}</p>}
          <button className="btn btn-gold" disabled={busy}>{busy ? "Saving…" : "Save changes"}</button>
          <p className="field-note">Saving signs this person out so the new details apply.</p>
        </form>
      )}
    </article>
  );
}

export default function AdminLogins() {
  const { data, error, loading, reload } = useLoad(async () => {
    const [logins, clubs] = await Promise.all([listLogins(), fetchClubs()]);
    return { logins, clubs };
  });
  const managers = data?.logins.filter((l) => l.role === "manager") || [];
  const referees = data?.logins.filter((l) => l.role === "referee") || [];
  const noLogin = data?.clubs.filter((c) => !managers.some((m) => m.clubId === c.id)) || [];

  return (
    <div className="portal">
      <motion.div className="portal-head" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease }}>
        <div>
          <a href="#/dashboard" className="back-link">← Admin Panel</a>
          <h1>Manager &amp; Referee Logins</h1>
          <p className="portal-sub">Create logins and change their email or password.</p>
        </div>
      </motion.div>
      {loading && !data && <Loading />}
      {error && <ErrorNote error={error} onRetry={reload} />}
      {data && (
        <div className="reg-grid edit-grid">
          <AddLogin clubs={data.clubs} onDone={reload} />
          <div className="roster">
            <h2>Club managers <span>{managers.length}</span></h2>
            {managers.length === 0 && <p className="empty-note">No manager logins yet.</p>}
            {managers.map((l) => <Row key={l.id} l={l} onSaved={reload} />)}
            {noLogin.length > 0 && <p className="field-note">Clubs without a manager login: {noLogin.map((c) => c.name).join(", ")}</p>}
            <h2 style={{ marginTop: 28 }}>Referees <span>{referees.length}</span></h2>
            {referees.length === 0 && <p className="empty-note">No referee logins yet.</p>}
            {referees.map((l) => <Row key={l.id} l={l} onSaved={reload} />)}
          </div>
        </div>
      )}
    </div>
  );
}
