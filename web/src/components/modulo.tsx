"use client";

import { startTransition, type ComponentProps, type FormEvent } from "react";

/**
 * Modulo che invia i dati a una server action senza svuotare i campi
 * (di serie React li azzera dopo l'invio, anche in caso di errore).
 */
export function Modulo({
  azione,
  ...props
}: Omit<ComponentProps<"form">, "action" | "onSubmit"> & { azione: (dati: FormData) => void }) {
  function invia(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const submitter = (e.nativeEvent as SubmitEvent).submitter;
    const dati = new FormData(e.currentTarget, submitter);
    startTransition(() => azione(dati));
  }
  return <form {...props} onSubmit={invia} />;
}
