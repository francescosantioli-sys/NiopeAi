import Link from "next/link";
import { emailConsulenti, richiediUtente } from "@/lib/dati";

export default async function LayoutArea({ children }: LayoutProps<"/app">) {
  const { email } = await richiediUtente();
  const consulente = !!email && emailConsulenti().includes(email.toLowerCase());

  return (
    <div className="flex flex-1 flex-col">
      <header className="border-b border-slate-200 bg-white print:hidden">
        <div className="mx-auto grid max-w-5xl grid-cols-[auto_1fr_auto] items-center gap-x-6 gap-y-3 px-6 py-4">
          <Link href="/app" className="text-lg font-bold text-indigo-600">NiopeAi</Link>
          <nav className="col-span-3 row-start-2 flex gap-5 overflow-x-auto text-sm font-medium whitespace-nowrap text-slate-600 sm:col-span-1 sm:row-start-1">
            <Link href="/app" className="hover:text-slate-900">I miei piani</Link>
            <Link href="/app/nuovo-piano" className="hover:text-slate-900">Nuovo piano</Link>
            <Link href="/app/consulenza" className="hover:text-slate-900">Consulenza strategica</Link>
            <Link href="/app/profilo" className="hover:text-slate-900">Profilo azienda</Link>
            {consulente && <Link href="/app/team" className="hover:text-slate-900">Area consulenti</Link>}
          </nav>
          <div className="col-start-3 flex items-center gap-3 text-sm text-slate-500">
            <span className="hidden md:inline">{email}</span>
            <form action="/esci" method="post">
              <button className="font-medium text-slate-600 hover:text-slate-900">Esci</button>
            </form>
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-10">{children}</main>
    </div>
  );
}
