import { motion } from "framer-motion";

export default function Navbar() {
  return (
    <motion.header
      className="navbar"
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
    >
      <a href="#/" className="brand" aria-label="IOFF home">
        <img src="/ioff-emblem.png" alt="IOFF emblem" />
        <span>IOFF</span>
      </a>
      <div className="nav-right"><a className="nav-follow" href="#/clubs">Clubs</a><a className="nav-follow" href="#/rules">Rules</a><a className="nav-follow" href="https://www.instagram.com/iocf_official/" target="_blank" rel="noopener noreferrer">
        Follow us on Instagram
      </a>
      <a className="nav-login btn btn-gold" href="#/login">Login</a></div>
    </motion.header>
  );
}
