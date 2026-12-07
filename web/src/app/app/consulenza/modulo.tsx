"use client";

import { Modulo } from "@/components/modulo";
import { useActionState } from "react";
import { richiediConsulenza, type StatoConsulenza } from "./azioni";

export function ModuloConsulenza() {
  const [stato, azione, inCorso] = useActionState<StatoConsulenza, FormData>(richiediConsulenza, {});
  return (
    <Modulo azione={azione} className="scheda mt-6 space-y-4">
      <div>
        <label htmlFor="argomento" className="etichetta">Su cosa vuoi lavorare con il consulente</label>
        <textarea
          id="argomento"
          name="argomento"
          rows={4}
          required
          minLength={10}
          maxLength={1500}
          placeholder="Es. Vogliamo più richieste di preventivo dai privati, ma non sappiamo se puntare su Google o sui social."
          className="campo"
        />
      </div>
      <div>
        <label htmlFor="preferenze" className="etichetta">Quando e come preferisci l&apos;incontro</label>
        <input id="preferenze" name="preferenze" required maxLength={200} placeholder="Es. martedì o giovedì mattina, online" className="campo" />
      </div>
      <div>
        <label htmlFor="telefono" className="etichetta">Telefono (facoltativo)</label>
        <input id="telefono" name="telefono" type="tel" autoComplete="tel" maxLength={30} className="campo" />
      </div>
      {stato.errore && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{stato.errore}</p>}
      <button type="submit" disabled={inCorso} className="bottone">
        {inCorso ? "Invio in corso…" : "Richiedi la consulenza"}
      </button>
    </Modulo>
  );
}
