import { supabase } from "./supabase";

export const STARTING_CREDITS = 50000; // enforced in the database (schema.sql)
export const formatCredits = (n) => Number(n || 0).toLocaleString("en-US");

export async function getBalance(clubId) {
  const { data, error } = await supabase.from("club_balances").select("balance").eq("club_id", clubId).maybeSingle();
  if (error) throw new Error(error.message);
  return data?.balance ?? 0;
}

// { [clubId]: balance } — admin
export async function getAllBalances() {
  const { data, error } = await supabase.from("club_balances").select("club_id, balance");
  if (error) throw new Error(error.message);
  return Object.fromEntries(data.map((r) => [r.club_id, r.balance]));
}
