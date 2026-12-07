-- NiopeAi: struttura del database.
-- Da incollare una sola volta in Supabase > SQL Editor > New query > Run.
-- Ogni tabella ha la "Row Level Security": ogni azienda vede e modifica SOLO i propri dati.

-- ---------------------------------------------------------------------------
-- Profilo azienda (uno per ogni utente registrato)
-- ---------------------------------------------------------------------------
create table if not exists public.aziende (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users (id) on delete cascade,
  nome text not null,
  settore text not null,
  descrizione text not null,
  prodotti_servizi text[] not null default '{}',
  clienti_ideali text not null,
  zona_geografica text not null default 'Italia',
  tono_di_voce text not null default 'professionale e cordiale',
  concorrenti text[] not null default '{}',
  budget_mensile_eur numeric,
  canali_attivi text[] not null default '{}',
  sito_web text,
  note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.aziende enable row level security;

drop policy if exists "aziende: lettura propria" on public.aziende;
create policy "aziende: lettura propria" on public.aziende
  for select to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "aziende: inserimento proprio" on public.aziende;
create policy "aziende: inserimento proprio" on public.aziende
  for insert to authenticated with check ((select auth.uid()) = user_id);

drop policy if exists "aziende: modifica propria" on public.aziende;
create policy "aziende: modifica propria" on public.aziende
  for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- ---------------------------------------------------------------------------
-- Piani marketing generati dall'agente
-- ---------------------------------------------------------------------------
create table if not exists public.piani (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  obiettivo text not null,
  stato text not null default 'in_preparazione'
    check (stato in ('in_preparazione', 'pronto', 'errore')),
  contenuto jsonb,          -- il piano completo (stessa struttura del programma Python)
  errore text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists piani_user_created_idx on public.piani (user_id, created_at desc);

alter table public.piani enable row level security;

-- I clienti possono leggere, creare ed eliminare i propri piani.
-- Il contenuto del piano lo scrive solo il server (con la "secret key" di Supabase, che ignora queste regole).
drop policy if exists "piani: lettura propria" on public.piani;
create policy "piani: lettura propria" on public.piani
  for select to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "piani: inserimento proprio" on public.piani;
create policy "piani: inserimento proprio" on public.piani
  for insert to authenticated
  with check ((select auth.uid()) = user_id and stato = 'in_preparazione' and contenuto is null);

drop policy if exists "piani: eliminazione propria" on public.piani;
create policy "piani: eliminazione propria" on public.piani
  for delete to authenticated using ((select auth.uid()) = user_id);

-- ---------------------------------------------------------------------------
-- Aggiornamento automatico di updated_at
-- ---------------------------------------------------------------------------
create or replace function public.tocca_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists aziende_updated_at on public.aziende;
create trigger aziende_updated_at before update on public.aziende
  for each row execute function public.tocca_updated_at();

drop trigger if exists piani_updated_at on public.piani;
create trigger piani_updated_at before update on public.piani
  for each row execute function public.tocca_updated_at();

-- ---------------------------------------------------------------------------
-- Consulenza strategica umana (aggiunta 2026-12)
-- Prima un consulente del team NiopeAi scrive la strategia su misura,
-- poi l'agente AI la mette in pratica e il consulente può rivedere i piani.
-- Si può rieseguire tutto il file: le istruzioni qui sotto non cancellano dati.
-- ---------------------------------------------------------------------------
create table if not exists public.consulenze (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  stato text not null default 'richiesta'
    check (stato in ('richiesta', 'fissata', 'pronta', 'annullata')),
  argomento text not null,        -- su cosa vuole lavorare il cliente
  preferenze text not null,       -- giorni/orari/modalità preferiti
  telefono text,
  consulente text,                -- nome del consulente (lo scrive il team)
  data_incontro timestamptz,      -- lo scrive il team
  strategia text,                 -- la strategia su misura (la scrive il team)
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists consulenze_user_created_idx on public.consulenze (user_id, created_at desc);

alter table public.consulenze enable row level security;

-- Il cliente vede le proprie consulenze e può solo crearne di nuove.
-- Consulente, data e strategia li scrive solo il server (area consulenti, con la secret key).
drop policy if exists "consulenze: lettura propria" on public.consulenze;
create policy "consulenze: lettura propria" on public.consulenze
  for select to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "consulenze: richiesta propria" on public.consulenze;
create policy "consulenze: richiesta propria" on public.consulenze
  for insert to authenticated
  with check ((select auth.uid()) = user_id and stato = 'richiesta' and strategia is null
              and consulente is null and data_incontro is null);

drop trigger if exists consulenze_updated_at on public.consulenze;
create trigger consulenze_updated_at before update on public.consulenze
  for each row execute function public.tocca_updated_at();

-- Collegamento piano ↔ strategia e revisione del consulente.
alter table public.piani add column if not exists consulenza_id uuid references public.consulenze (id) on delete set null;
alter table public.piani add column if not exists versione_di uuid references public.piani (id) on delete set null;
alter table public.piani add column if not exists revisione_stato text not null default 'nessuna';
alter table public.piani add column if not exists revisione_nota text;
alter table public.piani add column if not exists revisione_consulente text;

alter table public.piani drop constraint if exists piani_revisione_stato_check;
alter table public.piani add constraint piani_revisione_stato_check
  check (revisione_stato in ('nessuna', 'richiesta', 'approvato', 'modifiche'));

-- Il cliente crea piani solo "puliti": la revisione la gestisce il server.
drop policy if exists "piani: inserimento proprio" on public.piani;
create policy "piani: inserimento proprio" on public.piani
  for insert to authenticated
  with check ((select auth.uid()) = user_id and stato = 'in_preparazione' and contenuto is null
              and revisione_stato = 'nessuna');
