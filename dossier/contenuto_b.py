# -*- coding: utf-8 -*-
"""Dossier Euro Digitale — testo, parte B (capitoli 7-12)."""
from dossier_lib import *

def ch7():
    s = chapter('7.', 'I RISCHI REALI PER I CITTADINI — ANALISI APPROFONDITA')
    s += [h2('7.1 Sorveglianza Finanziaria'),
          p('Il rischio più immediato: ogni transazione online in Euro Digitale passa dalla piattaforma centrale dell\'Eurosistema, pseudonimizzata ma non anonimizzata. I PSP che effettuano l\'onboarding mantengono il collegamento tra identità reale e pseudonimo. La proposta prevede un meccanismo anti-frode con accesso ai pattern di transazione. Solo i pagamenti offline, da dispositivo a dispositivo, sono pensati per avere una riservatezza simile al contante.'),
          p('Nel sistema attuale, i dati delle tue transazioni sono distribuiti tra la tua banca, la banca del destinatario e i circuiti di pagamento: sono "siloed" in sistemi separati. Con l\'Euro Digitale, i flussi online passano da un\'unica piattaforma. L\'aggregazione di dati è il punto: non è solo vedere ogni singola transazione, è correlare tutto — chi sei, dove vai, cosa compri, a chi dai soldi.')]
    s += box('La Sorveglianza Finanziaria È la Forma Più Invasiva di Controllo Sociale', [
        'Il potere finanziario è stato usato come leva di emergenza anche in democrazie. In Canada, nel febbraio 2022, il governo ha invocato l\'Emergencies Act: per nove giorni (15-23 febbraio) un ordine di emergenza ha consentito alle banche di congelare, senza autorizzazione di un giudice, conti collegati ai blocchi dei camionisti. Le cifre ufficiali parlano di circa 250-280 prodotti finanziari congelati. L\'ordine fu revocato il 23 febbraio 2022. È un precedente di poteri finanziari d\'emergenza usati contro persone non condannate, ottenuti con strumenti molto meno granulari di una CBDC.',
        'La BCE dice: "Non potremo vedere le tue transazioni." I PSP possono. Lo Stato può (con richiesta giudiziaria, che in molti Paesi EU è routine). La differenza tra "noi non vediamo" e "nessuno vede" è abissale: la prima è una scelta tecnica reversibile.'])
    s += [h2('7.2 Contante: Tutele Scritte e Rischio di Erosione'),
          p('La BCE afferma ripetutamente che l\'Euro Digitale non sostituisce il contante. L\'accordo del 10 dicembre 2026 è accompagnato da un regolamento separato sul contante. Secondo le sintesi disponibili, esso prevede:')]
    s += bullets([
        'l\'obbligo di accettare banconote e monete, salvo limitate eccezioni;',
        'il divieto dei cartelli "no cash";',
        'l\'obbligo per gli Stati di garantire la disponibilità del contante sul territorio e di avere piani per l\'accesso al contante in caso di gravi interruzioni dei sistemi elettronici.'])
    s += [p('Questi sono i fatti. Il testo concordato non è ancora pubblico. Subito dopo viene il rischio, in questo ordine.'),
          h3('a) Sono legislazione ordinaria, con eccezioni e meccanismi d\'emergenza'),
          p('Le tutele sono regole di legge, con "limitate eccezioni" e con meccanismi per situazioni eccezionali. Il testo definitivo non è pubblico, quindi oggi non è possibile verificare se il regolamento sul contante contenga clausole di deroga o poteri di modifica in caso di crisi. Esiste però un esempio di meccanismo d\'emergenza scritto nel quadro dell\'euro digitale: già nei documenti di lavoro del Consiglio del 2025 era previsto che, in caso di grave e diffusa interruzione dei pagamenti, i limiti offline potessero essere aumentati temporaneamente su proposta motivata di uno Stato o della Commissione; la sintesi dell\'accordo indica aumenti temporanei eccezionali dei limiti offline in caso di gravi interruzioni dei pagamenti digitali (da confermare sul testo finale). Non riguarda il contante: mostra però che l\'emergenza è già un caso previsto dal testo.'),
          h3('b) Il pattern storico: tutele, emergenza, deroga che diventa normalità'),
          p('Analisi dell\'autore, non fatto sul contenuto del regolamento. Una misura nasce con tutele; un\'emergenza le sospende; la deroga può diventare normalità. Alcuni esempi documentati:')]
    s += bullets([
        '<b>Francia.</b> Lo stato di emergenza, dichiarato dopo gli attentati del 13 novembre 2015, è stato prorogato più volte fino al 1° novembre 2017. La legge SILT (n. 2017-1510, 30 ottobre 2017) ha poi inserito nel diritto comune misure prima riservate all\'emergenza (perimetri di protezione, perquisizioni e assegnazioni a residenza in forma adattata). Molti commentatori parlano di normalizzazione dello stato d\'emergenza.',
        '<b>Stati Uniti.</b> Alcune disposizioni del Patriot Act (2001), nate con scadenza (sunset), sono state prorogate più volte, tra cui nel 2011, nel 2015 con l\'USA Freedom Act e nel 2019-2020, fino alla scadenza del 15 marzo 2020 della sezione 215.',
        '<b>Canada 2022.</b> Non è un caso di deroga diventata permanente: l\'Emergencies Act fu usato per congelare conti e revocato dopo nove giorni. È un precedente di poteri finanziari d\'emergenza attivabili rapidamente.'])
    s += [h3('c) La dinamica economica come ulteriore erosione'),
          p('Il trend di fondo resta: il contante diminuisce in tutta Europa, le banche chiudono ATM, molti esercenti lo rifiutano. Se la massa critica dei pagamenti si sposta sul digitale, mantenere l\'infrastruttura del contante (ATM, distribuzione, sicurezza) diventa economicamente più difficile. Le nuove norme obbligano esercenti e Stati, ma non cambiano l\'economia del sistema: sono un argine, non una garanzia.')]
    s += box('Il Contante: una Norma Scritta Non È una Garanzia', [
        'Il contante è l\'ultimo strumento di pagamento che non richiede permesso, non traccia chi sei, non può essere disabilitato da un\'autorità e non ha un limite di importo fissato da una banca centrale. È la fallback in caso di crisi del sistema digitale.',
        'Le nuove tutele sono un fatto e vanno riconosciute. Ma sono legislazione ordinaria, con eccezioni e con meccanismi per le crisi; il testo definitivo non è pubblico; e storicamente le tutele si sono rivelate più fragili proprio nelle emergenze. Per questo la scelta prudente non dipende da ciò che è scritto: usa il contante finché esiste, e costruisci una via d\'uscita che non richieda il permesso di nessuno.'])
    s += [h2('7.3 Tassi Negativi: Uno Scenario, non un Fatto'),
          p('Il meccanismo dei tassi negativi è già stato usato dalla BCE: dal 2014 al 2022 il tasso sui depositi è stato negativo (fino a -0,5%). Ha colpito le banche, non direttamente i cittadini, perché i cittadini potevano tenere i soldi in contanti.')]
    s += box('Scenario Ipotetico: la Matematica dei Tassi Negativi', [
        'Non è previsto dall\'accordo, e secondo la stampa l\'euro digitale non sarà remunerato. Ma se un domani lo fosse, e se il contante diventasse marginale, un tasso del -2% annuo su un wallet porterebbe 10.000€ a 9.800€ dopo 12 mesi e a circa 8.170€ dopo 10 anni: una svalutazione programmata, senza via di fuga. È per questo che la difesa dello Zero Lower Bound resta un argomento.'], kind='risk')
    s += [h2('7.4 Disintermediazione Bancaria o Controllo Totale?'),
          p('L\'Euro Digitale crea un paradosso: è progettato per non disintermediare le banche (da qui il tetto e il modello con i PSP), ma crea comunque un canale diretto BCE-cittadino senza precedenti. La tensione tra queste due logiche non è risolta.'),
          p('In una crisi bancaria grave, i cittadini potrebbero spostare molti depositi verso l\'Euro Digitale in poco tempo. Il tetto limita questo rischio ma non lo elimina: anche un deflusso contenuto è destabilizzante se è sincrono e rapido.')]
    s += box('La "Bank Run Digitale": Velocità Senza Precedenti', [
        'Una corsa agli sportelli tradizionale richiede tempo; una bank run digitale può avvenire in minuti, di notte, da app. In emergenza il limite potrebbe essere abbassato o i trasferimenti rallentati, riducendo la libertà di spostare il tuo denaro quando serve di più. Analisi dell\'autore: è una protezione per le banche, che si attiva proprio nelle crisi.'])
    s += [h2('7.5 Vulnerabilità Sistemica e Attacchi Cyber'),
          p('Centralizzare una parte del sistema dei pagamenti dell\'Eurozona in un\'infrastruttura centrale crea un bersaglio di dimensioni storiche. La BCE risponde con architettura multi-regionale e ridondanza. Ma la storia della cybersecurity insegna che i sistemi complessi e centralizzati vengono prima o poi messi alla prova: lo mostrano l\'attacco ai sistemi SWIFT della banca centrale del Bangladesh nel 2016, gli attacchi ransomware agli ospedali europei, le intrusioni ai sistemi governativi.')]
    s += box('Il Contante Non Si Hackerava. Un Sistema Centrale Sì.', [
        'Il contante è distribuito, fisico, non richiede elettricità né internet e non ha un singolo punto di attacco. Un sistema centrale ridondante protegge da guasti accidentali, meno da attori di Stato persistenti e ben finanziati.'])
    s += [h2('7.6 Deficit Democratico e Governanza Tecnocratica'),
          p('Il progetto è stato guidato da BCE e istituzioni europee e approvato dal Parlamento europeo e dal Consiglio, senza referendum né consultazione pubblica vincolante. Il Parlamento costruisce il quadro normativo e negozia le salvaguardie, ma non può obbligare la BCE a emettere l\'euro digitale: la decisione di emissione spetta al Consiglio direttivo della BCE dopo l\'adozione del regolamento. La BCE è indipendente per statuto (Protocollo n. 4, TFUE).')]
    s += box('Chi Ha Deciso Che Volevamo Questo?', [
        'Il 9 luglio 2026 la plenaria del Parlamento europeo ha approvato con 416 voti favorevoli, 169 contrari e 22 astenuti il mandato per negoziare con il Consiglio. Il voto è legittimo e netto. Ma nessun governo europeo risulta aver messo l\'euro digitale in un programma elettorale e nessun referendum è stato indetto. La questione di fondo, se i cittadini lo vogliano, resta una domanda a cui hanno risposto i loro rappresentanti, non i cittadini.'])
    s += [h2('7.7 Rischio Esclusione Digitale e Discriminazione'),
          p('L\'Euro Digitale richiede uno smartphone o una carta, e competenze digitali di base. Chi non ha un conto o uno smartphone rischia di restare indietro. Secondo l\'ANSA, l\'accordo prevede che gli Stati garantiscano l\'accesso anche a chi non ha conto o smartphone, con una carta fisica gratuita e assistenza. Sono meccanismi di inclusione reali, ma alternative di seconda classe rispetto all\'esperienza digitale piena.')]
    s += box('L\'Inclusione Finanziaria Come Giustificazione e Come Trappola', [
        'Analisi dell\'autore. L\'argomento dell\'inclusione è usato per giustificare l\'Euro Digitale come servizio pubblico. Ma già oggi esistono soluzioni per chi non ha un conto (conti di base, carte prepagate, money transfer). L\'Euro Digitale non risolve da solo l\'esclusione finanziaria: la ridefinisce dentro un sistema con identificazione e tracciabilità maggiori. Chi era escluso dal sistema bancario perché voleva restare anonimo, o non si fidava delle istituzioni, viene incluso in un sistema più tracciabile.'])
    return s

