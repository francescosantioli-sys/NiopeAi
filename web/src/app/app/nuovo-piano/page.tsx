import Link from "next/link";
import { redirect } from "next/navigation";
import { leggiAzienda, leggiStrategiaPronta } from "@/lib/dati";
import { ModuloObiettivo } from "./modulo";

// La preparazione del piano può richiedere qualche minuto.
export const maxDuration = 300;

export default async function NuovoPiano() {
  const [azienda, strategiaPronta] = await Promise.all([leggiAzienda(), leggiStrategiaPronta()]);
  if (!azienda) redirect("/app/profilo");

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-2xl font-semibold">Nuovo piano marketing</h1>
      <p className="mt-1 text-sm text-slate-500">
        Scrivi l&apos;obiettivo come lo diresti a un consulente. Se mancano numeri, l&apos;agente farà ipotesi
        realistiche e te le segnalerà.
      </p>
      {!strategiaPronta && (
        <p className="mt-4 rounded-lg border-l-4 border-indigo-500 bg-indigo-50 p-3 text-sm text-slate-700">
          Vuoi un piano costruito su una strategia pensata da una persona del nostro team?{" "}
          <Link href="/app/consulenza" className="font-medium text-indigo-600">Prenota la consulenza strategica</Link>
        </p>
      )}
      <ModuloObiettivo
        nomeAzienda={azienda.nome}
        strategia={strategiaPronta ? { id: strategiaPronta.id, consulente: strategiaPronta.consulente } : null}
      />
    </div>
  );
}
