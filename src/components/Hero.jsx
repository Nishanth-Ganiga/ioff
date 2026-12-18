import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import Marquee from "./Marquee";

const INSTAGRAM_URL = "https://www.instagram.com/iocf_official/";

export default function Hero() {
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 80, damping: 15 });
  const sy = useSpring(my, { stiffness: 80, damping: 15 });
  const rotateY = useTransform(sx, [-1, 1], [-12, 12]);
  const rotateX = useTransform(sy, [-1, 1], [10, -10]);

  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    mx.set(((e.clientX - r.left) / r.width) * 2 - 1);
    my.set(((e.clientY - r.top) / r.height) * 2 - 1);
  };
  const onLeave = () => { mx.set(0); my.set(0); };

  const up = (i) => ({
    initial: { opacity: 0, y: 40 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.8, delay: 0.3 + i * 0.12, ease: [0.16, 1, 0.3, 1] },
  });

  return (
    <div className="page-inner hero" onMouseMove={onMove} onMouseLeave={onLeave}>
      <div className="hero-inner">
        <div className="hero-copy">
          <motion.span className="eyebrow" {...up(0)}>
            <i /> International Online Football Federation
          </motion.span>
          <motion.span className="est" {...up(0.5)}>
            <b /> Established 2015 <b />
          </motion.span>
          <motion.h1 {...up(1)}>
            One Game.<br />
            <em>One World.</em><br />
            Online.
          </motion.h1>
          <motion.p className="lead" {...up(2)}>
            IOFF unites players, clubs and nations on a single global stage —
            governing and growing competitive football in the digital era with
            integrity, fair play and passion.
          </motion.p>
          <motion.div className="assoc" {...up(3)}>
            <span>In association with</span>
            <strong>IOSF</strong>
            <em>International Online Sports Federation</em>
          </motion.div>
          <motion.div className="hero-actions" {...up(4)}>
            <a className="btn btn-gold" href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="3" y="3" width="18" height="18" rx="5" />
                <circle cx="12" cy="12" r="4" />
                <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
              </svg>
              Follow us on Instagram
            </a>
          </motion.div>
        </div>

        <motion.div
          className="hero-emblem"
          initial={{ opacity: 0, scale: 0.6, rotate: -8 }}
          animate={{ opacity: 1, scale: 1, rotate: 0 }}
          transition={{ duration: 1.2, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="ring ring-1" />
          <div className="ring ring-2" />
          <motion.div style={{ rotateX, rotateY, transformPerspective: 900 }} className="emblem-tilt">
            <motion.img
              src="/ioff-emblem.png"
              alt="IOFF International Online Football Federation emblem"
              draggable="false"
              animate={{ y: [0, -16, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            />
          </motion.div>
        </motion.div>
      </div>
      <Marquee />
    </div>
  );
}