def ch8():
    s = chapter('8.', 'PARLAMENTO EUROPEO: I VOTI DEL 2026')
    s += [p('I dati qui sotto sono quelli verificabili su agenzie e stampa istituzionale. Il relatore del Parlamento è Fernando Navarrete Rojas (PPE), anche capo del gruppo negoziale; la commissione ECON è presieduta da Aurore Lalucq.')]
    s += table(['Data', 'Passaggio', 'Dati verificati'], [
        ['23 giu. 2026', 'Commissione ECON', 'Approvato il mandato negoziale. Sul testo principale 49 sì, 14 no, 1 astenuto (Eunews). Il Post: favorevoli S&amp;D, Verdi, Renew e parte del PPE; contrari ECR (incluso FdI) e PfE (incluso Lega).'],
        ['9 lug. 2026', 'Plenaria', '416 sì, 169 no, 22 astenuti: via libera al negoziato con il Consiglio. Respinte le obiezioni di ECR e PfE alle decisioni ECON (Banca d\'Italia, Teleborsa, Eunews).'],
        ['Luglio-dic. 2026', 'Trilogo', 'Negoziato con la presidenza irlandese del Consiglio; il round del 18-19 novembre si chiude senza accordo; accordo provvisorio del 10 dicembre.'],
        ['ECR', 'Gruppo', 'Contrario al percorso; il negoziatore Stephen Bartulica: i cittadini non vanno "spinti in una società senza contante dalla porta di servizio".'],
        ['PfE', 'Gruppo', 'Contrario: parla di attacco alla "libertà finanziaria dei cittadini" e di alternativa pubblica "più costosa e meno sicura".'],
    ], [0.15, 0.17, 0.68], first_bold=True)
    s += [p('Le posizioni del Parlamento al momento del mandato prevedevano servizi di base gratuiti, funzionamento online e offline, l\'obbligo per gli Stati di mantenere il contante accessibile e il divieto per le imprese di vietarlo, con esenzioni per lavoratori autonomi e microimprese che non accettano altri pagamenti digitali.')]
    s += box('Il Voto Non È un Punto di Arrivo: È un Punto di Non Ritorno', [
        'Analisi dell\'autore. Una volta approvato il regolamento, l\'infrastruttura verrà costruita, i contratti con i PSP firmati, i sistemi sviluppati. A quel punto anche un governo contrario avrà difficoltà enormi a smontare un sistema già operativo. L\'accordo del 10 dicembre non è ancora legge: restano il voto formale di plenaria e Consiglio, la pubblicazione e la decisione della BCE. Il momento per il dibattito informato è adesso.'])
    return s

