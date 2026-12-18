import { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { getSession } from "../lib/auth";
import { loadPlayers, savePlayers, processImage, getManagerId, setManagerId, countryCounts, MAX_PER_CLUB, MAX_PER_COUNTRY } from "../lib/players";
import { getClubInfo } from "../lib/clubs";
import { getCountry, flagUrl } from "../lib/countries";
import CountrySelect from "./CountrySelect";

const EMPTY = { name: "", photo: "", country: "", jerseyName: "", jerseyNumber: "", isManager: false };

export default function PlayerRegistration() {
  const session = getSession();
  const club = session.clubId;
  const clubName = getClubInfo(club)?.name || session.name;
  const [players, setPlayers] = useState(() => loadPlayers(club));
  const [managerId, setManager] = useState(() => getManagerId(club));
  const [form, setForm] = useState(EMPTY);
  const [editId, setEditId] = useState(null);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState("");
  const fileRef = useRef(null);
  const formRef = useRef(null);

  const clubFull = players.length >= MAX_PER_CLUB && !editId;
  const counts = countryCounts(editId);

  const commit = (next) => { setPlayers(next); savePlayers(club, next); };
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const onFile = async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    try { setForm({ ...form, photo: await processImage(f) }); setError(""); }
    catch (err) { setError(err.message); }
  };

  const reset = () => { setForm(EMPTY); setEditId(null); setError(""); if (fileRef.current) fileRef.current.value = ""; };

  const submit = (e) => {
    e.preventDefault();
    if (clubFull) return setError(`${clubName} already has ${MAX_PER_CLUB} players — the maximum per club.`);
    if (!form.photo) return setError("Please upload the player's picture wearing the club jersey.");
    const num = Number(form.jerseyNumber);
    if (!Number.isInteger(num) || num < 0 || num > 99) return setError("Jersey number must be a whole number from 0 to 99.");
    if (players.some((p) => p.jerseyNumber === num && p.id !== editId)) return setError(`Jersey number ${num} is already taken by another player.`);

    if ((counts[form.country] || 0) >= MAX_PER_COUNTRY) return setError(`${getCountry(form.country)?.name} already has ${MAX_PER_COUNTRY} players registered in IOFF — the maximum per country.`);

    const { isManager, ...rest } = form;
    const player = { ...rest, name: form.name.trim(), jerseyName: form.jerseyName.trim().toUpperCase(), jerseyNumber: num };
    const id = editId || crypto.randomUUID();
    const setMgr = (on) => { const next = on ? id : managerId === id ? null : managerId; setManagerId(club, next); setManager(next); };
    if (editId) {
      commit(players.map((p) => (p.id === editId ? { ...p, ...player } : p)));
      setMgr(isManager);
      setSaved(`${player.name} updated.`);
    } else {
      commit([...players, { ...player, id }]);
      setMgr(isManager);
      setSaved(`${player.name} registered.`);
    }
    reset();
    setTimeout(() => setSaved(""), 3000);
  };

  const edit = (p) => {
    setForm({ name: p.name, photo: p.photo, country: p.country, jerseyName: p.jerseyName, jerseyNumber: String(p.jerseyNumber), isManager: managerId === p.id });
    setEditId(p.id); setError("");
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const remove = (p) => {
    if (!window.confirm(`Remove ${p.name} from ${clubName}?`)) return;
    commit(players.filter((x) => x.id !== p.id));
    if (managerId === p.id) { setManagerId(club, null); setManager(null); }
    if (editId === p.id) reset();
  };

  return (
    <div className="portal">
      <motion.div className="portal-head" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}>
        <div>
          <a href="#/dashboard" className="back-link">← {clubName}</a>
          <h1>Register Your Players</h1>
          <p className="portal-sub">Club ID: <span className="uid">{session.uid}</span></p>
        </div>
      </motion.div>

      <div className="reg-grid">
        <motion.form ref={formRef} className="reg-card" onSubmit={submit} initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.1 }}>
          <h2>{editId ? "Edit Player" : "New Player"}</h2>
          <p className={`quota ${clubFull ? "full" : ""}`}>{players.length}/{MAX_PER_CLUB} players registered · max {MAX_PER_CLUB} per club, {MAX_PER_COUNTRY} per country</p>

          <div className="photo-field">
            <button type="button" className={`photo-box ${form.photo ? "has" : ""}`} onClick={() => fileRef.current.click()}>
              {form.photo ? <img src={form.photo} alt="Player preview" /> : <span>＋<br />Photo in club jersey</span>}
            </button>
            <input ref={fileRef} type="file" accept="image/*" hidden onChange={onFile} />
            <p>Upload a clear picture of the player wearing the <strong>{clubName}</strong> jersey.{form.photo && <button type="button" className="linkish" onClick={() => fileRef.current.click()}> Change</button>}</p>
          </div>

          <label>Player name
            <input required value={form.name} onChange={set("name")} placeholder="e.g. Jude Bellingham" maxLength={60} />
          </label>
          <label>Country
            <CountrySelect required counts={counts} max={MAX_PER_COUNTRY} value={form.country} onChange={(code) => setForm({ ...form, country: code })} />
          </label>
          <div className="two">
            <label>Jersey name
              <input required value={form.jerseyName} onChange={set("jerseyName")} placeholder="e.g. BELLINGHAM" maxLength={20} style={{ textTransform: "uppercase" }} />
            </label>
            <label>Jersey number
              <input required type="number" min="0" max="99" value={form.jerseyNumber} onChange={set("jerseyNumber")} placeholder="5" />
            </label>
          </div>

          {(() => {
            const other = managerId && managerId !== editId ? players.find((x) => x.id === managerId) : null;
            return (
              <label className={`mgr-check ${other ? "disabled" : ""}`}>
                <input type="checkbox" disabled={!!other} checked={form.isManager} onChange={(e) => setForm({ ...form, isManager: e.target.checked })} />
                <span>This player is me — the club manager{other && <em> (manager is already {other.name})</em>}</span>
              </label>
            );
          })()}

          {error && <p className="login-msg" role="alert">{error}</p>}
          <div className="form-actions">
            <button className="btn btn-gold" disabled={clubFull}>{editId ? "Save changes" : "Register player"}</button>
            {editId && <button type="button" className="btn btn-ghost" onClick={reset}>Cancel</button>}
          </div>
          <AnimatePresence>{saved && <motion.p className="login-msg ok" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>{saved}</motion.p>}</AnimatePresence>
        </motion.form>

        <div className="roster">
          <h2>Registered players <span>{players.length}/{MAX_PER_CLUB}</span></h2>
          <p className={`mgr-note ${managerId ? "set" : ""}`}>
            {managerId ? <>Club Manager (you): <strong>{players.find((x) => x.id === managerId)?.name}</strong></> : "You are the club manager. Register yourself as a player and tick “This player is me” to set the manager."}
          </p>
          {players.length === 0 && <p className="empty-note">No players yet. Register your first player using the form.</p>}
          <div className="player-list">
            <AnimatePresence>
              {players.map((p) => {
                const c = getCountry(p.country);
                return (
                  <motion.article key={p.id} layout className={`player ${editId === p.id ? "editing" : ""} ${managerId === p.id ? "is-manager" : ""}`} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}>
                    <img className="p-photo" src={p.photo} alt={p.name} />
                    <span className="p-num">{p.jerseyNumber}</span>
                    <div className="p-info">
                      <strong>{p.name}</strong>
                      {managerId === p.id && <span className="mgr-badge">★ Club Manager</span>}
                      <span className="p-jersey">{p.jerseyName} · #{p.jerseyNumber}</span>
                      {c && <span className="p-country"><img src={flagUrl(c.code)} alt="" /> {c.name}</span>}
                    </div>
                    <div className="p-actions">
                      <button onClick={() => edit(p)}>Edit</button>
                      <button className="danger" onClick={() => remove(p)}>Remove</button>
                    </div>
                  </motion.article>
                );
              })}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
