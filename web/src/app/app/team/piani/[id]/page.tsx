import Link from "next/link";
import { notFound } from "next/navigation";
import { VistaPiano } from "@/components/vista-piano";
import { richiediConsulente } from "@/lib/dati";
import type { PianoMarketing } from "@/lib/schema-piano";
import { createSecretClient } from "@/lib/supabase/server";

/** Il consulente legge un piano inviato in revisione (solo quelli in revisione). */
export default async function PianoDaRivedere({ params }: PageProps<"/app/team/piani/[id]">) {
  await richiediConsulente();
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const { data: piano } = await createSecretClient()
    .from("piani")
    .select("id, obiettivo, contenuto, revisione_stato")
    .eq("id", id)
    .eq("revisione_stato", "richiesta")
    .maybeSingle();
  if (!piano?.contenuto) notFound();

  return (
    <div>
      <Link href="/app/team" className="text-sm text-indigo-600">← Area consulenti</Link>
      <p className="mt-4 text-xs font-semibold tracking-wide text-slate-500 uppercase">Obiettivo</p>
      <h1 className="text-2xl font-semibold">{piano.obiettivo}</h1>
      <VistaPiano piano={piano.contenuto as PianoMarketing} />
    </div>
  );
}
