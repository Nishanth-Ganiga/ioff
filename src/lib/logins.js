import { supabase } from "./supabase";

const fail = (error) => { if (error) throw new Error(error.message); };

export async function listLogins() {
  const { data, error } = await supabase.rpc("admin_list_logins");
  fail(error);
  return data.map((r) => ({ id: r.user_id, role: r.user_role, name: r.display_name, email: r.email, clubId: r.club_id, clubName: r.club_name, ioffId: r.ioff_id }));
}

export async function createLogin({ email, password, role, name, clubId }) {
  const { error } = await supabase.rpc("admin_create_login", { p_email: email, p_password: password, p_role: role, p_name: name, p_club: clubId || null });
  fail(error);
}

export async function updateLogin(id, { email, password, name }) {
  const { error } = await supabase.rpc("admin_update_login", { p_user: id, p_email: email, p_password: password || null, p_name: name || null });
  fail(error);
}

// Random, easy-to-read password (no look-alike characters).
export function generatePassword(len = 12) {
  const chars = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = crypto.getRandomValues(new Uint32Array(len));
  return Array.from(bytes, (b) => chars[b % chars.length]).join("");
}
