// Club credits. Every club receives STARTING_CREDITS at the beginning of IOFF.
// Balance = sum of the ledger, so future spending/earning (fees, prizes, transfers) can just add entries.
// Stored locally for now — move to a Supabase `credit_ledger` table later.
export const STARTING_CREDITS = 50000;

const key = (club) => `ioff-credits:${club}`;

export function getLedger(club) {
  try {
    const l = JSON.parse(localStorage.getItem(key(club)));
    if (Array.isArray(l)) return l;
  } catch { /* fall through */ }
  const initial = [{ id: crypto.randomUUID(), ts: Date.now(), amount: STARTING_CREDITS, note: "IOFF opening credits" }];
  localStorage.setItem(key(club), JSON.stringify(initial));
  return initial;
}

export const getBalance = (club) => getLedger(club).reduce((n, e) => n + e.amount, 0);
export const formatCredits = (n) => n.toLocaleString("en-US");

// Add a ledger entry (negative = spend). Returns false when a spend would overdraw the balance.
export function addEntry(club, amount, note) {
  const ledger = getLedger(club);
  if (amount < 0 && getBalance(club) + amount < 0) return false;
  localStorage.setItem(key(club), JSON.stringify([...ledger, { id: crypto.randomUUID(), ts: Date.now(), amount, note }]));
  return true;
}
