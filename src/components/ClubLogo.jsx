export default function ClubLogo({ club, size = 72 }) {
  const logo = club.logo || club.logo_url;
  const initials = club.name.split(" ").map((w) => w[0]).join("").slice(0, 3).toUpperCase();
  return logo ? (
    <img className="club-logo" src={logo} alt={`${club.name} logo`} style={{ width: size, height: size }} />
  ) : (
    <span className="club-logo fallback" style={{ width: size, height: size, fontSize: size * 0.36 }}>{initials}</span>
  );
}
