// Pagina pubblica /avvisami e /difesa: HTML + CSS + JS inline, nessuna risorsa di terzi.
import { esc, SOURCE_MENU, INTERESSI, PREOCCUPAZIONI, LIVELLI, MODALITA } from "./util.js";

const CSS = `
@font-face{font-family:Inter;font-weight:400 600;font-display:swap;src:url(/avvisami/fonts/inter.woff2) format("woff2")}
@font-face{font-family:"Barlow Condensed";font-weight:900;font-display:swap;src:url(/avvisami/fonts/barlow-condensed-900.woff2) format("woff2")}
*{box-sizing:border-box;margin:0}
html{-webkit-text-size-adjust:100%}
body{background:#07080a;color:#e8e8e8;font:400 16px/1.6 Inter,system-ui,-apple-system,"Segoe UI",sans-serif;min-height:100vh}
a{color:#f7931a}
.w{max-width:480px;margin:0 auto;padding:20px 20px 48px}
.brand{display:block;margin-bottom:28px;font-size:13px;letter-spacing:.06em;color:#a0a0a0;text-decoration:none}
.eyebrow{font-size:12px;font-weight:600;letter-spacing:.2em;color:#f7931a;margin-bottom:10px}
h1{font:900 clamp(30px,9vw,40px)/1.08 "Barlow Condensed",Inter,system-ui,sans-serif;text-transform:uppercase;letter-spacing:.01em;margin-bottom:12px}
h2{font-size:15px;font-weight:600;margin:0 0 8px}
.lead{color:#a0a0a0;margin-bottom:22px}
label.f{display:block;font-size:14px;font-weight:600;margin:16px 0 6px}
input[type=email],input[type=text],select,textarea{width:100%;font:inherit;font-size:16px;color:#e8e8e8;background:#10121a;border:1px solid #2a2d3a;border-radius:10px;padding:13px 14px}
textarea{min-height:84px;resize:vertical}
input:focus-visible,select:focus-visible,textarea:focus-visible,button:focus-visible,a:focus-visible,.pill input:focus-visible+span{outline:2px solid #22d3a0;outline-offset:2px}
.consent{display:flex;gap:10px;align-items:flex-start;margin:18px 0;font-size:14px;color:#a0a0a0}
.consent input{width:22px;height:22px;margin-top:2px;flex:none;accent-color:#f7931a}
.btn{display:block;width:100%;font:600 16px Inter,system-ui,sans-serif;text-align:center;text-decoration:none;color:#07080a;background:#f7931a;border:0;border-radius:10px;padding:15px 18px;cursor:pointer}
.btn:hover{background:#ffa733}
.btn:disabled{opacity:.5;cursor:wait}
.btn.alt{background:transparent;color:#f7931a;border:1px solid #f7931a;margin-top:12px}
.err{color:#f87171;font-size:14px;min-height:0;margin-top:6px}
.err:empty{display:none}
.hp{position:absolute;left:-9999px;top:auto;width:1px;height:1px;overflow:hidden}
.top{display:flex;justify-content:space-between;align-items:baseline}
.skip{font-size:14px;color:#a0a0a0}
.q{border:0;padding:0;margin:22px 0 0}
.q legend{font-size:14px;font-weight:600;margin-bottom:8px;padding:0}
.q small{color:#a0a0a0;font-weight:400}
.pills{display:flex;flex-wrap:wrap;gap:8px}
.pill{position:relative}
.pill input{position:absolute;opacity:0;width:100%;height:100%;margin:0;cursor:pointer}
.pill span{display:block;padding:9px 14px;border:1px solid #2a2d3a;border-radius:999px;background:#10121a;font-size:14px;color:#cfcfcf}
.pill input:checked+span{border-color:#f7931a;background:rgba(247,147,26,.14);color:#fff}
.pill input:disabled+span{opacity:.4}
.note{font-size:13px;color:#a0a0a0;margin-top:6px}
.extra{margin-top:36px;padding-top:24px;border-top:1px solid #1d2029;color:#a0a0a0;font-size:15px}
.extra p{margin-bottom:14px}
.extra ul{list-style:none;padding:0;margin:0 0 14px}
.extra li{margin-bottom:10px}
.extra li a{font-weight:600}
.foot{margin-top:40px;font-size:13px;color:#6f7280}
.foot a{color:#a0a0a0}
[hidden]{display:none!important}
`;

