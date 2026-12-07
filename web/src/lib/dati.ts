import "server-only";
import { notFound, redirect } from "next/navigation";
import { createClient } from "./supabase/server";
import type { PianoMarketing, ProfiloAzienda } from "./schema-piano";

export type Piano = {
  id: string;
  obiettivo: string;
  stato: "in_preparazione" | "pronto" | "errore";
  contenuto: PianoMarketing | null;
  errore: string | null;
  created_at: string;
  consulenza_id: string | null;
  versione_di: string | null;
  revisione_stato: "nessuna" | "richiesta" | "approvato" | "modifiche";
  revisione_nota: string | null;
  revisione_consulente: string | null;
};

export type Consulenza = {
  id: string;
  stato: "richiesta" | "fissata" | "pronta" | "annullata";
  argomento: string;
  preferenze: string;
  telefono: string | null;
  consulente: string | null;
  data_incontro: string | null;
  strategia: string | null;
  created_at: string;
};

const CAMPI_PIANO =
  "id, obiettivo, stato, errore, created_at, consulenza_id, versione_di, revisione_stato, revisione_nota, revisione_consulente";

/** Utente collegato; se non c'è rimanda alla pagina di accesso. */
export async function richiediUtente() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (!claims?.sub) redirect("/accedi");
  return { supabase, userId: claims.sub, email: (claims.email as string | undefined) ?? "" };
}

export async function leggiAzienda(): Promise<(ProfiloAzienda & { id: string }) | null> {
  const { supabase, userId } = await richiediUtente();
  const { data } = await supabase.from("aziende").select("*").eq("user_id", userId).maybeSingle();
  return data;
}

export async function leggiPiani(): Promise<Piano[]> {
  const { supabase, userId } = await richiediUtente();
  const { data } = await supabase
    .from("piani")
    .select(CAMPI_PIANO)
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  return (data ?? []).map((p) => ({ ...p, contenuto: null })) as Piano[];
}

export async function leggiPiano(id: string): Promise<Piano | null> {
  const { supabase, userId } = await richiediUtente();
  const { data } = await supabase
    .from("piani")
    .select(`${CAMPI_PIANO}, contenuto`)
    .eq("id", id)
    .eq("user_id", userId)
    .maybeSingle();
  return data as Piano | null;
}

/** Un piano rimasto "in preparazione" troppo a lungo è quasi certamente fallito. */
export function pianoBloccato(p: Piano) {
  return p.stato === "in_preparazione" && Date.now() - new Date(p.created_at).getTime() > 10 * 60 * 1000;
}

/** Ultima consulenza non annullata dell'utente (o null). */
export async function leggiConsulenza(): Promise<Consulenza | null> {
  const { supabase, userId } = await richiediUtente();
  const { data } = await supabase
    .from("consulenze")
    .select("*")
    .eq("user_id", userId)
    .neq("stato", "annullata")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  return data as Consulenza | null;
}

/** Una consulenza dell'utente per id (la Row Level Security impedisce di leggere quelle altrui). */
export async function leggiConsulenzaPerId(id: string): Promise<Consulenza | null> {
  const { supabase, userId } = await richiediUtente();
  const { data } = await supabase.from("consulenze").select("*").eq("id", id).eq("user_id", userId).maybeSingle();
  return data as Consulenza | null;
}

/** Email dei consulenti del team, dalla variabile d'ambiente CONSULENTI_EMAIL (separate da virgole). */
export function emailConsulenti(): string[] {
  return (process.env.CONSULENTI_EMAIL ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

/** Utente collegato che fa parte del team consulenti; altrimenti pagina non trovata. */
export async function richiediConsulente() {
  const utente = await richiediUtente();
  if (!utente.email || !emailConsulenti().includes(utente.email.toLowerCase())) {
    notFound();
  }
  return utente;
}

/** Ultima strategia consegnata dal consulente (o null). */
export async function leggiStrategiaPronta(): Promise<Consulenza | null> {
  const { supabase, userId } = await richiediUtente();
  const { data } = await supabase
    .from("consulenze")
    .select("*")
    .eq("user_id", userId)
    .eq("stato", "pronta")
    .not("strategia", "is", null)
    .order("updated_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  return data as Consulenza | null;
}
