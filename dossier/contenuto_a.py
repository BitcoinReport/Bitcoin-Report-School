# -*- coding: utf-8 -*-
"""Dossier Euro Digitale — testo, parte A (copertina, indice, capitoli 1-6)."""
from dossier_lib import *

VERSIONE = 'Dicembre 2026 — aggiornato agli sviluppi del 10 dicembre 2026'

def cover():
    s = []
    s.append(Spacer(1, 38 * mm))
    s.append(Paragraph('Bitcoin Report Italia', S('c1', fontName='DV-B', fontSize=8.5, textColor=ORANGE, alignment=TA_LEFT, spaceAfter=10)))
    s.append(Paragraph('EURO DIGITALE', S('c2', fontName='DV-B', fontSize=31, leading=36, alignment=TA_LEFT)))
    s.append(Paragraph('IL DOSSIER COMPLETO', S('c3', fontName='DV-B', fontSize=17, leading=22, textColor=ORANGE, alignment=TA_LEFT, spaceAfter=14)))
    s.append(Paragraph('Caratteristiche, Architettura, Rischi e Implicazioni<br/>per la Libertà Finanziaria di 350 Milioni di Europei',
                       S('c4', fontSize=10.5, leading=16, textColor=HexColor('#CFCFCF'), alignment=TA_LEFT, spaceAfter=22)))
    s.append(HRFlowable(width='100%', thickness=0.6, color=GRID, spaceAfter=16))
    meta = [('Versione', VERSIONE), ('Autore', 'Bitcoin Report Italia'),
            ('Contatto', 'bitcoinreportschool.com | @bitcoin_report_italia'),
            ('Fonti', 'BCE, Consiglio UE, Parlamento europeo, Commissione UE, Banca d\'Italia, ANSA, Eunews, Il Post, Euronews, Brussels Signal, Garrigues'),
            ('Licenza', 'Libera distribuzione con attribuzione')]
    for k, v in meta:
        s.append(Paragraph(k, S('mk', fontName='DV-B', fontSize=7.6, textColor=ORANGE, alignment=TA_LEFT, spaceAfter=0)))
        s.append(Paragraph(v, S('mv', fontSize=7.8, leading=11, textColor=MUTED, alignment=TA_LEFT, spaceAfter=7)))
    s.append(Spacer(1, 6))
    s.append(HRFlowable(width='100%', thickness=0.6, color=GRID, spaceAfter=14))
    s.append(Paragraph('"Non si tratta di modernizzare i pagamenti. Si tratta di decidere<br/>chi controlla il denaro di 350 milioni di cittadini."',
                       S('cq', fontName='DV-I', fontSize=10, leading=15, alignment=TA_LEFT, leftIndent=8)))
    s += [NextPageTemplate('body'), PageBreak()]
    return s

def toc():
    s = [Paragraph('INDICE DEI CONTENUTI', S('tt', fontName='DV-B', fontSize=14, textColor=ORANGE, alignment=TA_LEFT, spaceAfter=8)),
         HRFlowable(width='100%', thickness=1.1, color=ORANGE, spaceAfter=8)]
    items = [
        ('1. Cos\'è l\'Euro Digitale: Definizione e Natura Giuridica', []),
        ('2. Cronologia Completa: Dal 2018 al 2029', []),
        ('3. Architettura Tecnica', ['Account-based vs Token-based', 'Modalità Online e Offline', 'Pseudonimizzazione e Privacy by Design', 'Piattaforma centrale e scelta No-Blockchain']),
        ('4. Caratteristiche Chiave', ['Corso Legale e Convertibilità', 'Il Tetto di Detenzione: meccanismo e implicazioni', 'Waterfall e Reverse Waterfall', 'Programmabilità: Esclusa, ma da Verificare', 'Remunerazione e Zero Lower Bound']),
        ('5. Il Progetto Pilota e la Timeline Operativa', []),
        ('6. La Motivazione Geopolitica Reale', []),
        ('7. I Rischi Reali per i Cittadini — Analisi Approfondita', ['7.1 Sorveglianza Finanziaria', '7.2 Contante: Tutele Scritte e Rischio di Erosione', '7.3 Tassi Negativi: Uno Scenario, non un Fatto', '7.4 Disintermediazione Bancaria o Controllo Totale', '7.5 Vulnerabilità Sistemica e Attacchi Cyber', '7.6 Deficit Democratico e Governanza Tecnocratica', '7.7 Rischio Esclusione Digitale e Discriminazione']),
        ('8. Parlamento Europeo: i Voti del 2026', []),
        ('9. Identità Digitale ed Euro Digitale: Strumenti Distinti, Convergenza Possibile', ['Cosa prevede eIDAS 2.0', 'Stato di attuazione al dicembre 2026', 'La convergenza: infrastruttura e casi d\'uso', 'Scenario di rischio: controllo e uso obbligatorio de facto']),
        ('10. Confronto Diretto: Euro Digitale vs Bitcoin', []),
        ('11. Conclusioni: Cosa Fare Adesso', []),
        ('12. AGGIORNAMENTO DICEMBRE 2026', ['L\'accordo politico del 10 dicembre 2026: cosa dice', 'Cosa resta da verificare sul testo finale', 'Il rapporto BCE del 2 dicembre 2026', 'Sviluppi di settembre 2026: Pontes e bando esercenti']),
    ]
    for t, subs in items:
        s.append(Paragraph(t, ST['toc1']))
        for x in subs:
            s.append(Paragraph('— ' + x, ST['toc2']))
    s.append(PageBreak())
    return s

