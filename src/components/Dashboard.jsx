import { motion } from "framer-motion";
import { CLUBS, getSession, signOut } from "../lib/auth";
import { formatCredits, getBalance } from "../lib/credits";
import { getStadium } from "../lib/stadium";
import { getClubInfo } from "../lib/clubs";
import ClubLogo from "./ClubLogo";
import { getManager, loadPlayers } from "../lib/players";

export default function Dashboard() {
  const session = getSession();
  const logout = () => { signOut(); window.location.hash = "#/login"; };

  if (session.role === "admin") {
    const total = CLUBS.reduce((n, c) => n + loadPlayers(c.id).length, 0);
    return (
      <div className="portal">
        <motion.div className="portal-head" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}>
          <div>
            <span className="kicker">Admin Panel</span>
            <h1>IOFF Administration</h1>
          </div>
          <button className="btn btn-ghost" onClick={logout}>Log out</button>
        </motion.div>

        <div className="tiles">
          <motion.a
            href="#/admin/players"
            className="tile"
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ y: -8 }}
            transition={{ duration: 0.7, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
          >
            <span className="tile-icon">📋</span>
            <h2>Registered Players</h2>
            <p>Browse every club and view the players each one has registered.</p>
            <span className="tile-foot">{CLUBS.length} clubs · {total} players <b>→</b></span>
          </motion.a>
          <motion.a href="#/admin/clubs" className="tile" initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} whileHover={{ y: -8 }} transition={{ duration: 0.7, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}>
            <span className="tile-icon">🏟️</span>
            <h2>Club Details</h2>
            <p>Edit each club's name, logo and manager.</p>
            <span className="tile-foot">{CLUBS.length} clubs <b>→</b></span>
          </motion.a>
          <motion.a href="#/rules" className="tile" initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} whileHover={{ y: -8 }} transition={{ duration: 0.7, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}>
            <span className="tile-icon">📖</span>
            <h2>Rules &amp; Regulations</h2>
            <p>Read the official IOFF Basic Online Football Rules.</p>
            <span className="tile-foot">Open rulebook <b>→</b></span>
          </motion.a>
        </div>
      </div>
    );
  }

  if (session.role === "referee") {
    return (
      <div className="portal">
        <motion.div className="portal-head" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}>
          <div>
            <span className="kicker">Referee Portal</span>
            <h1>Welcome, Referee</h1>
            <p className="portal-sub">Referee ID: <span className="uid">{session.uid}</span> · Match officiating tools are coming soon.</p>
          </div>
          <button className="btn btn-ghost" onClick={logout}>Log out</button>
        </motion.div>
        <div className="tiles">
          <motion.a href="#/rules" className="tile" initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} whileHover={{ y: -8 }} transition={{ duration: 0.7, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}>
            <span className="tile-icon">📖</span>
            <h2>Rules &amp; Regulations</h2>
            <p>Read the official IOFF Basic Online Football Rules.</p>
            <span className="tile-foot">Open rulebook <b>→</b></span>
          </motion.a>
        </div>
      </div>
    );
  }

  const count = loadPlayers(session.clubId).length;
  const manager = getManager(session.clubId);
  const clubInfo = getClubInfo(session.clubId) || { name: session.name, logo: "" };
  return (
    <div className="portal">
      <motion.div className="portal-head" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}>
        <div>
          <span className="kicker">Club Manager Portal</span>
          <div className="club-title"><ClubLogo club={clubInfo} size={64} /><h1>{clubInfo.name}</h1></div>
          <p className="portal-sub">Club ID: <span className="uid">{session.uid}</span> · {manager ? <>Manager: <strong>{manager.name}</strong></> : "Register yourself as a player and mark yourself as manager"}</p>
        </div>
        <button className="btn btn-ghost" onClick={logout}>Log out</button>
      </motion.div>

      <div className="tiles">
        <motion.a
          href="#/players"
          className="tile"
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          whileHover={{ y: -8 }}
          transition={{ duration: 0.7, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
        >
          <span className="tile-icon">👥</span>
          <h2>Register Your Players</h2>
          <p>Add players with photo, country, jersey name and number. Edit anytime.</p>
          <span className="tile-foot">{count} registered <b>→</b></span>
        </motion.a>
        <motion.a href="#/stadium" className="tile" initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} whileHover={{ y: -8 }} transition={{ duration: 0.7, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}>
          <span className="tile-icon">🏟️</span>
          <h2>Stadium</h2>
          <p>Build your stadium and upgrade it as your club plays more matches.</p>
          <span className="tile-foot">{getStadium(session.clubId).level ? `Level ${getStadium(session.clubId).level}` : "Not built yet"} <b>→</b></span>
        </motion.a>
        <motion.div className="tile static credits" initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}>
          <span className="tile-icon">💰</span>
          <h2>Club Credits</h2>
          <strong className="credit-amt">{formatCredits(getBalance(session.clubId))}</strong>
          <p>Every club starts IOFF with 50,000 credits.</p>
        </motion.div>
          <motion.a href="#/rules" className="tile" initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} whileHover={{ y: -8 }} transition={{ duration: 0.7, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}>
            <span className="tile-icon">📖</span>
            <h2>Rules &amp; Regulations</h2>
            <p>Read the official IOFF Basic Online Football Rules.</p>
            <span className="tile-foot">Open rulebook <b>→</b></span>
          </motion.a>
      </div>
    </div>
  );
}
