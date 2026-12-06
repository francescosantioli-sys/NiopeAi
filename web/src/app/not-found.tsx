import Link from "next/link";

export default function NonTrovato() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 px-6 py-20 text-center">
      <h1 className="text-2xl font-semibold">Pagina non trovata</h1>
      <Link href="/app" className="bottone">Torna ai tuoi piani</Link>
    </main>
  );
}
