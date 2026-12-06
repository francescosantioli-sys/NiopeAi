import { leggiAzienda } from "@/lib/dati";
import { ModuloProfilo } from "./modulo";

export default async function PaginaProfilo() {
  const azienda = await leggiAzienda();

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-2xl font-semibold">Profilo azienda</h1>
      <p className="mt-1 text-sm text-slate-500">
        Più dettagli dai, più il piano sarà su misura. Puoi modificarlo quando vuoi.
      </p>
      <ModuloProfilo azienda={azienda} primaVolta={!azienda} />
    </div>
  );
}
