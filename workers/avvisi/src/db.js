// Query su D1. Nessun indirizzo IP viene mai scritto.
import { INTERESSI, parseJsonArray, randomToken, sha256Hex, encryptText, decryptText, romeDay } from "./util.js";

export async function getSetting(env, key, fallback = "") {
  const r = await env.DB.prepare("SELECT value FROM settings WHERE key = ?").bind(key).first();
  return r && r.value != null ? r.value : fallback;
}
export async function setSetting(env, key, value) {
  await env.DB.prepare("INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value")
    .bind(key, value).run();
}

// ── Visite (senza cookie, senza IP) ────────────────────────────────────────
async function saltFor(env, day) {
  await env.DB.prepare("INSERT OR IGNORE INTO daily_salt (day, salt) VALUES (?, ?)").bind(day, randomToken(24)).run();
  const r = await env.DB.prepare("SELECT salt FROM daily_salt WHERE day = ?").bind(day).first();
  return r.salt;
}
export async function recordVisit(env, { page, sourceParam, ip, ua }) {
  const day = romeDay();
  const sp = sourceParam || "none";
  const visitor = await sha256Hex(`${await saltFor(env, day)}|${ip}|${ua}`);
  await env.DB.batch([
    env.DB.prepare("INSERT OR IGNORE INTO visits_raw (day, page, source_param, visitor_hash) VALUES (?, ?, ?, ?)").bind(day, page, sp, visitor),
    env.DB.prepare("INSERT INTO pageviews_today (day, page, source_param, n) VALUES (?, ?, ?, 1) ON CONFLICT(day, page, source_param) DO UPDATE SET n = n + 1").bind(day, page, sp),
  ]);
}

/** Notte: aggrega i giorni chiusi, cancella raw e salt vecchi, token scaduti. */
export async function nightlyCleanup(env) {
  const today = romeDay();
  const days = await env.DB.prepare(
    "SELECT day FROM visits_raw WHERE day < ?1 UNION SELECT day FROM pageviews_today WHERE day < ?1",
  ).bind(today).all();
  for (const { day } of days.results) {
    await env.DB.batch([
      env.DB.prepare(
        `INSERT OR REPLACE INTO visits_daily (day, page, source_param, unique_visitors, pageviews)
         SELECT p.day, p.page, p.source_param,
                (SELECT COUNT(*) FROM visits_raw v WHERE v.day = p.day AND v.page = p.page AND v.source_param = p.source_param),
                p.n
         FROM pageviews_today p WHERE p.day = ?`,
      ).bind(day),
      env.DB.prepare("DELETE FROM visits_raw WHERE day = ?").bind(day),
      env.DB.prepare("DELETE FROM pageviews_today WHERE day = ?").bind(day),
    ]);
  }
  await env.DB.batch([
    env.DB.prepare("DELETE FROM daily_salt WHERE day < ?").bind(today),
    env.DB.prepare("DELETE FROM step2_tokens WHERE expires_at < ?").bind(new Date().toISOString()),
  ]);
}

// ── Iscrizione ─────────────────────────────────────────────────────────────
export function mergeTags(...lists) {
  const order = ["AVVISI", "DIFESA", "BITCOIN", "PRIVACY", "ALTRO"];
  const set = new Set(lists.flat());
  return order.filter((t) => set.has(t));
}

/**
 * Crea o aggiorna il contatto e registra l'evento. Non rivela se l'email esisteva.
 * Ritorna { contactId, isNew, step2Token, unsubToken, welcomeNeeded }.
 */
export async function subscribe(env, { email, page, sourceParam, sourceMenu }) {
  const now = new Date().toISOString();
  const baseTags = page === "difesa" ? ["AVVISI", "DIFESA"] : ["AVVISI"];
  const unsubToken = randomToken(24);
  const welcome = env.WELCOME_EMAIL === "on" ? null : "off";

  const ins = await env.DB.prepare(
    `INSERT OR IGNORE INTO contacts (email, created_at, updated_at, tags, welcome_status, unsubscribe_token_hash, unsubscribe_token_enc)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
  ).bind(email, now, now, JSON.stringify(baseTags), welcome, await sha256Hex(unsubToken), await encryptText(env.UNSUB_KEY, unsubToken)).run();
  const isNew = ins.meta.changes === 1;

  const c = await env.DB.prepare("SELECT id, tags, welcome_status, unsubscribe_token_enc FROM contacts WHERE email = ?").bind(email).first();
  if (!isNew) {
    await env.DB.prepare("UPDATE contacts SET tags = ?, unsubscribed_at = NULL, updated_at = ? WHERE id = ?")
      .bind(JSON.stringify(mergeTags(parseJsonArray(c.tags), baseTags)), now, c.id).run();
  }

  await env.DB.prepare(
    `INSERT INTO signups (contact_id, created_at, page, source_param, source_menu, consent_version, is_new_contact)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
  ).bind(c.id, now, page, sourceParam || null, sourceMenu, env.CONSENT_VERSION, isNew ? 1 : 0).run();

  const step2Token = randomToken(32);
  await env.DB.prepare("INSERT INTO step2_tokens (token_hash, contact_id, expires_at) VALUES (?, ?, ?)")
    .bind(await sha256Hex(step2Token), c.id, new Date(Date.now() + 24 * 3600 * 1000).toISOString()).run();

  return {
    contactId: c.id,
    isNew,
    step2Token,
    welcomeNeeded: env.WELCOME_EMAIL === "on" && c.welcome_status !== "sent",
    unsubToken: isNew ? unsubToken : await decryptText(env.UNSUB_KEY, c.unsubscribe_token_enc),
  };
}