def ch1():
    s = chapter('1.', 'COS\'È L\'EURO DIGITALE: DEFINIZIONE E NATURA GIURIDICA')
    s += [p('L\'Euro Digitale è una Central Bank Digital Currency (CBDC) di tipo retail, emessa direttamente dalla Banca Centrale Europea. La distinzione è cruciale e spesso volutamente offuscata nella comunicazione istituzionale: non si tratta di una criptovaluta, non è una stablecoin privata, e non è il denaro digitale che già utilizzi quando fai un bonifico o paghi con la carta.'),
          p('Quando oggi usi il conto corrente, stai operando con moneta bancaria commerciale: una promessa di pagamento della tua banca privata, un credito registrato nei sistemi informatici di un istituto che potrebbe, in linea teorica, fallire. Quella promessa è garantita dallo Stato solo fino a 100.000 euro (schema FITD in Italia). Oltre quella soglia, se la banca fallisce, il tuo denaro è a rischio.'),
          p('L\'Euro Digitale, invece, sarebbe una liability diretta della BCE — l\'equivalente digitale di una banconota, senza dipendere da una banca commerciale intermediatrice. È come tenere i soldi \'in banca centrale\' direttamente, qualcosa che oggi è riservato solo agli istituti finanziari.'),
          p('Questa caratteristica è sia il principale argomento di vendita della BCE — la sicurezza — sia il principale rischio sistemico: concentra in un\'unica istituzione non elettiva il controllo diretto sulla moneta di centinaia di milioni di persone, eliminando il cuscinetto di mediazione che le banche commerciali hanno storicamente rappresentato.')]
    s += table(['Caratteristica', 'Moneta Bancaria Attuale', 'Euro Digitale (CBDC)'], [
        ['Emittente', 'Banca Commerciale', 'BCE / Eurosistema'],
        ['Garanzia', 'Fino a 100.000€ (FITD)', 'Passività diretta della BCE'],
        ['Rischio Controparte', 'Sì (fallimento banca)', 'No (banca centrale)'],
        ['Corso Legale', 'No (credito)', 'Sì (per legge EU)'],
        ['Tracciabilità', 'Banca + Stato (AML/KYC)', 'Online: PSP e piattaforma BCE (pseudonimi); offline: privacy simile al contante (da verificare sul testo)'],
        ['Programmabilità', 'No', 'Esclusa dall\'impianto; da verificare sul testo finale'],
        ['Pagamenti Offline', 'No', 'Sì (previsto dall\'accordo del 10 dicembre 2026)'],
        ['Limite Detenzione', 'No', 'Sì: fissato dalla BCE entro un massimale del Consiglio (Lagarde: circa 3.000€)'],
        ['Interoperabilità UE', 'Dipende da circuiti privati', 'Uniforme in tutta l\'area euro'],
    ], [0.24, 0.30, 0.46], first_bold=True)
    s += box('ATTENZIONE: La "Liability Diretta" Cambia Tutto', [
        'Il fatto che l\'Euro Digitale sia una liability diretta della BCE significa che la banca centrale avrebbe — per la prima volta nella storia — un rapporto giuridico diretto con ogni singolo cittadino europeo. Oggi la BCE gestisce la politica monetaria attraverso il sistema bancario, che fa da filtro e da cuscinetto. Con la CBDC retail, quel filtro si assottiglia.',
        'L\'architettura dichiarata limita ciò che la BCE vede dei singoli pagamenti (pseudonimi, nessuna identità diretta), ma la piattaforma è centralizzata e sotto controllo dell\'Eurosistema, e i prestatori di servizi di pagamento (PSP) conoscono l\'identità dei clienti. La comunicazione istituzionale insiste sul confronto con il contante, descrivendo l\'Euro Digitale come "equivalente digitale delle banconote". Ma il contante non ha un emittente che gestisce una piattaforma, non richiede un\'infrastruttura di registrazione e non ha un limite di detenzione. Il paragone con il contante regge, al massimo, per i pagamenti offline: per quelli online è un argomento di comunicazione, non una descrizione tecnica accurata.'])
    return s

