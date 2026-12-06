"""Biblioteca di competenze specialistiche di marketing che NiopeAi consulta quando prepara un piano.

I testi originali (in inglese) sono in `competenze/originali/` e vengono dalla raccolta open source
https://github.com/coreyhaines31/marketingskills (licenza MIT, Corey Haines).
`competenze/catalogo.json` descrive in italiano a cosa serve ogni competenza e come adattarla alle PMI italiane.

Funziona come una biblioteca: l'agente vede solo l'elenco e "prende in prestito" (con uno strumento) le guide
utili per quell'obiettivo. Così il piano è più esperto senza pagare ogni volta la lettura di tutte le guide.
"""

from __future__ import annotations

import json
import re
from functools import lru_cache
from pathlib import Path

CARTELLA = Path(__file__).resolve().parent.parent / "competenze"

# Quante guide/riferimenti l'agente può leggere per un singolo piano (protezione dei costi).
MAX_LETTURE = 10

STRUMENTI = [
    {
        "name": "leggi_competenza",
        "description": "Legge la guida completa di una competenza di marketing dell'elenco (testo originale in inglese "
        "con le note per l'Italia).",
        "input_schema": {
            "type": "object",
            "properties": {"id": {"type": "string", "description": "Id della competenza, es. 'ads'."}},
            "required": ["id"],
            "additionalProperties": False,
        },
        "strict": True,
        "eager_input_streaming": True,
    },
    {
        "name": "leggi_riferimento",
        "description": "Legge un file di approfondimento citato da una guida, es. references/platform-specs.md.",
        "input_schema": {
            "type": "object",
            "properties": {
                "id": {"type": "string", "description": "Id della competenza, es. 'ad-creative'."},
                "file": {"type": "string", "description": "Nome del file, es. 'platform-specs.md'."},
            },
            "required": ["id", "file"],
            "additionalProperties": False,
        },
        "strict": True,
        "eager_input_streaming": True,
    },
]


@lru_cache(maxsize=1)
def catalogo() -> dict:
    return json.loads((CARTELLA / "catalogo.json").read_text(encoding="utf-8"))


def _competenza(id_: str) -> dict | None:
    return next((c for c in catalogo()["competenze"] if c["id"] == id_), None)


def riferimenti(id_: str) -> list[str]:
    if _competenza(id_) is None:
        return []
    cartella = CARTELLA / "originali" / id_ / "references"
    return sorted(p.name for p in cartella.glob("*.md")) if cartella.is_dir() else []


def istruzioni_biblioteca() -> str:
    """Testo per le istruzioni di sistema: come usare la biblioteca + elenco delle competenze."""
    righe = [catalogo()["introduzione"], "ELENCO DELLE COMPETENZE (id: a cosa serve)"]
    righe += [f"- {c['id']}: {c['nome']}. {c['descrizione']}" for c in catalogo()["competenze"]]
    return "\n".join(righe)


def leggi_competenza(id_: str) -> str:
    c = _competenza(id_)
    if c is None:
        raise ValueError(f"Competenza '{id_}' inesistente. Usa un id dell'elenco.")
    testo = (CARTELLA / "originali" / c["id"] / "SKILL.md").read_text(encoding="utf-8")
    elenco = ", ".join(riferimenti(c["id"])) or "nessuno"
    return (
        f"NOTE PER L'ITALIA: {c['note_italia']}\n"
        f"FILE DI RIFERIMENTO DISPONIBILI (con leggi_riferimento): {elenco}\n\n{testo}"
    )


def leggi_riferimento(id_: str, file: str) -> str:
    nome = re.sub(r"^references/", "", file.strip())
    disponibili = riferimenti(id_)
    if nome not in disponibili:
        raise ValueError(f"File '{file}' non trovato per '{id_}'. Disponibili: {', '.join(disponibili) or 'nessuno'}.")
    return (CARTELLA / "originali" / id_ / "references" / nome).read_text(encoding="utf-8")


def esegui_strumento(nome: str, dati: dict) -> str:
    """Esegue uno strumento della biblioteca. Solleva ValueError con un messaggio leggibile dall'agente."""
    if not isinstance(dati, dict):
        raise ValueError("Input dello strumento non valido: serve un oggetto con 'id' (e 'file').")
    if nome == "leggi_competenza":
        return leggi_competenza(str(dati.get("id", "")))
    if nome == "leggi_riferimento":
        return leggi_riferimento(str(dati.get("id", "")), str(dati.get("file", "")))
    raise ValueError(f"Strumento '{nome}' sconosciuto.")
