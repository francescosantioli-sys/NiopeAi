import "server-only";
import type Anthropic from "@anthropic-ai/sdk";
import datiGrezzi from "./competenze-dati.json";

/**
 * Biblioteca di competenze specialistiche di marketing (stessa logica di niope/competenze.py).
 * Testi originali dalla raccolta open source https://github.com/coreyhaines31/marketingskills
 * (licenza MIT, Corey Haines). Il file competenze-dati.json si rigenera con `npm run competenze`.
 *
 * L'agente vede solo l'elenco e legge con uno strumento le guide utili per quell'obiettivo.
 */
type Competenza = {
  id: string;
  nome: string;
  descrizione: string;
  note_italia: string;
  testo: string;
  riferimenti: Record<string, string>;
};
type Biblioteca = { introduzione: string; competenze: Competenza[] };

const dati = datiGrezzi as unknown as Biblioteca;

/** Quante guide/riferimenti l'agente può leggere per un singolo piano (protezione dei costi). */
export const MAX_LETTURE = 10;

export const STRUMENTI: Anthropic.Beta.BetaTool[] = [
  {
    name: "leggi_competenza",
    description:
      "Legge la guida completa di una competenza di marketing dell'elenco (testo originale in inglese con le note per l'Italia).",
    input_schema: {
      type: "object",
      properties: { id: { type: "string", description: "Id della competenza, es. 'ads'." } },
      required: ["id"],
      additionalProperties: false,
    },
    strict: true,
    // Gli input arrivano in streaming; li controlla eseguiStrumento.
    eager_input_streaming: true,
  },
  {
    name: "leggi_riferimento",
    description: "Legge un file di approfondimento citato da una guida, es. references/platform-specs.md.",
    input_schema: {
      type: "object",
      properties: {
        id: { type: "string", description: "Id della competenza, es. 'ad-creative'." },
        file: { type: "string", description: "Nome del file, es. 'platform-specs.md'." },
      },
      required: ["id", "file"],
      additionalProperties: false,
    },
    strict: true,
    // Gli input arrivano in streaming; li controlla eseguiStrumento.
    eager_input_streaming: true,
  },
];

/** Testo per le istruzioni di sistema: come usare la biblioteca + elenco delle competenze. */
export function istruzioniBiblioteca(): string {
  return [
    dati.introduzione,
    "ELENCO DELLE COMPETENZE (id: a cosa serve)",
    ...dati.competenze.map((c) => `- ${c.id}: ${c.nome}. ${c.descrizione}`),
  ].join("\n");
}

function trova(id: string): Competenza {
  const c = dati.competenze.find((x) => x.id === id);
  if (!c) throw new ErroreStrumento(`Competenza '${id}' inesistente. Usa un id dell'elenco.`);
  return c;
}

/** Errore con un messaggio pensato per l'agente (gli viene restituito come risultato dello strumento). */
export class ErroreStrumento extends Error {}

/** Esegue uno strumento della biblioteca e restituisce il testo da dare all'agente. */
export function eseguiStrumento(nome: string, input: unknown): string {
  const campi = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;
  const id = String(campi.id ?? "");
  if (nome === "leggi_competenza") {
    const c = trova(id);
    const elenco = Object.keys(c.riferimenti).join(", ") || "nessuno";
    return `NOTE PER L'ITALIA: ${c.note_italia}\nFILE DI RIFERIMENTO DISPONIBILI (con leggi_riferimento): ${elenco}\n\n${c.testo}`;
  }
  if (nome === "leggi_riferimento") {
    const c = trova(id);
    const file = String(campi.file ?? "").trim().replace(/^references\//, "");
    if (!Object.hasOwn(c.riferimenti, file)) {
      const disponibili = Object.keys(c.riferimenti).join(", ") || "nessuno";
      throw new ErroreStrumento(`File '${file}' non trovato per '${id}'. Disponibili: ${disponibili}.`);
    }
    return c.riferimenti[file];
  }
  throw new ErroreStrumento(`Strumento '${nome}' sconosciuto.`);
}
