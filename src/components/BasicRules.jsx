import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView } from "framer-motion";
import { SECTIONS, PRINCIPLES, TAGLINES, RULES_VERSION, VALID_EXAMPLES, INVALID_EXAMPLES, checkCombination } from "../data/rules";

const ease = [0.16, 1, 0.3, 1];
const pad = (n) => String(n).padStart(2, "0");

/* ---------- generic blocks ---------- */
function List({ items, ordered, grid, split }) {
  return (
    <ul className={`r-list ${grid ? "grid" : ""} ${ordered ? "ordered" : ""}`}>
      {items.map((t, i) => {
        const [head, ...rest] = split ? t.split(" – ") : [null];
        return (
          <motion.li key={i} initial={{ opacity: 0, x: -24 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, margin: "-40px" }} transition={{ duration: 0.5, delay: Math.min(i, 6) * 0.05, ease }}>
            <span className="bullet">{ordered ? i + 1 : "⚽"}</span>
            <span>{split ? <><strong>{head}</strong> – {rest.join(" – ")}</> : t}</span>
          </motion.li>
        );
      })}
    </ul>
  );
}

function Cards({ cards }) {
  return (
    <div className="card-grid">
      {cards.map((c, i) => (
        <motion.div key={c.tone} className={`rcard ${c.tone}`} initial={{ opacity: 0, y: 40, rotate: i ? 3 : -3 }} whileInView={{ opacity: 1, y: 0, rotate: 0 }} viewport={{ once: true }} transition={{ duration: 0.7, ease }}>
          <div className="card-chip" />
          <h4>{c.title}</h4>
          <p>{c.lead}</p>
          <ul>{c.items.map((t) => <li key={t}>{t}</li>)}</ul>
          {c.subTitle && (<><h5>{c.subTitle}</h5><ul>{c.subItems.map((t) => <li key={t}>{t}</li>)}</ul></>)}
        </motion.div>
      ))}
    </div>
  );
}

/* ---------- interactive extras ---------- */
function Sets() {
  return (
    <div className="set-chips">
      {[3, 4, 5, 6, 7, 8].map((n, i) => (
        <motion.div key={n} initial={{ opacity: 0, scale: 0.5 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} whileHover={{ y: -6, scale: 1.06 }} transition={{ type: "spring", stiffness: 260, damping: 18, delay: i * 0.07 }}>
          <b>{n}</b><span>Sets</span>
        </motion.div>
      ))}
    </div>
  );
}

function Combo() {
  const [val, setVal] = useState("");
  const reason = checkCombination(val);
  const ok = val.length > 0 && !reason;
  const Chip = ({ code, why, good }) => (
    <button type="button" className={`ex ${good ? "good" : "bad"}`} onClick={() => setVal(code)}>
      <span className="ex-mark">{good ? "✓" : "✗"}</span>
      <span className="ex-code">{code}</span>
      <span className="ex-why">{good ? "Valid" : "Invalid"} – {why}</span>
    </button>
  );
  return (
    <div className="combo">
      <motion.div className="tester" initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7, ease }}>
        <h4>Try a combination</h4>
        <input value={val} onChange={(e) => setVal(e.target.value.replace(/\s/g, "").slice(0, 8))} placeholder="e.g. 369874" inputMode="numeric" aria-label="Test a six-digit combination" />
        <div className="digits">
          {Array.from({ length: 6 }).map((_, i) => (
            <motion.span key={i} className={val[i] ? (ok ? "ok" : reason ? "no" : "") : ""} animate={{ scale: val[i] ? [1, 1.18, 1] : 1 }} transition={{ duration: 0.25 }}>{val[i] || ""}</motion.span>
          ))}
        </div>
        <AnimatePresence mode="wait">
          <motion.p key={val + String(ok)} className={`verdict ${val ? (ok ? "ok" : "no") : ""}`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
            {val ? (ok ? "✓ Valid combination" : `✗ Invalid – ${reason}`) : reason}
          </motion.p>
        </AnimatePresence>
      </motion.div>

      <div className="ex-cols">
        <div><h4 className="good-h">Valid combinations</h4>{VALID_EXAMPLES.map(([c, w]) => <Chip key={c} code={c} why={w} good />)}</div>
        <div><h4 className="bad-h">Invalid combinations</h4>{INVALID_EXAMPLES.map(([c, w]) => <Chip key={c} code={c} why={w} />)}</div>
      </div>
    </div>
  );
}

