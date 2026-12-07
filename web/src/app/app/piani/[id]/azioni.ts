"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { avviaPreparazione } from "@/lib/avvio-piano";
import { leggiPiano, richiediUtente } from "@/lib/dati";
import { createSecretClient } from "@/lib/supabase/server";

export async function eliminaPiano(form: FormData) {
  const id = String(form.get("id") ?? "");
  const { supabase, userId } = await richiediUtente();
  await supabase.from("piani").delete().eq("id", id).eq("user_id", userId);
  revalidatePath("/app");
  redirect("/app");
}

/** Il cliente chiede a un consulente del team di rivedere il piano. */
export async function chiediRevisione(form: FormData) {
  const id = String(form.get("id") ?? "");
  const piano = await leggiPiano(id);
  if (!piano || piano.stato !== "pronto") return;
  // La colonna della revisione la scrive solo il server.
  await createSecretClient()
    .from("piani")
    .update({ revisione_stato: "richiesta", revisione_nota: null, revisione_consulente: null })
    .eq("id", piano.id);
  revalidatePath(`/app/piani/${piano.id}`);
}

/** Prepara una nuova versione del piano che applica le note del consulente. */
export async function aggiornaConNote(form: FormData) {
  const id = String(form.get("id") ?? "");
  const piano = await leggiPiano(id);
  if (!piano || piano.revisione_stato !== "modifiche" || !piano.revisione_nota) return;
  const esito = await avviaPreparazione({
    obiettivo: piano.obiettivo,
    consulenzaId: piano.consulenza_id,
    versioneDi: { id: piano.id, nota: piano.revisione_nota, contenuto: piano.contenuto },
  });
  if ("errore" in esito) redirect(`/app/piani/${piano.id}?errore=${encodeURIComponent(esito.errore)}`);
  redirect(`/app/piani/${esito.id}`);
}
