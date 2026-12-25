// Pannello /admin/avvisi: protetto da Cloudflare Access + verifica del JWT.
import { esc, fmtRome, romeDay, parseJsonArray, unb64url, INTERESSI, PREOCCUPAZIONI, LIVELLI, MODALITA, decryptText } from "./util.js";
import { getSetting } from "./db.js";
import { welcomeText, WELCOME_SUBJECT } from "./email.js";

// ── Verifica del JWT di Cloudflare Access (RS256) ─────────────────────────
let certsCache = { at: 0, keys: null };
async function accessKeys(env) {
  if (certsCache.keys && Date.now() - certsCache.at < 3600_000) return certsCache.keys;
  const r = await fetch(`https://${env.ACCESS_TEAM_DOMAIN}/cdn-cgi/access/certs`);
  if (!r.ok) throw new Error("certs");
  certsCache = { at: Date.now(), keys: (await r.json()).keys || [] };
  return certsCache.keys;
}
export async function verifyAccess(req, env) {
  const jwt = req.headers.get("cf-access-jwt-assertion");
  if (!jwt || !env.ACCESS_AUD || !env.ACCESS_TEAM_DOMAIN) return false;
  try {
    const [h, p, s] = jwt.split(".");
    if (!h || !p || !s) return false;
    const header = JSON.parse(new TextDecoder().decode(unb64url(h)));
    const payload = JSON.parse(new TextDecoder().decode(unb64url(p)));
    if (header.alg !== "RS256") return false;
    const jwk = (await accessKeys(env)).find((k) => k.kid === header.kid);
    if (!jwk) return false;
    const key = await crypto.subtle.importKey("jwk", jwk, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]);
    const ok = await crypto.subtle.verify("RSASSA-PKCS1-v1_5", key, unb64url(s), new TextEncoder().encode(`${h}.${p}`));
    if (!ok) return false;
    const aud = Array.isArray(payload.aud) ? payload.aud : [payload.aud];
    if (!aud.includes(env.ACCESS_AUD)) return false;
    if (!payload.exp || payload.exp * 1000 < Date.now()) return false;
    if (payload.iss !== `https://${env.ACCESS_TEAM_DOMAIN}`) return false;
    return true;
  } catch {
    return false;
  }
}

// ── CSV ────────────────────────────────────────────────────────────────────
function csvCell(v) {
  let s = v == null ? "" : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;           // contro le formule in Excel
  return `"${s.replace(/"/g, '""')}"`;
}
function csv(rows) {
  return "\uFEFF" + rows.map((r) => r.map(csvCell).join(";")).join("\r\n") + "\r\n";
}
const labels = (map, ids) => parseJsonArray(ids).map((i) => (typeof map[i] === "string" ? map[i] : map[i]?.label) || i).join(" | ");

export async function loadContacts(env, since) {
  const where = since ? "WHERE c.updated_at > ?1 OR p.updated_at > ?1" : "";
  const stmt = env.DB.prepare(
    `SELECT c.*, p.interessi, p.interessi_altro, p.preoccupazioni, p.preoccupazioni_altro, p.livello, p.modalita, p.frase,
            p.telegram_click, p.skipped, p.updated_at AS profile_updated_at,
            (SELECT page FROM signups s WHERE s.contact_id = c.id ORDER BY s.id LIMIT 1) AS page,
            (SELECT source_param FROM signups s WHERE s.contact_id = c.id ORDER BY s.id LIMIT 1) AS source_param,
            (SELECT source_menu FROM signups s WHERE s.contact_id = c.id ORDER BY s.id LIMIT 1) AS source_menu,
            (SELECT consent_version FROM signups s WHERE s.contact_id = c.id ORDER BY s.id DESC LIMIT 1) AS consent_version
     FROM contacts c LEFT JOIN profiles p ON p.contact_id = c.id ${where} ORDER BY c.id`,
  );
  return (since ? await stmt.bind(since).all() : await stmt.all()).results;
}

