-- Vergaderapp Velserduin · databaseschema
-- Plak dit in de SQL-editor van je Supabase-project en voer het één keer uit.
-- Idempotent: nogmaals uitvoeren kan geen kwaad.

create table if not exists public.settings (
  id text primary key,
  version int not null default 6,
  next_meeting_date date,
  updated_at timestamptz not null default now()
);

create table if not exists public.categories (
  id text primary key,
  name text not null,
  color text not null,
  fixed text,                       -- 'opening' | 'rondvraag' | null
  position int not null default 0,  -- volgorde op de agenda (versleepbaar)
  updated_at timestamptz not null default now()
);

create table if not exists public.agendapunten (
  id text primary key,
  title text not null,
  category_id text not null,
  toelichting text,
  ingebracht_door text,
  created_at date not null,
  status text not null default 'open',   -- 'open' | 'afgehandeld'
  afgehandeld_at date,
  afgehandeld_in text,                   -- meeting id
  updated_at timestamptz not null default now()
);

create table if not exists public.acties (
  id text primary key,
  title text not null,
  category_id text not null,
  agendapunt_id text,
  meeting_id text,
  door text,
  deadline date,
  status text not null default 'open',   -- 'open' | 'in_uitvoering' | 'afgerond'
  toelichting text,
  opmerkingen jsonb not null default '[]'::jsonb,  -- [{id,date,text,meetingId?}]
  created_at date not null,
  completed_at date,
  updated_at timestamptz not null default now()
);

create table if not exists public.besluiten (
  id text primary key,
  title text not null,
  category_id text not null,
  agendapunt_id text,
  meeting_id text,
  date date not null,
  toelichting text,
  updated_at timestamptz not null default now()
);

create table if not exists public.meetings (
  id text primary key,
  title text not null,
  date date not null,
  status text not null,                  -- 'actief' | 'afgerond'
  started_at timestamptz not null,
  ended_at timestamptz,
  sections jsonb not null default '[]'::jsonb,   -- agendaonderdelen met notities en items
  step_index int not null default 0,
  updated_at timestamptz not null default now()
);

create index if not exists acties_category_idx on public.acties (category_id);
create index if not exists acties_meeting_idx on public.acties (meeting_id);
create index if not exists besluiten_meeting_idx on public.besluiten (meeting_id);
create index if not exists agendapunten_status_idx on public.agendapunten (status);

-- updated_at automatisch bijhouden
create or replace function public.touch_updated_at() returns trigger
language plpgsql as $$ begin new.updated_at = now(); return new; end $$;

do $$ declare t text; begin
  foreach t in array array['settings','categories','agendapunten','acties','besluiten','meetings'] loop
    execute format('drop trigger if exists touch_%1$s on public.%1$s', t);
    execute format('create trigger touch_%1$s before update on public.%1$s for each row execute function public.touch_updated_at()', t);
  end loop;
end $$;

-- Toegang: zonder inloggen. Iedereen met de app-link (en dus de anon key) mag lezen en schrijven.
-- Wil je later toch inloggen, verander dan 'to anon, authenticated' in 'to authenticated'.
do $$ declare t text; begin
  foreach t in array array['settings','categories','agendapunten','acties','besluiten','meetings'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists "mt-leden" on public.%I', t);
    execute format('create policy "mt-leden" on public.%I for all to anon, authenticated using (true) with check (true)', t);
  end loop;
end $$;

-- Realtime: wijzigingen van collega's direct in beeld.
-- Lukt dit niet (de publicatie is in nieuwere projecten eigendom van supabase_admin),
-- dan slaan we het over: de app werkt dan zonder live-updates, de rest blijft staan.
do $$ declare t text; begin
  foreach t in array array['settings','categories','agendapunten','acties','besluiten','meetings'] loop
    begin
      execute format('alter publication supabase_realtime add table public.%I', t);
    exception when others then
      raise notice 'realtime overgeslagen voor %: %', t, sqlerrm;
    end;
  end loop;
end $$;

-- PostgREST meteen laten weten dat de tabellen er zijn
notify pgrst, 'reload schema';
