// Stadium rules live in the database (stadium_rules table + build_or_upgrade_stadium function).
// The numbers below are only for DISPLAY and must match schema.sql.
import { supabase } from "./supabase";

export const STADIUM_LEVELS = [
  { level: 1, cost: 20000, matches: 0, perk: "Your club's first home ground." },
  { level: 2, cost: 100000, matches: 100, perk: "Expanded stands." },
  { level: 3, cost: 300000, matches: 300, perk: "Grand arena." },
  { level: 4, cost: 500000, matches: 500, perk: "Elite stadium." },
  { level: 5, cost: 0, matches: 10000, perk: "Legendary stadium — free upgrade." },
];
export const MAX_LEVEL = STADIUM_LEVELS.length;

const fromRow = (r) => (r ? { level: r.level, matches: r.matches, name: r.name || "", venue: r.venue || "", photo: r.photo_url || "" } : { level: 0, matches: 0, name: "", venue: "", photo: "" });

export async function getStadium(clubId) {
  const { data, error } = await supabase.from("stadiums").select("*").eq("club_id", clubId).maybeSingle();
  if (error) throw new Error(error.message);
  return fromRow(data);
}

// { [clubId]: stadium } — admin
export async function getAllStadiums() {
  const { data, error } = await supabase.from("stadiums").select("*");
  if (error) throw new Error(error.message);
  return Object.fromEntries(data.map((r) => [r.club_id, fromRow(r)]));
}

export const nextLevelInfo = (s) => (s.level >= MAX_LEVEL ? null : STADIUM_LEVELS[s.level]);

// Why the next build/upgrade isn't possible (null = possible). The database re-checks everything.
export function blockReason(s, balance) {
  const next = nextLevelInfo(s);
  if (!next) return "Maximum level reached.";
  if (s.level > 0 && s.matches < next.matches) return `Needs ${next.matches.toLocaleString("en-US")} matches — ${(next.matches - s.matches).toLocaleString("en-US")} to go.`;
  if (balance < next.cost) return `Not enough credits — ${(next.cost - balance).toLocaleString("en-US")} more needed.`;
  return null;
}

export function detailsError(d) {
  if (!d?.photo) return "Please add a stadium picture.";
  if (!d?.name?.trim()) return "Please enter the stadium name.";
  if (!d?.venue?.trim()) return "Please enter the stadium venue.";
  return null;
}

export async function buildOrUpgrade(d) {
  const { data, error } = await supabase.rpc("build_or_upgrade_stadium", { p_name: d.name, p_venue: d.venue, p_photo: d.photo });
  if (error) return { ok: false, message: error.message };
  return { ok: true, level: data, message: data === 1 ? "Stadium built!" : `Stadium upgraded to Level ${data}!` };
}

export async function saveDetails(d) {
  const { error } = await supabase.rpc("update_stadium_details", { p_name: d.name, p_venue: d.venue, p_photo: d.photo });
  if (error) throw new Error(error.message);
}

// Admin correction of the match count.
export async function setMatches(clubId, n) {
  const { error } = await supabase.rpc("admin_set_stadium_matches", { p_club: clubId, p_matches: Math.max(0, Math.floor(n) || 0) });
  if (error) throw new Error(error.message);
}
