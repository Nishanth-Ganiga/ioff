// Club profile (name + logo) overrides, editable by admin. Stored locally for now —
// move to a Supabase `clubs` table later. IDs/usernames in auth.js stay the permanent keys.
import { CLUBS } from "./auth";

const key = (id) => `ioff-club:${id}`;

export function getClubInfo(id) {
  const base = CLUBS.find((c) => c.id === id);
  if (!base) return null;
  let o = {};
  try { o = JSON.parse(localStorage.getItem(key(id))) || {}; } catch { o = {}; }
  return { ...base, name: o.name || base.name, logo: o.logo || "" };
}

export function saveClubInfo(id, { name, logo }) {
  localStorage.setItem(key(id), JSON.stringify({ name, logo }));
}

export const allClubs = () => CLUBS.map((c) => getClubInfo(c.id));
