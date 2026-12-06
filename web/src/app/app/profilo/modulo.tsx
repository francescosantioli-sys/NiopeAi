"use client";

import { Modulo } from "@/components/modulo";
import { useActionState } from "react";
import type { ProfiloAzienda } from "@/lib/schema-piano";
import { salvaProfilo, type StatoProfilo } from "./azioni";

type Campo = {
  nome: keyof ProfiloAzienda;
  etichetta: string;
  aiuto?: string;
  tipo?: "riga" | "area" | "lista";
  obbligatorio?: boolean;
  esempio?: string;
};

const CAMPI: Campo[] = [
  { nome: "nome", etichetta: "Nome dell'azienda", obbligatorio: true, esempio: "Serramenti Rossi Srl" },
  { nome: "settore", etichetta: "Settore", obbligatorio: true, esempio: "Produzione e installazione serramenti" },
  { nome: "descrizione", etichetta: "Cosa fate e come lo vendete", tipo: "area", obbligatorio: true,
    esempio: "Azienda familiare che produce e installa finestre in PVC e alluminio per privati e imprese edili." },
  { nome: "prodotti_servizi", etichetta: "Prodotti o servizi principali", tipo: "lista", aiuto: "Uno per riga.",
    esempio: "Finestre in PVC\nPorte blindate\nSopralluogo gratuito" },
  { nome: "clienti_ideali", etichetta: "Chi sono i vostri clienti ideali", tipo: "area", obbligatorio: true,
    esempio: "Proprietari di casa 35-65 anni che ristrutturano; piccole imprese edili della zona." },
  { nome: "zona_geografica", etichetta: "Zona in cui lavorate", esempio: "Provincia di Bergamo e Brescia" },
  { nome: "tono_di_voce", etichetta: "Tono di voce", aiuto: "Come volete parlare ai clienti.", esempio: "affidabile, concreto, vicino alle persone" },
  { nome: "budget_mensile_eur", etichetta: "Budget marketing mensile (€)", aiuto: "Totale al mese, pubblicità compresa. Lascia vuoto se non lo sai.", esempio: "2000" },
  { nome: "canali_attivi", etichetta: "Canali che usate già", tipo: "lista", aiuto: "Uno per riga.", esempio: "Sito web\nPagina Facebook\nScheda Google" },
  { nome: "concorrenti", etichetta: "Concorrenti principali", tipo: "lista", aiuto: "Uno per riga.", esempio: "Grandi catene di serramenti\nArtigiani locali" },
  { nome: "sito_web", etichetta: "Sito web", esempio: "https://www.esempio.it" },
  { nome: "note", etichetta: "Altre informazioni utili", tipo: "area", esempio: "Le richieste arrivano soprattutto in primavera e autunno." },
];

function valoreIniziale(azienda: ProfiloAzienda | null, campo: Campo) {
  const v = azienda?.[campo.nome];
  if (v === null || v === undefined) return "";
  if (Array.isArray(v)) return v.join("\n");
  return String(v);
}

export function ModuloProfilo({ azienda, primaVolta }: { azienda: ProfiloAzienda | null; primaVolta: boolean }) {
  const [stato, azione, inCorso] = useActionState<StatoProfilo, FormData>(salvaProfilo, {});

  return (
    <Modulo azione={azione} className="scheda mt-6 space-y-5">
      {CAMPI.map((c) => (
        <div key={c.nome}>
          <label htmlFor={c.nome} className="etichetta">
            {c.etichetta} {c.obbligatorio && <span className="text-red-500">*</span>}
          </label>
          {c.tipo === "area" || c.tipo === "lista" ? (
            <textarea
              id={c.nome}
              name={c.nome}
              rows={3}
              required={c.obbligatorio}
              placeholder={c.esempio}
              defaultValue={valoreIniziale(azienda, c)}
              className="campo"
            />
          ) : (
            <input
              id={c.nome}
              name={c.nome}
              required={c.obbligatorio}
              placeholder={c.esempio}
              inputMode={c.nome === "budget_mensile_eur" ? "decimal" : undefined}
              defaultValue={valoreIniziale(azienda, c)}
              className="campo"
            />
          )}
          {c.aiuto && <p className="aiuto">{c.aiuto}</p>}
        </div>
      ))}

      {stato.errore && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{stato.errore}</p>}
      {stato.salvato && <p className="rounded-lg bg-green-50 p-3 text-sm text-green-800">Profilo salvato.</p>}

      <div className="flex flex-wrap gap-3">
        {primaVolta ? (
          <button type="submit" name="poi" value="nuovo-piano" disabled={inCorso} className="bottone">
            {inCorso ? "Salvataggio…" : "Salva e crea il primo piano"}
          </button>
        ) : (
          <button type="submit" disabled={inCorso} className="bottone">
            {inCorso ? "Salvataggio…" : "Salva le modifiche"}
          </button>
        )}
      </div>
    </Modulo>
  );
}
