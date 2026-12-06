# NiopeAi – Super Agente Marketing per PMI

NiopeAi trasforma un **obiettivo di business** (es. *"+30% di richieste di preventivo in 3 mesi"*) in un
**piano marketing completo**: obiettivo SMART, pubblico, canali, budget, KPI, calendario contenuti di 4 settimane
con bozze dei testi, automazioni email e ciclo settimanale di ottimizzazione.

Funziona con **Claude Opus 5.5** (Anthropic). Questa è la **prima versione (MVP)**: crea il piano.
Per preparare il piano consulta una **biblioteca di 20 competenze di marketing** (pubblicità, testi, offerte,
misurazione, test A/B, concorrenti, contenuti, visibilità nelle AI...) tratte dalla raccolta open source
[marketingskills](https://github.com/coreyhaines31/marketingskills) di Corey Haines (licenza MIT) e adattate alle PMI
italiane: vedi [competenze/README.md](competenze/README.md).
Le fasi successive (pubblicare, inviare email, gestire gli annunci, misurare) sono descritte in
[docs/architettura.md](docs/architettura.md).

> **Versione web (SaaS):** nella cartella [`web/`](web/) c'è il sito dove ogni azienda si registra, compila il profilo,
> dà un obiettivo e riceve il piano. La guida per metterlo online (Supabase, Claude API, Vercel) è in
> [web/README.md](web/README.md). Il programma Python qui sotto resta utile per provare l'agente dal computer.

---

## Avvio (passo passo)

**1. Installa Python 3.10 o più recente** da [python.org](https://www.python.org/downloads/) (su Windows spunta *"Add Python to PATH"*).

**2. Scarica il progetto** (pulsante verde *Code → Download ZIP* su GitHub) ed estrailo. Apri il *Terminale*
(Mac) o *Prompt dei comandi* (Windows) dentro la cartella.

**3. Installa le librerie:**

```bash
pip install -r requirements.txt
```

**4. Collega il tuo account Claude API.** Il modo più semplice è l'accesso dal browser:

```bash
ant auth login
```

(Serve un account su [console.anthropic.com](https://console.anthropic.com), diverso da quello di claude.ai.)
In alternativa crea una *API key* nella console e impostala:

```bash
export ANTHROPIC_API_KEY="la-tua-chiave"        # Mac / Linux
set ANTHROPIC_API_KEY=la-tua-chiave             # Windows
```

**5. Crea il tuo primo piano** con l'azienda d'esempio:

```bash
python -m niope --obiettivo "+30% di richieste di preventivo in 3 mesi" --profilo esempi/profilo_esempio.json
```

Dopo qualche minuto trovi nella cartella `piani/`:
- `serramenti-rossi-srl.md` → il piano da leggere;
- `serramenti-rossi-srl.json` → lo stesso piano in formato dati, per altre app.

**6. Per un'azienda vera** copia `esempi/profilo_esempio.json`, cambia i dati e rilancia il comando con il nuovo file.

---

## Struttura

| Cartella / file | Cosa contiene |
|---|---|
| `web/` | Il sito web multi-cliente (Next.js + Supabase) |
| `competenze/` | La biblioteca di 20 competenze di marketing che l'agente consulta (vedi [competenze/README.md](competenze/README.md)) |
| `docs/architettura.md` | Come funziona il Super Agente completo, moduli, app necessarie, modello multi-cliente |
| `niope/agente.py` | Il "cervello": istruzioni per Claude e chiamata all'API |
| `niope/competenze.py` | Come l'agente sceglie e legge le competenze della biblioteca |
| `niope/schemas.py` | La forma del profilo azienda e del piano |
| `niope/report.py` | Trasforma il piano in un documento leggibile |
| `esempi/` | Profilo azienda d'esempio |
| `tests/` | Prove automatiche (non usano l'API): `python -m pytest` |

## Costi

Ogni piano usa la Claude API a consumo (modello Opus 5.5: 4 $ per milione di token in entrata e 20 $ per milione in uscita; un token è circa una parte di parola).
Un piano costa indicativamente pochi decimi di dollaro. Le competenze della biblioteca aggiungono la lettura delle guide
scelte (di solito 3-6, circa 15-40 mila token in entrata in più, quindi indicativamente 0,10-0,25 $ in più a piano).
