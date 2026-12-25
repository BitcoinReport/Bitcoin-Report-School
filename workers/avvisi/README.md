# Avvisi: pagina unica `/avvisami` e `/difesa`

Un modulo, un database, un consenso, due ingressi:

| Indirizzo | Chi arriva | Cosa fa |
|---|---|---|
| `/avvisami` | dal sito, dalla bio, dai motori di ricerca | testo generale, sotto il modulo le risorse gratuite |
| `/difesa` | dal link in DM dopo il commento DIFESA | testo sulla sicurezza digitale, solo il modulo |
| `/workshop.html` | vecchi link e banner | reindirizza (302) a `/avvisami?s=sito` |

Il Worker risponde **solo** a `/avvisami`, `/difesa`, `/api/avvisi/*`, `/admin/avvisi` (e a `/workshop.html` quando attivi quella route). Il resto del sito resta su GitHub Pages.

Nessun cookie, nessun IP salvato, nessuna risorsa di terzi. Il repository è pubblico: **qui dentro non vanno mai chiavi, export o dati**. I segreti si danno solo con `wrangler secret put`.

## Prima di tutto: il DNS (importante)

Il 25/12/2026 `bitcoinreportschool.com` puntava **direttamente ai server di GitHub Pages** (record "DNS only", nuvola grigia), anche se i nameserver sono di Cloudflare. In questo stato le route del Worker **non scattano mai**.

Prima del deploy, in Cloudflare → DNS, i record `A` (185.199.108.153, .109.153, .110.153, .111.153) e l'eventuale `CNAME www` devono essere **Proxied** (nuvola arancione). Poi:

1. SSL/TLS → Panoramica → modalità **Full** (non "Flexible", che causerebbe loop di reindirizzamento con GitHub Pages).
2. Controlla che `https://bitcoinreportschool.com/` risponda ancora (HTTPS) e che GitHub Pages mostri il certificato valido.

Se il sito risponde anche su `www.`, aggiungi in `wrangler.toml` le stesse route con `www.bitcoinreportschool.com/...`.

## Passaggi una tantum

1. `npm install` poi `npx wrangler login`.
2. `npx wrangler d1 create avvisi` → copia l'`database_id` in `wrangler.toml` → `npx wrangler d1 execute avvisi --remote --file=schema.sql`.
3. Segreti (ognuno con `npx wrangler secret put NOME`, incolla il valore quando richiesto):
   - `EXPORT_TOKEN`: stringa lunga casuale (per il gestionale);
   - `FORM_KEY`: un'altra stringa lunga casuale (firma del modulo);
   - `UNSUB_KEY`: un'altra ancora (cifra i link di disiscrizione). **Obbligatoria da subito**: senza, il modulo risponde 503. Se la perdi, i vecchi link di disiscrizione non si possono più ricostruire: conservala nel gestore di password;
   - `ACCESS_TEAM_DOMAIN`: il dominio del tuo team Cloudflare Zero Trust, nella forma `nome-team.cloudflareaccess.com` (senza `https://`);
   - `ACCESS_AUD`: vedi punto 4.
