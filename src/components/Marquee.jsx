const words = ["Fair Play", "Unity", "Excellence", "Respect", "Passion", "Integrity", "Global Community", "Innovation"];

export default function Marquee() {
  const row = [...words, ...words];
  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee-track">
        {row.concat(row).map((w, i) => (
          <span key={i}>{w}<b>⚽</b></span>
        ))}
      </div>
    </div>
  );
}
