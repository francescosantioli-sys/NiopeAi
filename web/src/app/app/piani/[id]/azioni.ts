"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { richiediUtente } from "@/lib/dati";

export async function eliminaPiano(form: FormData) {
  const id = String(form.get("id") ?? "");
  const { supabase, userId } = await richiediUtente();
  await supabase.from("piani").delete().eq("id", id).eq("user_id", userId);
  revalidatePath("/app");
  redirect("/app");
}
