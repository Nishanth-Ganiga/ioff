import { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { getSession } from "../lib/auth";
import { formatCredits, getBalance } from "../lib/credits";
import { uploadImage } from "../lib/storage";
import { useLoad } from "../lib/useLoad";
import { ErrorNote, Loading } from "./Status";
import { processImage } from "../lib/players";
import { MAX_LEVEL, STADIUM_LEVELS, blockReason, buildOrUpgrade, detailsError, getStadium, nextLevelInfo, saveDetails } from "../lib/stadium";

const ease = [0.16, 1, 0.3, 1];

export function StadiumArt({ level }) {
  return (
    <svg viewBox="0 0 400 260" className="stadium-art" role="img" aria-label={level ? `Level ${level} stadium` : "Empty plot"}>
      {[5, 4, 3, 2, 1].map((i) => (
        <motion.ellipse key={i} cx="200" cy="130" rx={85 + i * 21} ry={52 + i * 13}
          fill={i <= level ? `rgba(245,197,66,${0.05 + (6 - i) * 0.025})` : "none"}
          stroke={i <= level ? "#f5c542" : "rgba(255,255,255,.12)"} strokeWidth={i <= level ? 3 : 1.5} strokeDasharray={i <= level ? "0" : "6 8"}
          initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.7, delay: (5 - i) * 0.08, ease }} style={{ transformOrigin: "200px 130px" }} />
      ))}
      <rect x="130" y="95" width="140" height="70" rx="6" fill={level ? "#0f8a35" : "rgba(255,255,255,.04)"} stroke="rgba(255,255,255,.7)" strokeWidth="1.5" strokeDasharray={level ? "0" : "5 6"} />
      {level > 0 && (<><line x1="200" y1="95" x2="200" y2="165" stroke="#fff" strokeWidth="1.2" /><circle cx="200" cy="130" r="14" fill="none" stroke="#fff" strokeWidth="1.2" /></>)}
      {!level && <text x="200" y="136" textAnchor="middle" fill="#9bb3a4" fontSize="14">Empty plot</text>}
    </svg>
  );
}

export default function Stadium() {
  const session = getSession();
  const club = session.clubId;
  const [msg, setMsg] = useState(null);
  const { data, error: loadError, loading, reload } = useLoad(async () => {
    const [stadium, balance] = await Promise.all([getStadium(club), getBalance(club)]);
    return { stadium, balance };
  });
  if (loading && !data) return <div className="portal"><Loading /></div>;
  if (loadError) return <div className="portal"><ErrorNote error={loadError} onRetry={reload} /></div>;
  return <StadiumView key={data.stadium.level} s={data.stadium} bal={data.balance} reload={reload} msg={msg} setMsg={setMsg} />;
}

