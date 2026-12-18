// Player storage. Uses localStorage per club for now — swap for Supabase tables later
// (players: id, club, name, country, jersey_name, jersey_number, photo_url).
import { CLUBS } from "./auth";

export const MAX_PER_CLUB = 10;
export const MAX_PER_COUNTRY = 10;

// Players per country across ALL clubs in IOFF (optionally ignoring one player, for edits).
export function countryCounts(excludeId) {
  const counts = {};
  for (const c of CLUBS) {
    for (const pl of loadPlayers(c.id)) {
      if (pl.id !== excludeId) counts[pl.country] = (counts[pl.country] || 0) + 1;
    }
  }
  return counts;
}

const key = (club) => `ioff-players:${club}`;

export function loadPlayers(club) {
  try { return JSON.parse(localStorage.getItem(key(club))) || []; } catch { return []; }
}

export function savePlayers(club, players) {
  localStorage.setItem(key(club), JSON.stringify(players));
}

// Resize/compress an uploaded image so it fits comfortably in storage.
export function processImage(file, max = 640, type = "image/jpeg") {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement("canvas");
      c.width = Math.round(img.width * scale);
      c.height = Math.round(img.height * scale);
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      resolve(c.toDataURL(type, 0.82));
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("Could not read that image.")); };
    img.src = url;
  });
}

// Each club has one Manager, who is one of its registered players.
const mkey = (club) => `ioff-manager:${club}`;

export function getManagerId(club) {
  const id = localStorage.getItem(mkey(club));
  return id && loadPlayers(club).some((p) => p.id === id) ? id : null;
}

export function setManagerId(club, id) {
  if (id) localStorage.setItem(mkey(club), id); else localStorage.removeItem(mkey(club));
}

export function getManager(club) {
  const id = getManagerId(club);
  return id ? loadPlayers(club).find((p) => p.id === id) : null;
}
