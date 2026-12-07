"use server";

import { redirect } from "next/navigation";
import { avviaPreparazione } from "@/lib/avvio-piano";

export type StatoNuovoPiano = { errore?: string };

export async function avviaPiano(_: StatoNuovoPiano, form: FormData): Promise<StatoNuovoPiano> {
  const obiettivo = String(form.get("obiettivo") ?? "").trim().slice(0, 1500);
  if (obiettivo.length < 10) return { errore: "Descrivi l'obiettivo in almeno una frase." };
  const consulenzaId = String(form.get("consulenza_id") ?? "") || null;

  const esito = await avviaPreparazione({ obiettivo, consulenzaId });
  if ("errore" in esito) return esito;
  redirect(`/app/piani/${esito.id}`);
}