def ch2():
    s = chapter('2.', 'CRONOLOGIA COMPLETA: DAL 2018 AL 2029')
    s += [p('Il progetto ha radici più profonde di quanto la BCE voglia far sembrare. Christine Lagarde apriva al dibattito su valute digitali di banca centrale già quando guidava il FMI, nel 2018. La pandemia del 2020 ha normalizzato i pagamenti contactless e ridotto ulteriormente l\'uso del contante in tutta Europa.')]
    s += table(['Data', 'Evento', 'Significato'], [
        ['Nov. 2018', 'Lagarde, allora al FMI, apre al dibattito su una moneta digitale emessa dalle banche centrali', 'La spinta politica precede l\'analisi tecnica'],
        ['Ott. 2020', 'La BCE pubblica il primo rapporto sull\'euro digitale', 'Inizio del percorso pubblico'],
        ['Lug. 2021', 'La BCE avvia la fase istruttoria (24 mesi)', 'Il progetto diventa ufficiale'],
        ['28 Giu. 2023', 'La Commissione UE presenta la proposta di regolamento (pacchetto moneta unica)', 'Primo testo normativo'],
        ['Ott. 2023', 'La BCE avvia la fase di preparazione; nasce il Rulebook Development Group', 'Regole operative, coinvolgimento del settore privato'],
        ['30 Ott. 2025', 'La BCE passa alla fase successiva: pilota nel 2027 e prima emissione ipotizzata nel 2029, se la legge sarà adottata nel 2026', 'Calendario condizionato all\'iter legislativo'],
        ['19 Dic. 2025', 'Il Consiglio UE fissa la posizione negoziale: online e offline, tetto fissato dalla BCE entro un massimale del Consiglio, nessuna cifra nel testo', 'Prima delle due posizioni legislative'],
        ['10 Feb. 2026', 'PE: voto sugli emendamenti Tridico alla relazione annuale BCE; il primo passa con 420 sì, 158 no e 64 astenuti', 'Segnale politico a favore del progetto'],
        ['23 Giu. 2026', 'La commissione ECON approva il mandato negoziale (testo principale: 49 sì, 14 no, 1 astenuto)', 'Via libera al passaggio in plenaria'],
        ['9 Lug. 2026', 'Plenaria PE: 416 sì, 169 no, 22 astenuti sul mandato negoziale; respinte le obiezioni di ECR e PfE', 'Apre il negoziato con il Consiglio'],
        ['13 Lug. 2026', 'Avvio del trilogo con la presidenza irlandese (data prevista)', 'Parlamento, Consiglio e Commissione'],
        ['18-19 Nov. 2026', 'Il round di trilogo si chiude senza accordo politico', 'Slitta l\'obiettivo di fine anno'],
        ['26 Nov. 2026', 'I leader dell\'Eurozona raccomandano Pablo Hernández de Cos alla presidenza BCE; Lagarde lascia in anticipo, a febbraio 2027', 'Cambio di vertice a ridosso del voto finale'],
        ['2 Dic. 2026', 'Rapporto BCE: pilota nella seconda metà del 2027 con 36 PSP e 19 banche centrali nazionali', 'Fase operativa e preparazione'],
        ['9 Dic. 2026', 'Ottavo round di trilogo; Lagarde cita un tetto "intorno ai 3.000 euro"', 'La cifra è una dichiarazione, non testo di legge'],
        ['10 Dic. 2026', 'Accordo politico provvisorio Consiglio-Parlamento (presidenza irlandese)', 'Testi da finalizzare e approvare formalmente: data non nota'],
        ['2ª metà 2027', 'Pilota di 12 mesi con versione beta, senza corso legale', 'Personale Eurosistema come utenti'],
        ['2029 (ipotesi)', 'Prima emissione: obiettivo BCE non ripetuto nel rapporto del 2 dicembre 2026', 'Decide il Consiglio direttivo BCE, dopo l\'adozione'],
    ], [0.15, 0.51, 0.34], first_bold=True)
    s += box('Il Pattern è Chiaro: Urgenza e Fatti Compiuti', [
        'Analisi dell\'autore. La cronologia mostra un pattern ricorrente: ogni volta che il progetto rischia di rallentare, un evento geopolitico o una dichiarazione di alto livello lo rilancia come "necessità urgente". Prima il Covid, poi le stablecoin in dollari, poi il ritorno di Trump, poi la guerra dei dazi. La tecnica è quella classica della "finestra di crisi": creare urgenza per comprimere il dibattito e presentare decisioni già prese come inevitabili.',
        'Un fatto, invece, è documentato: non c\'è stato referendum né consultazione popolare vincolante. Il progetto è passato dalle istituzioni europee, che non rispondono direttamente agli elettori sulla moneta.'])
    return s

