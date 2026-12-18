import { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { createClub, fetchClub, fetchClubs, setClubManager, updateClub } from "../lib/clubs";
import { formatCredits, getAllBalances, getBalance } from "../lib/credits";
import { getAllStadiums, getStadium, setMatches } from "../lib/stadium";
import { listPlayers, processImage } from "../lib/players";
import { uploadImage } from "../lib/storage";
import { getCountry } from "../lib/countries";
import { useLoad } from "../lib/useLoad";
import { ErrorNote, Loading } from "./Status";
import ClubLogo from "./ClubLogo";

const ease = [0.16, 1, 0.3, 1];

function ClubList() {
  const { data, error, loading, reload } = useLoad(async () => {
    const [clubs, balances, stadiums] = await Promise.all([fetchClubs(), getAllBalances(), getAllStadiums()]);
    return { clubs, balances, stadiums };
  });
  const [name, setName] = useState("");
  const [msg, setMsg] = useState(null);
  const add = async (e) => {
    e.preventDefault();
    try { await createClub(name); setName(""); setMsg({ ok: true, text: "Club created with 50,000 opening credits." }); reload(); }
    catch (err) { setMsg({ ok: false, text: err.message }); }
  };
  return (
    <div className="portal">
      <motion.div className="portal-head" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease }}>
        <div>
          <a href="#/dashboard" className="back-link">← Admin Panel</a>
          <h1>Club Details</h1>
          <p className="portal-sub">Select a club to edit its name, logo or manager.</p>
        </div>
      </motion.div>

      <form className="add-club" onSubmit={add}>
        <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="New club name" maxLength={50} />
        <button className="btn btn-gold">＋ Add club</button>
      </form>
      {msg && <p className={`login-msg ${msg.ok ? "ok" : ""}`}>{msg.text}</p>}

      {loading && <Loading />}
      {error && <ErrorNote error={error} onRetry={reload} />}
      <div className="tiles">
        {data?.clubs.map((c, i) => (
          <motion.a key={c.id} href={`#/admin/clubs/${c.id}`} className="tile club-tile" initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} whileHover={{ y: -8 }} transition={{ duration: 0.6, delay: 0.1 + i * 0.06, ease }}>
            <ClubLogo club={c} size={72} />
            <h2>{c.name}</h2>
            <span className="uid">{c.uid}</span>
            <p className="club-mgr">💰 {formatCredits(data.balances[c.id])} credits · 🏟️ {data.stadiums[c.id]?.level ? `Level ${data.stadiums[c.id].level}` : "No stadium"}</p>
            <span className="tile-foot">Edit club <b>→</b></span>
          </motion.a>
        ))}
      </div>
    </div>
  );
}

