// Mail di benvenuto: PRONTA MA SPENTA (WELCOME_EMAIL = "off"). Vedi README per attivarla.
import { esc } from "./util.js";

export const WELCOME_SUBJECT = "Sei nella lista degli avvisi";

export function unsubscribeUrl(env, token) {
  return `${env.SITE_ORIGIN}/avvisami/esci?t=${token}`;
}

/** Testo semplice: è anche il modello per la prima mail mandata a mano. */
export function welcomeText(env, unsubUrl = "https://bitcoinreportschool.com/avvisami/esci?t=<token>") {
  return `Ciao,
sei nella lista: ti scrivo quando c'è una data per un percorso, un workshop o un evento.

Nel frattempo una cosa che puoi fare oggi in 5 minuti:
attiva la verifica in due passaggi sulla tua email principale.
Se qualcuno ti ruba la password, senza il secondo passaggio non entra.

Se questa mail è finita in spam, spostala nella posta in arrivo:
così l'avviso non si perde.

Mike
Bitcoin Report School
${env.CONTACT_EMAIL}

—
Ricevi questa mail perché hai lasciato il tuo indirizzo su bitcoinreportschool.com.
Non vuoi più riceverle? Esci con un clic: ${unsubUrl}
`;
}

function welcomeHtml(env, unsubUrl) {
  const paras = welcomeText(env, unsubUrl).split("\n\n").map((p) => `<p>${esc(p).replace(/\n/g, "<br>")}</p>`).join("");
  return `<!DOCTYPE html><html lang="it"><body>${paras}</body></html>`;
}

/**
 * Invia la mail con il binding `send_email` (env.SEND_EMAIL). NON ancora provato in produzione:
 * prima di attivarla controlla la sintassi sulla documentazione Cloudflare attuale (README, punto 5).
 */
export async function sendWelcome(env, to, unsubToken) {
  if (env.WELCOME_EMAIL !== "on") return { status: "off" };
  if (!env.SEND_EMAIL || !env.MAIL_FROM) return { status: "failed", error: "binding SEND_EMAIL o MAIL_FROM mancante" };
  const url = unsubscribeUrl(env, unsubToken);
  try {
    await env.SEND_EMAIL.send({
      to,
      from: env.MAIL_FROM,
      replyTo: env.MAIL_REPLY_TO,
      subject: WELCOME_SUBJECT,
      text: welcomeText(env, url),
      html: welcomeHtml(env, url),
      headers: { "List-Unsubscribe": `<${url}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" },
    });
    return { status: "sent" };
  } catch (e) {
    return { status: "failed", error: String(e && e.message ? e.message : e).slice(0, 300) };
  }
}