def ch3():
    s = chapter('3.', 'ARCHITETTURA TECNICA')
    s += [h2('Account-based vs Token-based'),
          p('La BCE ha studiato due paradigmi architetturali. La scelta tra i due non è solo tecnica: determina il grado di controllo e il livello di privacy di ogni transazione.')]
    s += bullets([
        '<b>Account-based:</b> ogni unità di Euro Digitale è legata a un conto identificato tramite KYC. Consente controllo costante della quantità in circolazione, limiti di detenzione e, in linea teorica, il blocco di conti specifici. Ha tracciabilità massima.',
        '<b>Token-based:</b> funziona come il contante digitale, l\'unità monetaria esiste come token indipendente dall\'identità. Offre maggiore potenziale di privacy, è compatibile con le transazioni offline e con l\'inclusione di chi non ha un conto. È più difficile da controllare centralmente.',
        '<b>Modello ibrido:</b> online il sistema è basato su conti, offline sui token conservati localmente. In entrambi i casi l\'identificazione dell\'utente resta obbligatoria all\'onboarding tramite un PSP. Non esiste anonimato assoluto online: solo gradi di pseudonimizzazione.'])
    s += [h2('Modalità Online e Offline'),
          p('La funzionalità offline è uno dei pilastri più pubblicizzati: pagare senza connessione internet, come quando consegni una banconota. L\'accordo del 10 dicembre 2026 prevede che l\'euro digitale sia utilizzabile anche senza connessione. La BCE sostiene che il pagamento offline offrirà lo stesso livello di riservatezza del contante tra pagatore e beneficiario.'),
          p('La realtà tecnica è più complessa. I dispositivi devono contenere componenti sicuri (secure element) per gestire i token offline, e dovranno gestire limiti di importo e il rischio di doppia spesa. Non è una soluzione peer-to-peer "pura" come il contante: c\'è un componente hardware certificato nel mezzo, che dipende da standard, certificazioni e aggiornamenti di terzi. I dettagli del grado di privacy offline dipendono dal testo finale e dall\'Interim Rulebook.')]
    s += box('La Funzione Offline: Un Passo Avanti, Non la Libertà del Contante', [
        'Analisi dell\'autore. Una banconota non ha un chip, non ha un limite di importo imposto da un software e non dipende da un produttore certificato. L\'offline dell\'Euro Digitale è una concessione tecnica utile (blackout, zone senza copertura) e un reale miglioramento di privacy rispetto ai pagamenti online. Ma funziona dentro un perimetro definito da altri: limiti, hardware certificato, regole di aggiornamento.'])
    s += [h2('Pseudonimizzazione e Privacy by Design'),
          p('La BCE dichiara che le banche centrali non potranno "risalire alla tua identità o ai tuoi acquisti dai dati sui pagamenti". Il meccanismo è la pseudonimizzazione: ogni transazione online viene registrata con un identificativo, non con il nome dell\'utente.'),
          p('Il problema: la pseudonimizzazione non è anonimizzazione. I PSP che effettuano l\'onboarding mantengono la corrispondenza tra identità reale e pseudonimo, e sono soggetti agli obblighi antiriciclaggio. In caso di richiesta giudiziaria quella corrispondenza diventa accessibile; in caso di violazione informatica è il bersaglio più prezioso. La proposta legislativa prevede inoltre un meccanismo di individuazione e prevenzione delle frodi per le transazioni online, che per funzionare richiede visibilità sui pattern di pagamento. Il confine tra "anti-frode" e "sorveglianza" è una scelta politica, non un vincolo tecnico.')]
    s += box('EDPB ed EDPS: Garanzie da Verificare nel Testo Finale', [
        'Nel parere congiunto sulla proposta (2023), il Comitato europeo per la protezione dei dati (EDPB) e il Garante europeo (EDPS) hanno chiesto garanzie aggiuntive per evitare che i dati di pagamento vengano conservati o combinati in modo da ricostruire profili di spesa. Il testo concordato il 10 dicembre non è ancora pubblico: quali richieste siano state recepite è da verificare. Nel dubbio vale la regola aurea: se l\'infrastruttura permette la sorveglianza, prima o poi viene usata per questo.'], kind='risk')
    s += [h2('Piattaforma Centrale e Scelta No-Blockchain'),
          p('L\'architettura si fonda su una piattaforma centrale, la digital euro service platform, che la BCE descrive come l\'infrastruttura comune per emissione, distribuzione e gestione dell\'euro digitale. L\'accesso degli utenti passa da intermediari autorizzati (banche, uffici postali, istituti di moneta elettronica e altri PSP). Il sistema retail è centralizzato, non una blockchain pubblica.'),
          p('La scelta ha una conseguenza: una blockchain pubblica sarebbe verificabile da chiunque. Un sistema centralizzato è verificabile solo da chi ha accesso interno, e dipende dalla sicurezza e dalla governance di chi lo gestisce.')]
    return s