const TARGET = "369874", STRIKE = "369124", BLOCK = "123456";
function GoalDemo() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  const hits = (g) => [...g].map((d, i) => d === TARGET[i]);
  const sH = hits(STRIKE), bH = hits(BLOCK);
  const s = sH.filter(Boolean).length, b = bH.filter(Boolean).length;
  const Row = ({ label, digits, marks, base }) => (
    <div className="g-row">
      <span className="g-label">{label}</span>
      <div className="g-digits">
        {[...digits].map((d, i) => (
          <div key={i} className="g-cell">
            <motion.span className={`g-d ${marks ? (marks[i] ? "hit" : "miss") : "target"}`} initial={{ rotateX: 90, opacity: 0 }} animate={inView ? { rotateX: 0, opacity: 1 } : {}} transition={{ duration: 0.5, delay: base + i * 0.12, ease }}>{d}</motion.span>
            {marks && <motion.small className={marks[i] ? "hit" : "miss"} initial={{ opacity: 0 }} animate={inView ? { opacity: 1 } : {}} transition={{ delay: base + i * 0.12 + 0.4 }}>{marks[i] ? "✓" : "✗"}</motion.small>}
          </div>
        ))}
      </div>
    </div>
  );
  return (
    <div className="demo" ref={ref}>
      <h4>Example</h4>
      <Row label="Secret target" digits={TARGET} base={0} />
      <Row label="Striker submission" digits={STRIKE} marks={sH} base={0.8} />
      <Row label="Blocker submission" digits={BLOCK} marks={bH} base={1.8} />
      <motion.div className="g-result" initial={{ opacity: 0, y: 20 }} animate={inView ? { opacity: 1, y: 0 } : {}} transition={{ delay: 2.8, duration: 0.6, ease }}>
        <div><small>Striker matches</small><b>{s}</b></div>
        <div><small>Blocker matches</small><b>{b}</b></div>
        <div className="final"><small>Final goals</small><b>{Math.max(0, s - b)} - 0</b></div>
      </motion.div>
    </div>
  );
}

function Formula() {
  const [S, setS] = useState(5), [B, setB] = useState(2);
  const goals = Math.max(0, S - B);
  const ex = [[5, 2], [4, 0], [3, 3], [2, 5]];
  const Step = ({ label, v, set }) => (
    <div className="stepper"><small>{label}</small>
      <div><button onClick={() => set(Math.max(0, v - 1))} aria-label={`Decrease ${label}`}>−</button><b>{v}</b><button onClick={() => set(Math.min(6, v + 1))} aria-label={`Increase ${label}`}>+</button></div>
    </div>
  );
  return (
    <div className="demo formula">
      <motion.p className="formula-line" initial={{ opacity: 0, scale: 0.9 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ duration: 0.6, ease }}>
        FINAL GOALS = MAXIMUM OF ZERO OR <span>(STRIKER MATCHES − BLOCKER MATCHES)</span>
      </motion.p>
      <div className="calc">
        <Step label="Striker matches" v={S} set={setS} />
        <span className="op">−</span>
        <Step label="Blocker matches" v={B} set={setB} />
        <span className="op">=</span>
        <div className="stepper out"><small>Final goals</small><AnimatePresence mode="popLayout"><motion.b key={goals} initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 20, opacity: 0 }}>{goals}</motion.b></AnimatePresence></div>
      </div>
      <div className="ex-row">
        {ex.map(([s, b], i) => (
          <button key={i} className={S === s && B === b ? "on" : ""} onClick={() => { setS(s); setB(b); }}>
            <small>Example {i + 1}</small>
            <span>Striker {s} · Blocker {b}</span>
            <strong>Final goals: {Math.max(0, s - b)}</strong>
          </button>
        ))}
      </div>
    </div>
  );
}

function Points() {
  return (
    <div className="points">
      {[["Win", 3], ["Draw", 1], ["Loss", 0]].map(([l, p], i) => (
        <motion.div key={l} initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} whileHover={{ y: -6 }} transition={{ duration: 0.6, delay: i * 0.12, ease }}>
          <b>{p}</b><span>{p === 1 ? "Point" : "Points"}</span><em>{l}</em>
        </motion.div>
      ))}
    </div>
  );
}