def ch9():
    s = chapter('9.', 'IDENTITÀ DIGITALE ED EURO DIGITALE: STRUMENTI DISTINTI, CONVERGENZA POSSIBILE')
    s += [p('L\'Euro Digitale non arriva da solo. Si affianca al progetto europeo di identità digitale. Sono però due strumenti giuridicamente distinti, con basi normative diverse: la normativa non prevede un wallet unico. Il rischio da analizzare non è la fusione per legge, ma la convergenza di infrastruttura e di casi d\'uso (onboarding, autenticazione) e le sue implicazioni di controllo.'),
          h2('Cosa prevede eIDAS 2.0'),
          p('Il Regolamento (UE) 2024/1183 (eIDAS 2.0), in vigore dal maggio 2024, impone a ogni Stato membro di offrire ai cittadini almeno un portafoglio europeo di identità digitale (EUDI Wallet) gratuito entro il 24 dicembre 2026. L\'uso è volontario per il cittadino e i documenti cartacei restano validi. L\'accettazione sarà obbligatoria in vari settori regolamentati (banche, energia, trasporti, sanità, telecomunicazioni) e per le grandi piattaforme entro il 24 dicembre 2027; per le banche gli obblighi antiriciclaggio anticipano da luglio 2027. Micro e piccole imprese sono escluse.')]
    s += table(['Ambito', 'Esempio di uso previsto', 'Nota'], [
        ['Identità', 'Dati di identificazione personale verificabili', 'Base del wallet'],
        ['Guida', 'Patente di guida digitale', 'Prevista dal quadro europeo'],
        ['Salute', 'Tessera sanitaria digitale', 'In Italia già caricabile tramite IT-Wallet (app IO)'],
        ['Firme', 'Firma elettronica qualificata con valore legale', 'Prevista da eIDAS 2.0'],
        ['Pagamenti', 'Autenticazione forte dei pagamenti', 'Non equivale a integrare l\'euro digitale nel wallet'],
    ], [0.17, 0.43, 0.40], first_bold=True)
    s += [h2('Stato di attuazione al dicembre 2026'),
          p('A settembre 2026 solo 3 Paesi su 27 avevano lanciato il wallet (Euronews, 16 settembre). La Germania prevede il lancio a gennaio 2027; i Paesi Bassi hanno rinviato alla fine del 2027 dopo un pilota che ha registrato 57 utenti. L\'Italia è tra i Paesi più avanti: IT-Wallet è integrato nell\'app IO.'),
          h2('La convergenza: infrastruttura e casi d\'uso'),
          p('Euro digitale ed EUDI Wallet condividono infrastruttura e casi d\'uso: verifica dell\'identità in fase di apertura del wallet presso un PSP, autenticazione, firma. Non c\'è un portafoglio unico per legge, ma più i due strumenti si appoggiano alle stesse infrastrutture di identità, più cresce la possibilità che una restrizione sull\'una si rifletta sull\'altra. È uno scenario, non un fatto.')]
    s += box('Scenario di Rischio: Controllo e Uso Obbligatorio De Facto', [
        'Analisi dell\'autore, non un fatto sul testo. Immagina un giornalista che pubblica informazioni scomode su un governo. Con il sistema attuale può essere denunciato, processato, condannato, ma nel frattempo ha ancora accesso al conto e può pagare l\'affitto. Con identità e pagamenti sulla stessa infrastruttura, un blocco amministrativo preventivo — anche solo "in attesa di verifica" — potrebbe sospendere identità e pagamenti nel giro di ore, prima di una condanna.',
        'Le garanzie sono reali e vanno riportate come fatto: uso volontario del wallet, divulgazione selettiva degli attributi, divieto di correlare i dati senza consenso. Ma sono legislazione ordinaria, modificabile, e dipendono dall\'implementazione di ogni Stato. Il rischio è doppio: deroghe emergenziali che le sospendano e un uso obbligatorio de facto, quando servizi essenziali sono accessibili solo tramite wallet. Le infrastrutture sopravvivono ai governi che le costruiscono.'])
    s += [h2('Le leggi sulla privacy sono necessarie, non sufficienti'),
          p('Il GDPR esiste dal 2018. Non ha impedito che Meta raccogliesse dati in violazione delle norme per anni, con sanzioni arrivate dopo anni di procedimenti, né che spyware come Pegasus venisse usato contro giornalisti e attivisti in diversi Paesi europei. Le leggi sulla privacy sono necessarie ma non bastano. L\'unica protezione strutturale è non costruire l\'infrastruttura che rende possibile il controllo; una volta costruita, le leggi diventano l\'unico ostacolo tra il potere e l\'abuso. Bitcoin non richiede che tu ti fidi della legge europea per proteggere i tuoi soldi: richiede che tu gestisca le tue chiavi private.')]
    return s

