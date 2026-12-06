/**
 * Struttura del piano marketing: è la stessa del programma Python (niope/schemas.py),
 * così piani creati dal sito e dal programma restano compatibili.
 */
import { z } from "zod";

export const CANALI = [
  "instagram", "facebook", "linkedin", "tiktok", "youtube", "google_business_profile",
  "email", "sms", "whatsapp", "blog_seo", "google_ads", "meta_ads", "linkedin_ads",
  "tiktok_ads", "eventi", "altro",
] as const;

const Canale = z.enum(CANALI);

export const ObiettivoSmart = z.object({
  formulazione: z.string().describe("Obiettivo riscritto in forma SMART."),
  metrica_principale: z.string(),
  valore_iniziale_stimato: z.string(),
  valore_target: z.string(),
  scadenza: z.string(),
  ipotesi: z.array(z.string()).describe("Ipotesi fatte per mancanza di dati."),
});

export const Kpi = z.object({
  nome: z.string(),
  definizione: z.string(),
  target: z.string(),
  frequenza_misura: z.string(),
  fonte_dati: z.string().describe("Da dove si legge il numero (es. GA4 via Supermetrics, Brevo)."),
});

export const StrategiaCanale = z.object({
  canale: Canale,
  ruolo_nel_funnel: z.enum(["consapevolezza", "considerazione", "conversione", "fidelizzazione"]),
  perche: z.string(),
  tattiche: z.array(z.string()),
  budget_mensile_eur: z.number(),
  frequenza: z.string().describe("Es. 3 post a settimana, 1 newsletter ogni 15 giorni."),
  app_per_eseguire: z.array(z.string()).describe("App/connettori che l'agente userà (es. Brevo, Canva)."),
});

export const Contenuto = z.object({
  settimana: z.number().int().describe("Numero della settimana dal via (1, 2, 3...)."),
  giorno: z.string().describe("Giorno della settimana, es. 'martedì'."),
  canale: Canale,
  formato: z.string().describe("Es. carosello, reel, newsletter, articolo, annuncio."),
  titolo: z.string(),
  messaggio_chiave: z.string(),
  invito_all_azione: z.string(),
  bozza_testo: z.string().describe("Bozza breve del testo pronta da rifinire."),
  brief_grafica: z.string().nullable().describe("Indicazioni per la grafica in Canva, se serve."),
});

export const Automazione = z.object({
  nome: z.string(),
  attivatore: z.string().describe("Cosa fa partire l'automazione (es. iscrizione al modulo)."),
  passi: z.array(z.string()),
  app: z.string(),
});

export const Rischio = z.object({
  rischio: z.string(),
  mitigazione: z.string(),
});

export const PianoMarketing = z.object({
  sintesi: z.string().describe("Riassunto del piano in 4-6 frasi per il titolare."),
  obiettivo: ObiettivoSmart,
  pubblico_target: z.array(z.string()).describe("Profili (buyer persona) brevi."),
  posizionamento: z.string(),
  messaggi_chiave: z.array(z.string()),
  strategia_canali: z.array(StrategiaCanale),
  kpi: z.array(Kpi),
  calendario_contenuti: z.array(Contenuto).describe("Calendario delle prime 4 settimane."),
  automazioni: z.array(Automazione),
  ciclo_ottimizzazione: z.array(z.string()).describe("Cosa controllare ogni settimana e come reagire."),
  azioni_richieste_al_titolare: z.array(z.string()).describe("Approvazioni, accessi o materiali da fornire."),
  rischi: z.array(Rischio),
});

export type PianoMarketing = z.infer<typeof PianoMarketing>;

/** Profilo azienda come salvato nel database (tabella "aziende"). */
export type ProfiloAzienda = {
  nome: string;
  settore: string;
  descrizione: string;
  prodotti_servizi: string[];
  clienti_ideali: string;
  zona_geografica: string;
  tono_di_voce: string;
  concorrenti: string[];
  budget_mensile_eur: number | null;
  canali_attivi: string[];
  sito_web: string | null;
  note: string | null;
};

export const ETICHETTE_CANALI: Record<(typeof CANALI)[number], string> = {
  instagram: "Instagram",
  facebook: "Facebook",
  linkedin: "LinkedIn",
  tiktok: "TikTok",
  youtube: "YouTube",
  google_business_profile: "Scheda Google",
  email: "Email",
  sms: "SMS",
  whatsapp: "WhatsApp",
  blog_seo: "Blog / SEO",
  google_ads: "Google Ads",
  meta_ads: "Meta Ads",
  linkedin_ads: "LinkedIn Ads",
  tiktok_ads: "TikTok Ads",
  eventi: "Eventi",
  altro: "Altro",
};
