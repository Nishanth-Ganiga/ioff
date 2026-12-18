import { motion } from "framer-motion";

export default function RulesHub() {
  return (
    <div className="portal">
      <motion.div className="portal-head" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}>
        <div>
          <a href="#/" className="back-link">← Home</a>
          <h1>Rules &amp; Regulations</h1>
          <p className="portal-sub">Everything you need to play IOFF Online Football.</p>
        </div>
      </motion.div>

      <div className="tiles">
        <motion.a
          href="#/rules/basic"
          className="tile"
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          whileHover={{ y: -8 }}
          transition={{ duration: 0.7, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
        >
          <span className="tile-icon">📖</span>
          <h2>Basic Online Football Rules</h2>
          <p>The official IOFF rulebook: sets, six-digit combinations, strikes, blocks, scoring, cards and more.</p>
          <span className="tile-foot">23 sections · Version 1.0 <b>→</b></span>
        </motion.a>
      </div>
    </div>
  );
}
