"use client";

import { Modulo } from "@/components/modulo";
import { useActionState } from "react";
import { avviaPiano, type StatoNuovoPiano } from "./azioni";

const ESEMPI = [
  "Ottenere 30 richieste di preventivo in più al mese entro marzo",
  "Far conoscere il nuovo servizio in provincia e arrivare a 50 clienti in 6 mesi",
  "Riattivare i clienti che non comprano da più di un anno",
];

export function ModuloObiettivo({
  nomeAzienda,
  strategia,
}: {
  nomeAzienda: string;
  strategia: { id: string; consulente: string | null } | null;
}) {
  const [stato, azione, inCorso] = useActionState<StatoNuovoPiano, FormData>(avviaPiano, {});

  return (
    <Modulo azione={azione} className="scheda mt-6 space-y-4">
      {strategia && (
        <label className="flex items-start gap-2 text-sm text-slate-700">
          <input type="checkbox" name="consulenza_id" value={strategia.id} defaultChecked className="mt-1" />
          <span>
            Parti dalla strategia scritta da <b>{strategia.consulente || "il tuo consulente"}</b> (consigliato)
          </span>
        </label>
      )}
      <div>
        <label htmlFor="obiettivo" className="etichetta">Obiettivo per {nomeAzienda}</label>
        <textarea
          id="obiettivo"
          name="obiettivo"
          rows={4}
          required
          minLength={10}
          maxLength={1500}
          placeholder={ESEMPI[0]}
          className="campo"
        />
        <p className="aiuto">Esempi: {ESEMPI.map((e) => `«${e}»`).join(" · ")}</p>
      </div>
      {stato.errore && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{stato.errore}</p>}
      <button type="submit" disabled={inCorso} className="bottone">
        {inCorso ? "Avvio in corso…" : "Prepara il piano"}
      </button>
    </Modulo>
  );
}
