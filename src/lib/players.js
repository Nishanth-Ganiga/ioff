import { supabase } from "./supabase";

export const MAX_PER_CLUB = 10;
export const MAX_PER_COUNTRY = 10;

const fromRow = (r) => ({ id: r.id, clubId: r.club_id, name: r.name, country: r.country, jerseyName: r.jersey_name, jerseyNumber: r.jersey_number, photo: r.photo_url });
const nice = (e) => (e.code === "23505" ? "That jersey number is already taken in this club." : e.message);

export async function listPlayers(clubId) {
  const { data, error } = await supabase.from("players").select("*").eq("club_id", clubId).order("jersey_number");
  if (error) throw new Error(error.message);
  return data.map(fromRow);
}

// Admin: player counts per club.
export async function playerCountsByClub() {
  const { data, error } = await supabase.from("players").select("club_id");
  if (error) throw new Error(error.message);
  const out = {};
  data.forEach((r) => { out[r.club_id] = (out[r.club_id] || 0) + 1; });
  return out;
}

// { 'br': 4, ... } players per country across ALL IOFF clubs
export async function countryCounts() {
  const { data, error } = await supabase.rpc("country_counts");
  if (error) throw new Error(error.message);
  return Object.fromEntries(data.map((r) => [r.country, r.total]));
}

export async function savePlayer(clubId, p, id) {
  const row = { club_id: clubId, name: p.name, country: p.country, jersey_name: p.jerseyName, jersey_number: p.jerseyNumber, photo_url: p.photo };
  const q = id ? supabase.from("players").update(row).eq("id", id) : supabase.from("players").insert(row);
  const { data, error } = await q.select().single();
  if (error) throw new Error(nice(error));
  return fromRow(data);
}

export async function deletePlayer(id) {
  const { error } = await supabase.from("players").delete().eq("id", id);
  if (error) throw new Error(error.message);
}

// Resize/compress an uploaded image before upload.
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