def ch4():
    s = chapter('4.', 'LE CARATTERISTICHE CHIAVE')
    s += [h2('Corso Legale e Convertibilità'),
          p('L\'Euro Digitale avrà corso legale. Secondo l\'accordo del 10 dicembre, la maggior parte delle imprese dovrà accettarlo entro 18 mesi dalla prima introduzione per i punti vendita fisici, con supporto tecnico nel periodo transitorio; secondo la stampa sono esentati lavoratori autonomi e microimprese che operano solo in contanti. Sarà convertibile 1:1 con le banconote.'),
          h2('Il Tetto di Detenzione: Meccanismo e Implicazioni'),
          p('Per evitare che masse di depositi migrino verso la BCE destabilizzando il sistema bancario, è previsto un tetto massimo di detenzione individuale. Secondo l\'accordo del 10 dicembre 2026, il limite è fissato dalla BCE entro un massimale stabilito con decisione di esecuzione del Consiglio su raccomandazione della BCE, e rivedibile ogni due anni.'),
          p('<b>La cifra non è nel testo.</b> Christine Lagarde, il 9 dicembre a Londra, ha parlato di un limite "intorno ai 3.000 euro" per persona; i resoconti precisano che l\'importo esatto deve ancora essere determinato. Per le imprese, il limite non è confermato da fonte letta.')]
    s += box('Il Tetto È Uno Strumento di Politica Monetaria', [
        'Il limite di detenzione è presentato come misura prudenziale per proteggere le banche. È anche uno strumento che mantiene l\'euro digitale "inutile come riserva di valore" e "utile solo come mezzo di scambio quotidiano".',
        'Le tutele sono reali: il massimale è fissato dal Consiglio, non dalla BCE da sola, e la revisione è periodica. Il rischio resta descrivibile con precisione: il livello è una decisione non legislativa (decisione di esecuzione e atto della BCE) rivedibile ogni due anni, quindi modificabile senza passare da una nuova legge. In una crisi bancaria un abbassamento del limite — o un limite troppo basso — colpirebbe proprio quando i cittadini vorrebbero mettere i risparmi al sicuro: potresti spostare in sicurezza solo la cifra fissata.'])
    s += [h2('Waterfall e Reverse Waterfall'),
          p('Il meccanismo waterfall collega automaticamente il wallet Euro Digitale al conto bancario: se non hai abbastanza euro digitali per un pagamento, il sistema preleva dal conto collegato per integrare la differenza. La funzione reverse waterfall fa il contrario: se il saldo supera il limite, l\'eccedenza viene trasferita sul conto bancario.'),
          p('Questo meccanismo crea un collegamento permanente e automatizzato tra l\'infrastruttura BCE e i conti bancari privati. Il sistema sa sempre dove si trovano i tuoi euro, digitali o bancari. Ogni spostamento è riconciliato automaticamente, senza intervento umano.'),
          h2('Programmabilità: Esclusa, ma da Verificare'),
          p('Secondo la stampa, la proposta di regolamento esclude la "moneta programmabile" (fondi con scadenza o restrizioni di spesa) e la BCE ha ripetuto più volte di non volerla. Il testo concordato non è pubblico: se il divieto sia stato mantenuto è da verificare. Tre livelli di analisi mostrano perché il tema resta aperto:')]
    s += bullets([
        '<b>Livello 1 — Una norma si può cambiare.</b> Un divieto scritto in un regolamento è legislazione ordinaria: un futuro legislatore può modificarlo, in particolare sotto la pressione di una crisi. È un argomento di analisi, non una previsione sul testo.',
        '<b>Livello 2 — La CBDC wholesale già la usa.</b> La versione interbancaria (Pontes, su tecnologia DLT) esplora regolamenti con asset tokenizzati e logiche programmabili. Crea competenze e infrastruttura che in futuro potrebbero essere estese al retail.',
        '<b>Livello 3 — I policy paper la discutono.</b> Accademici e funzionari hanno scritto di "special-purpose CBDC" con vincoli di destinazione della spesa, limiti temporali e obiettivi di politica economica.'])
    s += box('La Programmabilità: il Rischio Meno Discusso', [
        'Analisi dell\'autore. Una moneta programmabile è uno strumento di controllo comportamentale senza precedenti. Chi imposta le regole potrebbe fare scadere i fondi, limitarne la destinazione o renderli inutilizzabili in certi Paesi. Il punto non è che accada oggi: è che il divieto, se c\'è, è una norma di legge e non un limite tecnico. L\'infrastruttura per cambiare regole esisterebbe già.'])
    s += [h2('Remunerazione e Zero Lower Bound'),
          p('Secondo la stampa (Brussels Signal, Il Post), nel compromesso l\'euro digitale sarebbe una passività della BCE non remunerata, per non competere con i depositi: il testo finale va verificato. Se il testo non consente tassi, il tema dei tassi negativi cambia natura: resta un argomento di analisi, non una previsione sull\'accordo.')]
    s += box('Lo Zero Lower Bound: Perché Conta, Anche se Oggi Non È in Gioco', [
        'Analisi dell\'autore. Con il contante, i tassi negativi hanno un limite naturale: se la banca ti fa pagare per tenere i soldi, li ritiri in contanti. Questa via di fuga — lo Zero Lower Bound — protegge i risparmiatori. Una letteratura accademica pubblica, anche interna alle banche centrali, ha discusso le CBDC come strumento per superare quel limite. Se il contante diventasse marginale, quella protezione si indebolirebbe.',
        'Bitcoin ha una supply fissa, non può essere inflazionato, non può avere un "tasso negativo" e non ha un emittente.'])
    return s

