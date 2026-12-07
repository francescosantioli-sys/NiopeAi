"use server";

import { revalidatePath } from "next/cache";
import { richiediUtente } from "@/lib/dati";

export type StatoConsulenza = { errore?: string };

const testo = (f: FormData, k: string, max: number) => String(f.get(k) ?? "").trim().slice(0, max);

export async function richiediConsulenza(_: StatoConsulenza, form: FormData): Promise<StatoConsulenza> {
  const { supabase, userId } = await richiediUtente();
  const argomento = testo(form, "argomento", 1500);
  const preferenze = testo(form, "preferenze", 200);
  const telefono = testo(form, "telefono", 30) || null;
  if (argomento.length < 10) return { errore: "Raccontaci in almeno una frase su cosa vuoi lavorare." };
  if (!preferenze) return { errore: "Indica quando preferisci l'incontro." };

  const { error } = await supabase.from("consulenze").insert({ user_id: userId, argomento, preferenze, telefono });
  if (error) return { errore: "Non sono riuscito a inviare la richiesta. Riprova tra poco." };
  revalidatePath("/app", "layout");
  return {};
}