export async function setWelcomeStatus(env, contactId, status, error = null) {
  await env.DB.prepare("UPDATE contacts SET welcome_status = ?, welcome_error = ? WHERE id = ?").bind(status, error, contactId).run();
}

// ── Secondo passaggio ──────────────────────────────────────────────────────
/** contactId dal token del secondo passaggio, o null se sconosciuto/scaduto. */
export async function contactFromStep2Token(env, token) {
  if (!token || typeof token !== "string" || token.length > 100) return null;
  const r = await env.DB.prepare("SELECT contact_id, expires_at FROM step2_tokens WHERE token_hash = ?").bind(await sha256Hex(token)).first();
  if (!r || r.expires_at < new Date().toISOString()) return null;
  return r.contact_id;
}

export async function saveProfile(env, contactId, p) {
  const now = new Date().toISOString();
  const existing = await env.DB.prepare("SELECT skipped, interessi FROM profiles WHERE contact_id = ?").bind(contactId).first();
  if (p.skip) {
    if (!existing) {
      await env.DB.prepare("INSERT INTO profiles (contact_id, skipped, updated_at) VALUES (?, 1, ?)").bind(contactId, now).run();
    }
    return;
  }
  await env.DB.prepare(
    `INSERT INTO profiles (contact_id, interessi, interessi_altro, preoccupazioni, preoccupazioni_altro, livello, modalita, frase, skipped, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, ?)
     ON CONFLICT(contact_id) DO UPDATE SET interessi = excluded.interessi, interessi_altro = excluded.interessi_altro,
       preoccupazioni = excluded.preoccupazioni, preoccupazioni_altro = excluded.preoccupazioni_altro,
       livello = excluded.livello, modalita = excluded.modalita, frase = excluded.frase, skipped = 0, updated_at = excluded.updated_at`,
  ).bind(contactId, JSON.stringify(p.interessi), p.interessi_altro, JSON.stringify(p.preoccupazioni), p.preoccupazioni_altro, p.livello, p.modalita, p.frase, now).run();

  // Ricalcolo dei tag: DIFESA resta a chi è entrato da /difesa.
  const fromDifesa = await env.DB.prepare("SELECT 1 AS x FROM signups WHERE contact_id = ? AND page = 'difesa' LIMIT 1").bind(contactId).first();
  const tags = mergeTags(["AVVISI"], fromDifesa ? ["DIFESA"] : [], p.interessi.map((i) => INTERESSI[i].tag));
  await env.DB.prepare("UPDATE contacts SET tags = ?, updated_at = ? WHERE id = ?").bind(JSON.stringify(tags), now, contactId).run();
}

export async function markTelegramClick(env, contactId) {
  const now = new Date().toISOString();
  await env.DB.prepare(
    `INSERT INTO profiles (contact_id, telegram_click, skipped, updated_at) VALUES (?, 1, 0, ?)
     ON CONFLICT(contact_id) DO UPDATE SET telegram_click = 1, updated_at = excluded.updated_at`,
  ).bind(contactId, now).run();
  await env.DB.prepare("UPDATE contacts SET updated_at = ? WHERE id = ?").bind(now, contactId).run();
}

// ── Disiscrizione ──────────────────────────────────────────────────────────
export async function contactFromUnsubToken(env, token) {
  if (!token || typeof token !== "string" || token.length > 100) return null;
  return env.DB.prepare("SELECT id, email, unsubscribed_at FROM contacts WHERE unsubscribe_token_hash = ?").bind(await sha256Hex(token)).first();
}
export async function unsubscribeById(env, id) {
  const now = new Date().toISOString();
  // L'informativa: dopo la disiscrizione si tiene solo l'indirizzo, per non scrivere più.
  // Il token del link resta, così la pagina di uscita continua a rispondere.
  await env.DB.batch([
    env.DB.prepare(
      "UPDATE contacts SET unsubscribed_at = COALESCE(unsubscribed_at, ?), updated_at = ?, tags = '[]', welcome_status = NULL, welcome_error = NULL WHERE id = ?",
    ).bind(now, now, id),
    env.DB.prepare("DELETE FROM profiles WHERE contact_id = ?").bind(id),
    env.DB.prepare("DELETE FROM signups WHERE contact_id = ?").bind(id),
    env.DB.prepare("DELETE FROM step2_tokens WHERE contact_id = ?").bind(id),
  ]);
}
export async function unsubscribeByEmail(env, email) {
  const c = await env.DB.prepare("SELECT id FROM contacts WHERE email = ?").bind(email).first();
  if (!c) return false;
  await unsubscribeById(env, c.id);
  return true;
}
