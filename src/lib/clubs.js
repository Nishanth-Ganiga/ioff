import { supabase } from "./supabase";

const fail = (error) => { if (error) throw new Error(error.message); };

// Public (no login) data for the Clubs page.
export async function fetchPublicClubs() {
  const { data, error } = await supabase.from("public_clubs").select("*").order("uid");
  fail(error); return data;
}

// For logged-in admin / referee / own club.
export async function fetchClubs() {
  const { data, error } = await supabase.from("clubs").select("id, uid, name, logo_url, manager_player_id").order("uid");
  fail(error); return data;
}

export async function fetchClub(id) {
  const { data, error } = await supabase.from("clubs").select("id, uid, name, logo_url, manager_player_id").eq("id", id).maybeSingle();
  fail(error); return data;
}

export async function createClub(name) {
  const { error } = await supabase.from("clubs").insert({ name: name.trim() });
  if (error) throw new Error(error.code === "23505" ? "A club with that name already exists." : error.message);
}

export async function updateClub(id, { name, logo_url }) {
  const { error } = await supabase.from("clubs").update({ name: name.trim(), logo_url: logo_url || null }).eq("id", id);
  if (error) throw new Error(error.code === "23505" ? "Another club already uses that name." : error.message);
}

export async function setClubManager(clubId, playerId) {
  const { error } = await supabase.rpc("set_club_manager", { p_club: clubId, p_player: playerId || null });
  fail(error);
}
