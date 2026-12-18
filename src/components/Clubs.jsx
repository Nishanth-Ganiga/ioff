import { motion } from "framer-motion";
import { allClubs } from "../lib/clubs";
import { getManager } from "../lib/players";
import { getStadium } from "../lib/stadium";
import ClubLogo from "./ClubLogo";

const ease = [0.16, 1, 0.3, 1];

export default function Clubs() {
  const clubs = allClubs();
  return (
    <div className="portal">
      <motion.div className="portal-head" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease }}>
        <div>
          <a href="#/" className="back-link">← Home</a>
          <h1>IOFF Clubs</h1>
          <p className="portal-sub">{clubs.length} member clubs and their managers.</p>
        </div>
      </motion.div>

      <div className="clubs-grid">
        {clubs.map((c, i) => {
          const m = getManager(c.id);
          const st = getStadium(c.id);
          return (
            <motion.article key={c.id} className="club-card" initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }} whileHover={{ y: -8 }} transition={{ duration: 0.7, delay: 0.1 + i * 0.1, ease }}>
              <div className="club-top">
                <ClubLogo club={c} size={96} />
                <h2>{c.name}</h2>
                <span className="uid">{c.uid}</span>
              </div>
              {st.level > 0 && (
                <div className="club-stadium">
                  {st.photo && <img src={st.photo} alt={st.name} />}
                  <div><small>Stadium · Level {st.level}</small><strong>{st.name}</strong><span>{st.venue}</span></div>
                </div>
              )}
              <div className="club-manager">
                {m ? <img src={m.photo} alt={m.name} /> : <span className="mgr-empty">?</span>}
                <div>
                  <small>Club Manager</small>
                  <strong>{m ? m.name : "Not assigned yet"}</strong>
                </div>
              </div>
            </motion.article>
          );
        })}
      </div>
    </div>
  );
}
