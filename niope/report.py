"""Trasforma il piano in un documento Markdown leggibile dal titolare."""

from __future__ import annotations

from .schemas import PianoMarketing, ProfiloAzienda


def _eur(valore: float) -> str:
    return f"{valore:,.0f} €".replace(",", ".")


def piano_in_markdown(piano: PianoMarketing, profilo: ProfiloAzienda) -> str:
    r: list[str] = []
    o = piano.obiettivo
    r += [f"# Piano marketing – {profilo.nome}", "", piano.sintesi, ""]

    r += ["## Obiettivo", "", f"**{o.formulazione}**", "",
          f"- Metrica principale: {o.metrica_principale}",
          f"- Da: {o.valore_iniziale_stimato} → a: {o.valore_target}",
          f"- Scadenza: {o.scadenza}"]
    if o.ipotesi:
        r += ["- Ipotesi:"] + [f"  - {i}" for i in o.ipotesi]
    r.append("")

    r += ["## Pubblico e posizionamento", ""] + [f"- {p}" for p in piano.pubblico_target]
    r += ["", f"**Posizionamento:** {piano.posizionamento}", "", "**Messaggi chiave:**", ""]
    r += [f"- {m}" for m in piano.messaggi_chiave] + [""]

    totale = sum(c.budget_mensile_eur for c in piano.strategia_canali)
    r += ["## Canali e budget mensile", "",
          "| Canale | Fase | Budget | Frequenza | App |", "|---|---|---|---|---|"]
    for c in piano.strategia_canali:
        r.append(f"| {c.canale} | {c.ruolo_nel_funnel} | {_eur(c.budget_mensile_eur)} | {c.frequenza} | {', '.join(c.app_per_eseguire)} |")
    r += [f"| **Totale** | | **{_eur(totale)}** | | |", ""]
    for c in piano.strategia_canali:
        r += [f"### {c.canale}", "", c.perche, ""] + [f"- {t}" for t in c.tattiche] + [""]

    r += ["## KPI", "", "| KPI | Target | Ogni | Fonte |", "|---|---|---|---|"]
    r += [f"| {k.nome} | {k.target} | {k.frequenza_misura} | {k.fonte_dati} |" for k in piano.kpi] + [""]

    r += ["## Calendario contenuti (prime 4 settimane)", ""]
    for settimana in sorted({c.settimana for c in piano.calendario_contenuti}):
        r += [f"### Settimana {settimana}", ""]
        for c in [x for x in piano.calendario_contenuti if x.settimana == settimana]:
            r += [f"**{c.giorno} – {c.canale} ({c.formato}): {c.titolo}**", "",
                  f"- Messaggio: {c.messaggio_chiave}", f"- Invito all'azione: {c.invito_all_azione}",
                  f"- Bozza: {c.bozza_testo}"]
            if c.brief_grafica:
                r.append(f"- Grafica: {c.brief_grafica}")
            r.append("")

    r += ["## Automazioni", ""]
    for a in piano.automazioni:
        r += [f"**{a.nome}** ({a.app}) – parte quando: {a.attivatore}", ""]
        r += [f"{i}. {p}" for i, p in enumerate(a.passi, 1)] + [""]

    r += ["## Ciclo settimanale di ottimizzazione", ""] + [f"- {x}" for x in piano.ciclo_ottimizzazione] + [""]
    r += ["## Cosa serve da te", ""] + [f"- [ ] {x}" for x in piano.azioni_richieste_al_titolare] + [""]
    r += ["## Rischi", ""] + [f"- **{x.rischio}** → {x.mitigazione}" for x in piano.rischi] + [""]
    return "\n".join(r)
