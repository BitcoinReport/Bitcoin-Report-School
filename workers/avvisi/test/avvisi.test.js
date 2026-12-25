import { env, createExecutionContext, waitOnExecutionContext, createScheduledController } from "cloudflare:test";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import schema from "../schema.sql?raw";
import worker from "../src/index.js";
import { makeT0, b64url, encryptText, decryptText } from "../src/util.js";

const ORIGIN = "https://bitcoinreportschool.com";
const UA = "Mozilla/5.0 (iPhone) Instagram 300.0";

async function call(path, init = {}, e = env) {
  const ctx = createExecutionContext();
  const res = await worker.fetch(new Request(ORIGIN + path, init), e, ctx);
  await waitOnExecutionContext(ctx);
  return res;
}
const get = (path, headers = {}) => call(path, { headers: { "user-agent": UA, "cf-connecting-ip": "9.9.9.9", ...headers } });

let ipn = 0;
async function post(path, fields, { json = true, ip = `10.0.${Math.floor(++ipn / 250)}.${ipn % 250}`, headers = {} } = {}) {
  const fd = new FormData();
  for (const [k, v] of Object.entries(fields)) {
    if (Array.isArray(v)) v.forEach((x) => fd.append(k, x));
    else if (v !== undefined) fd.set(k, v);
  }
  return call(path, { method: "POST", body: fd, headers: { "cf-connecting-ip": ip, ...(json ? { accept: "application/json" } : {}), ...headers } });
}
async function sub(over = {}, opts = {}) {
  return post("/api/avvisi/subscribe", {
    email: "mario@example.com", page: "avvisami", menu: "Link in bio", consent: "1", s: "bio",
    t0: await makeT0(env, Date.now() - 10_000), website: "", ...over,
  }, opts);
}
const q = (sql, ...b) => env.DB.prepare(sql).bind(...b);
const all = async (sql, ...b) => (await q(sql, ...b).all()).results;
const one = (sql, ...b) => q(sql, ...b).first();

beforeAll(async () => {
  const stmts = schema.replace(/--.*$/gm, "").split(";").map((s) => s.trim()).filter(Boolean);
  await env.DB.batch(stmts.map((s) => env.DB.prepare(s)));
});
beforeEach(async () => {
  for (const t of ["signups", "profiles", "step2_tokens", "contacts", "visits_raw", "visits_daily", "pageviews_today", "daily_salt", "settings"]) {
    await env.DB.prepare(`DELETE FROM ${t}`).run();
  }
});