const JS = `
(function(){
var $=function(i){return document.getElementById(i)};
var f1=$("f1");if(!f1)return;
var f2=$("f2"),s1=$("step1"),s2=$("step2"),sd=$("done");
function show(el){[s1,s2,sd].forEach(function(x){if(x)x.hidden=x!==el});window.scrollTo(0,0)}
function clearErr(f){f.querySelectorAll("[data-e]").forEach(function(e){e.textContent=""})}
function setErr(f,field,msg){var e=f.querySelector('[data-e="'+field+'"]')||f.querySelector('[data-e="form"]');if(e)e.textContent=msg}
function post(form,extra){
  var fd=new FormData(form);if(extra)for(var k in extra)fd.set(k,extra[k]);
  return fetch(form.action,{method:"POST",body:fd,headers:{Accept:"application/json"}}).then(function(r){return r.json().catch(function(){return{ok:false,error:"Qualcosa non ha funzionato. Riprova."}}).then(function(j){j.status=r.status;return j})});
}
f1.addEventListener("submit",function(e){
  e.preventDefault();clearErr(f1);var b=f1.querySelector("button[type=submit]");b.disabled=true;
  post(f1).then(function(j){
    b.disabled=false;
    if(!j.ok){setErr(f1,j.field||"form",j.error||"Qualcosa non ha funzionato. Riprova.");return}
    $("tk").value=j.token;show(s2);
  }).catch(function(){b.disabled=false;setErr(f1,"form","Connessione assente. Riprova.")});
});
if(f2){
  var pre=$("preocc"),sic=$("i-sicurezza");
  function syncPre(){if(pre&&sic)pre.hidden=!sic.checked}
  if(sic){sic.addEventListener("change",syncPre);syncPre()}
  var pc=f2.querySelectorAll("input[name=preoccupazioni]");
  function limit(){var n=0;pc.forEach(function(c){if(c.checked)n++});pc.forEach(function(c){c.disabled=n>=2&&!c.checked})}
  pc.forEach(function(c){c.addEventListener("change",limit)});limit();
  function fin(extra){
    clearErr(f2);var b=f2.querySelector("button[type=submit]");b.disabled=true;
    post(f2,extra).then(function(j){b.disabled=false;if(!j.ok){setErr(f2,"form",j.error||"Riprova.");return}show(sd)})
    .catch(function(){b.disabled=false;setErr(f2,"form","Connessione assente. Riprova.")});
  }
  f2.addEventListener("submit",function(e){e.preventDefault();fin()});
  document.querySelectorAll("[data-skip]").forEach(function(a){a.addEventListener("click",function(e){e.preventDefault();fin({skip:"1"})})});
  var tg=$("tg");if(tg)tg.addEventListener("click",function(){
    var fd=new FormData();fd.set("token",$("tk").value);
    try{navigator.sendBeacon("/api/avvisi/telegram-click",fd)}catch(x){}
  });
}
})();
`;

const pill = (type, name, value, label, checked, id) =>
  `<label class="pill"><input type="${type}" name="${name}" value="${esc(value)}"${id ? ` id="${id}"` : ""}${checked ? " checked" : ""}><span>${esc(label)}</span></label>`;