function StadiumView({ s, bal, reload, msg, setMsg }) {
  const [busy, setBusy] = useState(false);
  const [d, setD] = useState({ name: s.name || "", venue: s.venue || "", photo: s.photo || "" });
  const fileRef = useRef(null);
  const next = nextLevelInfo(s);
  const reason = blockReason(s, bal);
  const pct = next && s.level > 0 ? Math.min(100, (s.matches / next.matches) * 100) : s.level ? 100 : 0;

  const onFile = async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    try { setD({ ...d, photo: await processImage(f, 1000) }); setMsg(null); } catch (err) { setMsg({ ok: false, message: err.message }); }
  };
  const photoUrl = () => uploadImage("stadium-photos", getSession().clubId, d.photo);
  const saveInfo = async () => {
    const e = detailsError(d);
    if (e) return setMsg({ ok: false, message: e });
    setBusy(true);
    try { await saveDetails({ ...d, photo: await photoUrl() }); setMsg({ ok: true, message: "Stadium details saved." }); reload(); }
    catch (err) { setMsg({ ok: false, message: err.message }); }
    setBusy(false);
  };
  const act = async () => {
    if (s.level === 0) { const e = detailsError(d); if (e) return setMsg({ ok: false, message: e }); }
    const label = s.level === 0 ? `Build a Level 1 stadium for ${formatCredits(next.cost)} credits?` : `Upgrade to Level ${next.level} for ${next.cost ? formatCredits(next.cost) + " credits" : "free"}?`;
    if (!window.confirm(label)) return;
    setBusy(true);
    try {
      const photo = s.level === 0 ? await photoUrl() : d.photo;
      const res = await buildOrUpgrade({ ...d, photo });
      setMsg(res); if (res.ok) reload();
    } catch (err) { setMsg({ ok: false, message: err.message }); }
    setBusy(false);
  };

  return (
    <div className="portal">
      <motion.div className="portal-head" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease }}>
        <div>
          <a href="#/dashboard" className="back-link">← Club Portal</a>
          <h1>Stadium</h1>
          <p className="portal-sub">💰 <strong>{formatCredits(bal)}</strong> credits available</p>
        </div>
      </motion.div>

      <div className="reg-grid edit-grid">
        <motion.div className="reg-card stadium-card" initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.1 }}>
          {s.photo ? (
            <div className="stadium-photo"><img src={s.photo} alt={s.name} /><span>Level {s.level}</span></div>
          ) : <StadiumArt level={s.level} />}
          <h2>{s.level ? s.name || `Level ${s.level} Stadium` : "No stadium yet"}</h2>
          {s.level > 0 && s.venue && <p className="field-note" style={{ margin: "0 0 4px" }}>📍 {s.venue} · Level {s.level}</p>}
          {s.level > 0 && <p className="field-note" style={{ margin: "0 0 14px" }}>{s.matches.toLocaleString("en-US")} matches played at this stadium</p>}

          <div className="st-form">
            <h3>{s.level ? "Stadium details" : "Stadium details (required to build)"}</h3>
            <div className="photo-field">
              <button type="button" className={`photo-box wide ${d.photo ? "has" : ""}`} onClick={() => fileRef.current.click()}>
                {d.photo ? <img src={d.photo} alt="Stadium preview" /> : <span>＋<br />Stadium picture</span>}
              </button>
              <input ref={fileRef} type="file" accept="image/*" hidden onChange={onFile} />
              <p>Upload a picture of your stadium.<button type="button" className="linkish" onClick={() => fileRef.current.click()}> {d.photo ? "Change" : "Upload"}</button></p>
            </div>
            <label>Stadium name<input value={d.name} onChange={(e) => setD({ ...d, name: e.target.value })} maxLength={60} placeholder="e.g. Santiago Bernabéu" /></label>
            <label>Stadium venue<input value={d.venue} onChange={(e) => setD({ ...d, venue: e.target.value })} maxLength={80} placeholder="e.g. Madrid, Spain" /></label>
            {s.level > 0 && <button type="button" className="btn btn-ghost" onClick={saveInfo} disabled={busy}>Save details</button>}
          </div>

          {next ? (
            <>
              {s.level > 0 && (
                <div className="progress" aria-label="Matches progress">
                  <motion.div initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 0.9, ease }} />
                  <span>{s.matches.toLocaleString("en-US")} / {next.matches.toLocaleString("en-US")} matches</span>
                </div>
              )}
              <button className="btn btn-gold submit" onClick={act} disabled={!!reason || busy} style={{ width: "100%", justifyContent: "center", marginTop: 14 }}>
                {s.level === 0 ? `Build Level 1 Stadium — ${formatCredits(next.cost)} credits` : `Upgrade to Level ${next.level} — ${next.cost ? formatCredits(next.cost) + " credits" : "Free"}`}
              </button>
              {reason && <p className="field-note" style={{ margin: "10px 0 0" }}>{reason}</p>}
            </>
          ) : <p className="login-msg ok">🏆 Maximum level reached.</p>}

          <AnimatePresence mode="wait">
            {msg && <motion.p key={msg.message} className={`login-msg ${msg.ok ? "ok" : ""}`} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}>{msg.ok ? "🎉 " : ""}{msg.message}</motion.p>}
          </AnimatePresence>
        </motion.div>

        <div className="roster">
          <h2>Stadium levels</h2>
          <ol className="levels">
            {STADIUM_LEVELS.map((l, i) => (
              <motion.li key={l.level} className={`${s.level >= l.level ? "done" : ""} ${s.level + 1 === l.level ? "next" : ""}`} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5, delay: 0.2 + i * 0.08, ease }}>
                <b>{l.level}</b>
                <div>
                  <strong>Level {l.level}</strong>
                  <span>{l.level === 1 ? "Build anytime" : `After ${l.matches.toLocaleString("en-US")} matches`} · {l.cost ? `${formatCredits(l.cost)} credits` : "No credits"}</span>
                </div>
                {s.level >= l.level && <em>✓</em>}
              </motion.li>
            ))}
          </ol>
          <p className="field-note">Maximum level: {MAX_LEVEL}.</p>
        </div>
      </div>
    </div>
  );
}
