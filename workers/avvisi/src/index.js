// Router del Worker "avvisi": /avvisami, /difesa, /workshop.html, /api/avvisi/*, /admin/avvisi.
import {
  PAGES, SOURCE_MENU, INTERESSI, PREOCCUPAZIONI, LIVELLI, MODALITA,
  cleanSource, menuForSource, validEmail, randomToken, sha256Hex, makeT0, checkT0, safeEqual,
  isBotRequest, clientIp, parseJsonArray, esc,
} from "./util.js";
import {
  recordVisit, nightlyCleanup, subscribe, setWelcomeStatus, contactFromStep2Token, saveProfile, markTelegramClick,
  contactFromUnsubToken, unsubscribeById, unsubscribeByEmail, setSetting,
} from "./db.js";
import { renderPage } from "./page.js";
import { renderPrivacy } from "./privacy.js";
import { renderAdmin, verifyAccess, contactsCsv, visitsCsv, loadContacts, unsubUrlFor } from "./admin.js";
import { sendWelcome } from "./email.js";

const FONTS = new Set(["inter.woff2", "barlow-condensed-900.woff2"]);

function nonce() {
  return btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(16))));
}
function baseHeaders(extra = {}) {
  return {
    "Referrer-Policy": "no-referrer",
    "X-Content-Type-Options": "nosniff",
    "Cache-Control": "private, no-store",
    ...extra,
  };
}
function html(body, n, status = 200, extra = {}) {
  return new Response(body, {
    status,
    headers: baseHeaders({
      "Content-Type": "text/html; charset=utf-8",
      "Content-Security-Policy": `default-src 'self'; script-src 'self' 'nonce-${n}'; style-src 'self' 'nonce-${n}'; img-src 'self' data:; form-action 'self'; frame-ancestors 'none'; base-uri 'none'`,
      ...extra,
    }),
  });
}
function json(obj, status = 200) {
  return new Response(JSON.stringify(obj), { status, headers: baseHeaders({ "Content-Type": "application/json; charset=utf-8" }) });
}
const notFound = () => new Response("Non trovato", { status: 404, headers: baseHeaders() });
const wantsJson = (req) => (req.headers.get("accept") || "").includes("application/json");

function pageResponse(env, page, req, extra = {}) {
  const url = new URL(req.url);
  const source = cleanSource(url.searchParams.get("s"));
  const n = nonce();
  return makeT0(env).then((t0) =>
    html(renderPage(env, { page, nonce: n, t0, source, menu: menuForSource(source, page), step: "1", ...extra }), n),
  );
}

