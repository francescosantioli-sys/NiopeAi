import Link from "next/link";

const PASSI = [
  { titolo: "1. Racconta la tua azienda", testo: "Cosa vendi, a chi, dove e con quale budget. Bastano cinque minuti." },
  { titolo: "2. Consulenza strategica", testo: "Un incontro con un nostro esperto. Ricevi una strategia scritta, su misura per te." },
  { titolo: "3. L'AI la mette in pratica", testo: "Dai un obiettivo: l'agente prepara canali, budget, KPI, calendario e bozze seguendo la tua strategia." },
  { titolo: "4. Il consulente controlla", testo: "Prima di partire il piano può essere rivisto e approvato da una persona del team." },
];

const DUE_META = [
  {
    titolo: "Il nostro team: la strategia",
    punti: [
      "Ascolta obiettivi, numeri, clienti e concorrenti della tua azienda",
      "Sceglie le priorità e anche cosa non fare",
      "Scrive la tua strategia, pensata per te",
      "Controlla e approva il lavoro dell'AI prima che parta",
    ],
  },
  {
    titolo: "L'agente AI: l'esecuzione",
    punti: [
      "Trasforma la strategia in piano, calendario e bozze dei contenuti",
      "Prepara annunci, email, moduli e liste di aziende clienti",
      "Lavora in minuti invece che in settimane",
      "Costa una frazione di un'agenzia tradizionale",
    ],
  },
];

export default function Home() {
  return (
    <main className="flex-1">
      <header className="mx-auto flex max-w-5xl items-center justify-between px-6 py-6">
        <span className="text-xl font-bold text-indigo-600">NiopeAi</span>
        <Link href="/accedi" className="bottone-secondario">Accedi</Link>
      </header>

      <section className="mx-auto max-w-5xl px-6 pt-12 pb-16 text-center">
        <h1 className="text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
          La strategia la pensano le persone,
          <br />
          <span className="text-indigo-600">il lavoro lo fa l&apos;AI</span>
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-600">
          Prima un consulente del nostro team costruisce con te una strategia di marketing su misura per la tua
          azienda, non un modello standard. Poi l&apos;agente NiopeAi la mette in pratica: piani, contenuti e campagne
          pronti in pochi minuti, precisi e a basso costo.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/accedi?modo=registrati" className="bottone">Prenota la consulenza strategica</Link>
          <Link href="/accedi" className="bottone-secondario">Ho già un account</Link>
        </div>
      </section>

      <section className="mx-auto grid max-w-5xl gap-6 px-6 pb-10 sm:grid-cols-2">
        {DUE_META.map((m) => (
          <div key={m.titolo} className="scheda">
            <h2 className="text-lg font-semibold text-slate-900">{m.titolo}</h2>
            <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-slate-700">
              {m.punti.map((p) => <li key={p}>{p}</li>)}
            </ul>
          </div>
        ))}
      </section>

      <section className="mx-auto grid max-w-5xl gap-6 px-6 pb-20 sm:grid-cols-2 lg:grid-cols-4">
        {PASSI.map((p) => (
          <div key={p.titolo} className="scheda">
            <h2 className="font-semibold text-slate-900">{p.titolo}</h2>
            <p className="mt-2 text-sm text-slate-600">{p.testo}</p>
          </div>
        ))}
      </section>

      <footer className="border-t border-slate-200 py-6 text-center text-xs text-slate-500">
        NiopeAi · Nessuna spesa, pubblicazione o invio parte senza la tua approvazione.
      </footer>
    </main>
  );
}
