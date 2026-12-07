"""Avvio da terminale:

    python -m niope --obiettivo "+30% di contatti in 3 mesi" --profilo esempi/profilo_esempio.json

Con la strategia scritta dal consulente dopo l'incontro con il cliente:

    python -m niope --obiettivo "..." --profilo esempi/profilo_esempio.json --strategia esempi/strategia_esempio.md
"""

from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path

import anthropic

from .agente import crea_piano
from .report import piano_in_markdown
from .schemas import ProfiloAzienda


def main() -> int:
    p = argparse.ArgumentParser(prog="niope", description="NiopeAi – crea un piano marketing da un obiettivo.")
    p.add_argument("--obiettivo", required=True, help='Es. "+30%% di contatti commerciali in 3 mesi"')
    p.add_argument("--profilo", required=True, type=Path, help="File JSON con il profilo azienda")
    p.add_argument("--strategia", type=Path, help="File di testo con la strategia scritta dal consulente (facoltativo)")
    p.add_argument("--cartella", type=Path, default=Path("piani"), help="Dove salvare il piano (default: piani/)")
    a = p.parse_args()

    profilo = ProfiloAzienda.model_validate(json.loads(a.profilo.read_text(encoding="utf-8")))
    strategia = a.strategia.read_text(encoding="utf-8") if a.strategia else None
    if strategia:
        print("Il piano partirà dalla strategia del consulente.")
    print(f"NiopeAi sta preparando il piano per {profilo.nome}… (può richiedere qualche minuto)")
    lette: list[str] = []

    try:
        piano = crea_piano(a.obiettivo, profilo, competenze_lette=lette, strategia=strategia)
    except anthropic.AuthenticationError:
        print("Chiave API mancante o non valida. Vedi il README, sezione 'Avvio'.", file=sys.stderr)
        return 1
    except anthropic.RateLimitError:
        print("Troppe richieste ravvicinate: riprova tra qualche minuto.", file=sys.stderr)
        return 1
    except anthropic.APIConnectionError:
        print("Impossibile raggiungere l'API di Claude: controlla la connessione.", file=sys.stderr)
        return 1
    except (anthropic.APIStatusError, RuntimeError) as e:
        print(f"Errore: {e}", file=sys.stderr)
        return 1

    a.cartella.mkdir(parents=True, exist_ok=True)
    base = a.cartella / re.sub(r"[^a-z0-9]+", "-", profilo.nome.lower()).strip("-")
    base.with_suffix(".json").write_text(piano.model_dump_json(indent=2), encoding="utf-8")
    base.with_suffix(".md").write_text(piano_in_markdown(piano, profilo), encoding="utf-8")
    print("Competenze consultate: " + (", ".join(lette) or "nessuna"))
    print(f"Fatto! Piano salvato in {base}.md (leggibile) e {base}.json (per altre app).")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
