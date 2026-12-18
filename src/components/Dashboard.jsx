import { motion } from "framer-motion";
import { getSession, signOut } from "../lib/auth";
import { supabase } from "../lib/supabase";
import { formatCredits, getBalance } from "../lib/credits";
import { fetchClub } from "../lib/clubs";
import { listPlayers } from "../lib/players";
import { getStadium } from "../lib/stadium";
import { useLoad } from "../lib/useLoad";
import { ErrorNote, Loading } from "./Status";
import ClubLogo from "./ClubLogo";

const ease = [0.16, 1, 0.3, 1];
const Tile = ({ href, icon, title, text, foot, delay = 0.15, className = "" }) => {
  const C = href ? motion.a : motion.div;
  return (
    <C href={href} className={`tile ${href ? "" : "static"} ${className}`} initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} whileHover={href ? { y: -8 } : undefined} transition={{ duration: 0.7, delay, ease }}>
      <span className="tile-icon">{icon}</span>
      <h2>{title}</h2>
      {text}
      {foot}
    </C>
  );
};
const Head = ({ kicker, title, sub, onLogout, children }) => (
  <motion.div className="portal-head" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease }}>
    <div>
      <span className="kicker">{kicker}</span>
      {children || <h1>{title}</h1>}
      {sub && <p className="portal-sub">{sub}</p>}
    </div>
    <button className="btn btn-ghost" onClick={onLogout}>Log out</button>
  </motion.div>
);
const RulesTile = ({ delay }) => <Tile href="#/rules" icon="📖" title="Rules & Regulations" delay={delay} text={<p>Read the official IOFF Basic Online Football Rules.</p>} foot={<span className="tile-foot">Open rulebook <b>→</b></span>} />;

function Admin({ logout }) {
  const { data, error, loading, reload } = useLoad(async () => {
    const [c, p] = await Promise.all([supabase.from("clubs").select("id", { count: "exact", head: true }), supabase.from("players").select("id", { count: "exact", head: true })]);
    return { clubs: c.count ?? 0, players: p.count ?? 0 };
  });
  return (
    <div className="portal">
      <Head kicker="Admin Panel" title="IOFF Administration" onLogout={logout} />
      {error && <ErrorNote error={error} onRetry={reload} />}
      <div className="tiles">
        <Tile href="#/admin/players" icon="📋" title="Registered Players" text={<p>Browse every club and view the players each one has registered.</p>} foot={<span className="tile-foot">{loading ? "…" : `${data?.clubs} clubs · ${data?.players} players`} <b>→</b></span>} />
        <Tile href="#/admin/clubs" icon="🏟️" title="Club Details" delay={0.25} text={<p>Create clubs and edit each club's name, logo and manager.</p>} foot={<span className="tile-foot">{loading ? "…" : `${data?.clubs} clubs`} <b>→</b></span>} />
        <Tile href="#/admin/logins" icon="🔑" title="Manager & Referee Logins" delay={0.3} text={<p>Create logins and change a manager's or referee's email and password.</p>} foot={<span className="tile-foot">Manage logins <b>→</b></span>} />
        <RulesTile delay={0.35} />
      </div>
    </div>
  );
}

function Club({ session, logout }) {
  const { data, error, loading, reload } = useLoad(async () => {
    const [club, players, stadium, balance] = await Promise.all([fetchClub(session.clubId), listPlayers(session.clubId), getStadium(session.clubId), getBalance(session.clubId)]);
    return { club, players, stadium, balance, manager: players.find((p) => p.id === club?.manager_player_id) };
  });
  if (loading) return <div className="portal"><Loading /></div>;
  if (error) return <div className="portal"><ErrorNote error={error} onRetry={reload} /></div>;
  const { club, players, stadium, balance, manager } = data;
  return (
    <div className="portal">
      <Head kicker="Club Manager Portal" onLogout={logout} sub={<>Club ID: <span className="uid">{club.uid}</span> · {manager ? <>Manager: <strong>{manager.name}</strong></> : "Register yourself as a player and mark yourself as manager"}</>}>
        <div className="club-title"><ClubLogo club={club} size={64} /><h1>{club.name}</h1></div>
      </Head>
      <div className="tiles">
        <Tile href="#/players" icon="👥" title="Register Your Players" text={<p>Add players with photo, country, jersey name and number. Edit anytime.</p>} foot={<span className="tile-foot">{players.length} registered <b>→</b></span>} />
        <Tile href="#/stadium" icon="🏟️" title="Stadium" delay={0.2} text={<p>Build your stadium and upgrade it as your club plays more matches.</p>} foot={<span className="tile-foot">{stadium.level ? `Level ${stadium.level}` : "Not built yet"} <b>→</b></span>} />
        <Tile icon="💰" title="Club Credits" delay={0.25} className="credits" text={<><strong className="credit-amt">{formatCredits(balance)}</strong><p>Every club starts IOFF with 50,000 credits.</p></>} />
        <RulesTile delay={0.3} />
      </div>
    </div>
  );
}

function Referee({ session, logout }) {
  return (
    <div className="portal">
      <Head kicker="Referee Portal" title="Welcome, Referee" onLogout={logout} sub={<>Referee ID: <span className="uid">{session.uid}</span> · Match officiating tools are coming soon.</>} />
      <div className="tiles"><RulesTile /></div>
    </div>
  );
}

export default function Dashboard() {
  const session = getSession();
  const logout = async () => { await signOut(); window.location.hash = "#/login"; };
  if (!session) return null;
  if (session.role === "admin") return <Admin logout={logout} />;
  if (session.role === "referee") return <Referee session={session} logout={logout} />;
  return <Club session={session} logout={logout} />;
}