def ch10():
    s = chapter('10.', 'CONFRONTO DIRETTO: EURO DIGITALE vs BITCOIN')
    s += [p('Il confronto che la BCE e i media evitano è tra due visioni diverse di cosa debba essere il denaro, più che tra l\'Euro Digitale e le criptovalute speculative.')]
    s += table(['Caratteristica', 'Euro Digitale (CBDC)', 'Bitcoin'], [
        ['Emittente', 'BCE (centralizzata)', 'Algoritmo (nessun emittente)'],
        ['Massa monetaria', 'Convertibile 1:1 con l\'euro; la quantità è decisa dalla politica della BCE', 'Fissa: 21 milioni di BTC'],
        ['Privacy online', 'Pseudonimia: i PSP conoscono l\'identità', 'Pseudonimia pubblica, on-chain'],
        ['Permesso necessario', 'Sì (onboarding presso un PSP)', 'No (permissionless)'],
        ['Censura transazioni', 'Possibile (PSP, autorità)', 'Resistente: nessun terzo di fiducia'],
        ['Confisca / congelamento', 'Possibile tramite PSP e autorità (sanzioni, ordini giudiziari)', 'Non senza le chiavi (resta il rischio fisico e la coercizione)'],
        ['Programmabilità', 'Esclusa dall\'impianto; da verificare sul testo finale', 'Limitata alle regole scelte da chi detiene le chiavi (script, timelock)'],
        ['Offline', 'Previsto, con limiti di importo e componenti sicuri', 'Possibile con trasmissione via radio o satellite'],
        ['Verificabilità', 'Sistema centralizzato, verificabile da chi ha accesso interno', 'Blockchain pubblica verificabile da chiunque'],
        ['Chi lo controlla', 'BCE, Eurosistema, PSP e legislatore UE', 'Nessuno in particolare'],
        ['Punto di fallimento', 'Piattaforma centrale e governance', 'Perdita o furto delle chiavi'],
    ], [0.22, 0.40, 0.38], first_bold=True)
    s.append(quote('"Entrambi usano la crittografia. Solo uno di loro la usa per proteggerti da chi detiene il potere."'))
    s += box('Il Confronto Che la BCE Non Vuole Fare', [
        'La BCE paragona l\'Euro Digitale al contante, non a Bitcoin. Il confronto con Bitcoin espone le differenze di fondo: emittente controllabile contro algoritmo, permesso obbligatorio contro accesso libero, congelabile contro non congelabile.',
        'Per completezza: negli Stati Uniti un ordine esecutivo del gennaio 2025 ha vietato alle agenzie federali di sviluppare una CBDC retail, e il GENIUS Act (luglio 2025) ha regolato le stablecoin in dollari. Sono scelte di politica monetaria e industriale, non una tutela della privacy: le stablecoin regolamentate hanno emittenti che applicano KYC e possono bloccare i fondi. Nessuno dei due modelli, europeo o americano, mette al centro la sovranità individuale del cittadino.'], kind='risk')
    return s

