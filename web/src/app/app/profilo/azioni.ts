"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { richiediUtente } from "@/lib/dati";

export type StatoProfilo = { errore?: string; salvato?: boolean };

const testo = (f: FormData, k: string, max = 2000) => String(f.get(k) ?? "").trim().slice(0, max);
const lista = (f: FormData, k: string) =>
  testo(f, k)
    .split(/[\n,]/)
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 30);

export async function salvaProfilo(_: StatoProfilo, form: FormData): Promise<StatoProfilo> {
  const { supabase, userId } = await richiediUtente();

  const budgetGrezzo = testo(form, "budget_mensile_eur").replace(/\./g, "").replace(",", ".");
  const budget = budgetGrezzo ? Number(budgetGrezzo) : null;
  if (budget !== null && (!Number.isFinite(budget) || budget < 0)) {
    return { errore: "Il budget deve essere un numero, per esempio 1500." };
  }

  const profilo = {
    user_id: userId,
    nome: testo(form, "nome", 200),
    settore: testo(form, "settore", 200),
    descrizione: testo(form, "descrizione"),
    prodotti_servizi: lista(form, "prodotti_servizi"),
    clienti_ideali: testo(form, "clienti_ideali"),
    zona_geografica: testo(form, "zona_geografica", 200) || "Italia",
    tono_di_voce: testo(form, "tono_di_voce", 200) || "professionale e cordiale",
    concorrenti: lista(form, "concorrenti"),
    budget_mensile_eur: budget,
    canali_attivi: lista(form, "canali_attivi"),
    sito_web: testo(form, "sito_web", 300) || null,
    note: testo(form, "note") || null,
  };

  if (!profilo.nome || !profilo.settore || !profilo.descrizione || !profilo.clienti_ideali) {
    return { errore: "Compila almeno nome, settore, descrizione e clienti ideali." };
  }

  const { error } = await supabase.from("aziende").upsert(profilo, { onConflict: "user_id" });
  if (error) return { errore: "Non sono riuscito a salvare il profilo. Riprova tra poco." };

  revalidatePath("/app", "layout");
  if (form.get("poi") === "nuovo-piano") redirect("/app/nuovo-piano");
  return { salvato: true };
}
