import { ETICHETTE_CANALI, type PianoMarketing } from "@/lib/schema-piano";

const euro = new Intl.NumberFormat("it-IT", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });

export function Sezione({ titolo, children }: { titolo: string; children: React.ReactNode }) {
  return (
    <section className="scheda mt-6 break-inside-avoid-page">
      <h2 className="mb-4 text-lg font-semibold text-slate-900">{titolo}</h2>
      {children}
    </section>
  );
}

export function Elenco({ voci }: { voci: string[] }) {
  return (
    <ul className="list-disc space-y-1 pl-5 text-sm text-slate-700">
      {voci.map((v, i) => <li key={i}>{v}</li>)}
    </ul>
  );
}

export function VistaPiano({ piano }: { piano: PianoMarketing }) {
  const budgetTotale = piano.strategia_canali.reduce((s, c) => s + c.budget_mensile_eur, 0);
  const settimane = [...new Set(piano.calendario_contenuti.map((c) => c.settimana))].sort((a, b) => a - b);

  return (
    <div className="mt-6">
      <Sezione titolo="In sintesi">
        <p className="text-slate-700">{piano.sintesi}</p>
      </Sezione>

      <Sezione titolo="Obiettivo SMART">
        <p className="font-medium">{piano.obiettivo.formulazione}</p>
        <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-4">
          <div><dt className="text-slate-500">Metrica</dt><dd className="font-medium">{piano.obiettivo.metrica_principale}</dd></div>
          <div><dt className="text-slate-500">Oggi (stima)</dt><dd className="font-medium">{piano.obiettivo.valore_iniziale_stimato}</dd></div>
          <div><dt className="text-slate-500">Traguardo</dt><dd className="font-medium">{piano.obiettivo.valore_target}</dd></div>
          <div><dt className="text-slate-500">Entro</dt><dd className="font-medium">{piano.obiettivo.scadenza}</dd></div>
        </dl>
        {piano.obiettivo.ipotesi.length > 0 && (
          <div className="mt-4">
            <p className="mb-1 text-sm font-medium text-slate-600">Ipotesi fatte dall&apos;agente</p>
            <Elenco voci={piano.obiettivo.ipotesi} />
          </div>
        )}
      </Sezione>

      <Sezione titolo="A chi parliamo e cosa diciamo">
        <div className="grid gap-6 sm:grid-cols-2">
          <div><p className="mb-2 text-sm font-medium text-slate-600">Clienti target</p><Elenco voci={piano.pubblico_target} /></div>
          <div><p className="mb-2 text-sm font-medium text-slate-600">Messaggi chiave</p><Elenco voci={piano.messaggi_chiave} /></div>
        </div>
        <p className="mt-4 text-sm text-slate-700"><span className="font-medium">Posizionamento: </span>{piano.posizionamento}</p>
      </Sezione>

      <Sezione titolo={`Canali e budget (${euro.format(budgetTotale)} al mese)`}>
        <div className="grid gap-4 sm:grid-cols-2">
          {piano.strategia_canali.map((c, i) => (
            <div key={i} className="rounded-lg border border-slate-200 p-4">
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="font-semibold">{ETICHETTE_CANALI[c.canale]}</h3>
                <span className="text-sm font-semibold text-indigo-600">{euro.format(c.budget_mensile_eur)}/mese</span>
              </div>
              <p className="text-xs text-slate-500">{c.ruolo_nel_funnel.charAt(0).toUpperCase() + c.ruolo_nel_funnel.slice(1)} · {c.frequenza}</p>
              <p className="mt-2 text-sm text-slate-700">{c.perche}</p>
              <div className="mt-2"><Elenco voci={c.tattiche} /></div>
              <p className="mt-2 text-xs text-slate-500">Strumenti: {c.app_per_eseguire.join(", ")}</p>
            </div>
          ))}
        </div>
      </Sezione>

      <Sezione titolo="Come misuriamo i risultati">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-slate-500">
              <tr><th className="py-2 pr-4">KPI</th><th className="py-2 pr-4">Traguardo</th><th className="py-2 pr-4">Ogni quanto</th><th className="py-2">Da dove</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {piano.kpi.map((k, i) => (
                <tr key={i}>
                  <td className="py-2 pr-4"><p className="font-medium">{k.nome}</p><p className="text-xs text-slate-500">{k.definizione}</p></td>
                  <td className="py-2 pr-4">{k.target}</td>
                  <td className="py-2 pr-4">{k.frequenza_misura}</td>
                  <td className="py-2">{k.fonte_dati}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Sezione>

      <Sezione titolo="Calendario delle prime 4 settimane">
        {settimane.map((s) => (
          <div key={s} className="mb-6 last:mb-0">
            <h3 className="mb-2 font-semibold text-slate-800">Settimana {s}</h3>
            <div className="space-y-3">
              {piano.calendario_contenuti.filter((c) => c.settimana === s).map((c, i) => (
                <details key={i} className="rounded-lg border border-slate-200 p-3 open:bg-slate-50">
                  <summary className="cursor-pointer text-sm">
                    <span className="font-medium capitalize">{c.giorno}</span> · {ETICHETTE_CANALI[c.canale]} ({c.formato}) — {c.titolo}
                  </summary>
                  <div className="mt-3 space-y-2 text-sm text-slate-700">
                    <p><span className="font-medium">Messaggio: </span>{c.messaggio_chiave}</p>
                    <p className="whitespace-pre-line rounded bg-white p-3 ring-1 ring-slate-200">{c.bozza_testo}</p>
                    <p><span className="font-medium">Invito all&apos;azione: </span>{c.invito_all_azione}</p>
                    {c.brief_grafica && <p><span className="font-medium">Grafica: </span>{c.brief_grafica}</p>}
                  </div>
                </details>
              ))}
            </div>
          </div>
        ))}
      </Sezione>

      <Sezione titolo="Automazioni">
        <div className="grid gap-4 sm:grid-cols-2">
          {piano.automazioni.map((a, i) => (
            <div key={i} className="rounded-lg border border-slate-200 p-4">
              <h3 className="font-semibold">{a.nome}</h3>
              <p className="text-xs text-slate-500">Con {a.app} · parte quando: {a.attivatore}</p>
              <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm text-slate-700">
                {a.passi.map((p, j) => <li key={j}>{p}</li>)}
              </ol>
            </div>
          ))}
        </div>
      </Sezione>

      <Sezione titolo="Controllo settimanale"><Elenco voci={piano.ciclo_ottimizzazione} /></Sezione>

      <Sezione titolo="Cosa serve da te">
        <Elenco voci={piano.azioni_richieste_al_titolare} />
      </Sezione>

      <Sezione titolo="Rischi e come li gestiamo">
        <ul className="space-y-2 text-sm text-slate-700">
          {piano.rischi.map((r, i) => (
            <li key={i}><span className="font-medium">{r.rischio}</span> — {r.mitigazione}</li>
          ))}
        </ul>
      </Sezione>
    </div>
  );
}