def ch11():
    s = chapter('11.', 'CONCLUSIONI: COSA FARE ADESSO')
    s += [p('L\'Euro Digitale non è un progetto futuro da osservare con distacco: è in fase di costruzione. Il 10 dicembre 2026 Consiglio e Parlamento hanno raggiunto un accordo politico provvisorio. Ora servono l\'approvazione formale di Parlamento e Consiglio e, dopo l\'adozione, la decisione della BCE su se e quando emettere. Il pilota è previsto nella seconda metà del 2027; l\'emissione, ipotizzata per il 2029, non ha una data fissata.'),
          h2('I Punti Critici Irrisolti — Riepilogo')]
    s += bullets([
        'La pseudonimizzazione non è anonimato online: i PSP mantengono il collegamento con l\'identità reale.',
        'La programmabilità è esclusa oggi come scelta di legge, non come impossibilità tecnica; il testo finale è da verificare.',
        'Il tetto di detenzione è fissato dalla BCE entro un massimale del Consiglio, rivedibile ogni due anni: è una decisione non legislativa. La cifra di circa 3.000€ non è nel testo.',
        'Il waterfall crea un collegamento automatico tra il tuo conto bancario e l\'infrastruttura BCE.',
        'La BCE decide l\'emissione in autonomia dopo l\'adozione del regolamento.',
        'Le tutele sul contante sono legislazione ordinaria, con eccezioni e meccanismi per le emergenze; l\'erosione economica può avvenire anche senza decreti.',
        'I tassi negativi non sono previsti, ma l\'assenza del contante indebolirebbe la difesa dello Zero Lower Bound.',
        'L\'architettura centralizzata è un bersaglio per attacchi cyber di grande portata.',
        'Nessun mandato democratico diretto: nessun referendum.',
        'Il rischio di esclusione digitale colpisce le fasce più vulnerabili.',
        'Remunerazione, programmabilità, privacy e recepimento delle richieste EDPB ed EDPS vanno verificati sul testo finale.'])
    s += [h2('Cosa Puoi Fare Concretamente')]
    s += actions([
        ('Acquista Bitcoin senza KYC', 'Usa Bittr, Peach, Bisq o canali P2P finché esistono. Ogni bitcoin acquistato senza KYC è un bitcoin fuori dal sistema di sorveglianza.'),
        ('Impara la self-custody', 'Un hardware wallet (Jade, BitBox02) non custodito da terzi è l\'unica forma di denaro che nessuno può confiscare o congelare a distanza.'),
        ('Usa il contante finché esiste', 'Ogni transazione in contanti è un voto per la privacy. Usalo senza appoggiarti alle tutele scritte: leggi ordinarie con eccezioni, non una garanzia.'),
        ('Gestisci un full node', 'Un nodo Bitcoin completo (anche su hardware economico come Raspberry Pi) ti rende indipendente per la verifica delle transazioni.'),
        ('Segui il voto formale e i passaggi successivi', 'La leva ora non è più il trilogo: è il voto finale di Parlamento e Consiglio, il testo definitivo, le decisioni di esecuzione sul tetto e il Rulebook. Segui organizzazioni come EDRi, Privacy International e La Quadrature du Net.'),
        ('Educa la tua rete', 'Condividi questo dossier. Le persone informate fanno scelte informate. La resistenza alla CBDC non è ribellione: è esercizio del diritto alla sovranità finanziaria individuale.'),
        ('Non demonizzare: capisci', 'Capire il sistema è il primo passo per resistergli in modo efficace. È un progetto reale, con una timeline precisa e alcune tutele reali. Trattalo come tale.'),
    ])
    s.append(quote('"La sovranità finanziaria non è un privilegio dei ricchi. È il diritto fondamentale di ogni individuo a esistere economicamente senza chiedere permesso. Bitcoin non ti chiede di fidarti di nessuno. L\'Euro Digitale sì."'))
    return s

