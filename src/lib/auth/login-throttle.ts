import { createHash } from "node:crypto";

/**
 * Limit prób logowania. Formularz loguje przez serwer, więc limit na adres po stronie Auth go nie widzi.
 * Licznik żyje w pamięci procesu: restart go zeruje, a drugi proces wymagałby wspólnego magazynu.
 */
const WINDOW_MS = 15 * 60_000;
const SWEEP_MS = 60_000;

const LIMITS = {
  /** Jeden adres zgaduje hasło do jednego konta. */
  pair: 8,
  /** Wiele adresów, jedno konto. Wysoko, żeby trudno było zablokować komuś logowanie. */
  account: 40,
  /** Jeden adres, wiele kont. */
  address: 60,
} as const;

const attempts = new Map<string, number[]>();
let lastSweep = 0;

export type LoginSlot =
  | { allowed: false; waitMinutes: number }
  | { allowed: true; at: number; pair: string | null; keys: string[] };

function hash(value: string): string {
  return createHash("sha256").update(value).digest("hex").slice(0, 32);
}

/** Tak samo jak serwer kont: bez wielkości liter, także dla tureckiego „İ”. */
function accountKey(email: string): string {
  return hash(email.trim().replaceAll("\u0130", "i").toLowerCase());
}

function recent(key: string, now: number): number[] {
  return (attempts.get(key) ?? []).filter((at) => at > now - WINDOW_MS);
}

function sweep(now: number): void {
  if (now - lastSweep < SWEEP_MS) return;
  lastSweep = now;
  for (const key of attempts.keys()) {
    const kept = recent(key, now);
    if (kept.length > 0) attempts.set(key, kept);
    else attempts.delete(key);
  }
}

/** Ostatni wpis dopisuje nasze proxy. Wcześniejsze może podstawić klient. */
export function clientAddress(forwardedFor: string | null): string | null {
  return forwardedFor?.split(",").at(-1)?.trim() || null;
}

/** Wywołaj przed sprawdzeniem hasła: próba liczy się od razu, więc równoległe jej nie ominą. */
export function takeLoginSlot(email: string, address: string | null, now = Date.now()): LoginSlot {
  sweep(now);
  const account = accountKey(email);
  const pair = address ? `pair:${address}:${account}` : null;
  const checks: [string, number][] = [[`account:${account}`, LIMITS.account]];
  if (address) checks.push([`address:${address}`, LIMITS.address]);
  if (pair) checks.push([pair, LIMITS.pair]);

  let freeAt = 0;
  for (const [key, limit] of checks) {
    const kept = recent(key, now);
    if (kept.length >= limit) freeAt = Math.max(freeAt, (kept.at(-limit) ?? now) + WINDOW_MS);
  }
  if (freeAt > 0) {
    return { allowed: false, waitMinutes: Math.max(1, Math.ceil((freeAt - now) / 60_000)) };
  }

  const keys = checks.map(([key]) => key);
  for (const key of keys) attempts.set(key, [...recent(key, now), now]);
  return { allowed: true, at: now, pair, keys };
}

/**
 * Oddaje próbę, która nie była złym hasłem. Po udanym logowaniu zeruje też licznik tego adresu
 * dla konta; próby z innych adresów zostają policzone.
 */
export function releaseLoginSlot(slot: LoginSlot, signedIn: boolean): void {
  if (!slot.allowed) return;
  for (const key of slot.keys) {
    const list = attempts.get(key);
    const index = list?.indexOf(slot.at) ?? -1;
    if (!list || index < 0) continue;
    const kept = list.filter((_, i) => i !== index);
    if (kept.length > 0) attempts.set(key, kept);
    else attempts.delete(key);
  }
  if (signedIn && slot.pair) attempts.delete(slot.pair);
}
