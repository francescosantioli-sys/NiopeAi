"use server";

import { revalidatePath } from "next/cache";
import { richiediConsulente } from "@/lib/dati";
import { createSecretClient } from "@/lib/supabase/server";

const testo = (f: FormData, k: string, max: number) => String(f.get(k) ?? "").trim().slice(0, max);

/** Il consulente fissa l'incontro e/o consegna la strategia al cliente. */
export async function salvaConsulenza(form: FormData) {
  await richiediConsulente();
  const id = testo(form, "id", 40);
  const azione = testo(form, "azione", 20);
  const strategia = testo(form, "strategia", 8000);
  const dataGrezza = testo(form, "data_incontro", 40);
  // Il campo data del browser non ha fuso orario: lo interpretiamo come ora italiana.
  const data = dataGrezza ? new Date(`${dataGrezza}:00${offsetRoma(dataGrezza)}`) : null;

  const aggiornamento: Record<string, unknown> = {
    consulente: testo(form, "consulente", 80) || null,
    data_incontro: data && !Number.isNaN(data.getTime()) ? data.toISOString() : null,
    strategia: strategia || null,
  };
  if (azione === "pronta" && strategia.length >= 40) aggiornamento.stato = "pronta";
  else if (azione === "annulla") aggiornamento.stato = "annullata";
  else aggiornamento.stato = "fissata";

  await createSecretClient().from("consulenze").update(aggiornamento).eq("id", id);
  revalidatePath("/app/team");
}

/** Il consulente approva il piano o chiede modifiche. */
export async function rispondiRevisione(form: FormData) {
  await richiediConsulente();
  const id = testo(form, "id", 40);
  const esito = testo(form, "esito", 20) === "approvato" ? "approvato" : "modifiche";
  const nota = testo(form, "nota", 3000);
  if (esito === "modifiche" && nota.length < 5) return;
  await createSecretClient()
    .from("piani")
    .update({ revisione_stato: esito, revisione_nota: nota || null, revisione_consulente: testo(form, "consulente", 80) || null })
    .eq("id", id)
    .eq("revisione_stato", "richiesta");
  revalidatePath("/app/team");
}

/** "+01:00" d'inverno, "+02:00" d'estate, per una data scritta come ora italiana. */
function offsetRoma(locale: string) {
  const prova = new Date(`${locale}:00Z`);
  const ore = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Rome", hour: "2-digit", hourCycle: "h23" }).format(prova);
  const diff = (Number(ore) - prova.getUTCHours() + 24) % 24;
  return `+0${diff}:00`;
}
