import "server-only";
import { redirect } from "next/navigation";
import { createClient } from "./supabase/server";
import type { PianoMarketing, ProfiloAzienda } from "./schema-piano";

export type Piano = {
  id: string;
  obiettivo: string;
  stato: "in_preparazione" | "pronto" | "errore";
  contenuto: PianoMarketing | null;
  errore: string | null;
  created_at: string;
};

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
    .select("id, obiettivo, stato, errore, created_at")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  return (data ?? []).map((p) => ({ ...p, contenuto: null })) as Piano[];
}

export async function leggiPiano(id: string): Promise<Piano | null> {
  const { supabase, userId } = await richiediUtente();
  const { data } = await supabase
    .from("piani")
    .select("id, obiettivo, stato, contenuto, errore, created_at")
    .eq("id", id)
    .eq("user_id", userId)
    .maybeSingle();
  return data as Piano | null;
}

/** Un piano rimasto "in preparazione" troppo a lungo è quasi certamente fallito. */
export function pianoBloccato(p: Piano) {
  return p.stato === "in_preparazione" && Date.now() - new Date(p.created_at).getTime() > 10 * 60 * 1000;
}