def ch5():
    s = chapter('5.', 'IL PROGETTO PILOTA E LA TIMELINE OPERATIVA')
    s += [p('Secondo il rapporto di avanzamento della BCE del 2 dicembre 2026, il pilota partirà nella seconda metà del 2027. Coinvolgerà il personale dell\'Eurosistema come utenti, presso la BCE e 19 banche centrali nazionali, con 36 prestatori di servizi di pagamento e con esercenti fisici, online e mobile. Userà una versione beta, funzionalmente vicina all\'euro digitale della bozza di legge ma senza corso legale. Il pilota dura 12 mesi.'),
          p('I costi restano contesi. La BCE stima per il sistema bancario un investimento tra 4 e 5,8 miliardi di euro; uno studio di PwC commissionato dalle associazioni bancarie indica circa 18 miliardi (fonte: Brussels Signal).')]
    s += table(['Fase', 'Periodo', 'Attività Principale', 'Stato'], [
        ['Fase Istruttoria', '2021–2023', 'Analisi di fattibilità, scelte progettuali', 'Completata'],
        ['Fase Preparazione', 'Ott. 2023 – Ott. 2025', 'Rulebook, test tecnici, engagement di mercato', 'Completata'],
        ['Fase corrente', 'Da Nov. 2025', 'Piattaforma, Interim Rulebook, preparazione del pilota', 'In corso'],
        ['Iter legislativo', '2023 – 2026/2027', 'Proposta, posizioni di Consiglio e PE, trilogo, accordo del 10 dic. 2026, adozione formale', 'Accordo provvisorio'],
        ['Progetto Pilota', '2ª metà 2027 (12 mesi)', 'Versione beta, senza corso legale, con personale Eurosistema', 'Da avviare'],
        ['Emissione', 'Ipotesi 2029', 'Decide il Consiglio direttivo BCE dopo l\'adozione; fase preparatoria di almeno 24 mesi', 'Data non fissata'],
    ], [0.20, 0.22, 0.38, 0.20], first_bold=True)
    s += box('Il Consenso Non È un Requisito del Processo', [
        'Non c\'è stato referendum, né una consultazione pubblica vincolante, né l\'euro digitale compare nei programmi elettorali dei governi che lo hanno approvato in Consiglio. Il progetto è andato avanti attraverso Commissione, BCE, Consiglio e Parlamento. È un percorso legittimo dal punto di vista istituzionale, ma la domanda — se i cittadini vogliano davvero questo strumento — non è mai stata posta direttamente.'], kind='risk')
    return s

