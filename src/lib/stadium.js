// Stadium rules (set by IOFF):
//  L1: build for 20,000 credits.
//  L2: after 100 matches, costs 100,000.   L3: after 300 matches, costs 300,000.
//  L4: after 500 matches, costs 500,000.   L5: after 10,000 matches, free.
// "Matches" = matches played at the stadium since it was built. Stored locally for now; move to Supabase later.
import { addEntry, getBalance } from "./credits";

export const STADIUM_LEVELS = [
  { level: 1, cost: 20000, matches: 0, perk: "Your club's first home ground." },
  { level: 2, cost: 100000, matches: 100, perk: "Expanded stands." },
  { level: 3, cost: 300000, matches: 300, perk: "Grand arena." },
  { level: 4, cost: 500000, matches: 500, perk: "Elite stadium." },
  { level: 5, cost: 0, matches: 10000, perk: "Legendary stadium — free upgrade." },
];
export const MAX_LEVEL = STADIUM_LEVELS.length;

const key = (club) => `ioff-stadium:${club}`;

export function getStadium(club) {
  try { return { level: 0, matches: 0, ...JSON.parse(localStorage.getItem(key(club))) }; } catch { return { level: 0, matches: 0 }; }
}
const save = (club, s) => localStorage.setItem(key(club), JSON.stringify(s));

export const nextLevelInfo = (s) => (s.level >= MAX_LEVEL ? null : STADIUM_LEVELS[s.level]);

// Why the next build/upgrade is not possible right now (null = possible).
export function blockReason(club) {
  const s = getStadium(club), next = nextLevelInfo(s);
  if (!next) return "Maximum level reached.";
  if (s.level > 0 && s.matches < next.matches) return `Needs ${next.matches.toLocaleString("en-US")} matches — ${(next.matches - s.matches).toLocaleString("en-US")} to go.`;
  if (getBalance(club) < next.cost) return `Not enough credits — ${(next.cost - getBalance(club)).toLocaleString("en-US")} more needed.`;
  return null;
}

// Building Level 1 needs the stadium's picture, name and venue.
export function detailsError(d) {
  if (!d?.photo) return "Please add a stadium picture.";
  if (!d?.name?.trim()) return "Please enter the stadium name.";
  if (!d?.venue?.trim()) return "Please enter the stadium venue.";
  return null;
}

export function saveDetails(club, d) {
  save(club, { ...getStadium(club), name: d.name.trim(), venue: d.venue.trim(), photo: d.photo });
}

export function buildOrUpgrade(club, details) {
  const cur = getStadium(club);
  if (cur.level === 0) { const e = detailsError(details); if (e) return { ok: false, message: e }; }
  const reason = blockReason(club);
  if (reason) return { ok: false, message: reason };
  const s = getStadium(club), next = nextLevelInfo(s);
  if (next.cost > 0 && !addEntry(club, -next.cost, s.level === 0 ? "Built Level 1 stadium" : `Upgraded stadium to Level ${next.level}`)) return { ok: false, message: "Not enough credits." };
  save(club, { ...s, ...(s.level === 0 ? { name: details.name.trim(), venue: details.venue.trim(), photo: details.photo } : {}), level: next.level });
  return { ok: true, level: next.level, message: s.level === 0 ? "Stadium built!" : `Stadium upgraded to Level ${next.level}!` };
}

// To be called by the referee's result flow when a match is played at this stadium.
export function recordMatch(club, n = 1) {
  const s = getStadium(club);
  if (s.level > 0) save(club, { ...s, matches: s.matches + n });
}

// Admin correction.
export function setMatches(club, n) {
  save(club, { ...getStadium(club), matches: Math.max(0, Math.floor(n) || 0) });
}
