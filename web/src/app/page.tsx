import Link from "next/link";

const PASSI = [
  { titolo: "1. Racconta la tua azienda", testo: "Cosa vendi, a chi, dove e con quale budget. Bastano cinque minuti." },
  { titolo: "2. Dai un obiettivo", testo: "Per esempio: «30 richieste di preventivo in più al mese entro marzo»." },
  { titolo: "3. Ricevi il piano", testo: "Canali, budget, KPI, calendario di 4 settimane con le bozze dei contenuti e le automazioni." },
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
          Il reparto marketing della tua azienda,
          <br />
          <span className="text-indigo-600">guidato dagli obiettivi</span>
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-600">
          NiopeAi è un agente di intelligenza artificiale esperto di marketing per piccole e medie imprese.
          Tu dai l&apos;obiettivo, lui prepara un piano concreto e pronto da eseguire.
        </p>
        <div className="mt-8 flex justify-center gap-3">
          <Link href="/accedi?modo=registrati" className="bottone">Prova gratis</Link>
          <Link href="/accedi" className="bottone-secondario">Ho già un account</Link>
        </div>
      </section>

      <section className="mx-auto grid max-w-5xl gap-6 px-6 pb-20 sm:grid-cols-3">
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
