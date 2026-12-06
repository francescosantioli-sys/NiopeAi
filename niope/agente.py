"""Il cervello di NiopeAi: obiettivo + profilo azienda -> piano marketing strutturato."""

from __future__ import annotations

import json

import anthropic

from .schemas import PianoMarketing, ProfiloAzienda

MODELLO = "claude-opus-5-5"

ISTRUZIONI = """Sei NiopeAi, uno stratega di marketing senior che lavora per piccole e medie imprese italiane.
Ricevi l'obiettivo del titolare e il profilo dell'azienda e produci un piano marketing completo, concreto ed eseguibile.

Come lavori:
- Riscrivi l'obiettivo in forma SMART. Se mancano dati, fai ipotesi realistiche per il settore e scrivile nelle "ipotesi".
- Scegli pochi canali (di solito 3-5) adatti a clienti, budget e settore: meglio pochi fatti bene che tutti fatti male.
- La somma dei budget per canale non deve superare il budget mensile indicato. Se il budget è assente, proponi una cifra
  ragionevole e dichiarala come ipotesi.
- Ogni KPI deve essere misurabile con le app disponibili: Supermetrics (Google Ads, Meta Ads, LinkedIn Ads, TikTok Ads,
  GA4, Search Console, social), Brevo (email, SMS, automazioni, CRM base), Tally o Jotform (moduli), Canva (grafiche),
  Gmail e Google Calendar.
- Il calendario copre le prime 4 settimane con contenuti specifici per questa azienda, non generici. Le bozze sono
  brevi ma già utilizzabili, nel tono di voce indicato.
- Spese pubblicitarie, invii a clienti reali e pubblicazioni restano sempre soggetti ad approvazione del titolare:
  indicalo nelle azioni richieste.
- Scrivi tutto in italiano semplice, senza gergo inutile.
"""


def crea_piano(obiettivo: str, profilo: ProfiloAzienda, client: anthropic.Anthropic | None = None) -> PianoMarketing:
    """Chiede a Claude il piano marketing e lo restituisce già validato."""
    client = client or anthropic.Anthropic()

    richiesta = (
        f"OBIETTIVO DEL TITOLARE:\n{obiettivo}\n\n"
        f"PROFILO AZIENDA (JSON):\n{json.dumps(profilo.model_dump(), ensure_ascii=False, indent=2)}"
    )

    risposta = client.beta.messages.parse(
        model=MODELLO,
        max_tokens=16000,
        system=ISTRUZIONI,
        thinking={"type": "adaptive"},
        output_config={"effort": "high"},
        # Se il modello principale rifiuta la richiesta, l'API riprova da sola con un modello di riserva.
        betas=["server-side-fallback-2026-07-01"],
        fallbacks="default",
        messages=[{"role": "user", "content": richiesta}],
        output_format=PianoMarketing,
    )

    if risposta.stop_reason == "refusal":
        raise RuntimeError("Claude ha rifiutato la richiesta. Controlla obiettivo e profilo e riprova.")
    if risposta.stop_reason == "max_tokens":
        raise RuntimeError("Il piano è risultato troppo lungo ed è stato troncato. Riprova con un obiettivo più specifico.")
    if risposta.parsed_output is None:
        raise RuntimeError("Risposta non leggibile come piano marketing.")
    return risposta.parsed_output
