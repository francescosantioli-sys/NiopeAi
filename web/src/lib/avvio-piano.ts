import "server-only";
import { after } from "next/server";
import { creaPiano } from "./agente";
import { leggiAzienda, leggiConsulenzaPerId, richiediUtente } from "./dati";
import type { PianoMarketing } from "./schema-piano";
import { createSecretClient } from "./supabase/server";

const LIMITE_GIORNALIERO = Number(process.env.LIMITE_PIANI_GIORNALIERI ?? 5);

type Opzioni = {
  obiettivo: string;
  /** Consulenza con strategia "pronta" da cui partire (verificata qui: deve essere dell'utente). */
  consulenzaId?: string | null;
  /** Nuova versione di un piano già rivisto dal consulente. */
  versioneDi?: { id: string; nota: string; contenuto: PianoMarketing | null } | null;
};

/**
 * Crea il piano "in preparazione" e lo fa scrivere all'agente dietro le quinte.
 * Restituisce l'id del piano oppure un messaggio d'errore da mostrare al cliente.
 */
export async function avviaPreparazione({ obiettivo, consulenzaId, versioneDi }: Opzioni): Promise<
  { id: string } | { errore: string }
> {
  if (!process.env.ANTHROPIC_API_KEY || !process.env.SUPABASE_SECRET_KEY) {
    return { errore: "Il servizio non è ancora configurato (mancano le chiavi sul server). Contatta l'assistenza." };
  }

  const { supabase, userId } = await richiediUtente();
  const azienda = await leggiAzienda();
  if (!azienda) return { errore: "Compila prima il profilo azienda." };

  // La strategia del consulente: solo se è dell'utente (Row Level Security) ed è stata consegnata.
  let strategia: string | null = null;
  if (consulenzaId) {
    const c = await leggiConsulenzaPerId(consulenzaId);
    if (c?.stato === "pronta" && c.strategia) strategia = c.strategia;
    else consulenzaId = null;
  }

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
    .insert({ user_id: userId, obiettivo, consulenza_id: consulenzaId ?? null, versione_di: versioneDi?.id ?? null })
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
      const { piano: contenuto, competenzeLette } = await creaPiano(
        obiettivo,
        {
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
        },
        { strategia, notaRevisione: versioneDi?.nota, pianoPrecedente: versioneDi?.contenuto },
      );
      console.info("Piano", piano.id, "competenze consultate:", competenzeLette.join(", ") || "nessuna");
      await admin.from("piani").update({ stato: "pronto", contenuto }).eq("id", piano.id).eq("user_id", userId);
    } catch (e) {
      console.error("Errore nella creazione del piano", piano.id, e);
      const messaggio = e instanceof Error && !("status" in e) ? e.message : "Errore temporaneo del servizio AI. Riprova.";
      await admin.from("piani").update({ stato: "errore", errore: messaggio }).eq("id", piano.id).eq("user_id", userId);
    }
  });

  return { id: piano.id };
}
