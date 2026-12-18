// Supabase authentication. The role comes from the `profiles` table (admin / manager / referee).
// The site calls a manager "club" in the UI.
import { supabase } from "./supabase";

const ROLE_MAP = { admin: "admin", manager: "club", referee: "referee" };
const LABEL = { admin: "an Admin", club: "a Club Manager", referee: "a Referee" };
let current = null;
let lastProblem = "";

async function loadProfile() {
  const { data: { session } = {} } = await supabase.auth.getSession();
  if (!session) { current = null; return null; }
  lastProblem = "";
  const { data: p, error: pe } = await supabase.from("profiles").select("role, display_name, club_id, uid").eq("id", session.user.id).maybeSingle();
  if (pe) lastProblem = pe.message;
  if (!p) { current = null; return null; }
  let club = null;
  if (p.club_id) ({ data: club } = await supabase.from("clubs").select("id, uid, name").eq("id", p.club_id).maybeSingle());
  current = {
    role: ROLE_MAP[p.role], email: session.user.email, displayName: p.display_name,
    name: club?.name || p.display_name, uid: club?.uid || p.uid || null, clubId: p.club_id,
  };
  return current;
}

export const initAuth = loadProfile;
export const getSession = () => current;

async function finishLogin(role) {
  const s = await loadProfile();
  if (!s) { await supabase.auth.signOut(); return { ok: false, message: lastProblem ? `Could not read your IOFF role: ${lastProblem}` : "This login has no IOFF role yet. Please contact IOFF." }; }
  if (s.role !== role) { await signOut(); return { ok: false, message: `This email is not ${LABEL[role]} account. Use the correct tab.` }; }
  return { ok: true, role, message: "Signed in successfully." };
}

// Email + password (all roles)
export async function signIn({ role, email, password }) {
  const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
  if (error) return { ok: false, message: "Invalid email or password." };
  return finishLogin(role);
}

export async function signOut() {
  await supabase.auth.signOut();
  current = null;
}
