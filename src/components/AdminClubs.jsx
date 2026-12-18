import { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { allClubs, getClubInfo, saveClubInfo } from "../lib/clubs";
import { getManagerId, loadPlayers, processImage, setManagerId } from "../lib/players";
import { getCountry } from "../lib/countries";
import { formatCredits, getBalance } from "../lib/credits";
import { getStadium, setMatches } from "../lib/stadium";
import ClubLogo from "./ClubLogo";

const ease = [0.16, 1, 0.3, 1];

function ClubList() {
  const clubs = allClubs();
  return (
    <div className="portal">
      <motion.div className="portal-head" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease }}>
        <div>
          <a href="#/dashboard" className="back-link">← Admin Panel</a>
          <h1>Club Details</h1>
          <p className="portal-sub">Select a club to edit its name, logo or manager.</p>
        </div>
      </motion.div>
      <div className="tiles">
        {clubs.map((c, i) => (
          <motion.a key={c.id} href={`#/admin/clubs/${c.id}`} className="tile club-tile" initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} whileHover={{ y: -8 }} transition={{ duration: 0.6, delay: 0.1 + i * 0.08, ease }}>
            <ClubLogo club={c} size={72} />
            <h2>{c.name}</h2>
            <span className="uid">{c.uid}</span>
            <p className="club-mgr">💰 {formatCredits(getBalance(c.id))} credits · 🏟️ {getStadium(c.id).level ? `Level ${getStadium(c.id).level}` : "No stadium"}</p>
            <span className="tile-foot">Edit club <b>→</b></span>
          </motion.a>
        ))}
      </div>
    </div>
  );
}

function EditClub({ id }) {
  const initial = getClubInfo(id);
  const players = loadPlayers(id);
  const [name, setName] = useState(initial.name);
  const [logo, setLogo] = useState(initial.logo);
  const [manager, setManager] = useState(getManagerId(id) || "");
  const [msg, setMsg] = useState(null);
  const stadium = getStadium(id);
  const [stMatches, setStMatches] = useState(stadium.matches);
  const fileRef = useRef(null);

  const onFile = async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    try { setLogo(await processImage(f, 320, "image/png")); setMsg(null); }
    catch (err) { setMsg({ ok: false, text: err.message }); }
  };

  const save = (e) => {
    e.preventDefault();
    const n = name.trim();
    if (!n) return setMsg({ ok: false, text: "Club name can't be empty." });
    if (allClubs().some((c) => c.id !== id && c.name.toLowerCase() === n.toLowerCase())) return setMsg({ ok: false, text: "Another club already uses that name." });
    saveClubInfo(id, { name: n, logo });
    setManagerId(id, manager || null);
    if (stadium.level > 0) setMatches(id, Number(stMatches));
    setName(n);
    setMsg({ ok: true, text: "Club details saved." });
  };

  const mgr = players.find((p) => p.id === manager);
  const preview = { ...initial, name: name || initial.name, logo };

  return (
    <div className="portal">
      <motion.div className="portal-head" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease }}>
        <div>
          <a href="#/admin/clubs" className="back-link">← All clubs</a>
          <h1>Edit Club</h1>
          <p className="portal-sub">Club ID: <span className="uid">{initial.uid}</span> · 💰 {formatCredits(getBalance(id))} credits</p>
        </div>
      </motion.div>

      <div className="reg-grid edit-grid">
        <motion.form className="reg-card" onSubmit={save} initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.1 }}>
          <div className="photo-field">
            <button type="button" className="photo-box logo-box" onClick={() => fileRef.current.click()}>
              {logo ? <img src={logo} alt="Club logo" style={{ objectFit: "contain" }} /> : <span>＋<br />Club logo</span>}
            </button>
            <input ref={fileRef} type="file" accept="image/*" hidden onChange={onFile} />
            <p>Upload the club logo (PNG with transparent background works best).
              <button type="button" className="linkish" onClick={() => fileRef.current.click()}> {logo ? "Change" : "Upload"}</button>
              {logo && <button type="button" className="linkish" onClick={() => { setLogo(""); fileRef.current.value = ""; }}> · Remove</button>}
            </p>
          </div>

          <label>Club name
            <input required value={name} onChange={(e) => setName(e.target.value)} maxLength={50} />
          </label>

          <label>Club manager
            <select value={manager} onChange={(e) => setManager(e.target.value)} disabled={players.length === 0}>
              <option value="">{players.length === 0 ? "No registered players yet" : "— No manager —"}</option>
              {players.map((p) => (
                <option key={p.id} value={p.id}>{p.name} · #{p.jerseyNumber}{getCountry(p.country) ? ` · ${getCountry(p.country).name}` : ""}</option>
              ))}
            </select>
          </label>
          <p className="field-note">The manager must be one of the club's registered players.</p>

          <label>Stadium matches played {stadium.level ? `(Level ${stadium.level})` : ""}
            <input type="number" min="0" disabled={!stadium.level} value={stMatches} onChange={(e) => setStMatches(e.target.value)} />
          </label>
          <p className="field-note">{stadium.level ? "Admin correction of the stadium's match count." : "This club hasn't built a stadium yet."}</p>

          <AnimatePresence mode="wait">
            {msg && <motion.p key={msg.text} className={`login-msg ${msg.ok ? "ok" : ""}`} role="alert" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>{msg.text}</motion.p>}
          </AnimatePresence>
          <div className="form-actions"><button className="btn btn-gold">Save changes</button></div>
        </motion.form>

        <div className="roster">
          <h2>Preview</h2>
          <article className="club-card static">
            <div className="club-top"><ClubLogo club={preview} size={96} /><h2>{preview.name}</h2><span className="uid">{initial.uid}</span></div>
            <div className="club-manager">
              {mgr ? <img src={mgr.photo} alt={mgr.name} /> : <span className="mgr-empty">?</span>}
              <div><small>Club Manager</small><strong>{mgr ? mgr.name : "Not assigned yet"}</strong></div>
            </div>
          </article>
        </div>
      </div>
    </div>
  );
}

export default function AdminClubs({ clubId }) {
  return clubId && getClubInfo(clubId) ? <EditClub key={clubId} id={clubId} /> : <ClubList />;
}