export async function contactsCsv(env) {
  const rows = await loadContacts(env);
  const out = [["email", "data", "tag", "pagina", "fonte (param)", "fonte (menu)", "versione consenso", "interessi", "preoccupazioni", "livello", "modalità", "frase", "telegram_click", "mail benvenuto", "disiscritto il", "link_disiscrizione"]];
  for (const c of rows) {
    out.push([
      c.email, fmtRome(c.created_at), parseJsonArray(c.tags).join(" "), c.page, c.source_param, c.source_menu, c.consent_version,
      [labels(INTERESSI, c.interessi), c.interessi_altro].filter(Boolean).join(" | "),
      [labels(PREOCCUPAZIONI, c.preoccupazioni), c.preoccupazioni_altro].filter(Boolean).join(" | "),
      LIVELLI[c.livello] || "", MODALITA[c.modalita] || "", c.frase, c.telegram_click ? "sì" : "", c.welcome_status,
      fmtRome(c.unsubscribed_at), await unsubUrlFor(env, c),
    ]);
  }
  return csv(out);
}
export async function unsubUrlFor(env, c) {
  try {
    return `${env.SITE_ORIGIN}/avvisami/esci?t=${await decryptText(env.UNSUB_KEY, c.unsubscribe_token_enc)}`;
  } catch {
    return null;
  }
}
export async function visitsCsv(env) {
  const daily = (await env.DB.prepare("SELECT day, page, source_param, unique_visitors, pageviews FROM visits_daily ORDER BY day, page, source_param").all()).results;
  const today = (await env.DB.prepare(
    `SELECT p.day, p.page, p.source_param,
            (SELECT COUNT(*) FROM visits_raw v WHERE v.day = p.day AND v.page = p.page AND v.source_param = p.source_param) AS unique_visitors, p.n AS pageviews
     FROM pageviews_today p ORDER BY p.day, p.page, p.source_param`,
  ).all()).results;
  return csv([["giorno", "pagina", "fonte", "visitatori unici", "visualizzazioni"], ...[...daily, ...today].map((r) => [r.day, r.page, r.source_param, r.unique_visitors, r.pageviews])]);
}

