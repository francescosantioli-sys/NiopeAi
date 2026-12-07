# NiopeAi · versione web (SaaS)

Il sito dove ogni azienda si registra, inserisce il proprio profilo, dà un obiettivo e riceve il piano marketing
preparato dall'agente. È la **tappa 1** della versione online: collegamenti agli account dei clienti (Google, Meta,
social, email) e pagamenti con Stripe arriveranno nelle tappe successive.

## Cosa fa oggi

- **Registrazione e accesso** con email e password (conferma via email).
- **Profilo azienda**: cosa vende, a chi, dove, tono di voce, budget, canali già usati, concorrenti.
- **Nuovo piano**: il cliente scrive l'obiettivo, l'agente (Claude Opus 5.5) prepara il piano in 1-3 minuti
  e la pagina si aggiorna da sola quando è pronto.
- **Visualizzazione del piano**: sintesi, obiettivo SMART, pubblico, canali e budget, KPI, calendario di 4 settimane
  con le bozze, automazioni, controlli settimanali, cosa serve dal titolare, rischi. Si può stampare o salvare in PDF.
- **Consulenza strategica umana**: il cliente prenota un incontro con un consulente del team (pagina
  *Consulenza strategica*). Il consulente, dall'*Area consulenti*, fissa la data e scrive la strategia su misura;
  da quel momento ogni nuovo piano parte da quella strategia. Il cliente può anche chiedere al consulente di rivedere
  un piano: il consulente lo approva o scrive le note, e l'agente prepara una nuova versione che le applica.
- **Dati separati per cliente**: il database impedisce a un'azienda di vedere i dati di un'altra.
- **Protezione dei costi**: un piano alla volta e massimo 5 piani al giorno per cliente (modificabile).

## Gli account che servono

