import Link from "next/link";
import { leggiConsulenza, leggiStrategiaPronta } from "@/lib/dati";
import { ModuloConsulenza } from "./modulo";

const formatoData = new Intl.DateTimeFormat("it-IT", { dateStyle: "full", timeStyle: "short", timeZone: "Europe/Rome" });
const PASSI = [
  { stato: "richiesta", testo: "Richiesta inviata" },
  { stato: "fissata", testo: "Incontro fissato" },
  { stato: "pronta", testo: "Strategia pronta" },
] as const;

export default async function PaginaConsulenza() {
  const [c, strategia] = await Promise.all([leggiConsulenza(), leggiStrategiaPronta()]);
  const link = process.env.NEXT_PUBLIC_LINK_PRENOTAZIONE;

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-2xl font-semibold">Consulenza strategica</h1>
      <p className="mt-1 text-sm text-slate-500">
        Un esperto del team NiopeAi studia con te la tua azienda e scrive una strategia su misura, non un modello
        standard. L&apos;agente AI parte da lì per preparare piani e contenuti, e il consulente può rivederli prima che
        partano.
      </p>

      {!c ? (
        <ModuloConsulenza />
      ) : (
        <>
          <section className="scheda mt-6">
            <ol className="grid grid-cols-3 gap-2 text-sm">
              {PASSI.map((p, i) => {
                const fatto = i <= PASSI.findIndex((x) => x.stato === c.stato);
                return (
                  <li
                    key={p.stato}
                    className={`rounded-lg border p-3 ${fatto ? "border-indigo-500 bg-indigo-50 font-semibold" : "border-slate-200 text-slate-500"}`}
                  >
                    {fatto ? "✓ " : ""}{p.testo}
                  </li>
                );
              })}
            </ol>
            <p className="mt-4 text-sm"><span className="font-medium">Argomento: </span>{c.argomento}</p>
            <p className="text-xs text-slate-500">Preferenze: {c.preferenze}{c.telefono ? ` · Tel. ${c.telefono}` : ""}</p>
            {c.data_incontro && (
              <p className="mt-2 text-sm">
                <span className="font-medium">Incontro: </span>
                {formatoData.format(new Date(c.data_incontro))}
                {c.consulente ? ` con ${c.consulente}` : ""}
              </p>
            )}
            {c.stato !== "pronta" && (
              <p className="mt-4 rounded-lg border-l-4 border-indigo-500 bg-indigo-50 p-3 text-sm text-slate-700">
                Ti contattiamo noi per fissare l&apos;incontro.
                {link && (
                  <>
                    {" "}Se preferisci, scegli subito tu giorno e ora:{" "}
                    <a href={link} target="_blank" rel="noopener" className="font-medium text-indigo-600">prenota nel calendario</a>.
                  </>
                )}
              </p>
            )}
          </section>

          {c.stato === "pronta" && (
            <details className="scheda mt-6">
              <summary className="cursor-pointer text-sm font-medium text-indigo-600">Vuoi un nuovo incontro con un consulente?</summary>
              <ModuloConsulenza />
            </details>
          )}
        </>
      )}

      {strategia?.strategia && (
        <section className="scheda mt-6">
          <h2 className="text-lg font-semibold">La tua strategia{strategia.consulente ? `, di ${strategia.consulente}` : ""}</h2>
          <p className="mt-3 whitespace-pre-line rounded-lg bg-slate-50 p-4 text-sm text-slate-700">{strategia.strategia}</p>
          <Link href="/app/nuovo-piano" className="bottone mt-4">Crea un piano da questa strategia</Link>
        </section>
      )}
    </div>
  );
}