function step1(env, o) {
  const difesa = o.page === "difesa";
  const head = difesa
    ? `<div class="eyebrow">DIFESA</div>
<h1>Sicurezza digitale per chi usa telefono e computer ogni giorno.</h1>
<p class="lead">Lascia la tua email: ti avviso quando apre il prossimo percorso sulla sicurezza digitale e quando organizzo altri eventi. Esci quando vuoi.</p>`
    : `<div class="eyebrow">PROSSIMI EVENTI</div>
<h1>Ti avviso quando c'è qualcosa di nuovo da imparare.</h1>
<p class="lead">Percorsi, workshop ed eventi dal vivo su Bitcoin, sicurezza digitale e privacy. Ti scrivo solo quando c'è una data.</p>`;
  const v = o.values || {};
  const options = SOURCE_MENU.map((m) => `<option${m === o.menu ? " selected" : ""}>${esc(m)}</option>`).join("");
  return `<section id="step1"${o.step === "1" ? "" : " hidden"}>
<div id="avvisami">
${head}
<form id="f1" method="post" action="/api/avvisi/subscribe" novalidate>
<input type="hidden" name="page" value="${esc(o.page)}">
<input type="hidden" name="s" value="${esc(o.source)}">
<input type="hidden" name="t0" value="${esc(o.t0)}">
<div class="hp" aria-hidden="true"><label>Sito web <input type="text" name="website" tabindex="-1" autocomplete="off"></label></div>
<label class="f" for="email">Email</label>
<input id="email" type="email" name="email" required autocomplete="email" inputmode="email" autocapitalize="off" spellcheck="false" value="${esc(v.email || "")}">
<p class="err" data-e="email">${esc(o.errors?.email || "")}</p>
<label class="f" for="menu">Come ci hai conosciuto?</label>
<select id="menu" name="menu" required><option value=""${o.menu ? "" : " selected"} disabled>Scegli…</option>${options}</select>
<p class="err" data-e="menu">${esc(o.errors?.menu || "")}</p>
<label class="consent"><input type="checkbox" name="consent" value="1" required${v.consent ? " checked" : ""}><span>Voglio ricevere via email gli avvisi su percorsi, workshop ed eventi di Bitcoin Report School (sicurezza digitale, Bitcoin, privacy e temi vicini). Ho letto l'<a href="/avvisami/privacy">informativa privacy</a>.</span></label>
<p class="err" data-e="consent">${esc(o.errors?.consent || "")}</p>
<button class="btn" type="submit">Avvisami</button>
<p class="err" data-e="form">${esc(o.errors?.form || "")}</p>
</form>
</div>
${difesa ? "" : extra()}
</section>`;
}

function extra() {
  return `<div class="extra">
<p>Le iscrizioni al percorso Bitcoin in corso sono chiuse e per ora non c'è un altro ciclo per principianti in programma. Se ti interessa, segnalo dopo l'iscrizione.</p>
<h2>Nel frattempo, gratis</h2>
<ul>
<li><a href="/downloads/benvenuto-workshop.pdf" download>Il Contesto Che Nessuno Ti Dà</a> (PDF di 8 pagine): cosa sapere sulla moneta prima ancora di sapere cos'è Bitcoin.</li>
<li><a href="/avvicinarsi-bitcoin.html">Parti da zero</a>: come avvicinarsi a Bitcoin senza farsi del male.</li>
<li><a href="/liberta-dal-potere.html">Capisci il perché</a>: banche centrali, inflazione e perché una moneta che nessuno può manipolare conta.</li>
<li><a href="/autocustodia-bitcoin.html">Custodisci da solo</a>: seed phrase, wallet e nodo.</li>
<li><a href="/strumenti.html">Prova con le mani</a>: i simulatori interattivi.</li>
</ul>
<p>Sei già iscritto al percorso? Link, registrazioni e dispense arrivano come sempre. Problemi? <a href="https://t.me/KZ_Mik" rel="noopener noreferrer">@KZ_Mik</a> su Telegram.</p>
</div>`;
}