def ch12():
    s = chapter('12.', 'AGGIORNAMENTO DICEMBRE 2026')
    s += [p('Questa sezione integra il dossier con gli sviluppi di settembre e dicembre 2026. Distingue ciò che risulta dalle fonti (fatto) dall\'analisi del rischio, che è un argomento dell\'autore. Il testo dell\'accordo non è ancora pubblico: le informazioni vengono da comunicati e da agenzie di stampa.'),
          h2('L\'accordo politico del 10 dicembre 2026: cosa dice')]
    s += table(['Tema', 'Cosa risulta', 'Fonte'], [
        ['Natura', 'Accordo politico provvisorio Consiglio-Parlamento nella notte del 10 dicembre, presidenza irlandese. Testi da finalizzare e approvare formalmente da PE e Consiglio, data non nota.', 'ANSA, Euronews, Brussels Signal'],
        ['Servizi base', 'Detenere, inviare e ricevere gratuiti per i consumatori; i PSP possono far pagare servizi aggiuntivi; vietati costi come tenuta conto e inattività; misure per le persone vulnerabili.', 'Consiglio (via Euronews), ANSA'],
        ['Online e offline', 'Utilizzabile anche senza internet. Aumenti temporanei eccezionali dei limiti offline in caso di gravi interruzioni dei pagamenti digitali: da confermare sul testo finale.', 'Consiglio (via Euronews)'],
        ['Tetto di detenzione', 'Lo fissa la BCE entro un massimale stabilito con decisione di esecuzione del Consiglio su raccomandazione BCE; rivedibile ogni due anni. La cifra non è nel testo: Lagarde il 9 dicembre ha detto "circa 3.000 euro".', 'ANSA, Brussels Signal, Euronews'],
        ['Commissioni', 'Fase transitoria: tetti alle commissioni interbancarie e agli esercenti basati su strumenti digitali comparabili; poi basati sui costi effettivi. Micropagamenti fino a 10 euro senza commissioni per esercenti né interbancarie.', 'ANSA, Parlamento europeo (via ANSA)'],
        ['Esercenti', '18 mesi dalla prima introduzione per accettarlo nei punti vendita fisici, con supporto tecnico; introduzione graduale. Esenti autonomi e microimprese solo contante (stampa).', 'ANSA, Brussels Signal'],
        ['Contante', 'Regolamento separato: obbligo di accettare banconote e monete salvo limitate eccezioni; divieto dei cartelli "no cash"; Stati obbligati a garantirne la disponibilità e ad avere piani di accesso in caso di gravi interruzioni.', 'ANSA, Cointelegraph, Investing'],
        ['Emissione', 'Dopo l\'adozione decide il Consiglio direttivo BCE se e quando emettere; pilota nella seconda metà del 2027; il 2029 è un\'ipotesi non ripetuta nel rapporto del 2 dicembre.', 'BCE, ANSA, Brussels Signal'],
    ], [0.15, 0.62, 0.23], first_bold=True)
    s += [h2('Cosa resta da verificare sul testo finale'),
          p('Non vanno dati per acquisiti, finché il testo non sarà pubblico:')]
    s += bullets([
        '<b>Remunerazione.</b> La stampa riporta una passività non remunerata; il testo non è stato letto.',
        '<b>Divieto di programmabilità.</b> Secondo la stampa era nella proposta; se sia stato mantenuto nel compromesso è da verificare.',
        '<b>Limite per le imprese.</b> Non confermato da fonti lette.',
        '<b>Privacy a due livelli.</b> Offline sotto il limite senza identità visibile all\'Eurosistema; online con controlli antiriciclaggio dei PSP. Fonte secondaria (ANSA).',
        '<b>Richieste EDPB ed EDPS.</b> Quali siano state recepite è da verificare.',
        '<b>Test interni BCE a gennaio 2027.</b> Fonte non confermata.'])
    s += [h2('Il rapporto BCE del 2 dicembre 2026'),
          p('Nel primo rapporto di avanzamento della fase corrente (1° novembre 2025 - 31 ottobre 2026) la BCE indica: pilota nella seconda metà del 2027 con 36 PSP e 19 banche centrali nazionali, con una versione beta senza corso legale e personale Eurosistema come utenti; Interim Rulebook aggiornato dopo oltre 4.000 commenti; conclusa la selezione dei fornitori della rete di connettività; accordi con enti di standardizzazione per standard tecnici aperti; app con standard elevati di accessibilità; una nuova call per sperimentare casi d\'uso. Il rapporto non cita l\'obiettivo del 2029.'),
          h2('Sviluppi di settembre 2026: Pontes e bando esercenti')]
    s += [p('<b>Pontes (21 settembre 2026).</b> Il sistema di regolamento interbancario in moneta di banca centrale su tecnologia DLT è partito il 21 settembre 2026 e sarà perfezionato nei due anni successivi. Non è l\'euro digitale che userai per pagare, ma è il layer che le banche usano tra di loro. Analisi dell\'autore: costruire prima il livello interbancario crea binari e competenze su cui il retail potrà appoggiarsi; è un\'espansione di ciò che esiste, non un\'innovazione isolata.'),
          p('<b>Bando per gli esercenti (15 settembre 2026).</b> La BCE ha aperto una call rivolta a esercenti e-commerce e m-commerce dell\'area euro per partecipare al pilota; le candidature sono scadute il 27 ottobre 2026. La partecipazione è volontaria e senza compenso. La call segue la selezione dei PSP del pilota. Analisi dell\'autore: costruire l\'ecosistema di accettazione prima del prodotto crea dipendenza di percorso per chi integra i sistemi.')]
    s += box('Lettura d\'Insieme: la Sequenza Non È Casuale', [
        'Analisi dell\'autore. Prima l\'infrastruttura interbancaria, poi il reclutamento degli esercenti, poi il quadro legislativo. Il sistema non aspetta il consenso: lo costruisce un pezzo alla volta. Le tutele concordate il 10 dicembre sono un fatto da riconoscere con precisione; il rischio non sparisce con loro, perché sono norme di legge che si possono rivedere. Le risorse pratiche sono nelle conclusioni di questo dossier e nei canali di Bitcoin Report Italia.'])
    s.append(note('Dossier aggiornato a dicembre 2026 — Bitcoin Report Italia · bitcoinreportschool.com · @bitcoin_report_italia'))
    s.append(note('Formazione, tool e risorse su Bitcoin · Consulenze private · Self-custody, hardware wallet, nodi, privacy tools'))
    return s
