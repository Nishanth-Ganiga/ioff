import { motion } from "framer-motion";
import { allClubs } from "../lib/clubs";
import ClubLogo from "./ClubLogo";
import { getManager, getManagerId, loadPlayers } from "../lib/players";
import { getCountry, flagUrl } from "../lib/countries";

const ease = [0.16, 1, 0.3, 1];

export default function AdminPlayers({ clubId }) {
  const clubs = allClubs();
  const club = clubs.find((c) => c.id === clubId);

  // Step 1: all clubs
  if (!club) {
    return (
      <div className="portal">
        <motion.div className="portal-head" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease }}>
          <div>
            <a href="#/dashboard" className="back-link">← Admin Panel</a>
            <h1>Registered Players</h1>
            <p className="portal-sub">Select a club to view its registered players.</p>
          </div>
        </motion.div>

        <div className="tiles">
          {clubs.map((c, i) => {
            const n = loadPlayers(c.id).length;
            const m = getManager(c.id);
            return (
              <motion.a key={c.id} href={`#/admin/players/${c.id}`} className="tile club-tile" initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} whileHover={{ y: -8 }} transition={{ duration: 0.6, delay: 0.1 + i * 0.08, ease }}>
                <ClubLogo club={c} size={72} />
                <h2>{c.name}</h2>
                <span className="uid">{c.uid}</span>
                <p className="club-mgr">{m ? <>Manager: <strong>{m.name}</strong></> : "No manager assigned"}</p>
                <span className="tile-foot">{n} {n === 1 ? "player" : "players"} <b>→</b></span>
              </motion.a>
            );
          })}
        </div>
      </div>
    );
  }

  // Step 2: one club's players (read-only)
  const players = loadPlayers(club.id);
  const managerId = getManagerId(club.id);
  const manager = players.find((p) => p.id === managerId);
  return (
    <div className="portal">
      <motion.div className="portal-head" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease }}>
        <div>
          <a href="#/admin/players" className="back-link">← All clubs</a>
          <h1>{club.name}</h1>
          <p className="portal-sub">Club ID: <span className="uid">{club.uid}</span> · {players.length} registered {players.length === 1 ? "player" : "players"} · {manager ? <>Manager: <strong>{manager.name}</strong></> : "No manager assigned"}</p>
        </div>
      </motion.div>

      {players.length === 0 ? (
        <p className="empty-note">This club hasn't registered any players yet.</p>
      ) : (
        <div className="player-list admin-list">
          {players.map((p, i) => {
            const c = getCountry(p.country);
            return (
              <motion.article key={p.id} className={`player ${p.id === managerId ? "is-manager" : ""}`} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: i * 0.04, ease }}>
                <img className="p-photo" src={p.photo} alt={p.name} />
                <span className="p-num">{p.jerseyNumber}</span>
                <div className="p-info">
                  <strong>{p.name}</strong>
                  {p.id === managerId && <span className="mgr-badge">★ Club Manager</span>}
                  <span className="p-jersey">{p.jerseyName} · #{p.jerseyNumber}</span>
                  {c && <span className="p-country"><img src={flagUrl(c.code)} alt="" /> {c.name}</span>}
                </div>
              </motion.article>
            );
          })}
        </div>
      )}
    </div>
  );
}
