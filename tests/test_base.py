"""Prove senza chiamare l'API: profilo d'esempio valido e report Markdown generato."""
import json
from pathlib import Path

from niope.report import piano_in_markdown
from niope.schemas import PianoMarketing, ProfiloAzienda

RADICE = Path(__file__).resolve().parent.parent

PIANO_FINTO = {
    "sintesi": "Piano di prova.",
    "obiettivo": {"formulazione": "Da 20 a 26 preventivi al mese entro marzo", "metrica_principale": "preventivi",
                  "valore_iniziale_stimato": "20", "valore_target": "26", "scadenza": "31 marzo", "ipotesi": ["dato stimato"]},
    "pubblico_target": ["Proprietari di casa"],
    "posizionamento": "Il serramentista di fiducia della zona",
    "messaggi_chiave": ["Risparmia in bolletta"],
    "strategia_canali": [{"canale": "meta_ads", "ruolo_nel_funnel": "conversione", "perche": "Zona precisa",
                          "tattiche": ["Annunci lead"], "budget_mensile_eur": 1200, "frequenza": "sempre attivo",
                          "app_per_eseguire": ["Supermetrics", "Canva"]}],
    "kpi": [{"nome": "Costo per lead", "definizione": "spesa/lead", "target": "< 25 €", "frequenza_misura": "settimana",
             "fonte_dati": "Meta Ads via Supermetrics"}],
    "calendario_contenuti": [{"settimana": 1, "giorno": "martedì", "canale": "instagram", "formato": "carosello",
                              "titolo": "5 segnali", "messaggio_chiave": "Finestre vecchie costano",
                              "invito_all_azione": "Prenota il sopralluogo", "bozza_testo": "Testo", "brief_grafica": None}],
    "automazioni": [{"nome": "Benvenuto", "attivatore": "modulo Tally", "passi": ["email 1"], "app": "Brevo"}],
    "ciclo_ottimizzazione": ["Ogni lunedì controlla il costo per lead"],
    "azioni_richieste_al_titolare": ["Approvare il budget"],
    "rischi": [{"rischio": "Pochi lead", "mitigazione": "Cambiare creatività"}],
}


def test_profilo_esempio_valido():
    dati = json.loads((RADICE / "esempi" / "profilo_esempio.json").read_text(encoding="utf-8"))
    assert ProfiloAzienda.model_validate(dati).budget_mensile_eur == 2000


def test_report_markdown():
    profilo = ProfiloAzienda.model_validate(json.loads((RADICE / "esempi" / "profilo_esempio.json").read_text()))
    md = piano_in_markdown(PianoMarketing.model_validate(PIANO_FINTO), profilo)
    assert "# Piano marketing – Serramenti Rossi Srl" in md
    assert "1.200 €" in md and "Settimana 1" in md


def test_schema_accettato_dall_sdk():
    """Lo schema del piano deve essere convertibile nel formato strutturato richiesto dall'API."""
    from anthropic.lib._parse._transform import transform_schema  # noqa
    schema = transform_schema(PianoMarketing)
    assert schema["type"] == "object" and "calendario_contenuti" in schema["properties"]
