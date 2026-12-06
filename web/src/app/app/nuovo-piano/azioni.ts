"use server";

import { after } from "next/server";
import { redirect } from "next/navigation";
import { creaPiano } from "@/lib/agente";
import { leggiAzienda, richiediUtente } from "@/lib/dati";
import { createSecretClient } from "@/lib/supabase/server";

export type StatoNuovoPiano = { errore?: string };

const LIMITE_GIORNALIERO = Number(process.env.LIMITE_PIANI_GIORNALIERI ?? 5);

export async function avviaPiano(_: StatoNuovoPiano, form: FormData): Promise<StatoNuovoPiano> {
  const obiettivo = String(form.get("obiettivo") ?? "").trim().slice(0, 1500);
  if (obiettivo.length < 10) return { errore: "Descrivi l'obiettivo in almeno una frase." };

  if (!process.env.ANTHROPIC_API_KEY || !process.env.SUPABASE_SECRET_KEY) {
    return { errore: "Il servizio non è ancora configurato (mancano le chiavi sul server). Contatta l'assistenza." };
  }

  const { supabase, userId } = await richiediUtente();
  const azienda = await leggiAzienda();
  if (!azienda) redirect("/app/profilo");

  // Protezione dei costi: un piano alla volta e un massimo di piani al giorno per cliente.
  const ieri = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  const recenti = await supabase
    .from("piani")
    .select("stato, created_at")
    .eq("user_id", userId)
    .gte("created_at", ieri);
  const lista = recenti.data ?? [];
  const inCorso = lista.some(
    (p) => p.stato === "in_preparazione" && Date.now() - new Date(p.created_at).getTime() < 10 * 60 * 1000,
  );
  if (inCorso) return { errore: "C'è già un piano in preparazione. Aspetta che sia pronto prima di crearne un altro." };
  if (lista.length >= LIMITE_GIORNALIERO) {
    return { errore: `Hai raggiunto il limite di ${LIMITE_GIORNALIERO} piani nelle ultime 24 ore. Riprova domani.` };
  }

  const { data: piano, error } = await supabase
    .from("piani")
    .insert({ user_id: userId, obiettivo })
    .select("id")
    .single();
  if (error || !piano) return { errore: "Non sono riuscito a creare il piano. Riprova tra poco." };

  const { id: _id, ...profilo } = azienda;
  void _id;

  // Il piano viene preparato "dietro le quinte": l'utente vede subito la pagina del piano,
  // che si aggiorna da sola quando è pronto (di solito 1-3 minuti).
  after(async () => {
    const admin = createSecretClient();
    try {
      const { piano: contenuto, competenzeLette } = await creaPiano(obiettivo, {
        nome: profilo.nome,
        settore: profilo.settore,
        descrizione: profilo.descrizione,
        prodotti_servizi: profilo.prodotti_servizi,
        clienti_ideali: profilo.clienti_ideali,
        zona_geografica: profilo.zona_geografica,
        tono_di_voce: profilo.tono_di_voce,
        concorrenti: profilo.concorrenti,
        budget_mensile_eur: profilo.budget_mensile_eur,
        canali_attivi: profilo.canali_attivi,
        sito_web: profilo.sito_web,
        note: profilo.note,
      });
      console.info("Piano", piano.id, "competenze consultate:", competenzeLette.join(", ") || "nessuna");
      await admin.from("piani").update({ stato: "pronto", contenuto }).eq("id", piano.id).eq("user_id", userId);
    } catch (e) {
      console.error("Errore nella creazione del piano", piano.id, e);
      const messaggio = e instanceof Error && !("status" in e) ? e.message : "Errore temporaneo del servizio AI. Riprova.";
      await admin.from("piani").update({ stato: "errore", errore: messaggio }).eq("id", piano.id).eq("user_id", userId);
    }
  });

  redirect(`/app/piani/${piano.id}`);
}