describe("iscrizione", () => {
  it("da /difesa: tag AVVISI e DIFESA, signups con param e menu separati, token valido", async () => {
    const r = await sub({ page: "difesa", s: "r07", menu: "Ho scritto DIFESA nei commenti" });
    const j = await r.json();
    expect(r.status).toBe(200);
    expect(j.ok).toBe(true);
    const c = await one("SELECT * FROM contacts WHERE email = 'mario@example.com'");
    expect(JSON.parse(c.tags)).toEqual(["AVVISI", "DIFESA"]);
    const s = await one("SELECT * FROM signups WHERE contact_id = ?", c.id);
    expect(s).toMatchObject({ page: "difesa", source_param: "r07", source_menu: "Ho scritto DIFESA nei commenti", consent_version: "2026-12-v2", is_new_contact: 1 });
    expect(c.welcome_status).toBe("off");
    // il token del secondo passaggio funziona
    const p = await post("/api/avvisi/profile", { token: j.token, skip: "1" });
    expect((await p.json()).ok).toBe(true);
  });

  it("da /avvisami: solo AVVISI; l'utente può cambiare il menu senza toccare il param", async () => {
    await sub({ s: "r07", menu: "Passaparola" });
    const c = await one("SELECT * FROM contacts");
    expect(JSON.parse(c.tags)).toEqual(["AVVISI"]);
    const s = await one("SELECT * FROM signups");
    expect(s.source_param).toBe("r07");
    expect(s.source_menu).toBe("Passaparola");
  });

  it("stessa email di nuovo: risposta identica, tag non duplicato, nuova riga, nessun errore", async () => {
    const a = await (await sub()).json();
    const b = await sub({ page: "difesa", menu: "Ho scritto DIFESA nei commenti" });
    const bj = await b.json();
    expect(b.status).toBe(200);
    expect(Object.keys(bj).sort()).toEqual(Object.keys(a).sort());
    expect(await all("SELECT id FROM contacts")).toHaveLength(1);
    const c = await one("SELECT tags FROM contacts");
    expect(JSON.parse(c.tags)).toEqual(["AVVISI", "DIFESA"]);
    const s = await all("SELECT is_new_contact FROM signups ORDER BY id");
    expect(s.map((x) => x.is_new_contact)).toEqual([1, 0]);
    expect((await one("SELECT welcome_status FROM contacts")).welcome_status).toBe("off");
  });

  it("chi era disiscritto e si riscrive torna attivo", async () => {
    await sub();
    await env.DB.prepare("UPDATE contacts SET unsubscribed_at = '2026-12-01T00:00:00Z'").run();
    await sub();
    expect((await one("SELECT unsubscribed_at FROM contacts")).unsubscribed_at).toBeNull();
  });

  it("email in maiuscolo e con spazi viene normalizzata", async () => {
    await sub({ email: "  MARIO@Example.COM " });
    expect((await one("SELECT email FROM contacts")).email).toBe("mario@example.com");
  });

  it("page non valida rifiutata", async () => {
    const r = await sub({ page: "altro" });
    expect(r.status).toBe(400);
    expect(await all("SELECT id FROM contacts")).toHaveLength(0);
  });

  it("honeypot pieno: successo finto, niente salvato", async () => {
    const r = await sub({ website: "http://spam" });
    const j = await r.json();
    expect(r.status).toBe(200);
    expect(j.ok).toBe(true);
    expect(j.token).toBeTruthy();
    expect(await all("SELECT id FROM contacts")).toHaveLength(0);
  });

  it("invio in meno di 2 secondi o t0 non valido: successo finto, niente salvato", async () => {
    for (const t0 of [await makeT0(env, Date.now()), "123.abc", "", undefined]) {
      const r = await sub({ t0 });
      expect((await r.json()).ok).toBe(true);
    }
    expect(await all("SELECT id FROM contacts")).toHaveLength(0);
  });

  it("consenso mancante, menu non valido o email non valida: errore", async () => {
    expect((await (await sub({ consent: undefined })).json()).field).toBe("consent");
    expect((await (await sub({ menu: "Boh" })).json()).field).toBe("menu");
    expect((await (await sub({ menu: "" })).json()).field).toBe("menu");
    expect((await (await sub({ email: "non-una-email" })).json()).field).toBe("email");
    expect((await (await sub({ email: "a@b" })).json()).field).toBe("email");
    expect(await all("SELECT id FROM contacts")).toHaveLength(0);
  });

  it("più di 5 invii in un minuto: 429", async () => {
    const codes = [];
    for (let i = 0; i < 7; i++) codes.push((await sub({ email: `u${i}@example.com` }, { ip: "5.5.5.5" })).status);
    expect(codes.slice(0, 5).every((c) => c === 200)).toBe(true);
    expect(codes.slice(5)).toEqual([429, 429]);
    expect(await all("SELECT id FROM contacts")).toHaveLength(5);
  });

  it("senza JS: il server risponde con la pagina del secondo passaggio", async () => {
    const r = await sub({}, { json: false });
    const t = await r.text();
    expect(r.status).toBe(200);
    expect(t).toMatch(/<section id="step2">/);
    expect(t).toMatch(/name="token" id="tk" value="[A-Za-z0-9_-]{40,}"/);
  });

  it("senza JS, con errore: la pagina del primo passaggio con il messaggio", async () => {
    const r = await sub({ consent: undefined }, { json: false });
    const t = await r.text();
    expect(r.status).toBe(400);
    expect(t).toContain("Serve il consenso per avvisarti");
  });
});

