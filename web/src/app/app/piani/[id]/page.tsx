import Link from "next/link";
import { notFound } from "next/navigation";
import { leggiConsulenzaPerId, leggiPiano, pianoBloccato, type Piano } from "@/lib/dati";
import { Sezione, VistaPiano } from "@/components/vista-piano";
import { AggiornaAutomaticamente, BottoneStampa } from "./aggiorna";
import { aggiornaConNote, chiediRevisione, eliminaPiano } from "./azioni";

// Aggiornare il piano con le note del consulente può richiedere qualche minuto.
export const maxDuration = 300;

export default async function PaginaPiano({ params, searchParams }: PageProps<"/app/piani/[id]">) {
  const { id } = await params;
  const { errore } = await searchParams;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const piano = await leggiPiano(id);
  if (!piano) notFound();

  const bloccato = pianoBloccato(piano);
  const consulenza = piano.consulenza_id ? await leggiConsulenzaPerId(piano.consulenza_id) : null;

  return (
    <div>
      <Link href="/app" className="text-sm text-indigo-600 print:hidden">← Tutti i piani</Link>
      <p className="mt-4 text-xs font-semibold tracking-wide text-slate-500 uppercase">Obiettivo</p>
      <h1 className="text-2xl font-semibold">{piano.obiettivo}</h1>
      {(piano.consulenza_id || piano.versione_di) && (
        <p className="mt-2 flex flex-wrap items-center gap-2 text-xs text-slate-500">
          {piano.consulenza_id && (
            <span className="rounded-full bg-green-100 px-3 py-1 font-semibold text-green-800">
              Costruito sulla strategia di {consulenza?.consulente || "il tuo consulente"}
            </span>
          )}
          {piano.versione_di && <span>Versione aggiornata con le note del consulente</span>}
        </p>
      )}
      {typeof errore === "string" && (
        <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{errore.slice(0, 300)}</p>
      )}

      {piano.stato === "in_preparazione" && !bloccato && (
        <div className="scheda mt-8 flex items-center gap-4">
          <AggiornaAutomaticamente />
          <span className="h-6 w-6 animate-spin rounded-full border-2 border-indigo-200 border-t-indigo-600" />
          <div>
            <p className="font-medium">L&apos;agente sta preparando il piano…</p>
            <p className="text-sm text-slate-500">
              Di solito servono 1-3 minuti. Puoi restare qui: la pagina si aggiorna da sola.
            </p>
          </div>
        </div>
      )}

      {(piano.stato === "errore" || bloccato) && (
        <div className="scheda mt-8 border-red-200 bg-red-50">
          <p className="font-medium text-red-800">Il piano non è stato completato.</p>
          <p className="mt-1 text-sm text-red-700">{piano.errore ?? "La preparazione si è interrotta. Riprova."}</p>
          <Link href="/app/nuovo-piano" className="bottone mt-4">Riprova</Link>
        </div>
      )}

      {piano.stato === "pronto" && piano.contenuto && <VistaPiano piano={piano.contenuto} />}
      {piano.stato === "pronto" && <Revisione piano={piano} />}

      <div className="mt-10 flex flex-wrap gap-3 print:hidden">
        {piano.stato === "pronto" && <BottoneStampa />}
        <form action={eliminaPiano}>
          <input type="hidden" name="id" value={piano.id} />
          <button className="text-sm font-medium text-red-600 hover:text-red-800">Elimina piano</button>
        </form>
      </div>
    </div>
  );
}

function Revisione({ piano }: { piano: Piano }) {
  const titolo = "Revisione del consulente";
  if (piano.revisione_stato === "nessuna") {
    return (
      <Sezione titolo={titolo}>
        <p className="text-sm text-slate-600">
          Prima di mettere in pratica il piano, un consulente del team può controllarlo: lo approva o ti dice cosa cambiare.
        </p>
        <form action={chiediRevisione} className="mt-4">
          <input type="hidden" name="id" value={piano.id} />
          <button className="bottone-secondario">Chiedi la revisione al consulente</button>
        </form>
      </Sezione>
    );
  }
  if (piano.revisione_stato === "richiesta") {
    return (
      <Sezione titolo={titolo}>
        <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">In revisione</span>
        <p className="mt-3 text-sm text-slate-600">Un consulente sta controllando il piano. Trovi la risposta qui.</p>
      </Sezione>
    );
  }
  const approvato = piano.revisione_stato === "approvato";
  return (
    <Sezione titolo={titolo}>
      <span className={`rounded-full px-3 py-1 text-xs font-semibold ${approvato ? "bg-green-100 text-green-800" : "bg-red-100 text-red-700"}`}>
        {approvato ? "Approvato" : "Modifiche richieste"}{piano.revisione_consulente ? ` da ${piano.revisione_consulente}` : ""}
      </span>
      {piano.revisione_nota && (
        <p className="mt-3 whitespace-pre-line rounded-lg bg-slate-50 p-3 text-sm text-slate-700">{piano.revisione_nota}</p>
      )}
      {!approvato && (
        <form action={aggiornaConNote} className="mt-4 print:hidden">
          <input type="hidden" name="id" value={piano.id} />
          <button className="bottone">Aggiorna il piano con queste note</button>
          <p className="aiuto">L&apos;agente prepara una nuova versione del piano che applica le note.</p>
        </form>
      )}
    </Sezione>
  );
}