// ── Statistiche ────────────────────────────────────────────────────────────
function inRome(iso) {
  return romeDay(new Date(iso));
}
export async function stats(env) {
  const now = new Date();
  const contacts = await loadContacts(env);
  const active = contacts.filter((c) => !c.unsubscribed_at);
  const tagCount = (t) => active.filter((c) => parseJsonArray(c.tags).includes(t)).length;
  const sinceIso = (days) => new Date(now.getTime() - days * 86400_000).toISOString();
  const target = Number(await getSetting(env, "target", "150")) || 150;
  const apertura = await getSetting(env, "data_apertura", "");

  const difesaActive = active.filter((c) => parseJsonArray(c.tags).includes("DIFESA"));
  const last14 = difesaActive.filter((c) => c.created_at >= sinceIso(14)).length;
  const avg2w = last14 / 2;
  const missing = Math.max(0, target - difesaActive.length);
  let needed = null, weeks = null;
  if (apertura) {
    weeks = (new Date(apertura + "T23:59:59+01:00").getTime() - now.getTime()) / (7 * 86400_000);
    needed = weeks > 0 ? missing / weeks : null;
  }

  const perDay = {};
  for (const c of contacts) if (c.created_at >= sinceIso(60)) perDay[inRome(c.created_at)] = (perDay[inRome(c.created_at)] || 0) + 1;
  const days = [];
  for (let i = 59; i >= 0; i--) {
    const d = romeDay(new Date(now.getTime() - i * 86400_000));
    days.push({ day: d, n: perDay[d] || 0 });
  }

  const visits = (await env.DB.prepare(
    `SELECT page, source_param, SUM(u) AS unique_visitors, SUM(v) AS pageviews FROM (
       SELECT page, source_param, unique_visitors AS u, pageviews AS v FROM visits_daily
       UNION ALL
       SELECT p.page, p.source_param, (SELECT COUNT(*) FROM visits_raw r WHERE r.day = p.day AND r.page = p.page AND r.source_param = p.source_param), p.n FROM pageviews_today p
     ) GROUP BY page, source_param`,
  ).all()).results;
  const signups = (await env.DB.prepare(
    `SELECT page, COALESCE(source_param, 'none') AS source_param, source_menu, COUNT(*) AS n, SUM(is_new_contact) AS nuove FROM signups GROUP BY page, source_param, source_menu`,
  ).all()).results;
  const srcKey = (page, sp) => `${page}|${sp}`;
  const sources = new Map();
  for (const v of visits) sources.set(srcKey(v.page, v.source_param), { page: v.page, sp: v.source_param, unici: v.unique_visitors, viste: v.pageviews, email: 0 });
  for (const s of signups) {
    const k = srcKey(s.page, s.source_param);
    if (!sources.has(k)) sources.set(k, { page: s.page, sp: s.source_param, unici: 0, viste: 0, email: 0 });
    sources.get(k).email += s.nuove;
  }
  const byMenu = {};
  for (const s of signups) byMenu[s.source_menu] = (byMenu[s.source_menu] || 0) + s.nuove;

  const withProfile = contacts.filter((c) => c.profile_updated_at);
  const answered = contacts.filter((c) => c.profile_updated_at && !c.skipped && c.interessi != null).length;
  const skipped = contacts.filter((c) => c.skipped).length;
  const tg = contacts.filter((c) => c.telegram_click).length;
  const rank = {};
  const addRank = (key, ids, map) => {
    for (const id of parseJsonArray(ids)) {
      const l = (typeof map[id] === "string" ? map[id] : map[id]?.label) || id;
      (rank[key] ||= {})[l] = (rank[key][l] || 0) + 1;
    }
  };
  for (const c of withProfile) {
    addRank("Interessi", c.interessi, INTERESSI);
    addRank("Preoccupazioni", c.preoccupazioni, PREOCCUPAZIONI);
    if (c.livello) (rank["Livello"] ||= {})[LIVELLI[c.livello]] = ((rank["Livello"] || {})[LIVELLI[c.livello]] || 0) + 1;
    if (c.modalita) (rank["Modalità"] ||= {})[MODALITA[c.modalita]] = ((rank["Modalità"] || {})[MODALITA[c.modalita]] || 0) + 1;
  }
  const frasi = contacts.filter((c) => c.frase).sort((a, b) => (b.profile_updated_at || "").localeCompare(a.profile_updated_at || "")).map((c) => ({ frase: c.frase, quando: c.profile_updated_at }));

  const welcome = { sent: contacts.filter((c) => c.welcome_status === "sent").length, failed: contacts.filter((c) => c.welcome_status === "failed").length };
  return {
    totals: { attivi: active.length, difesa: tagCount("DIFESA"), bitcoin: tagCount("BITCOIN"), privacy: tagCount("PRIVACY"), altro: tagCount("ALTRO"),
      oggi: contacts.filter((c) => inRome(c.created_at) === romeDay(now)).length,
      sette: contacts.filter((c) => c.created_at >= sinceIso(7)).length,
      disiscritti: contacts.length - active.length },
    welcome,
    pace: { target, apertura, current: difesaActive.length, missing, weeks, needed, avg2w },
    days, sources: [...sources.values()], byMenu, step2: { answered, skipped, tg, total: contacts.length }, rank, frasi,
  };
}

// ── Pagina HTML ────────────────────────────────────────────────────────────
function chart(days) {
  const max = Math.max(1, ...days.map((d) => d.n));
  const w = 600, h = 120, bw = w / days.length;
  const bars = days.map((d, i) => {
    const bh = Math.round((d.n / max) * (h - 16));
    return `<rect x="${(i * bw + 1).toFixed(1)}" y="${h - bh}" width="${(bw - 2).toFixed(1)}" height="${bh}" fill="#f7931a"><title>${esc(d.day)}: ${d.n}</title></rect>`;
  }).join("");
  return `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Contatti per giorno, ultimi 60 giorni" class="chart">${bars}</svg><p class="mut">Massimo giornaliero: ${max}. Ultimi 60 giorni (da ${esc(days[0].day)}).</p>`;
}
const pct = (a, b) => (b ? `${((a / b) * 100).toFixed(1)}%` : "—");

