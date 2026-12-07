import Link from "next/link";
import { leggiAzienda, leggiPiani, pianoBloccato } from "@/lib/dati";

const formatoData = new Intl.DateTimeFormat("it-IT", { dateStyle: "medium", timeStyle: "short", timeZone: "Europe/Rome" });

export default async function Cruscotto() {
  const [azienda, piani] = await Promise.all([leggiAzienda(), leggiPiani()]);

  if (!azienda) {
    return (
      <div className="scheda text-center">
        <h1 className="text-2xl font-semibold">Benvenuto in NiopeAi</h1>
        <p className="mx-auto mt-3 max-w-lg text-slate-600">
          Per iniziare racconta all&apos;agente la tua azienda: cosa vendi, a chi e con quale budget.
          Ci vogliono circa cinque minuti.
        </p>
        <Link href="/app/profilo" className="bottone mt-6">Compila il profilo azienda</Link>
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">I piani di {azienda.nome}</h1>
          <p className="text-sm text-slate-500">Ogni piano parte da un obiettivo che decidi tu.</p>
        </div>
        <Link href="/app/nuovo-piano" className="bottone">+ Nuovo piano</Link>
      </div>

      {piani.length === 0 ? (
        <div className="scheda mt-8 text-center text-slate-600">
          Non hai ancora piani. Crea il primo partendo da un obiettivo concreto.
        </div>
      ) : (
        <ul className="mt-8 space-y-3">
          {piani.map((p) => {
            const stato = pianoBloccato(p)
              ? "errore"
              : p.stato === "pronto" && p.revisione_stato !== "nessuna"
                ? p.revisione_stato
                : p.stato;
            return (
              <li key={p.id}>
                <Link href={`/app/piani/${p.id}`} className="scheda flex items-center justify-between gap-4 hover:border-indigo-300">
                  <div className="min-w-0">
                    <p className="truncate font-medium text-slate-900">{p.obiettivo}</p>
                    <p className="text-xs text-slate-500">{formatoData.format(new Date(p.created_at))}</p>
                  </div>
                  <Etichetta stato={stato} />
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function Etichetta({ stato }: { stato: string }) {
  const stili: Record<string, [string, string]> = {
    pronto: ["Pronto", "bg-green-100 text-green-800"],
    in_preparazione: ["In preparazione…", "bg-amber-100 text-amber-800"],
    errore: ["Non riuscito", "bg-red-100 text-red-700"],
    richiesta: ["In revisione", "bg-amber-100 text-amber-800"],
    approvato: ["Approvato dal consulente", "bg-green-100 text-green-800"],
    modifiche: ["Modifiche richieste", "bg-red-100 text-red-700"],
  };
  const [testo, classe] = stili[stato] ?? stili.errore;
  return <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${classe}`}>{testo}</span>;
}
