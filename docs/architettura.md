# NiopeAi – Architettura del Super Agente Marketing

> Documento di riferimento. Spiega **cosa fa** l'agente, **come è fatto** e **quali app servono**.
> Scritto per essere letto anche da chi non è tecnico.

---

## 1. L'idea in una frase

Il titolare di una piccola o media azienda scrive un **obiettivo** (es. *"+30% di contatti commerciali in 3 mesi con 2.000 € al mese"*);
NiopeAi costruisce la **strategia**, prepara i **contenuti**, li **pubblica** sui canali giusti, **misura** i risultati e
**corregge il tiro** ogni settimana, chiedendo l'approvazione del titolare solo quando serve (soldi spesi, messaggi inviati ai clienti).

---

## 2. Il ciclo di lavoro

```
 ┌────────────┐   ┌──────────────┐   ┌──────────────┐   ┌────────────┐   ┌──────────────┐
 │ 1. Ascolta │ → │ 2. Pianifica │ → │ 3. Produce   │ → │ 4. Esegue  │ → │ 5. Misura e  │
 │ obiettivo  │   │ strategia,   │   │ testi, grafi-│   │ pubblica,  │   │ ottimizza    │
 │ + profilo  │   │ canali, KPI, │   │ che, email,  │   │ invia,     │   │ (ogni sett.) │
 │ azienda    │   │ budget       │   │ annunci      │   │ lancia ads │   │              │
 └────────────┘   └──────────────┘   └──────────────┘   └────────────┘   └──────┬───────┘
        ▲                                                                       │
        └───────────────────── nuovo piano se i KPI non tornano ────────────────┘
```

1. **Ascolta (onboarding)** – un modulo (Tally o Jotform) raccoglie il profilo azienda: settore, prodotti, clienti ideali, zona,
   tono di voce, concorrenti, budget, canali già attivi. Il profilo viene salvato e riusato a ogni ciclo.
2. **Pianifica** – l'agente trasforma l'obiettivo in un obiettivo SMART, sceglie i canali, divide il budget, definisce i KPI
   con valori di partenza e target, e scrive il calendario dei contenuti. **← questo è ciò che fa già la prima versione (MVP).**
3. **Produce** – scrive post, email, annunci e articoli SEO nel tono dell'azienda; crea le grafiche con Canva usando il brand kit.
4. **Esegue** – programma i post social, carica le campagne email/SMS in Brevo, prepara le campagne pubblicitarie
   (sempre in pausa finché il titolare non approva), inserisce i lead nel CRM, mette in agenda le attività.
5. **Misura e ottimizza** – ogni settimana legge i numeri (Supermetrics: Google Ads, Meta, LinkedIn, TikTok, GA4, Search Console,
   social; Brevo: email), li confronta con i KPI e propone o applica correzioni: sposta budget, mette in pausa ciò che non rende,
   rinnova le creatività stanche. Manda un report semplice al titolare.

---

## 3. I moduli (gli "specialisti" dell'agente)

L'agente principale è uno **stratega** che coordina specialisti. Ogni specialista ha i suoi strumenti.

| Modulo | Cosa fa | Strumenti/app |
|---|---|---|
| **Stratega** | Obiettivo SMART, canali, budget, KPI, priorità | Claude (modello Opus 5.5) |
| **Contenuti & Social** | Piano editoriale, post, caroselli, reel, programmazione | Canva (grafiche), Supermetrics (pubblicazione e programmazione su Instagram, Facebook, LinkedIn, TikTok, Google Business Profile) |
| **Email & SMS** | Newsletter, sequenze di benvenuto, nurturing, recupero clienti | Brevo (campagne, automazioni, liste, SMS, WhatsApp) |
| **Pubblicità (Ads)** | Crea campagne, controlla spesa, sprechi e stanchezza creatività | Supermetrics (Google Ads, Meta Ads, LinkedIn Ads, TikTok Ads, Microsoft Ads) |
| **SEO & visibilità** | Parole chiave, articoli blog, scheda Google, recensioni | Supermetrics (Search Console, Keyword Planner, Google Business Profile) |
| **Lead & CRM** | Moduli contatto, punteggio lead, passaggio al commerciale, follow-up | Tally/Jotform (moduli), Brevo CRM (base) o HubSpot (consigliato), Gmail, Google Calendar |
| **Analisi & Report** | KPI settimanali, dashboard, report al titolare | Supermetrics (dati e dashboard), Google Sheets/Docs |
| **Organizzazione** | Attività per il titolare e il team, scadenze | Todoist, Google Calendar |

