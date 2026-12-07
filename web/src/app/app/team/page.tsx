import Link from "next/link";
import { richiediConsulente } from "@/lib/dati";
import { createSecretClient } from "@/lib/supabase/server";
import { rispondiRevisione, salvaConsulenza } from "./azioni";

// Area riservata al team NiopeAi: le email dei consulenti sono nella variabile CONSULENTI_EMAIL.
const formatoData = new Intl.DateTimeFormat("it-IT", { dateStyle: "medium", timeStyle: "short", timeZone: "Europe/Rome" });
const perCampoData = (iso: string | null) =>
  iso ? new Date(iso).toLocaleString("sv-SE", { timeZone: "Europe/Rome" }).slice(0, 16).replace(" ", "T") : "";

export default async function AreaConsulenti() {
  await richiediConsulente();
  const admin = createSecretClient();
  const [consulenze, piani] = await Promise.all([
    admin.from("consulenze").select("*").in("stato", ["richiesta", "fissata"]).order("created_at"),
    admin.from("piani").select("id, user_id, obiettivo, consulenza_id, created_at").eq("revisione_stato", "richiesta").order("updated_at"),
  ]);
  const utenti = [...new Set([...(consulenze.data ?? []), ...(piani.data ?? [])].map((r) => r.user_id))];
  const { data: aziende } = utenti.length
    ? await admin.from("aziende").select("user_id, nome, settore, zona_geografica").in("user_id", utenti)
    : { data: [] };
  const azienda = (uid: string) => aziende?.find((a) => a.user_id === uid);

  return (
    <div>
      <h1 className="text-2xl font-semibold">Area consulenti</h1>
      <p className="text-sm text-slate-500">
        Qui il team gestisce le consulenze, scrive le strategie su misura e rivede i piani preparati dall&apos;AI.
      </p>

      <h2 className="mt-8 text-lg font-semibold">Richieste di consulenza ({consulenze.data?.length ?? 0})</h2>
      {(consulenze.data ?? []).map((c) => {
        const a = azienda(c.user_id);
        return (
          <form key={c.id} action={salvaConsulenza} className="scheda mt-4 space-y-3">
            <input type="hidden" name="id" value={c.id} />
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="font-semibold">{a?.nome ?? "Azienda senza profilo"}</h3>
              <span className="text-xs text-slate-500">
                {a ? `${a.settore} · ${a.zona_geografica} · ` : ""}richiesta del {formatoData.format(new Date(c.created_at))}
              </span>
            </div>
            <p className="text-sm">{c.argomento}</p>
            <p className="text-xs text-slate-500">Preferenze: {c.preferenze}{c.telefono ? ` · Tel. ${c.telefono}` : ""}</p>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="etichetta" htmlFor={`cons-${c.id}`}>Consulente</label>
                <input id={`cons-${c.id}`} name="consulente" defaultValue={c.consulente ?? ""} maxLength={80} className="campo" />
              </div>
              <div>
                <label className="etichetta" htmlFor={`data-${c.id}`}>Data e ora dell&apos;incontro (ora italiana)</label>
                <input id={`data-${c.id}`} name="data_incontro" type="datetime-local" defaultValue={perCampoData(c.data_incontro)} className="campo" />
              </div>
            </div>
            <div>
              <label className="etichetta" htmlFor={`str-${c.id}`}>Strategia su misura</label>
              <textarea
                id={`str-${c.id}`}
                name="strategia"
                rows={12}
                maxLength={8000}
                defaultValue={c.strategia ?? ""}
                placeholder="Diagnosi, priorità, cosa NON fare, messaggio centrale, budget, come misuriamo…"
                className="campo"
              />
              <p className="aiuto">L&apos;agente AI seguirà queste indicazioni in ogni piano di questo cliente (servono almeno 40 caratteri per consegnarla).</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <button name="azione" value="fissa" className="bottone-secondario">Salva: incontro fissato</button>
              <button name="azione" value="pronta" className="bottone">Consegna la strategia al cliente</button>
              <button name="azione" value="annulla" className="text-sm font-medium text-red-600">Annulla richiesta</button>
            </div>
          </form>
        );
      })}

      <h2 className="mt-10 text-lg font-semibold">Piani da rivedere ({piani.data?.length ?? 0})</h2>
      {(piani.data ?? []).map((p) => (
        <form key={p.id} action={rispondiRevisione} className="scheda mt-4 space-y-3">
          <input type="hidden" name="id" value={p.id} />
          <h3 className="font-semibold">{p.obiettivo}</h3>
          <p className="text-xs text-slate-500">
            {azienda(p.user_id)?.nome ?? "Azienda"} · {p.consulenza_id ? "costruito sulla strategia del consulente" : "senza strategia del consulente"} ·{" "}
            <Link href={`/app/team/piani/${p.id}`} className="text-indigo-600">leggi il piano</Link>
          </p>
          <div className="grid gap-3 sm:grid-cols-[1fr_2fr]">
            <div>
              <label className="etichetta" htmlFor={`rc-${p.id}`}>Consulente</label>
              <input id={`rc-${p.id}`} name="consulente" maxLength={80} className="campo" />
            </div>
            <div>
              <label className="etichetta" htmlFor={`nota-${p.id}`}>Note per il cliente</label>
              <textarea id={`nota-${p.id}`} name="nota" rows={3} maxLength={3000} className="campo" placeholder="Es. Togliamo TikTok e spostiamo quel budget sulla scheda Google." />
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            <button name="esito" value="approvato" className="bottone">Approva il piano</button>
            <button name="esito" value="modifiche" className="bottone-secondario">Chiedi modifiche</button>
          </div>
        </form>
      ))}
    </div>
  );
}
