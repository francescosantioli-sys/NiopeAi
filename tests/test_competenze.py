"""Prove della biblioteca di competenze e del giro di letture dell'agente (senza chiamare l'API)."""
import json
from pathlib import Path
from types import SimpleNamespace

import pytest

from niope import competenze
from niope.agente import crea_piano
from niope.schemas import ProfiloAzienda
from tests.test_base import PIANO_FINTO

RADICE = Path(__file__).resolve().parent.parent


def test_catalogo_e_cartelle_coincidono():
    ids = [c["id"] for c in competenze.catalogo()["competenze"]]
    cartelle = sorted(p.name for p in (RADICE / "competenze" / "originali").iterdir() if p.is_dir())
    assert sorted(ids) == cartelle
    assert len(ids) == 20
    for c in competenze.catalogo()["competenze"]:
        assert c["nome"] and c["descrizione"] and c["note_italia"]


def test_licenza_e_attribuzione_presenti():
    licenza = (RADICE / "competenze" / "LICENSE-marketingskills").read_text(encoding="utf-8")
    assert "MIT License" in licenza and "Corey Haines" in licenza


def test_elenco_nelle_istruzioni():
    testo = competenze.istruzioni_biblioteca()
    assert "leggi_competenza" in testo
    for c in competenze.catalogo()["competenze"]:
        assert f"- {c['id']}:" in testo


def test_leggi_competenza_e_riferimento():
    testo = competenze.esegui_strumento("leggi_competenza", {"id": "ad-creative"})
    assert testo.startswith("NOTE PER L'ITALIA:") and "platform-specs.md" in testo
    assert "# Ad Creative" in testo
    rif = competenze.esegui_strumento("leggi_riferimento", {"id": "ad-creative", "file": "references/platform-specs.md"})
    assert len(rif) > 100


@pytest.mark.parametrize("dati", [
    {"id": "inesistente"},
    {"id": "ads", "file": "../SKILL.md"},
    {"id": "../ads", "file": "x.md"},
    {"id": "ads", "file": "/etc/passwd"},
])
def test_input_non_validi(dati):
    nome = "leggi_riferimento" if "file" in dati else "leggi_competenza"
    with pytest.raises(ValueError):
        competenze.esegui_strumento(nome, dati)


def test_sito_web_allineato_alla_biblioteca():
    """Il file usato dal sito deve essere rigenerato (npm run competenze) quando cambiano le competenze."""
    web = json.loads((RADICE / "web" / "src" / "lib" / "competenze-dati.json").read_text(encoding="utf-8"))
    assert web["introduzione"] == competenze.catalogo()["introduzione"]
    for c in web["competenze"]:
        cartella = RADICE / "competenze" / "originali" / c["id"]
        assert c["testo"] == (cartella / "SKILL.md").read_text(encoding="utf-8")
        assert sorted(c["riferimenti"]) == competenze.riferimenti(c["id"])


class _ClientFinto:
    """Simula Claude: prima chiede due guide (una inesistente), poi consegna il piano."""

    def __init__(self):
        self.richieste = []
        self.beta = SimpleNamespace(messages=SimpleNamespace(stream=self._stream))

    def _stream(self, **kwargs):
        self.richieste.append(kwargs)
        if len(self.richieste) == 1:
            risposta = SimpleNamespace(stop_reason="tool_use", parsed_output=None, content=[
                SimpleNamespace(type="tool_use", id="t1", name="leggi_competenza", input={"id": "ads"}),
                SimpleNamespace(type="tool_use", id="t2", name="leggi_competenza", input={"id": "boh"}),
            ])
        else:
            from niope.schemas import PianoMarketing
            risposta = SimpleNamespace(stop_reason="end_turn", content=[],
                                       parsed_output=PianoMarketing.model_validate(PIANO_FINTO))

        class _Ctx:
            def __enter__(self_inner):
                return SimpleNamespace(get_final_message=lambda: risposta)

            def __exit__(self_inner, *a):
                return False

        return _Ctx()


def test_giro_di_letture():
    profilo = ProfiloAzienda.model_validate(json.loads((RADICE / "esempi" / "profilo_esempio.json").read_text()))
    client = _ClientFinto()
    lette: list[str] = []
    piano = crea_piano("+30% di preventivi", profilo, client=client, competenze_lette=lette)
    assert piano.sintesi == "Piano di prova."
    assert lette == ["ads"]
    risultati = client.richieste[1]["messages"][-1]["content"]
    assert risultati[0]["tool_use_id"] == "t1" and "# Paid Ads" in risultati[0]["content"]
    assert risultati[1]["is_error"] is True
    assert client.richieste[0]["tools"] == competenze.STRUMENTI


def test_strategia_del_consulente_arriva_all_agente():
    profilo = ProfiloAzienda.model_validate(json.loads((RADICE / "esempi" / "profilo_esempio.json").read_text()))
    strategia = (RADICE / "esempi" / "strategia_esempio.md").read_text(encoding="utf-8")
    client = _ClientFinto()
    crea_piano("+30% di preventivi", profilo, client=client, strategia=strategia)
    primo = client.richieste[0]["messages"][0]["content"]
    assert "STRATEGIA DEL CONSULENTE NIOPEAI" in primo and "Niente sconti aggressivi" in primo