describe("secondo passaggio", () => {
  async function start(over) {
    return (await (await sub(over)).json()).token;
  }
  const profile = (token, f) => post("/api/avvisi/profile", { token, ...f });

  it("gli interessi ricalcolano i tag; DIFESA non sparisce a chi è entrato da /difesa", async () => {
    const t1 = await start({ page: "difesa", menu: "Ho scritto DIFESA nei commenti" });
    await profile(t1, { interessi: ["privacy", "wallet", "altro"], interessi_altro: "VPN", livello: "basi", modalita: "live", frase: "Proteggere i miei genitori" });
    const c = await one("SELECT tags FROM contacts");
    expect(JSON.parse(c.tags)).toEqual(["AVVISI", "DIFESA", "BITCOIN", "PRIVACY", "ALTRO"]);
    const p = await one("SELECT * FROM profiles");
    expect(p).toMatchObject({ interessi_altro: "VPN", livello: "basi", modalita: "live", frase: "Proteggere i miei genitori", skipped: 0 });
  });

  it("da /avvisami con 'Sicurezza digitale' scelta si ottiene DIFESA", async () => {
    const t = await start();
    await profile(t, { interessi: ["sicurezza", "bitcoin0"], preoccupazioni: ["truffe", "backup"] });
    expect(JSON.parse((await one("SELECT tags FROM contacts")).tags)).toEqual(["AVVISI", "DIFESA", "BITCOIN"]);
    expect(JSON.parse((await one("SELECT preoccupazioni FROM profiles")).preoccupazioni)).toEqual(["truffe", "backup"]);
  });

  it("togliendo gli interessi i tag si ricalcolano", async () => {
    const t = await start();
    await profile(t, { interessi: ["privacy"] });
    await profile(t, { interessi: ["moneta"] });
    expect(JSON.parse((await one("SELECT tags FROM contacts")).tags)).toEqual(["AVVISI", "BITCOIN"]);
  });

  it("più di 2 preoccupazioni rifiutate", async () => {
    const t = await start();
    const r = await profile(t, { interessi: ["sicurezza"], preoccupazioni: ["truffe", "backup", "account"] });
    expect(r.status).toBe(400);
    expect(await all("SELECT * FROM profiles")).toHaveLength(0);
  });

  it("valori non ammessi rifiutati; preoccupazioni scartate senza 'sicurezza'", async () => {
    const t = await start();
    expect((await profile(t, { interessi: ["inventato"] })).status).toBe(400);
    expect((await profile(t, { interessi: ["privacy"], livello: "dio" })).status).toBe(400);
    await profile(t, { interessi: ["privacy"], preoccupazioni: ["truffe"] });
    expect(JSON.parse((await one("SELECT preoccupazioni FROM profiles")).preoccupazioni)).toEqual([]);
  });

  it("frase tagliata a 280 caratteri, testi 'altro' a 80", async () => {
    const t = await start();
    await profile(t, { interessi: ["altro"], interessi_altro: "x".repeat(200), frase: "y".repeat(500) });
    const p = await one("SELECT * FROM profiles");
    expect(p.frase).toHaveLength(280);
    expect(p.interessi_altro).toHaveLength(80);
  });

  it("token scaduto o sconosciuto rifiutato", async () => {
    const t = await start();
    await env.DB.prepare("UPDATE step2_tokens SET expires_at = '2020-01-01T00:00:00Z'").run();
    expect((await profile(t, { interessi: ["privacy"] })).status).toBe(400);
    expect((await profile("sconosciuto", { interessi: ["privacy"] })).status).toBe(400);
  });

  it("Salta registra skipped=1 e non cancella risposte già date", async () => {
    const t = await start();
    await post("/api/avvisi/profile", { token: t, skip: "1" });
    expect((await one("SELECT skipped FROM profiles")).skipped).toBe(1);
    await profile(t, { interessi: ["privacy"] });
    await post("/api/avvisi/profile", { token: t, skip: "1" });
    const p = await one("SELECT skipped, interessi FROM profiles");
    expect(p.skipped).toBe(0);
    expect(JSON.parse(p.interessi)).toEqual(["privacy"]);
  });

  it("clic su Telegram registrato", async () => {
    const t = await start();
    const r = await post("/api/avvisi/telegram-click", { token: t });
    expect(r.status).toBe(204);
    expect((await one("SELECT telegram_click FROM profiles")).telegram_click).toBe(1);
  });
});