export async function renderAdmin(env, nonce, { filter = "", flash = "" } = {}) {
  const s = await stats(env);
  const t = s.totals, p = s.pace;
  const on = env.WELCOME_EMAIL === "on";
  const status = p.apertura
    ? (p.needed == null ? (p.missing === 0 ? "Obiettivo raggiunto" : "Data di apertura passata") : p.avg2w >= p.needed ? "In linea" : "Sotto ritmo")
    : "Inserisci la data di apertura";
  const bar = Math.min(100, Math.round((p.current / p.target) * 100));
  const srcRows = s.sources.filter((x) => !filter || x.page === filter).sort((a, b) => b.email - a.email || b.unici - a.unici)
    .map((x) => `<tr><td>${esc(x.page)}</td><td>${esc(x.sp)}</td><td>${x.unici}</td><td>${x.viste}</td><td>${x.email}</td><td>${pct(x.email, x.unici)}</td></tr>`).join("");
  const menuRows = Object.entries(s.byMenu).sort((a, b) => b[1] - a[1]).map(([k, v]) => `<tr><td>${esc(k)}</td><td>${v}</td></tr>`).join("");
  const rankHtml = Object.entries(s.rank).map(([k, m]) => `<h3>${esc(k)}</h3><table>${Object.entries(m).sort((a, b) => b[1] - a[1]).map(([l, n]) => `<tr><td>${esc(l)}</td><td>${n}</td></tr>`).join("")}</table>`).join("");
  const frasi = s.frasi.slice(0, 100).map((f) => `<li>${esc(f.frase)} <span class="mut">${esc(fmtRome(f.quando))}</span></li>`).join("");
  const flashHtml = flash ? `<p class="flash">${esc(flash)}</p>` : "";
  return `<!DOCTYPE html><html lang="it"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>Avvisi: pannello</title>
<style nonce="${nonce}">
*{box-sizing:border-box}body{margin:0;background:#07080a;color:#e8e8e8;font:15px/1.5 system-ui,sans-serif;padding:20px;max-width:980px;margin:0 auto}
h1{font-size:24px}h2{margin:34px 0 10px;font-size:17px;border-bottom:1px solid #222;padding-bottom:6px}h3{font-size:14px;margin:14px 0 4px;color:#a0a0a0}
.g{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px}.k{background:#10121a;border:1px solid #23263a;border-radius:10px;padding:12px}
.k b{display:block;font-size:26px;color:#f7931a}.mut{color:#8a8d9a;font-size:13px}table{border-collapse:collapse;width:100%;margin:6px 0}
td,th{border-bottom:1px solid #1d2029;padding:6px 8px;text-align:left}th{color:#a0a0a0;font-weight:600}
.bar{display:block;width:100%;height:14px;border-radius:7px}
.chart{width:100%;height:auto;background:#10121a;border-radius:8px}a{color:#f7931a}input,button,select,textarea{font:inherit;padding:8px;border-radius:6px;border:1px solid #2a2d3a;background:#10121a;color:#e8e8e8}
button{background:#f7931a;color:#000;border:0;cursor:pointer;font-weight:600}.flash{background:#12281f;border:1px solid #22d3a0;padding:8px 12px;border-radius:8px}
pre{white-space:pre-wrap;background:#10121a;padding:12px;border-radius:8px;border:1px solid #23263a}ul{padding-left:18px}
</style></head><body>
<h1>Avvisi: pannello</h1>${flashHtml}
<div class="g">
<div class="k"><b>${t.attivi}</b>contatti attivi</div><div class="k"><b>${t.difesa}</b>DIFESA</div><div class="k"><b>${t.bitcoin}</b>BITCOIN</div>
<div class="k"><b>${t.privacy}</b>PRIVACY</div><div class="k"><b>${t.altro}</b>ALTRO</div><div class="k"><b>${t.oggi}</b>nuovi oggi</div>
<div class="k"><b>${t.sette}</b>ultimi 7 giorni</div><div class="k"><b>${t.disiscritti}</b>disiscritti</div>
${on ? `<div class="k"><b>${s.welcome.sent} / ${s.welcome.failed}</b>benvenuto inviate / fallite</div>` : ""}
</div>

<h2>Ritmo contro il target (contatti DIFESA)</h2>
<svg viewBox="0 0 100 3" class="bar" role="img" aria-label="Avanzamento ${bar}%" preserveAspectRatio="none"><rect width="100" height="3" fill="#1d2029"/><rect width="${bar}" height="3" fill="#22d3a0"/></svg>
<p>${p.current} su ${p.target} (mancano ${p.missing}). Stato: <b>${esc(status)}</b>.
${p.apertura && p.weeks != null ? `Apertura ${esc(p.apertura)}: ${Math.max(0, p.weeks).toFixed(1)} settimane. Servono <b>${p.needed == null ? "—" : p.needed.toFixed(1)}</b> a settimana; media ultime 2 settimane: <b>${p.avg2w.toFixed(1)}</b>.` : ""}</p>
<form method="post" action="/admin/avvisi/settings"><label>Target <input name="target" type="number" min="1" value="${p.target}" size="5"></label>
<label>Data apertura iscrizioni <input name="data_apertura" type="date" value="${esc(p.apertura)}"></label> <button>Salva</button></form>

<h2>Contatti per giorno</h2>${chart(s.days)}

<h2>Per fonte (parametro ?s=)</h2>
<p class="mut">Visitatori unici: somma dei giornalieri (la stessa persona in giorni diversi conta più volte). Email = nuovi contatti. Filtro:
<a href="/admin/avvisi">tutte</a> · <a href="/admin/avvisi?page=avvisami">/avvisami</a> · <a href="/admin/avvisi?page=difesa">/difesa</a></p>
<table><tr><th>Pagina</th><th>Fonte</th><th>Visitatori unici</th><th>Visualizzazioni</th><th>Email</th><th>Conversione</th></tr>${srcRows}</table>
<h3>Per voce del menu "Come ci hai conosciuto"</h3><table><tr><th>Voce</th><th>Nuove email</th></tr>${menuRows}</table>

<h2>Secondo passaggio</h2>
<p>Hanno risposto: <b>${s.step2.answered}</b> (${pct(s.step2.answered, s.step2.total)}) · Salta: <b>${s.step2.skipped}</b> (${pct(s.step2.skipped, s.step2.total)}) · Clic su Telegram: <b>${s.step2.tg}</b></p>
${rankHtml}<h3>Frasi libere (le più recenti prima)</h3><ul>${frasi || "<li class=mut>Nessuna</li>"}</ul>

<h2>Esporta</h2><p><a href="/admin/avvisi/contatti.csv">contatti.csv</a> · <a href="/admin/avvisi/visite.csv">visite.csv</a> <span class="mut">(UTF-8, separatore ";")</span></p>

<h2>Disiscrivi un indirizzo</h2>
<form method="post" action="/admin/avvisi/unsubscribe"><input type="email" name="email" placeholder="email da togliere" required size="32"> <button>Disiscrivi</button></form>
<p class="mut">Esce da tutti gli avvisi. Usalo quando qualcuno risponde "ESCI".</p>

<h2>Testo della prima mail (da mandare a mano)</h2>
<p class="mut">Oggetto: ${esc(WELCOME_SUBJECT)}. Sostituisci il link in fondo con quello personale del contatto (colonna link_disiscrizione).</p>
<pre id="mail">${esc(welcomeText(env))}</pre><button id="copy" type="button">Copia testo</button>
<script nonce="${nonce}">document.getElementById("copy").onclick=function(){navigator.clipboard.writeText(document.getElementById("mail").textContent).then(function(){document.getElementById("copy").textContent="Copiato"})}</script>
</body></html>`;
}
