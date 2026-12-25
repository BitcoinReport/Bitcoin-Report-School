// Funzioni di servizio: crittografia, validazione, date, fonti.

const enc = new TextEncoder();

// L'ordine è quello del menu: la voce DIFESA sta in fondo, non deve essere la prima che si legge.
export const SOURCE_MENU = [
  "Passaparola",
  "Reel o post",
  "Link in bio",
  "Sito Bitcoin Report School",
  "Live YouTube",
  "Telegram",
  "Rete di Michele Gandolfi",
  "Ho scritto DIFESA nei commenti",
  "Altro",
];

const MENU_BY_PARAM = {
  bio: "Link in bio",
  live: "Live YouTube",
  telegram: "Telegram",
  michele: "Rete di Michele Gandolfi",
  sito: "Sito Bitcoin Report School",
};

export const PAGES = ["avvisami", "difesa"];

export const INTERESSI = {
  sicurezza: { label: "Sicurezza digitale (account, telefono, truffe)", tag: "DIFESA" },
  bitcoin0: { label: "Bitcoin da zero", tag: "BITCOIN" },
  wallet: { label: "Bitcoin: wallet e autocustodia", tag: "BITCOIN" },
  lightning: { label: "Bitcoin: Lightning e pagamenti", tag: "BITCOIN" },
  privacy: { label: "Privacy", tag: "PRIVACY" },
  moneta: { label: "Moneta, inflazione, euro digitale", tag: "BITCOIN" },
  altro: { label: "Altro", tag: "ALTRO" },
};
export const PREOCCUPAZIONI = {
  account: "Account e password rubati (SIM swap, phishing)",
  truffe: "Truffe e raggiri (telefonate, messaggi, voce clonata)",
  dispositivi: "Telefono e computer (virus, aggiornamenti)",
  privacy: "Privacy online (tracciamento, Wi-Fi, VPN)",
  messaggi: "Messaggi e chiamate private",
  backup: "Perdere i dati (backup, ransomware)",
  famiglia: "Proteggere genitori o figli",
  altro: "Altro",
};
export const LIVELLI = {
  zero: "Parto da zero",
  basi: "So le basi",
  avanzato: "Uso già strumenti avanzati",
};
export const MODALITA = {
  live: "Serata live con registrazione",
  registrazione: "Solo registrazione",
  nonso: "Non so",
};

/** ?s= ripulito: minuscolo, solo [a-z0-9_-], max 40. Vuoto = nessuna fonte. */
export function cleanSource(v) {
  const s = String(v ?? "").toLowerCase().replace(/[^a-z0-9_-]/g, "").slice(0, 40);
  return s === "none" ? "" : s;
}

/** Voce del menu da preselezionare per un certo parametro (stringa vuota = nessuna). */
export function menuForSource(param) {
  if (!param) return "";
  if (MENU_BY_PARAM[param]) return MENU_BY_PARAM[param];
  return "Reel o post";
}

export function validEmail(e) {
  return (
    typeof e === "string" &&
    e.length <= 254 &&
    /^[^\s@<>()\[\]\\,;:"]+@[^\s@<>()\[\]\\,;:"]+\.[^\s@<>()\[\]\\,;:"]{2,}$/.test(e) &&
    !e.includes("..")
  );
}

export function esc(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// ── Crittografia ──────────────────────────────────────────────────────────
function hex(buf) {
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
export async function sha256Hex(s) {
  return hex(await crypto.subtle.digest("SHA-256", enc.encode(s)));
}
export function b64url(bytes) {
  let s = "";
  for (const b of new Uint8Array(bytes)) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
export function unb64url(s) {
  const t = s.replace(/-/g, "+").replace(/_/g, "/");
  const bin = atob(t + "=".repeat((4 - (t.length % 4)) % 4));
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}
export function randomToken(bytes = 32) {
  return b64url(crypto.getRandomValues(new Uint8Array(bytes)));
}
export async function hmacHex(key, msg) {
  const k = await crypto.subtle.importKey("raw", enc.encode(key), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return hex(await crypto.subtle.sign("HMAC", k, enc.encode(msg)));
}
export async function safeEqual(a, b) {
  const [x, y] = await Promise.all([
    crypto.subtle.digest("SHA-256", enc.encode(String(a))),
    crypto.subtle.digest("SHA-256", enc.encode(String(b))),
  ]);
  const xa = new Uint8Array(x), ya = new Uint8Array(y);
  let d = 0;
  for (let i = 0; i < xa.length; i++) d |= xa[i] ^ ya[i];
  return d === 0;
}
async function aesKey(secret) {
  const h = await crypto.subtle.digest("SHA-256", enc.encode(secret));
  return crypto.subtle.importKey("raw", h, "AES-GCM", false, ["encrypt", "decrypt"]);
}
export async function encryptText(secret, text) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await aesKey(secret), enc.encode(text)));
  const out = new Uint8Array(12 + ct.length);
  out.set(iv); out.set(ct, 12);
  return b64url(out);
}
export async function decryptText(secret, blob) {
  const raw = unb64url(blob);
  const pt = await crypto.subtle.decrypt({ name: "AES-GCM", iv: raw.slice(0, 12) }, await aesKey(secret), raw.slice(12));
  return new TextDecoder().decode(pt);
}

// ── Modulo: marca temporale firmata (scarta invii troppo rapidi) ───────────
export async function makeT0(env, now = Date.now()) {
  return `${now}.${await hmacHex(env.FORM_KEY, String(now))}`;
}
/** true se la firma è valida e sono passati almeno minMs. */
export async function checkT0(env, t0, minMs = 2000, now = Date.now()) {
  const [ts, sig] = String(t0 ?? "").split(".");
  if (!/^\d{10,15}$/.test(ts || "") || !sig) return false;
  if (!(await safeEqual(sig, await hmacHex(env.FORM_KEY, ts)))) return false;
  return now - Number(ts) >= minMs;
}

// ── Date (fuso Europe/Rome) ────────────────────────────────────────────────
const dayFmt = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Rome", year: "numeric", month: "2-digit", day: "2-digit" });
export function romeDay(d = new Date()) {
  return dayFmt.format(d);
}
const dtFmt = new Intl.DateTimeFormat("it-IT", {
  timeZone: "Europe/Rome", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit",
});
export function fmtRome(iso) {
  return iso ? dtFmt.format(new Date(iso)) : "";
}

// ── Bot e precaricamenti (non vanno contati come visite) ───────────────────
const BOT_RE = /bot|crawler|spider|facebookexternalhit|facebookcatalog|meta-externalagent|preview|whatsapp|telegrambot|slackbot|discordbot|curl|wget|python/i;
export function isBotRequest(req) {
  const ua = req.headers.get("user-agent") || "";
  if (!ua || BOT_RE.test(ua)) return true;
  const p = `${req.headers.get("purpose") || ""} ${req.headers.get("sec-purpose") || ""}`.toLowerCase();
  return p.includes("prefetch");
}

export function clientIp(req) {
  return req.headers.get("cf-connecting-ip") || "unknown";
}

export function parseJsonArray(s) {
  try {
    const v = JSON.parse(s || "[]");
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}