| Servizio | A cosa serve | Costo per iniziare |
|---|---|---|
| [GitHub](https://github.com) | Contiene il codice (ce l'hai già) | Gratis |
| [Supabase](https://supabase.com) | Database e login dei clienti | Gratis (il progetto si mette in pausa dopo 1 settimana senza visite; piano Pro 25 $/mese quando hai clienti) |
| [Vercel](https://vercel.com) | Tiene il sito sempre online | Gratis per le prove; per vendere serve il piano Pro (20 $/mese), perché quello gratuito è solo per uso non commerciale |
| [Claude Console](https://console.anthropic.com) | La "mente" dell'agente (Claude API) | A consumo: indicativamente qualche decina di centesimi per piano. È un account diverso da claude.ai |

## Messa online, passo passo

Ci vogliono circa 30 minuti. Non serve installare niente sul computer: si fa tutto dal browser.

### 1. Supabase (database e login)

1. Vai su [supabase.com](https://supabase.com), clicca **Start your project** e accedi con GitHub.
2. **New project**: nome `niopeai`, scegli una password per il database (salvala), regione **Central EU (Frankfurt)**
   (i dati restano in Europa, utile per il GDPR). Clicca **Create new project** e aspetta un paio di minuti.
3. Nel menu a sinistra apri **SQL Editor** → **New query**. Apri il file
   [`supabase/schema.sql`](supabase/schema.sql) di questo progetto, copia tutto il testo, incollalo e premi **Run**.
   Deve comparire "Success".
4. Apri **Project Settings** (ingranaggio) → **API Keys** e tieni aperta la pagina: ti serviranno la
   **Publishable key** e la **Secret key**. In **Project Settings → Data API** trovi il **Project URL**.

### 2. Claude API (la mente dell'agente)

1. Vai su [console.anthropic.com](https://console.anthropic.com) e crea un account (è separato da quello di claude.ai).
2. In **Billing** aggiungi una carta e ricarica del credito (per le prove bastano 10-20 $).
   Consiglio: in **Limits** imposta un tetto di spesa mensile.
3. In **API Keys** clicca **Create Key**, chiamala `niopeai-sito` e copia la chiave (inizia con `sk-ant-`).
   Viene mostrata una sola volta: incollala subito nel passo successivo.

### 3. Vercel (il sito online)

1. Vai su [vercel.com](https://vercel.com) e accedi con GitHub.
2. **Add New… → Project**, scegli il repository **NiopeAi** e clicca **Import**.
3. In **Root Directory** clicca **Edit** e scegli la cartella **`web`**.
4. Apri **Environment Variables** e aggiungi una per una queste voci (nome a sinistra, valore a destra):

   | Nome | Valore |
   |---|---|
   | `NEXT_PUBLIC_SUPABASE_URL` | il Project URL di Supabase |
   | `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | la Publishable key di Supabase |
   | `SUPABASE_SECRET_KEY` | la Secret key di Supabase |
   | `ANTHROPIC_API_KEY` | la chiave Claude creata al passo 2 |
   | `CONSULENTI_EMAIL` | le email dei consulenti del team, separate da virgole (vedranno l'Area consulenti) |
   | `NEXT_PUBLIC_LINK_PRENOTAZIONE` | facoltativo: il link della tua pagina di prenotazione appuntamenti di Google Calendar |

5. Clicca **Deploy**. Dopo 1-2 minuti Vercel ti dà l'indirizzo del sito, per esempio `https://niopeai.vercel.app`.
6. Torna in **Settings → Environment Variables**, aggiungi `NEXT_PUBLIC_SITE_URL` con quell'indirizzo,
   poi in **Deployments** apri il menu (⋯) dell'ultimo deploy e scegli **Redeploy**.

### 4. Collega Supabase al sito

1. In Supabase apri **Authentication → URL Configuration**.
2. In **Site URL** metti l'indirizzo del sito (es. `https://niopeai.vercel.app`).
3. In **Redirect URLs** aggiungi `https://niopeai.vercel.app/auth/conferma` e salva.
4. (Consigliato) In **Authentication → Emails → SMTP Settings** collega il tuo account **Brevo**: le email di
   conferma partiranno dal tuo dominio e senza i limiti del servizio email di prova di Supabase.

### 5. Prova

Apri il sito, clicca **Prova gratis**, registrati, conferma l'email, compila il profilo e crea il primo piano.

## Per chi sviluppa

```bash
cd web
cp .env.example .env.local   # e inserisci i valori veri
npm install
npm run dev                  # http://localhost:3000
```

Database in locale (serve Docker): `npx supabase init`, copia `supabase/schema.sql` in `supabase/migrations/`,
poi `npx supabase start`. Controlli: `npm run lint` e `npm run build`.

| Percorso | Cosa contiene |
|---|---|
| `src/app/page.tsx` | Pagina pubblica di presentazione |
| `src/app/accedi/` | Registrazione e accesso |
| `src/app/app/profilo/` | Profilo azienda |
| `src/app/app/nuovo-piano/` | Obiettivo e avvio dell'agente (il piano si prepara in background) |
| `src/app/app/piani/[id]/` | Visualizzazione del piano e richiesta di revisione al consulente |
| `src/app/app/consulenza/` | Richiesta della consulenza strategica e strategia consegnata |
| `src/app/app/team/` | Area consulenti: strategie su misura e revisione dei piani (solo `CONSULENTI_EMAIL`) |
| `src/lib/agente.ts` | Istruzioni e chiamata a Claude (le stesse del programma Python `niope/agente.py`) |
| `src/lib/schema-piano.ts` | Struttura del piano (uguale a `niope/schemas.py`) |
| `src/proxy.ts` | Rinnova la sessione e protegge l'area `/app` |
| `supabase/schema.sql` | Tabelle e regole di separazione dei dati |

Se il database era già stato creato con una versione precedente, basta incollare di nuovo **tutto**
`supabase/schema.sql` nel SQL Editor e premere **Run**: aggiunge le parti nuove senza cancellare dati.

## Prossime tappe

1. **Collegamenti dei clienti** con pulsante "Connetti" (Google, Meta, LinkedIn, Brevo...) per far eseguire il piano all'agente.
2. **Abbonamento mensile** con Stripe.
3. **Pagine legali**: informativa privacy, termini di servizio, cookie.
