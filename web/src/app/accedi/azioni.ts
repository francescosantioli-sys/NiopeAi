"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type StatoAccesso = { errore?: string; messaggio?: string };

function traduciErrore(msg: string): string {
  const m = msg.toLowerCase();
  if (m.includes("invalid login credentials")) return "Email o password non corretti.";
  if (m.includes("email not confirmed")) return "Devi prima confermare l'email: controlla la tua casella di posta.";
  if (m.includes("already registered")) return "Esiste già un account con questa email. Prova ad accedere.";
  if (m.includes("password")) return "La password deve avere almeno 8 caratteri.";
  if (m.includes("rate limit")) return "Troppi tentativi. Riprova tra qualche minuto.";
  return "Qualcosa non ha funzionato. Riprova tra poco.";
}

export async function accedi(_: StatoAccesso, form: FormData): Promise<StatoAccesso> {
  const email = String(form.get("email") ?? "").trim();
  const password = String(form.get("password") ?? "");
  if (!email || !password) return { errore: "Inserisci email e password." };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { errore: traduciErrore(error.message) };
  redirect("/app");
}

export async function registrati(_: StatoAccesso, form: FormData): Promise<StatoAccesso> {
  const email = String(form.get("email") ?? "").trim();
  const password = String(form.get("password") ?? "");
  if (!email || password.length < 8) return { errore: "Inserisci un'email e una password di almeno 8 caratteri." };
  if (form.get("privacy") !== "on") return { errore: "Per registrarti devi accettare l'informativa privacy." };

  const h = await headers();
  const origine = process.env.NEXT_PUBLIC_SITE_URL ?? `${h.get("x-forwarded-proto") ?? "http"}://${h.get("host")}`;

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { emailRedirectTo: `${origine}/auth/conferma` },
  });
  if (error) return { errore: traduciErrore(error.message) };

  // Se in Supabase la conferma email è disattivata, l'utente è già collegato.
  if (data.session) redirect("/app/profilo");
  return { messaggio: "Ti abbiamo mandato un'email: clicca il link per confermare l'account, poi accedi." };
}
