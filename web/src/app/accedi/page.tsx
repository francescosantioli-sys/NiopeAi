import Link from "next/link";
import { ModuloAccesso } from "./modulo";

export default async function PaginaAccesso({ searchParams }: PageProps<"/accedi">) {
  const { modo, errore } = await searchParams;
  const registrazione = modo === "registrati";

  return (
    <main className="flex flex-1 items-center justify-center px-6 py-16">
      <div className="w-full max-w-md">
        <Link href="/" className="mb-8 block text-center text-2xl font-bold text-indigo-600">NiopeAi</Link>
        <div className="scheda">
          <h1 className="text-xl font-semibold">{registrazione ? "Crea il tuo account" : "Accedi"}</h1>
          {errore === "conferma" && (
            <p className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">
              Il link di conferma non è valido o è scaduto. Prova ad accedere o registrati di nuovo.
            </p>
          )}
          <ModuloAccesso key={registrazione ? "r" : "a"} registrazione={registrazione} />
          <p className="mt-6 text-center text-sm text-slate-600">
            {registrazione ? (
              <>Hai già un account? <Link href="/accedi" className="font-semibold text-indigo-600">Accedi</Link></>
            ) : (
              <>Non hai un account? <Link href="/accedi?modo=registrati" className="font-semibold text-indigo-600">Registrati</Link></>
            )}
          </p>
        </div>
      </div>
    </main>
  );
}
