// TEMPORARY demo auth — credentials are hard-coded and visible in the browser bundle.
// Replace with Supabase before going live:
//   const { data, error } = await supabase.auth.signInWithPassword({ email, password });
const DEMO_USERS = [
  { role: "admin", username: "Admin", password: "Admin", name: "Administrator" },
  { role: "club", uid: "IOFF-C-001", username: "RealMadrid", password: "RealMadrid", name: "Real Madrid" },
  { role: "club", uid: "IOFF-C-002", username: "FCBarcelona", password: "FCBarcelona", name: "FC Barcelona" },
  { role: "referee", uid: "IOFF-R-001", username: "Referee", password: "Referee", name: "Referee" },
  { role: "club", uid: "IOFF-C-003", username: "Club", password: "Club", name: "Demo Club" },
];
const KEY = "ioff-session";

// Every club (IOFF-C-xxx) and referee (IOFF-R-xxx) has a unique permanent ID. Users can sign in with username or ID.
// Clubs known to the federation (derived from club accounts for now; will be a Supabase table).
export const CLUBS = DEMO_USERS.filter((u) => u.role === "club").map((u) => ({ id: u.username.replace(/\s+/g, "").toLowerCase(), uid: u.uid, name: u.name }));
const norm = (s) => s.replace(/\s+/g, "").toLowerCase();

export async function signIn({ role, email, password }) {
  await new Promise((r) => setTimeout(r, 500));
  const u = DEMO_USERS.find((x) => x.role === role && (norm(x.username) === norm(email) || (x.uid && norm(x.uid) === norm(email))) && x.password.replace(/\s+/g, "") === password.replace(/\s+/g, ""));
  if (u) {
    sessionStorage.setItem(KEY, JSON.stringify({ role, email: u.username, name: u.name, uid: u.uid, clubId: norm(u.username) }));
    return { ok: true, role, message: "Signed in successfully." };
  }
  return { ok: false, message: "Invalid username or password for this account type." };
}

export function getSession() {
  try { return JSON.parse(sessionStorage.getItem(KEY)); } catch { return null; }
}

export function signOut() {
  sessionStorage.removeItem(KEY);
}