// ── Iscrizione ─────────────────────────────────────────────────────────────
async function handleSubscribe(req, env, ctx) {
  if (!env.FORM_KEY || !env.UNSUB_KEY) return json({ ok: false, error: "Servizio non configurato." }, 503);
  let fd;
  try { fd = await req.formData(); } catch { return json({ ok: false, error: "Richiesta non valida." }, 400); }
  const page = String(fd.get("page") || "");
  if (!PAGES.includes(page)) return json({ ok: false, error: "Richiesta non valida." }, 400);
  const json_ = wantsJson(req);
  const source = cleanSource(fd.get("s"));

  // 1. Honeypot o invio troppo veloce: successo finto, niente salvato.
  if (String(fd.get("website") || "").trim() !== "" || !(await checkT0(env, fd.get("t0")))) {
    const fake = randomToken(32);
    if (json_) return json({ ok: true, token: fake });
    const n = nonce();
    return html(renderPage(env, { page, nonce: n, t0: "", source, menu: "", step: "2", token: fake }), n);
  }

  // 2. Limite per indirizzo (chiave = hash, l'IP non viene salvato)
  if (env.RL_SUBSCRIBE) {
    const { success } = await env.RL_SUBSCRIBE.limit({ key: await sha256Hex(clientIp(req)) });
    if (!success) return json({ ok: false, field: "form", error: "Troppi tentativi, riprova tra un minuto." }, 429);
  }

  // 3. Validazione
  const email = String(fd.get("email") || "").trim().toLowerCase();
  const menu = String(fd.get("menu") || "");
  const errors = {};
  if (!validEmail(email)) errors.email = "Controlla l'email";
  if (!SOURCE_MENU.includes(menu)) errors.menu = "Scegli come ci hai conosciuto";
  if (fd.get("consent") !== "1") errors.consent = "Serve il consenso per avvisarti";
  const firstField = Object.keys(errors)[0];
  if (firstField) {
    if (json_) return json({ ok: false, field: firstField, error: errors[firstField] }, 400);
    const n = nonce();
    return html(renderPage(env, { page, nonce: n, t0: await makeT0(env), source, menu, step: "1", errors, values: { email, consent: fd.get("consent") === "1" } }), n, 400);
  }

  // 4. Iscrizione
  const r = await subscribe(env, { email, page, sourceParam: source, sourceMenu: menu });
  if (r.welcomeNeeded) {
    ctx.waitUntil((async () => {
      const w = await sendWelcome(env, email, r.unsubToken);
      await setWelcomeStatus(env, r.contactId, w.status, w.error || null);
    })().catch(() => {}));
  }
  if (json_) return json({ ok: true, token: r.step2Token });
  const n = nonce();
  return html(renderPage(env, { page, nonce: n, t0: "", source, menu, step: "2", token: r.step2Token }), n);
}

// ── Profilo (secondo passaggio) ────────────────────────────────────────────
function pickList(fd, name, allowed, max = 20) {
  const vals = [...new Set(fd.getAll(name).map(String))];
  if (vals.some((v) => !Object.hasOwn(allowed, v)) || vals.length > max) return null;
  return vals;
}
async function handleProfile(req, env) {
  let fd;
  try { fd = await req.formData(); } catch { return json({ ok: false, error: "Richiesta non valida." }, 400); }
  const json_ = wantsJson(req);
  const page = PAGES.includes(String(fd.get("page"))) ? String(fd.get("page")) : "avvisami";
  const fail = (error, status = 400) => {
    if (json_) return json({ ok: false, error }, status);
    return html(`<p>${esc(error)}</p><p><a href="/avvisami">Torna indietro</a></p>`, "x", status);
  };
  const contactId = await contactFromStep2Token(env, String(fd.get("token") || ""));
  if (!contactId) return fail("Il tempo per rispondere è scaduto, ma sei già in lista. Grazie!");

  if (fd.get("skip") === "1") {
    await saveProfile(env, contactId, { skip: true });
  } else {
    const interessi = pickList(fd, "interessi", INTERESSI);
    let preocc = pickList(fd, "preoccupazioni", PREOCCUPAZIONI);
    if (!interessi || !preocc) return fail("Risposta non valida.");
    if (preocc.length > 2) return fail("Scegli al massimo 2 preoccupazioni.");
    const livello = String(fd.get("livello") || "");
    const modalita = String(fd.get("modalita") || "");
    if ((livello && !Object.hasOwn(LIVELLI, livello)) || (modalita && !Object.hasOwn(MODALITA, modalita))) return fail("Risposta non valida.");
    if (!interessi.includes("sicurezza")) preocc = [];
    const short = (k, on) => (on ? String(fd.get(k) || "").trim().slice(0, 80) || null : null);
    await saveProfile(env, contactId, {
      interessi,
      interessi_altro: short("interessi_altro", interessi.includes("altro")),
      preoccupazioni: preocc,
      preoccupazioni_altro: short("preoccupazioni_altro", preocc.includes("altro")),
      livello: livello || null,
      modalita: modalita || null,
      frase: String(fd.get("frase") || "").trim().slice(0, 280) || null,
    });
  }
  if (json_) return json({ ok: true });
  const n = nonce();
  return html(renderPage(env, { page, nonce: n, t0: "", source: "", menu: "", step: "done" }), n);
}

