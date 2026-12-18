import { motion } from "framer-motion";
import { supabase } from "../lib/supabase";
import { fetchClubs } from "../lib/clubs";
import { listPlayers, playerCountsByClub } from "../lib/players";
import { getCountry, flagUrl } from "../lib/countries";
import { useLoad } from "../lib/useLoad";
import { ErrorNote, Loading } from "./Status";
import ClubLogo from "./ClubLogo";

const ease = [0.16, 1, 0.3, 1];

function ClubList() {
  const { data, error, loading, reload } = useLoad(async () => {
    const [clubs, counts, { data: pl, error: e }] = await Promise.all([fetchClubs(), playerCountsByClub(), supabase.from("players").select("id, name")]);
    if (e) throw new Error(e.message);
    const players = Object.fromEntries(pl.map((x) => [x.id, x.name]));
    return { clubs, counts, names: players };
  });
  return (
    <div className="portal">
      <motion.div className="portal-head" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease }}>
        <div>
          <a href="#/dashboard" className="back-link">← Admin Panel</a>
          <h1>Registered Players</h1>
          <p className="portal-sub">Select a club to view its registered players.</p>
        </div>
      </motion.div>
      {loading && <Loading />}
      {error && <ErrorNote error={error} onRetry={reload} />}
      <div className="tiles">
        {data?.clubs.map((c, i) => {
          const n = data.counts[c.id] || 0;
          const m = data.names[c.manager_player_id];
          return (
            <motion.a key={c.id} href={`#/admin/players/${c.id}`} className="tile club-tile" initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} whileHover={{ y: -8 }} transition={{ duration: 0.6, delay: 0.1 + i * 0.08, ease }}>
              <ClubLogo club={c} size={72} />
              <h2>{c.name}</h2>
              <span className="uid">{c.uid}</span>
              <p className="club-mgr">{m ? <>Manager: <strong>{m}</strong></> : "No manager assigned"}</p>
              <span className="tile-foot">{n} {n === 1 ? "player" : "players"} <b>→</b></span>
            </motion.a>
          );
        })}
      </div>
    </div>
  );
}

function ClubPlayers({ clubId }) {
  const { data, error, loading, reload } = useLoad(async () => {
    const clubs = await fetchClubs();
    const club = clubs.find((c) => c.id === clubId);
    return { club, players: club ? await listPlayers(clubId) : [] };
  }, [clubId]);
  if (loading) return <div className="portal"><Loading /></div>;
  if (error) return <div className="portal"><ErrorNote error={error} onRetry={reload} /></div>;
  const { club, players } = data;
  if (!club) return <div className="portal"><a href="#/admin/players" className="back-link">← All clubs</a><p className="empty-note">Club not found.</p></div>;
  const manager = players.find((p) => p.id === club.manager_player_id);
  return (
    <div className="portal">
      <motion.div className="portal-head" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease }}>
        <div>
          <a href="#/admin/players" className="back-link">← All clubs</a>
          <div className="club-title"><ClubLogo club={club} size={64} /><h1>{club.name}</h1></div>
          <p className="portal-sub">Club ID: <span className="uid">{club.uid}</span> · {players.length} registered {players.length === 1 ? "player" : "players"} · {manager ? <>Manager: <strong>{manager.name}</strong></> : "No manager assigned"}</p>
        </div>
      </motion.div>
      {players.length === 0 ? <p className="empty-note">This club hasn't registered any players yet.</p> : (
        <div className="player-list admin-list">
          {players.map((p, i) => {
            const c = getCountry(p.country);
            return (
              <motion.article key={p.id} className={`player ${p.id === club.manager_player_id ? "is-manager" : ""}`} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: i * 0.04, ease }}>
                <img className="p-photo" src={p.photo} alt={p.name} />
                <span className="p-num">{p.jerseyNumber}</span>
                <div className="p-info">
                  <strong>{p.name}</strong>
                  {p.id === club.manager_player_id && <span className="mgr-badge">★ Club Manager</span>}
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

export default function AdminPlayers({ clubId }) {
  return clubId ? <ClubPlayers clubId={clubId} key={clubId} /> : <ClubList />;
}