const EXTRAS = { sets: Sets, combo: Combo, goalDemo: GoalDemo, formula: Formula, points: Points };

/* ---------- page ---------- */
function Section({ s }) {
  return (
    <section id={`rule-${s.n}`} className="rule-sec" data-n={s.n}>
      <motion.header initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-60px" }} transition={{ duration: 0.7, ease }}>
        <span className="rule-num">{pad(s.n)}</span>
        <div><span className="rule-icon">{s.icon}</span><h2>{s.title}</h2></div>
        <motion.i initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ duration: 0.9, delay: 0.2, ease }} />
      </motion.header>
      {s.blocks.map((b, i) => {
        if (b.type === "list") return <List key={i} {...b} />;
        if (b.type === "cards") return <Cards key={i} cards={b.cards} />;
        if (b.type === "text") return <p key={i} className={`r-text ${b.strong ? "strong" : ""}`}>{b.text}</p>;
        const X = EXTRAS[b.name];
        return <X key={i} />;
      })}
    </section>
  );
}

export default function BasicRules() {
  const [active, setActive] = useState(1);
  const [progress, setProgress] = useState(0);
  const [tocOpen, setTocOpen] = useState(false);
  const root = useRef(null);

  useEffect(() => {
    const scroller = root.current?.closest(".page");
    if (!scroller) return;
    const onScroll = () => setProgress(scroller.scrollTop / Math.max(1, scroller.scrollHeight - scroller.clientHeight));
    scroller.addEventListener("scroll", onScroll, { passive: true });
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => e.isIntersecting && setActive(Number(e.target.dataset.n)));
    }, { rootMargin: "-25% 0px -65% 0px" });
    root.current.querySelectorAll(".rule-sec").forEach((el) => io.observe(el));
    return () => { scroller.removeEventListener("scroll", onScroll); io.disconnect(); };
  }, []);

  const jump = (n) => { document.getElementById(`rule-${n}`)?.scrollIntoView({ behavior: "smooth", block: "start" }); setTocOpen(false); };

  return (
    <div className="rulebook" ref={root}>
      <div className="read-progress" style={{ transform: `scaleX(${progress})` }} />

      <motion.div className="rb-hero" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease }}>
        <a href="#/rules" className="back-link">← Rules</a>
        <motion.img src="/ioff-emblem.png" alt="" animate={{ y: [0, -10, 0] }} transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }} />
        <span className="kicker">Official Rulebook</span>
        <h1>Basic Online Football Rules</h1>
        <p className="rb-sub">International Online Football Federation (IOFF)<br />Official Online Football Rules &amp; Regulations</p>
        <span className="rb-version">{RULES_VERSION}</span>
      </motion.div>

      <div className="rb-layout">
        <aside className={`toc ${tocOpen ? "open" : ""}`}>
          <button className="toc-toggle" onClick={() => setTocOpen(!tocOpen)}>Contents · {pad(active)} ▾</button>
          <ol>
            {SECTIONS.map((s) => (
              <li key={s.n}><button className={active === s.n ? "on" : ""} onClick={() => jump(s.n)}><b>{pad(s.n)}</b>{s.title}</button></li>
            ))}
          </ol>
        </aside>

        <div className="rb-content">
          {SECTIONS.map((s) => <Section key={s.n} s={s} />)}

          <section className="principles">
            <motion.h2 initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>Official IOFF Game Principles</motion.h2>
            <div className="pr-grid">
              {PRINCIPLES.map((p, i) => (
                <motion.div key={p} initial={{ opacity: 0, scale: 0.8 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} whileHover={{ y: -4 }} transition={{ duration: 0.4, delay: (i % 4) * 0.07, ease }}>
                  <span>{pad(i + 1)}</span>{p}
                </motion.div>
              ))}
            </div>
            <motion.div className="finale" initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.9, ease }}>
              <img src="/ioff-emblem.png" alt="IOFF emblem" />
              <strong>INTERNATIONAL ONLINE FOOTBALL FEDERATION (IOFF)</strong>
              <p>{TAGLINES[0]}</p>
              <p className="big-tag">{TAGLINES[1]}</p>
            </motion.div>
          </section>
        </div>
      </div>
    </div>
  );
}