// ── Disiscrizione ──────────────────────────────────────────────────────────
function simplePage(title, bodyHtml, n) {
  return html(`<!DOCTYPE html><html lang="it"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${esc(title)}</title>
<style nonce="${n}">body{margin:0;background:#07080a;color:#e8e8e8;font:16px/1.6 system-ui,sans-serif}main{max-width:460px;margin:0 auto;padding:40px 20px}button{font:600 16px system-ui;background:#f7931a;border:0;border-radius:10px;padding:14px 18px;width:100%;cursor:pointer}a{color:#f7931a}</style></head>
<body><main><h1>${esc(title)}</h1>${bodyHtml}</main></body></html>`, n);
}
async function handleUnsub(req, env) {
  const url = new URL(req.url);
  const token = url.searchParams.get("t") || "";
  const c = await contactFromUnsubToken(env, token);
  const n = nonce();
  if (!c) return simplePage("Link non valido", `<p>Questo link non è valido. Scrivi a ${esc(env.CONTACT_EMAIL)} e ti tolgo io.</p>`, n);
  if (req.method === "POST") {
    await unsubscribeById(env, c.id);
    return simplePage("Fatto", `<p>Non ti scriverò più. Se cambi idea puoi iscriverti di nuovo da <a href="/avvisami">questa pagina</a>.</p>`, n);
  }
  return simplePage("Non ricevere più gli avvisi?",
    `<form method="post" action="/avvisami/esci?t=${encodeURIComponent(token)}"><p>Esci da tutti gli avvisi di Bitcoin Report School.</p><button type="submit">Conferma, non scrivermi più</button></form>`, n);
}

// ── Export per il gestionale ───────────────────────────────────────────────
async function handleExport(req, env) {
  const auth = req.headers.get("authorization") || "";
  if (!env.EXPORT_TOKEN || !auth.startsWith("Bearer ") || !(await safeEqual(auth.slice(7), env.EXPORT_TOKEN))) {
    return json({ error: "Non autorizzato" }, 401);
  }
  const sinceRaw = new URL(req.url).searchParams.get("since");
  let since = null;
  if (sinceRaw) {
    const d = new Date(sinceRaw);
    if (isNaN(d)) return json({ error: "since non valido" }, 400);
    since = d.toISOString();
  }
  const rows = await loadContacts(env, since);
  const contacts = [];
  for (const c of rows) {
    const hasProfile = !!c.profile_updated_at;
    contacts.push({
      email: c.email,
      created_at: c.created_at,
      tags: parseJsonArray(c.tags),
      page: c.page,
      source_param: c.source_param,
      source_menu: c.source_menu,
      consent_version: c.consent_version,
      profile: hasProfile ? {
        interessi: parseJsonArray(c.interessi), interessi_altro: c.interessi_altro,
        preoccupazioni: parseJsonArray(c.preoccupazioni), preoccupazioni_altro: c.preoccupazioni_altro,
        livello: c.livello, modalita: c.modalita, frase: c.frase,
        telegram_click: !!c.telegram_click, skipped: !!c.skipped,
      } : null,
      unsubscribed_at: c.unsubscribed_at,
      unsubscribe_url: await unsubUrlFor(env, c),
      updated_at: [c.updated_at, c.profile_updated_at].filter(Boolean).sort().pop(),
    });
  }
  return json({ contacts });
}

