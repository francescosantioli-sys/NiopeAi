import { redirect } from "next/navigation";
import { leggiAzienda } from "@/lib/dati";
import { ModuloObiettivo } from "./modulo";

// La preparazione del piano può richiedere qualche minuto.
export const maxDuration = 300;

export default async function NuovoPiano() {
  const azienda = await leggiAzienda();
  if (!azienda) redirect("/app/profilo");

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-2xl font-semibold">Nuovo piano marketing</h1>
      <p className="mt-1 text-sm text-slate-500">
        Scrivi l&apos;obiettivo come lo diresti a un consulente. Se mancano numeri, l&apos;agente farà ipotesi
        realistiche e te le segnalerà.
      </p>
      <ModuloObiettivo nomeAzienda={azienda.nome} />
    </div>
  );
}
