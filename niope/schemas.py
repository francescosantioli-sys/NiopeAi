"""Strutture dati di NiopeAi: profilo azienda in ingresso, piano marketing in uscita."""

from __future__ import annotations

from typing import List, Literal, Optional

from pydantic import BaseModel, Field


# ---------------------------------------------------------------------------
# INGRESSO
# ---------------------------------------------------------------------------


class ProfiloAzienda(BaseModel):
    """Quello che l'agente deve sapere dell'azienda cliente."""

    nome: str
    settore: str
    descrizione: str = Field(description="Cosa vende l'azienda e come.")
    prodotti_servizi: List[str] = []
    clienti_ideali: str = Field(description="Chi sono i clienti target (B2B/B2C, età, ruolo, zona...).")
    zona_geografica: str = "Italia"
    tono_di_voce: str = "professionale e cordiale"
    concorrenti: List[str] = []
    budget_mensile_eur: Optional[float] = Field(None, description="Budget marketing mensile totale.")
    canali_attivi: List[str] = Field(default_factory=list, description="Es. sito, Instagram, newsletter.")
    sito_web: Optional[str] = None
    note: Optional[str] = None


# ---------------------------------------------------------------------------
# USCITA (il piano)
# ---------------------------------------------------------------------------

Canale = Literal[
    "instagram", "facebook", "linkedin", "tiktok", "youtube", "google_business_profile",
    "email", "sms", "whatsapp", "blog_seo", "google_ads", "meta_ads", "linkedin_ads",
    "tiktok_ads", "eventi", "altro",
]


class ObiettivoSmart(BaseModel):
    formulazione: str = Field(description="Obiettivo riscritto in forma SMART.")
    metrica_principale: str
    valore_iniziale_stimato: str
    valore_target: str
    scadenza: str
    ipotesi: List[str] = Field(description="Ipotesi fatte per mancanza di dati.")


class Kpi(BaseModel):
    nome: str
    definizione: str
    target: str
    frequenza_misura: str
    fonte_dati: str = Field(description="Da dove si legge il numero (es. GA4 via Supermetrics, Brevo).")


class StrategiaCanale(BaseModel):
    canale: Canale
    ruolo_nel_funnel: Literal["consapevolezza", "considerazione", "conversione", "fidelizzazione"]
    perche: str
    tattiche: List[str]
    budget_mensile_eur: float
    frequenza: str = Field(description="Es. 3 post a settimana, 1 newsletter ogni 15 giorni.")
    app_per_eseguire: List[str] = Field(description="App/connettori che l'agente userà (es. Brevo, Canva).")


class Contenuto(BaseModel):
    settimana: int = Field(description="Numero della settimana dal via (1, 2, 3...).")
    giorno: str = Field(description="Giorno della settimana, es. 'martedì'.")
    canale: Canale
    formato: str = Field(description="Es. carosello, reel, newsletter, articolo, annuncio.")
    titolo: str
    messaggio_chiave: str
    invito_all_azione: str
    bozza_testo: str = Field(description="Bozza breve del testo pronta da rifinire.")
    brief_grafica: Optional[str] = Field(None, description="Indicazioni per la grafica in Canva, se serve.")


class Automazione(BaseModel):
    nome: str
    attivatore: str = Field(description="Cosa fa partire l'automazione (es. iscrizione al modulo).")
    passi: List[str]
    app: str


class Rischio(BaseModel):
    rischio: str
    mitigazione: str


class PianoMarketing(BaseModel):
    sintesi: str = Field(description="Riassunto del piano in 4-6 frasi per il titolare.")
    obiettivo: ObiettivoSmart
    pubblico_target: List[str] = Field(description="Profili (buyer persona) brevi.")
    posizionamento: str
    messaggi_chiave: List[str]
    strategia_canali: List[StrategiaCanale]
    kpi: List[Kpi]
    calendario_contenuti: List[Contenuto] = Field(description="Calendario delle prime 4 settimane.")
    automazioni: List[Automazione]
    ciclo_ottimizzazione: List[str] = Field(description="Cosa controllare ogni settimana e come reagire.")
    azioni_richieste_al_titolare: List[str] = Field(description="Approvazioni, accessi o materiali da fornire.")
    rischi: List[Rischio]
