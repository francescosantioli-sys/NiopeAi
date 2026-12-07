"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** Ricarica i dati ogni 5 secondi finché il piano è in preparazione. */
export function AggiornaAutomaticamente() {
  const router = useRouter();
  useEffect(() => {
    const timer = setInterval(() => router.refresh(), 5000);
    return () => clearInterval(timer);
  }, [router]);
  return null;
}

export function BottoneStampa() {
  return (
    <button type="button" onClick={() => window.print()} className="bottone-secondario print:hidden">
      Stampa o salva in PDF
    </button>
  );
}
