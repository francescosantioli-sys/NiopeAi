"use client";

import { Modulo } from "@/components/modulo";
import { useActionState } from "react";
import { accedi, registrati, type StatoAccesso } from "./azioni";

export function ModuloAccesso({ registrazione }: { registrazione: boolean }) {
  const [stato, azione, inCorso] = useActionState<StatoAccesso, FormData>(
    registrazione ? registrati : accedi,
    {},
  );

  return (
    <Modulo azione={azione} className="mt-6 space-y-4">
      <div>
        <label htmlFor="email" className="etichetta">Email</label>
        <input id="email" name="email" type="email" autoComplete="email" required className="campo" />
      </div>
      <div>
        <label htmlFor="password" className="etichetta">Password</label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete={registrazione ? "new-password" : "current-password"}
          minLength={registrazione ? 8 : undefined}
          required
          className="campo"
        />
        {registrazione && <p className="aiuto">Almeno 8 caratteri.</p>}
      </div>
      {registrazione && (
        <label className="flex items-start gap-2 text-sm text-slate-600">
          <input type="checkbox" name="privacy" required className="mt-1" />
          <span>Accetto il trattamento dei dati per l&apos;uso del servizio, secondo l&apos;informativa privacy.</span>
        </label>
      )}
      {stato.errore && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{stato.errore}</p>}
      {stato.messaggio && <p className="rounded-lg bg-green-50 p-3 text-sm text-green-800">{stato.messaggio}</p>}
      <button type="submit" disabled={inCorso} className="bottone w-full">
        {inCorso ? "Un attimo…" : registrazione ? "Crea account" : "Accedi"}
      </button>
    </Modulo>
  );
}
