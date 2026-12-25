import { esc } from "./util.js";

export function renderPrivacy(env, nonce) {
  const mail = esc(env.CONTACT_EMAIL);
  const p = [
    `<p><strong>Chi tratta i dati:</strong> Michele Bottai, per Bitcoin Report School. Contatto: ${mail}.</p>`,
    `<p><strong>Cosa raccogliamo:</strong> il tuo indirizzo email, come ci hai conosciuto e, solo se scegli di rispondere, le risposte facoltative alle domande. Non raccogliamo il tuo indirizzo IP, non usiamo cookie, pixel o strumenti di analisi di terzi.</p>`,
    `<p><strong>Perché:</strong> per avvisarti via email di percorsi, workshop ed eventi di Bitcoin Report School (sicurezza digitale, Bitcoin, privacy e temi vicini) e per capire quali argomenti preparare. La base giuridica è il tuo consenso.</p>`,
    `<p><strong>Dove stanno i dati:</strong> su infrastruttura Cloudflare e nel nostro gestionale, ospitato su Vercel. Non li vendiamo e non li cediamo a nessuno per marketing.</p>`,
    `<p><strong>Per quanto:</strong> finché non ti disiscrivi, e comunque non oltre 24 mesi dall'ultima comunicazione. Dopo la disiscrizione teniamo solo l'indirizzo per non scriverti più.</p>`,
    `<p><strong>I tuoi diritti:</strong> puoi chiedere di vedere, correggere o cancellare i tuoi dati, o revocare il consenso, rispondendo "ESCI" a una nostra mail, con il link di disiscrizione o scrivendo a ${mail}. Puoi anche rivolgerti al Garante per la protezione dei dati personali.</p>`,
    `<p><strong>Conteggio visite:</strong> contiamo quante persone aprono questa pagina usando un codice anonimo che cambia ogni giorno e non può essere ricondotto a te. Nessun cookie.</p>`,
    `<p><small>Versione: ${esc(env.CONSENT_VERSION)}</small></p>`,
  ].join("\n");
  return `<!DOCTYPE html>
<html lang="it"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Informativa privacy, avvisi — Bitcoin Report School</title><meta name="robots" content="noindex">
<style nonce="${nonce}">
@font-face{font-family:Inter;font-weight:400 600;font-display:swap;src:url(/avvisami/fonts/inter.woff2) format("woff2")}
@font-face{font-family:"Barlow Condensed";font-weight:900;font-display:swap;src:url(/avvisami/fonts/barlow-condensed-900.woff2) format("woff2")}
*{box-sizing:border-box;margin:0}body{background:#07080a;color:#e8e8e8;font:400 16px/1.65 Inter,system-ui,sans-serif}
.w{max-width:560px;margin:0 auto;padding:20px 20px 48px}a{color:#f7931a}
h1{font:900 32px/1.1 "Barlow Condensed",Inter,sans-serif;text-transform:uppercase;margin:20px 0 18px}
p{margin-bottom:14px;color:#cfcfcf}strong{color:#fff}.b{font-size:13px;letter-spacing:.06em;color:#a0a0a0;text-decoration:none}
</style></head><body><main class="w"><a class="b" href="/">₿ BITCOIN REPORT SCHOOL</a>
<h1>Informativa privacy, avvisi di Bitcoin Report School</h1>
${p}
<p><a href="/avvisami">&larr; Torna alla pagina degli avvisi</a></p>
</main></body></html>`;
}