---

## 4. Regole di sicurezza (approvazioni)

L'agente lavora da solo, ma **chiede sempre un "sì" prima di**:

- spendere soldi (attivare o aumentare il budget di una campagna);
- inviare email/SMS a clienti reali;
- pubblicare contenuti a nome dell'azienda (si può passare all'automatico dopo un periodo di prova);
- cancellare contatti, campagne o dati.

Tutto il resto (bozze, analisi, report, grafiche, programmazioni in bozza) lo fa senza disturbare.

---

## 5. Più clienti, un solo agente (modello multi-cliente)

Per vendere NiopeAi a molte aziende:

- **Uno "spazio" per ogni azienda cliente**: profilo, obiettivi, storico dei piani e dei risultati, chiavi delle app collegate.
- **Account separati per cliente** sulle app (o sotto-account): Brevo ha i *sotto-account corporate*, Supermetrics gestisce
  più account pubblicitari, Canva ha i *brand kit* per cliente.
- **Memoria per cliente**: cosa ha funzionato, cosa no, il tono approvato. Ogni ciclo riparte da lì.
- **Report per cliente** e un **pannello per te** (agenzia) con lo stato di tutti i clienti.

Livelli di prodotto suggeriti: *Starter* (piano + contenuti), *Growth* (+ email e social automatici), *Pro* (+ ads e CRM).

---

## 6. Come è fatto tecnicamente

- **Cervello**: Claude Opus 5.5 tramite la Claude API (Anthropic), con "ragionamento adattivo" e risposte in formato strutturato
  (il piano esce sempre con la stessa forma, quindi altri programmi possono leggerlo).
- **Fase 1 – MVP (questo repository)**: programma Python che riceve obiettivo + profilo e restituisce il piano completo
  (strategia, canali, budget, KPI, calendario contenuti, automazioni, rischi) in JSON e in Markdown leggibile.
- **Fase 2 – Agente operativo**: lo stesso cervello riceve gli strumenti (Brevo, Canva, Supermetrics, CRM…) tramite i
  connettori MCP e passa dal "piano" all'"esecuzione", con le approvazioni del punto 4. Si consiglia **Claude Managed Agents**
  (Anthropic ospita l'agente e lo esegue anche in automatico, es. ogni lunedì mattina).
- **Fase 3 – Prodotto**: piccola app web per i clienti (onboarding, approvazioni con un clic, report), gestione multi-cliente,
  abbonamenti.

---

## 7. App e account: cosa c'è e cosa manca

**Già collegati al tuo account Claude**: Brevo, Canva, Supermetrics, Gmail, Google Calendar, Tally, Jotform, Todoist.

**Da aggiungere (in ordine di importanza)**:

1. **Account Claude API (console.anthropic.com)** – indispensabile per far girare NiopeAi come programma.
2. **CRM – HubSpot** (piano gratuito per iniziare) – per seguire i lead fino alla vendita e misurare il ritorno del marketing.
   In alternativa, per partire, si può usare il CRM incluso in Brevo.
3. **Account pubblicitari dei clienti collegati a Supermetrics**: Google Ads, Meta (Facebook/Instagram) Ads, LinkedIn Ads,
   Google Analytics 4, Google Search Console, Google Business Profile.
4. **Pagine social aziendali** (Instagram professionale, pagina Facebook, pagina LinkedIn) collegate a Supermetrics per la pubblicazione.
5. **Google Drive / Google Sheets** – per report e archivio documenti condivisibili con i clienti.
6. **Facoltativi**: WordPress (blog/SEO), Shopify o WooCommerce (per clienti e-commerce), Slack o WhatsApp Business
   (avvisi e approvazioni rapide), Stripe (incassi abbonamenti NiopeAi).