function step2(env, o) {
  const difesa = o.page === "difesa";
  const interessi = Object.entries(INTERESSI)
    .map(([id, x]) => pill("checkbox", "interessi", id, x.label, id === "sicurezza" && difesa, id === "sicurezza" ? "i-sicurezza" : ""))
    .join("");
  const preocc = Object.entries(PREOCCUPAZIONI).map(([id, l]) => pill("checkbox", "preoccupazioni", id, l, false)).join("");
  const livelli = Object.entries(LIVELLI).map(([id, l]) => pill("radio", "livello", id, l, false)).join("");
  const modalita = Object.entries(MODALITA).map(([id, l]) => pill("radio", "modalita", id, l, false)).join("");
  const tg = env.TELEGRAM_URL
    ? `<a class="btn alt" id="tg" href="${esc(env.TELEGRAM_URL)}" target="_blank" rel="noopener noreferrer">Ricevi gli avvisi su Telegram</a>`
    : "";
  return `<section id="step2"${o.step === "2" ? "" : " hidden"}>
<div class="top"><div class="eyebrow">FATTO</div><a class="skip" href="#" data-skip>Salta</a></div>
<h1>Sei dentro.</h1>
<p class="lead">Ti scrivo quando c'è una data. Se vuoi, dimmi cosa ti serve: decido anche da qui cosa organizzare. Trenta secondi.</p>
<form id="f2" method="post" action="/api/avvisi/profile">
<input type="hidden" name="token" id="tk" value="${esc(o.token || "")}">
<input type="hidden" name="page" value="${esc(o.page)}">
<fieldset class="q"><legend>Cosa ti interessa? <small>(anche più di una)</small></legend><div class="pills">${interessi}</div>
<label class="f" for="ia">Altro, in breve</label><input id="ia" type="text" name="interessi_altro" maxlength="80" class="t"></fieldset>
<fieldset class="q" id="preocc"><legend>Cosa ti preoccupa di più? <small>(massimo 2)</small></legend><div class="pills">${preocc}</div>
<label class="f" for="pa">Altro, in breve</label><input id="pa" type="text" name="preoccupazioni_altro" maxlength="80" class="t"></fieldset>
<fieldset class="q"><legend>Il tuo livello</legend><div class="pills">${livelli}</div></fieldset>
<fieldset class="q"><legend>Come preferiresti seguire?</legend><div class="pills">${modalita}</div></fieldset>
<label class="f" for="fr">Cosa vorresti riuscire a fare, o a proteggere?</label>
<textarea id="fr" name="frase" maxlength="280"></textarea>
<p class="note">Non scrivere password, seed phrase, importi o altri dati sensibili.</p>
<p class="err" data-e="form">${esc(o.errors?.form || "")}</p>
<div class="q">${tg}</div>
<button class="btn" type="submit" id="save">Salva</button>
<p class="note"><a href="#" data-skip>Salta</a></p>
</form>
</section>`;
}

function done(env, o) {
  const pdf = o.page === "difesa" ? "" : `<p><a class="btn" href="/downloads/benvenuto-workshop.pdf" download>Scarica il PDF gratuito</a></p>`;
  const welcome = env.WELCOME_EMAIL === "on" ? " Ti ho appena scritto: se non vedi la mail, guarda in spam o promozioni." : "";
  return `<section id="done"${o.step === "done" ? "" : " hidden"}>
<div class="eyebrow">GRAZIE</div>
<h1>Ci sei.</h1>
<p class="lead">Grazie. Ti scrivo io quando c'è una data. Per non perdere l'avviso, aggiungi ${esc(env.CONTACT_EMAIL)} ai contatti.${welcome}</p>
${pdf}
</section>`;
}

/**
 * o: { page, nonce, t0, source, menu, step: "1"|"2"|"done", token, errors, values }
 */
export function renderPage(env, o) {
  const difesa = o.page === "difesa";
  const title = difesa ? "DIFESA: sicurezza digitale, ti avviso io — Bitcoin Report School" : "Ti avviso quando c'è qualcosa di nuovo — Bitcoin Report School";
  const desc = difesa
    ? "Lascia la tua email per sapere quando apre il prossimo percorso sulla sicurezza digitale."
    : "Percorsi, workshop ed eventi dal vivo su Bitcoin, sicurezza digitale e privacy. Lascia la tua email: ti scrivo solo quando c'è una data.";
  const origin = env.SITE_ORIGIN || "https://bitcoinreportschool.com";
  const robots = difesa ? `<meta name="robots" content="noindex">` : `<meta name="robots" content="index, follow">`;
  const og = difesa
    ? ""
    : `<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:type" content="website"><meta property="og:url" content="${origin}/avvisami"><meta property="og:image" content="${origin}/og-image.jpg">`;
  return `<!DOCTYPE html>
<html lang="it"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}">${robots}
<link rel="canonical" href="${origin}/avvisami">${og}
<style nonce="${o.nonce}">${CSS}</style></head>
<body><main class="w"><a class="brand" href="/">₿ BITCOIN REPORT SCHOOL</a>
${step1(env, o)}
${step2(env, o)}
${done(env, o)}
<p class="foot"><a href="/avvisami/privacy">Informativa privacy</a> · Bitcoin Report School</p>
</main><script nonce="${o.nonce}">${JS}</script></body></html>`;
}