function EditClub({ id }) {
  const { data, error: loadError, loading, reload } = useLoad(async () => {
    const [club, players, stadium, balance] = await Promise.all([fetchClub(id), listPlayers(id), getStadium(id), getBalance(id)]);
    return { club, players, stadium, balance };
  }, [id]);
  const [form, setForm] = useState(null);       // { name, logo, manager, matches } — set once data arrives
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);
  const fileRef = useRef(null);

  if (loading && !data) return <div className="portal"><Loading /></div>;
  if (loadError) return <div className="portal"><ErrorNote error={loadError} onRetry={reload} /></div>;
  const { club, players, stadium, balance } = data;
  if (!club) return <div className="portal"><a href="#/admin/clubs" className="back-link">← All clubs</a><p className="empty-note">Club not found.</p></div>;
  const f = form || { name: club.name, logo: club.logo_url || "", manager: club.manager_player_id || "", matches: stadium.matches };
  const upd = (patch) => setForm({ ...f, ...patch });

  const onFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try { upd({ logo: await processImage(file, 320, "image/png") }); setMsg(null); } catch (err) { setMsg({ ok: false, text: err.message }); }
  };

  const save = async (e) => {
    e.preventDefault();
    if (!f.name.trim()) return setMsg({ ok: false, text: "Club name can't be empty." });
    setBusy(true); setMsg(null);
    try {
      const logo_url = f.logo ? await uploadImage("club-logos", "logos", f.logo) : null;
      await updateClub(id, { name: f.name, logo_url });
      if ((f.manager || null) !== (club.manager_player_id || null)) await setClubManager(id, f.manager || null);
      if (stadium.level > 0 && Number(f.matches) !== stadium.matches) await setMatches(id, Number(f.matches));
      setForm(null); reload();
      setMsg({ ok: true, text: "Club details saved." });
    } catch (err) { setMsg({ ok: false, text: err.message }); }
    setBusy(false);
  };

  const mgr = players.find((p) => p.id === f.manager);
  const preview = { ...club, name: f.name || club.name, logo: f.logo };

  return (
    <div className="portal">
      <motion.div className="portal-head" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease }}>
        <div>
          <a href="#/admin/clubs" className="back-link">← All clubs</a>
          <h1>Edit Club</h1>
          <p className="portal-sub">Club ID: <span className="uid">{club.uid}</span> · 💰 {formatCredits(balance)} credits</p>
        </div>
      </motion.div>

      <div className="reg-grid edit-grid">
        <motion.form className="reg-card" onSubmit={save} initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.1 }}>
          <div className="photo-field">
            <button type="button" className="photo-box logo-box" onClick={() => fileRef.current.click()}>
              {f.logo ? <img src={f.logo} alt="Club logo" style={{ objectFit: "contain" }} /> : <span>＋<br />Club logo</span>}
            </button>
            <input ref={fileRef} type="file" accept="image/*" hidden onChange={onFile} />
            <p>Upload the club logo (PNG with transparent background works best).
              <button type="button" className="linkish" onClick={() => fileRef.current.click()}> {f.logo ? "Change" : "Upload"}</button>
              {f.logo && <button type="button" className="linkish" onClick={() => { upd({ logo: "" }); fileRef.current.value = ""; }}> · Remove</button>}
            </p>
          </div>

          <label>Club name
            <input required value={f.name} onChange={(e) => upd({ name: e.target.value })} maxLength={50} />
          </label>

          <label>Club manager
            <select value={f.manager} onChange={(e) => upd({ manager: e.target.value })} disabled={players.length === 0}>
              <option value="">{players.length === 0 ? "No registered players yet" : "— No manager —"}</option>
              {players.map((p) => (
                <option key={p.id} value={p.id}>{p.name} · #{p.jerseyNumber}{getCountry(p.country) ? ` · ${getCountry(p.country).name}` : ""}</option>
              ))}
            </select>
          </label>
          <p className="field-note">The manager must be one of the club's registered players.</p>

          <label>Stadium matches played {stadium.level ? `(Level ${stadium.level})` : ""}
            <input type="number" min="0" disabled={!stadium.level} value={f.matches} onChange={(e) => upd({ matches: e.target.value })} />
          </label>
          <p className="field-note">{stadium.level ? "Admin correction of the stadium's match count." : "This club hasn't built a stadium yet."}</p>

          <AnimatePresence mode="wait">
            {msg && <motion.p key={msg.text} className={`login-msg ${msg.ok ? "ok" : ""}`} role="alert" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>{msg.text}</motion.p>}
          </AnimatePresence>
          <div className="form-actions"><button className="btn btn-gold" disabled={busy}>{busy ? "Saving…" : "Save changes"}</button></div>
        </motion.form>

        <div className="roster">
          <h2>Preview</h2>
          <article className="club-card static">
            <div className="club-top"><ClubLogo club={preview} size={96} /><h2>{preview.name}</h2><span className="uid">{club.uid}</span></div>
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
  return clubId ? <EditClub key={clubId} id={clubId} /> : <ClubList />;
}