def ch6():
    s = chapter('6.', 'LA MOTIVAZIONE GEOPOLITICA REALE')
    s += [p('La BCE e la Commissione Europea sono esplicite: l\'Euro Digitale è anche una risposta strategica alla dipendenza europea dalle infrastrutture di pagamento statunitensi. Visa, Mastercard, PayPal e American Express gestiscono la grande maggioranza dei pagamenti digitali nell\'Eurozona. Annunciando l\'accordo del 10 dicembre, Lagarde ha detto che lo strumento "conferirà sovranità all\'area dell\'euro" e l\'eurodeputato Gilles Boyer ha dichiarato che "i sistemi di pagamento non sono neutrali, sono strumenti di potere".'),
          p('Il ritorno di Donald Trump alla Casa Bianca nel 2025 e la sua politica commerciale aggressiva verso l\'Europa hanno trasformato questa dipendenza da rischio astratto a vulnerabilità concreta. La possibilità che gli USA usino le infrastrutture di pagamento come leva geopolitica non è più fantascienza.'),
          p('In parallelo, la Cina ha un e-CNY operativo, con transazioni cumulate pari a circa 7 trilioni di yuan (circa 986 miliardi di dollari) a giugno 2024. I BRICS stanno sviluppando sistemi di pagamento alternativi al dollaro. La competizione monetaria globale è già in corso.')]
    s += box('Sovranità Europea o Prigione Europea?', [
        'Analisi dell\'autore. L\'argomento geopolitico è il più persuasivo per chi è sensibile all\'autonomia europea. Ridurre la dipendenza da Visa e Mastercard è un obiettivo legittimo. Il problema è il mezzo: costruire un sistema di controllo finanziario centralizzato nelle mani della BCE non riduce il problema del controllo esterno, lo sposta all\'interno. Con Visa, il controllo è di una società privata soggetta a mercato e concorrenza. Con l\'Euro Digitale è di un\'istituzione pubblica non elettiva, senza concorrenza, con potere di emissione.',
        'La vera sovranità monetaria sarebbe quella individuale: ogni cittadino con il controllo dei propri soldi, senza intermediari né americani né europei. Quella si chiama Bitcoin.'])
    return s