4. **Cloudflare Access**: Zero Trust → Access → Applications → Add → *Self-hosted*, dominio `bitcoinreportschool.com`, percorso `admin/avvisi` (poi aggiungi anche `admin/avvisi/*`). Policy: *Allow* solo l'email `bitcoinreportschool@proton.me`, accesso con codice via email. Salvata l'app, copia l'**Application Audience (AUD) tag** e daglielo come segreto `ACCESS_AUD`. Il Worker verifica comunque il JWT: senza Access il pannello risponde 403.
5. (Facoltativo, in futuro) **Mail automatica di benvenuto**, oggi spenta (`WELCOME_EMAIL = "off"`). Per attivarla: piano Workers Paid, configurare il dominio in Cloudflare Email Service, aggiungere in `wrangler.toml` il binding `send_email` con nome `SEND_EMAIL`, impostare `MAIL_FROM` (un indirizzo del dominio) e `WELCOME_EMAIL = "on"`. **Il codice di invio (`src/email.js`) non è stato provato**: prima di attivarlo confronta la sintassi con la documentazione Cloudflare attuale. Per le mail mandate a mano usa il testo che il pannello mostra in fondo ("Copia testo").
6. `TELEGRAM_URL` in `wrangler.toml`: il link del canale Telegram degli avvisi (es. `https://t.me/nome-canale`). Finché il canale non esiste lascialo vuoto: il bottone non compare. Non usare `t.me/BitcoinReportChannel` (avvisi del talk) né `t.me/KZ_Mik`.
7. Controlla che l'informativa (`/avvisami/privacy`, file `src/privacy.js`) sia il testo che hai approvato. La parte "Perché" è stata allargata a tutti gli eventi: rileggila. `CONSENT_VERSION` in `wrangler.toml` deve coincidere con la versione scritta in fondo all'informativa.
8. `npx wrangler deploy`.
9. **Prova online** (prima volta fatta il 25/12/2026, poi la route `/workshop.html` è stata attivata): apri `https://bitcoinreportschool.com/difesa?s=test` e `/avvisami?s=test`, iscriviti con una tua email, completa o salta il secondo passaggio, guarda il pannello (`/admin/avvisi`) e l'export. Poi scrivi a mano la prima mail a quell'indirizzo per vedere se arriva in posta in arrivo e non in spam. **Solo dopo**, togli il commento alla route `/workshop.html` in `wrangler.toml` e rifai `npx wrangler deploy`.
10. Link per i reel: `https://bitcoinreportschool.com/difesa?s=r01`, `r02`, … (tieni un elenco codice → reel). Per bio, live e resto: `https://bitcoinreportschool.com/avvisami?s=bio` (anche `live`, `telegram`, `michele`, `sito`).

Dopo il deploy riuscito aggiungi `https://bitcoinreportschool.com/avvisami` a `sitemap.xml` del sito.

## Come funziona la fonte

`?s=<codice>` viene ripulito (minuscolo, solo `a-z 0-9 _ -`, max 40). Si salva il codice grezzo (`source_param`) e, a parte, la voce scelta nel menu (`source_menu`): l'utente può cambiare il menu, il codice no. I codici `bio`, `live`, `telegram`, `michele`, `sito` preselezionano la voce corrispondente; qualsiasi altro codice preseleziona "Reel o post". Senza codice non c'è nulla di preselezionato. La voce "Ho scritto DIFESA nei commenti" sta in fondo al menu.

Le visite si contano lato server, senza cookie: un codice anonimo (hash di IP + browser + un sale che cambia ogni giorno e si cancella la notte dopo). Bot, anteprime link (`facebookexternalhit`, WhatsApp…) e precaricamenti non contano. Ogni notte (00:15 UTC) il cron aggrega i giorni chiusi in `visits_daily` e cancella i dati grezzi.

## Disiscrizione

- L'utente risponde "ESCI": nel pannello c'è il campo "Disiscrivi un indirizzo".
- Ogni contatto ha un link personale (`avvisami/esci?t=…`) nella colonna `link_disiscrizione` del CSV e in `unsubscribe_url` dell'export. La pagina chiede conferma (un clic sul link non disiscrive), poi un POST disiscrive.
- Alla disiscrizione resta solo l'indirizzo (con le date): tag, fonte, consenso e risposte vengono cancellati.
- Chi si iscrive di nuovo con lo stesso indirizzo torna attivo (ha appena dato un nuovo consenso).

## Export per il gestionale

`GET https://bitcoinreportschool.com/api/avvisi/export?since=<ISO8601>` con `Authorization: Bearer <EXPORT_TOKEN>`. Restituisce i contatti creati o cambiati dopo `since` (tutti se manca). Nel profilo, interessi e preoccupazioni sono **codici** (es. `sicurezza`, `truffe`), non frasi.

## Sviluppo e test

```
npm test
```

Usa segreti finti (`vitest.config.js`). `npx wrangler deploy --dry-run` controlla la configurazione senza pubblicare nulla.