describe("pagine e fonti", () => {
  const selected = (t) => (t.match(/<option selected>([^<]*)<\/option>/) || [])[1] || null;
  it("precompilazione del menu", async () => {
    expect(selected(await (await get("/difesa?s=r07")).text())).toBe("Reel o post");
    expect(selected(await (await get("/avvisami?s=r07")).text())).toBe("Reel o post");
    expect(selected(await (await get("/avvisami?s=bio")).text())).toBe("Link in bio");
    expect(selected(await (await get("/difesa?s=bio")).text())).toBe("Link in bio");
    expect(selected(await (await get("/avvisami?s=michele")).text())).toBe("Rete di Michele Gandolfi");
    expect(selected(await (await get("/avvisami?s=live")).text())).toBe("Live YouTube");
    expect(selected(await (await get("/avvisami?s=telegram")).text())).toBe("Telegram");
    expect(selected(await (await get("/avvisami?s=sito")).text())).toBe("Sito Bitcoin Report School");
    expect(selected(await (await get("/avvisami")).text())).toBeNull();
    expect(selected(await (await get("/avvisami?s=none")).text())).toBeNull();
  });

  it("il parametro viene ripulito", async () => {
    const t = await (await get('/avvisami?s=R07%3Cscript%3E')).text();
    expect(t).toContain('name="s" value="r07script"');
    expect(t).not.toContain("<script>alert");
  });

  it("/workshop.html reindirizza (302) a /avvisami?s=sito, o conserva s", async () => {
    const a = await call("/workshop.html");
    expect(a.status).toBe(302);
    expect(a.headers.get("location")).toBe("/avvisami?s=sito");
    const b = await call("/workshop.html?s=bio");
    expect(b.headers.get("location")).toBe("/avvisami?s=bio");
  });

  it("la prima schermata di /difesa non parla di Bitcoin", async () => {
    const t = await (await get("/difesa")).text();
    let s1 = t.slice(t.indexOf('<section id="step1"'), t.indexOf("</section>", t.indexOf('<section id="step1"')));
    s1 = s1.replace(/<label class="consent">[\s\S]*?<\/label>/, "").replace(/<select[\s\S]*?<\/select>/, "").replace(/Bitcoin Report School/g, "");
    expect(s1).not.toMatch(/bitcoin/i);
    expect(s1).toContain("Sicurezza digitale per chi usa telefono e computer");
  });

  it("/difesa è noindex con canonical su /avvisami; /avvisami è indicizzabile", async () => {
    const d = await (await get("/difesa")).text();
    expect(d).toContain('content="noindex"');
    expect(d).toContain('rel="canonical" href="https://bitcoinreportschool.com/avvisami"');
    const a = await (await get("/avvisami")).text();
    expect(a).toContain("index, follow");
    expect(a).toContain('id="avvisami"');
    expect(a).toContain("/downloads/benvenuto-workshop.pdf");
  });

  it("senza cookie, senza risorse di terzi, con intestazioni di sicurezza", async () => {
    for (const p of ["/avvisami", "/difesa", "/avvisami/privacy"]) {
      const r = await get(p);
      const t = await r.text();
      expect(r.headers.get("set-cookie")).toBeNull();
      expect(t).not.toMatch(/<(script|link|img|iframe|source)[^>]+(src|href)="(https?:)?\/\/(?!bitcoinreportschool\.com)/i);
      expect(t).not.toMatch(/url\(\s*["']?https?:/i);
      expect(t).not.toMatch(/googleapis|gstatic|facebook|google-analytics|cloudflareinsights/i);
      const csp = r.headers.get("content-security-policy");
      expect(csp).toContain("default-src 'self'");
      expect(csp).toContain("frame-ancestors 'none'");
      expect(r.headers.get("referrer-policy")).toBe("no-referrer");
      expect(r.headers.get("x-content-type-options")).toBe("nosniff");
    }
  });

  it("peso della pagina del primo passaggio sotto i 25 KB", async () => {
    for (const p of ["/avvisami", "/difesa"]) {
      const bytes = new TextEncoder().encode(await (await get(p)).text()).length;
      console.log(`peso ${p}: ${(bytes / 1024).toFixed(1)} KB`);
      expect(bytes).toBeLessThan(25 * 1024);
    }
  });

  it("i font sono serviti dal dominio", async () => {
    const r = await get("/avvisami/fonts/inter.woff2");
    expect(r.status).toBe(200);
    expect(r.headers.get("content-type")).toBe("font/woff2");
    expect((await r.arrayBuffer()).byteLength).toBeGreaterThan(10000);
    expect((await get("/avvisami/fonts/../../schema.sql")).status).toBe(404);
  });

  it("informativa privacy senza segnaposto", async () => {
    const t = await (await get("/avvisami/privacy")).text();
    expect(t).not.toMatch(/DA COMPILARE/i);
    expect(t).toContain("Michele Bottai");
    expect(t).toContain("24 mesi");
    expect(t).toContain("2026-12-v2");
  });

  it("percorsi non previsti: 404", async () => {
    expect((await get("/avvisami/altro")).status).toBe(404);
    expect((await get("/difesa/altro")).status).toBe(404);
  });
});

describe("visite", () => {
  it("stesso IP+UA due volte: 1 unico, 2 visualizzazioni; bot e prefetch non contati", async () => {
    await get("/avvisami?s=r07");
    await get("/avvisami?s=r07");
    await get("/avvisami?s=r07", { "user-agent": "facebookexternalhit/1.1" });
    await get("/avvisami?s=r07", { "user-agent": "Mozilla/5.0 WhatsApp/2.2" });
    await get("/avvisami?s=r07", { purpose: "prefetch" });
    await get("/avvisami?s=r07", { "sec-purpose": "prefetch;prerender" });
    await call("/avvisami?s=r07", { method: "HEAD", headers: { "user-agent": UA, "cf-connecting-ip": "8.8.8.8" } });
    const raw = await all("SELECT * FROM visits_raw");
    const pv = await all("SELECT * FROM pageviews_today");
    expect(raw).toHaveLength(1);
    expect(pv).toHaveLength(1);
    expect(pv[0]).toMatchObject({ page: "avvisami", source_param: "r07", n: 2 });
  });

  it("altro IP = altro visitatore; /difesa separata; senza param vale none; nessun IP salvato", async () => {
    await get("/difesa", { "cf-connecting-ip": "1.2.3.4" });
    await get("/difesa", { "cf-connecting-ip": "5.6.7.8" });
    expect(await all("SELECT * FROM visits_raw WHERE page='difesa' AND source_param='none'")).toHaveLength(2);
    const dump = JSON.stringify([
      await all("SELECT * FROM visits_raw"), await all("SELECT * FROM pageviews_today"), await all("SELECT * FROM daily_salt"),
    ]);
    expect(dump).not.toContain("1.2.3.4");
    expect(dump).not.toContain("5.6.7.8");
  });

  it("cron: aggrega i giorni passati, cancella raw e salt vecchi", async () => {
    await env.DB.batch([
      env.DB.prepare("INSERT INTO visits_raw VALUES ('2026-01-01','difesa','r07','h1')"),
      env.DB.prepare("INSERT INTO visits_raw VALUES ('2026-01-01','difesa','r07','h2')"),
      env.DB.prepare("INSERT INTO pageviews_today VALUES ('2026-01-01','difesa','r07',5)"),
      env.DB.prepare("INSERT INTO daily_salt VALUES ('2026-01-01','vecchio')"),
    ]);
    await get("/avvisami?s=oggi"); // la giornata in corso non va toccata
    const ctx = createExecutionContext();
    await worker.scheduled(createScheduledController({ scheduledTime: Date.now(), cron: "15 0 * * *" }), env, ctx);
    await waitOnExecutionContext(ctx);
    expect(await all("SELECT * FROM visits_daily")).toEqual([{ day: "2026-01-01", page: "difesa", source_param: "r07", unique_visitors: 2, pageviews: 5 }]);
    expect(await all("SELECT * FROM visits_raw WHERE day = '2026-01-01'")).toHaveLength(0);
    expect(await all("SELECT * FROM pageviews_today WHERE day = '2026-01-01'")).toHaveLength(0);
    expect(await all("SELECT * FROM daily_salt WHERE day = '2026-01-01'")).toHaveLength(0);
    expect(await all("SELECT * FROM visits_raw")).toHaveLength(1);
    expect(await all("SELECT * FROM daily_salt")).toHaveLength(1);
  });
});

describe("disiscrizione", () => {
  async function token() {
    await sub();
    const c = await one("SELECT unsubscribe_token_enc FROM contacts");
    return decryptText(env.UNSUB_KEY, c.unsubscribe_token_enc);
  }
  it("GET non disiscrive, POST sì (anche one-click)", async () => {
    const t = await token();
    const g = await get(`/avvisami/esci?t=${t}`);
    expect(g.status).toBe(200);
    expect(await g.text()).toContain("Conferma, non scrivermi più");
    expect((await one("SELECT unsubscribed_at FROM contacts")).unsubscribed_at).toBeNull();
    const p = await call(`/avvisami/esci?t=${t}`, { method: "POST", body: "List-Unsubscribe=One-Click", headers: { "content-type": "application/x-www-form-urlencoded" } });
    expect(p.status).toBe(200);
    expect((await one("SELECT unsubscribed_at FROM contacts")).unsubscribed_at).not.toBeNull();
  });
  it("dopo la disiscrizione resta solo l'indirizzo, e ci si può riscrivere", async () => {
    const tk = (await (await sub({ page: "difesa", s: "r07", menu: "Ho scritto DIFESA nei commenti" })).json()).token;
    await post("/api/avvisi/profile", { page: "difesa", token: tk, livello: "basi", frase: "prova" });
    expect((await one("SELECT COUNT(*) AS n FROM profiles")).n).toBe(1);
    const c = await one("SELECT unsubscribe_token_enc FROM contacts");
    await call(`/avvisami/esci?t=${await decryptText(env.UNSUB_KEY, c.unsubscribe_token_enc)}`, { method: "POST" });
    for (const t of ["profiles", "signups", "step2_tokens"]) {
      expect((await one(`SELECT COUNT(*) AS n FROM ${t}`)).n).toBe(0);
    }
    expect((await one("SELECT tags FROM contacts")).tags).toBe("[]");
    // Il vecchio gettone del secondo passaggio non può più riscrivere risposte.
    await post("/api/avvisi/profile", { page: "difesa", token: tk, livello: "basi" });
    expect((await one("SELECT COUNT(*) AS n FROM profiles")).n).toBe(0);
    await sub();
    expect((await one("SELECT unsubscribed_at FROM contacts")).unsubscribed_at).toBeNull();
    expect((await one("SELECT COUNT(*) AS n FROM signups")).n).toBe(1);
  });
  it("token sconosciuto: nessun effetto", async () => {
    await token();
    await call("/avvisami/esci?t=sbagliato", { method: "POST" });
    expect((await one("SELECT unsubscribed_at FROM contacts")).unsubscribed_at).toBeNull();
  });
  it("il token salvato è cifrato (AES-GCM), non in chiaro", async () => {
    const t = await token();
    const c = await one("SELECT * FROM contacts");
    expect(JSON.stringify(c)).not.toContain(t);
    expect(await decryptText(env.UNSUB_KEY, c.unsubscribe_token_enc)).toBe(t);
  });
});

describe("export per il gestionale", () => {
  const exp = (headers = {}, qs = "") => call(`/api/avvisi/export${qs}`, { headers });
  it("senza token o con token sbagliato: 401", async () => {
    expect((await exp()).status).toBe(401);
    expect((await exp({ authorization: "Bearer sbagliato" })).status).toBe(401);
    expect((await exp({ authorization: "Basic test-export-token" })).status).toBe(401);
  });
  it("con token: contatti, profilo, link di disiscrizione, filtro since", async () => {
    const tk = (await (await sub({ page: "difesa", s: "r07", menu: "Ho scritto DIFESA nei commenti" })).json()).token;
    await post("/api/avvisi/profile", { token: tk, interessi: ["sicurezza"], preoccupazioni: ["truffe"], livello: "zero", frase: "ciao" });
    const r = await exp({ authorization: "Bearer test-export-token" });
    const j = await r.json();
    expect(j.contacts).toHaveLength(1);
    const c = j.contacts[0];
    expect(c).toMatchObject({ email: "mario@example.com", tags: ["AVVISI", "DIFESA"], page: "difesa", source_param: "r07", source_menu: "Ho scritto DIFESA nei commenti", consent_version: "2026-12-v2", unsubscribed_at: null });
    expect(c.profile).toMatchObject({ interessi: ["sicurezza"], preoccupazioni: ["truffe"], livello: "zero", frase: "ciao" });
    expect(c.unsubscribe_url).toMatch(/^https:\/\/bitcoinreportschool\.com\/avvisami\/esci\?t=[\w-]+$/);
    expect(c.updated_at).toBeTruthy();
    const future = await (await exp({ authorization: "Bearer test-export-token" }, "?since=2999-01-01T00:00:00Z")).json();
    expect(future.contacts).toHaveLength(0);
    const past = await (await exp({ authorization: "Bearer test-export-token" }, "?since=2020-01-01T00:00:00Z")).json();
    expect(past.contacts).toHaveLength(1);
    expect((await exp({ authorization: "Bearer test-export-token" }, "?since=boh")).status).toBe(400);
  });
});

describe("pannello", () => {
  it("senza JWT di Cloudflare Access: 403", async () => {
    for (const p of ["/admin/avvisi", "/admin/avvisi/contatti.csv", "/admin/avvisi/visite.csv"]) {
      expect((await call(p)).status).toBe(403);
    }
    expect((await call("/admin/avvisi", { headers: { "cf-access-jwt-assertion": "a.b.c" } })).status).toBe(403);
    const post_ = await call("/admin/avvisi/settings", { method: "POST", body: new FormData() });
    expect(post_.status).toBe(403);
  });

  describe("con un JWT valido", () => {
    let jwt;
    beforeAll(async () => {
      const kp = await crypto.subtle.generateKey({ name: "RSASSA-PKCS1-v1_5", modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: "SHA-256" }, true, ["sign", "verify"]);
      const jwk = { ...(await crypto.subtle.exportKey("jwk", kp.publicKey)), kid: "k1", alg: "RS256", use: "sig" };
      const enc = (o) => b64url(new TextEncoder().encode(JSON.stringify(o)));
      const make = async (payload) => {
        const h = enc({ alg: "RS256", kid: "k1", typ: "JWT" }), p = enc(payload);
        const sig = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", kp.privateKey, new TextEncoder().encode(`${h}.${p}`));
        return `${h}.${p}.${b64url(sig)}`;
      };
      const iss = "https://team.example.cloudflareaccess.com";
      jwt = {
        ok: await make({ aud: ["test-aud"], iss, exp: Math.floor(Date.now() / 1000) + 600 }),
        wrongAud: await make({ aud: ["altro"], iss, exp: Math.floor(Date.now() / 1000) + 600 }),
        expired: await make({ aud: ["test-aud"], iss, exp: Math.floor(Date.now() / 1000) - 10 }),
        wrongIss: await make({ aud: ["test-aud"], iss: "https://evil.example.com", exp: Math.floor(Date.now() / 1000) + 600 }),
      };
      const real = globalThis.fetch;
      vi.spyOn(globalThis, "fetch").mockImplementation(async (u, ...r) =>
        String(u).includes("/cdn-cgi/access/certs") ? new Response(JSON.stringify({ keys: [jwk] })) : real(u, ...r));
    });
    const admin = (path, token, init = {}) => call(path, { ...init, headers: { "cf-access-jwt-assertion": token, ...(init.headers || {}) } });

    it("firma valida: pagina, CSV e salvataggio impostazioni", async () => {
      await sub({ page: "difesa", s: "r07", menu: "Ho scritto DIFESA nei commenti" });
      await get("/difesa?s=r07");
      const r = await admin("/admin/avvisi", jwt.ok);
      expect(r.status).toBe(200);
      const t = await r.text();
      expect(t).toContain("Ritmo contro il target");
      expect(t).toContain("r07");
      expect(t).toContain("Inserisci la data di apertura");
      const csvRes = await admin("/admin/avvisi/contatti.csv", jwt.ok);
      expect([...new Uint8Array(await csvRes.clone().arrayBuffer()).slice(0, 3)]).toEqual([0xef, 0xbb, 0xbf]);
      const csv = await csvRes.text();
      expect(csv).toContain("mario@example.com");
      expect(csv).toContain("link_disiscrizione");
      expect(csv).toContain("/avvisami/esci?t=");
      expect(await (await admin("/admin/avvisi/visite.csv", jwt.ok)).text()).toContain("difesa");
      // salvataggio impostazioni: serve l'Origin giusto
      const fd = new FormData(); fd.set("target", "200"); fd.set("data_apertura", "2027-02-01");
      expect((await admin("/admin/avvisi/settings", jwt.ok, { method: "POST", body: fd })).status).toBe(403);
      const ok = await admin("/admin/avvisi/settings", jwt.ok, { method: "POST", body: fd, headers: { origin: ORIGIN } });
      expect(ok.status).toBe(200);
      expect(await ok.text()).toContain("2027-02-01");
      expect((await one("SELECT value FROM settings WHERE key='target'")).value).toBe("200");
      // disiscrizione da pannello
      const f2 = new FormData(); f2.set("email", "Mario@example.com");
      await admin("/admin/avvisi/unsubscribe", jwt.ok, { method: "POST", body: f2, headers: { origin: ORIGIN } });
      expect((await one("SELECT unsubscribed_at FROM contacts")).unsubscribed_at).not.toBeNull();
    });
    it("audience, scadenza o emittente sbagliati: 403", async () => {
      for (const k of ["wrongAud", "expired", "wrongIss"]) expect((await admin("/admin/avvisi", jwt[k])).status).toBe(403);
    });
    it("le frasi libere nel pannello sono escapate; il CSV neutralizza le formule", async () => {
      const tk = (await (await sub()).json()).token;
      await post("/api/avvisi/profile", { token: tk, interessi: ["privacy"], frase: '<img src=x onerror=alert(1)>' });
      await env.DB.prepare("UPDATE profiles SET frase = '=HYPERLINK(\"http://x\")' WHERE 1").run();
      expect(await (await admin("/admin/avvisi/contatti.csv", jwt.ok)).text()).toContain(`"'=HYPERLINK`);
      await env.DB.prepare("UPDATE profiles SET frase = '<img src=x onerror=alert(1)>' WHERE 1").run();
      const t = await (await admin("/admin/avvisi", jwt.ok)).text();
      expect(t).not.toContain("<img src=x");
      expect(t).toContain("&lt;img src=x");
    });
  });
});

describe("cifratura", () => {
  it("encrypt/decrypt di andata e ritorno; chiave sbagliata fallisce", async () => {
    const e = await encryptText("k1", "ciao");
    expect(await decryptText("k1", e)).toBe("ciao");
    await expect(decryptText("k2", e)).rejects.toThrow();
  });
});
