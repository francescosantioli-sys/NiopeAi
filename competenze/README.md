# Competenze di marketing di NiopeAi

Questa cartella è la **biblioteca di competenze specialistiche** che l'agente consulta quando prepara un piano
marketing (pubblicità, testi, offerte, misurazione, test A/B, concorrenti, contenuti, visibilità nelle AI e altro).

## Da dove vengono (attribuzione)

Le guide in `originali/` sono copiate **senza modifiche** dalla raccolta open source
[marketingskills](https://github.com/coreyhaines31/marketingskills) di **Corey Haines**, distribuita con
**licenza MIT** (testo completo in [`LICENSE-marketingskills`](LICENSE-marketingskills), da conservare sempre).
Versione copiata: commit `7f27586ad939437a79600c5643278073cdbc089d` (4 dicembre 2026). Abbiamo escluso solo le cartelle
`evals/` (prove interne della raccolta originale).

## Cosa abbiamo aggiunto noi

[`catalogo.json`](catalogo.json) contiene, in italiano, per ogni competenza:
- `descrizione`: a cosa serve, così l'agente sceglie quelle giuste per l'obiettivo;
- `note_italia`: come adattarla alle PMI italiane (GDPR e Garante Privacy, Codice del Consumo, autodisciplina
  pubblicitaria, limiti di caratteri sul testo italiano, abitudini dei clienti italiani come WhatsApp e Scheda Google);
- `introduzione`: le regole con cui l'agente usa la biblioteca.

## Come le usa l'agente

1. Nelle istruzioni l'agente riceve solo **l'elenco** delle 20 competenze (poche righe, costo minimo).
2. In base all'obiettivo e al profilo azienda **sceglie e legge** le guide utili (di solito 3-6), più eventuali file di
   approfondimento in `references/` (es. limiti di caratteri degli annunci). Massimo 10 letture per piano.
3. Scrive il piano in italiano seguendo le guide e le note per l'Italia.

Codice: `niope/competenze.py` (programma Python) e `web/src/lib/competenze.ts` (sito).

## Elenco

| id | Competenza |
|---|---|
| analytics | Misurazione e tracciamento |
| conversion-tracking | Tracciamento delle conversioni |
| attribution | Attribuzione |
| ab-testing | Test A/B |
| ads | Pubblicità a pagamento |
| ad-creative | Creatività degli annunci |
| copywriting | Testi delle pagine |
| copy-editing | Revisione dei testi |
| cro | Ottimizzazione delle conversioni |
| offers | Offerta |
| customer-research | Ricerca sui clienti |
| competitor-profiling | Analisi dei concorrenti |
| competitors | Pagine di confronto |
| content-strategy | Strategia dei contenuti |
| ai-seo | Visibilità nelle risposte delle AI |
| aso | Ottimizzazione negli app store |
| cold-email | Email a freddo B2B |
| co-marketing | Marketing in collaborazione |
| community-marketing | Community |
| churn-prevention | Ridurre gli abbandoni dei clienti |

## Aggiungere o aggiornare una competenza

1. Copia la cartella della skill da `skills/<nome>` della raccolta originale dentro `originali/` (senza `evals/`)
   e aggiorna qui sopra il numero di commit.
2. Aggiungi la voce in `catalogo.json` (id uguale al nome della cartella, descrizione e note per l'Italia).
3. Dalla cartella `web/` lancia `npm run competenze` per aggiornare il file usato dal sito.
4. Lancia `python -m pytest`: le prove controllano che catalogo, cartelle e sito siano allineati.