// ── Pannello ───────────────────────────────────────────────────────────────
async function handleAdmin(req, env, path) {
  if (!(await verifyAccess(req, env))) return new Response("Accesso negato", { status: 403, headers: baseHeaders() });
  const url = new URL(req.url);
  if (req.method === "POST") {
    if (req.headers.get("origin") !== env.SITE_ORIGIN) return new Response("Origine non ammessa", { status: 403, headers: baseHeaders() });
    const fd = await req.formData();
    let flash = "";
    if (path === "/admin/avvisi/settings") {
      const target = parseInt(String(fd.get("target")), 10);
      const data = String(fd.get("data_apertura") || "");
      if (!(target > 0) || (data && !/^\d{4}-\d{2}-\d{2}$/.test(data))) flash = "Valori non validi.";
      else { await setSetting(env, "target", String(target)); await setSetting(env, "data_apertura", data); flash = "Salvato."; }
    } else if (path === "/admin/avvisi/unsubscribe") {
      const email = String(fd.get("email") || "").trim().toLowerCase();
      flash = (await unsubscribeByEmail(env, email)) ? `${email}: disiscritto.` : "Indirizzo non trovato.";
    } else return notFound();
    const n = nonce();
    return html(await renderAdmin(env, n, { flash }), n);
  }
  if (path === "/admin/avvisi/contatti.csv" || path === "/admin/avvisi/visite.csv") {
    const body = path.endsWith("contatti.csv") ? await contactsCsv(env) : await visitsCsv(env);
    return new Response(body, { headers: baseHeaders({ "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="${path.split("/").pop()}"` }) });
  }
  if (path === "/admin/avvisi") {
    const f = url.searchParams.get("page");
    const n = nonce();
    return html(await renderAdmin(env, n, { filter: PAGES.includes(f) ? f : "" }), n);
  }
  return notFound();
}

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url);
    const path = url.pathname.length > 1 ? url.pathname.replace(/\/+$/, "") : url.pathname;
    const m = req.method;

    if (path === "/avvisami" || path === "/difesa") {
      if (m !== "GET" && m !== "HEAD") return new Response("Metodo non ammesso", { status: 405 });
      const page = path.slice(1);
      if (m === "GET" && !isBotRequest(req) && env.DB) {
        ctx.waitUntil(recordVisit(env, { page, sourceParam: cleanSource(url.searchParams.get("s")), ip: clientIp(req), ua: req.headers.get("user-agent") || "" }).catch(() => {}));
      }
      if (!env.FORM_KEY) return new Response("Servizio non configurato", { status: 503 });
      return pageResponse(env, page, req);
    }
    if (path === "/workshop.html" && (m === "GET" || m === "HEAD")) {
      const s = cleanSource(url.searchParams.get("s")) || "sito";
      return new Response(null, { status: 302, headers: baseHeaders({ Location: `/avvisami?s=${s}` }) });
    }
    if (path === "/avvisami/privacy" && (m === "GET" || m === "HEAD")) {
      const n = nonce();
      return html(renderPrivacy(env, n), n);
    }
    if (path === "/avvisami/esci" && (m === "GET" || m === "POST")) return handleUnsub(req, env);
    if (path.startsWith("/avvisami/fonts/") && m === "GET") {
      const name = path.slice("/avvisami/fonts/".length);
      if (!FONTS.has(name)) return notFound();
      const r = await env.ASSETS.fetch(new Request(new URL(`/fonts/${name}`, url), { method: "GET" }));
      if (!r.ok) return notFound();
      return new Response(r.body, { headers: { "Content-Type": "font/woff2", "Cache-Control": "public, max-age=2592000", "X-Content-Type-Options": "nosniff" } });
    }
    if (path === "/api/avvisi/subscribe" && m === "POST") return handleSubscribe(req, env, ctx);
    if (path === "/api/avvisi/profile" && m === "POST") return handleProfile(req, env);
    if (path === "/api/avvisi/telegram-click" && m === "POST") {
      try {
        const id = await contactFromStep2Token(env, String((await req.formData()).get("token") || ""));
        if (id) await markTelegramClick(env, id);
      } catch {}
      return new Response(null, { status: 204, headers: baseHeaders() });
    }
    if (path === "/api/avvisi/export" && m === "GET") return handleExport(req, env);
    if (path.startsWith("/admin/avvisi")) return handleAdmin(req, env, path);
    return notFound();
  },

  async scheduled(event, env, ctx) {
    ctx.waitUntil(nightlyCleanup(env));
  },
};
