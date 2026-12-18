import { motion } from "framer-motion";
import { fetchPublicClubs } from "../lib/clubs";
import { useLoad } from "../lib/useLoad";
import { ErrorNote, Loading } from "./Status";
import ClubLogo from "./ClubLogo";

const ease = [0.16, 1, 0.3, 1];

export default function Clubs() {
  const { data: clubs, error, loading, reload } = useLoad(fetchPublicClubs);
  return (
    <div className="portal">
      <motion.div className="portal-head" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease }}>
        <div>
          <a href="#/" className="back-link">← Home</a>
          <h1>IOFF Clubs</h1>
          <p className="portal-sub">{clubs ? `${clubs.length} member clubs and their managers.` : "Member clubs and their managers."}</p>
        </div>
      </motion.div>
      {loading && <Loading />}
      {error && <ErrorNote error={error} onRetry={reload} />}
      <div className="clubs-grid">
        {clubs?.map((c, i) => (
          <motion.article key={c.id} className="club-card" initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }} whileHover={{ y: -8 }} transition={{ duration: 0.7, delay: 0.1 + i * 0.08, ease }}>
            <div className="club-top">
              <ClubLogo club={c} size={96} />
              <h2>{c.name}</h2>
              <span className="uid">{c.uid}</span>
            </div>
            {c.stadium_level > 0 && (
              <div className="club-stadium">
                {c.stadium_photo && <img src={c.stadium_photo} alt={c.stadium_name} />}
                <div><small>Stadium · Level {c.stadium_level}</small><strong>{c.stadium_name}</strong><span>{c.stadium_venue}</span></div>
              </div>
            )}
            <div className="club-manager">
              {c.manager_photo ? <img src={c.manager_photo} alt={c.manager_name} /> : <span className="mgr-empty">?</span>}
              <div><small>Club Manager</small><strong>{c.manager_name || "Not assigned yet"}</strong></div>
            </div>
          </motion.article>
        ))}
      </div>
      {clubs?.length === 0 && <p className="empty-note">No clubs yet.</p>}
    </div>
  );
}
