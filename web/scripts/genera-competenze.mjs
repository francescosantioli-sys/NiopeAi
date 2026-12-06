// Copia la biblioteca di competenze di marketing (cartella ../competenze) dentro il sito, in un unico file JSON.
// Va rilanciato solo quando si aggiornano le competenze:  npm run competenze
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const qui = dirname(fileURLToPath(import.meta.url));
const sorgente = join(qui, "..", "..", "competenze");
const destinazione = join(qui, "..", "src", "lib", "competenze-dati.json");

const catalogo = JSON.parse(readFileSync(join(sorgente, "catalogo.json"), "utf8"));
const dati = {
  ...catalogo,
  competenze: catalogo.competenze.map((c) => {
    const cartella = join(sorgente, "originali", c.id);
    const cartellaRif = join(cartella, "references");
    const riferimenti = existsSync(cartellaRif)
      ? Object.fromEntries(
          readdirSync(cartellaRif)
            .filter((f) => f.endsWith(".md"))
            .sort()
            .map((f) => [f, readFileSync(join(cartellaRif, f), "utf8")]),
        )
      : {};
    return { ...c, testo: readFileSync(join(cartella, "SKILL.md"), "utf8"), riferimenti };
  }),
};

writeFileSync(destinazione, JSON.stringify(dati, null, 2) + "\n");
console.log(`Scritte ${dati.competenze.length} competenze in ${destinazione}`);
