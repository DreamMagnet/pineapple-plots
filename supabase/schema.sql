-- Pineapple Plots: run this once in Supabase > SQL Editor > New query > Run.
-- Every signed-in family member can see and edit everything. Nobody else can.
-- Turn OFF public sign-ups (Authentication > Sign In / Providers > "Allow new users to sign up")
-- and add family members yourself under Authentication > Users > Add user.

create table if not exists plots (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  village text,
  landmark text,
  lat double precision,
  lng double precision,
  owner_name text,
  owner_phone text,
  area_acres numeric,
  lease_start date,
  lease_end date,
  rent_per_year numeric,
  advance numeric,
  planting_date date,
  plant_count integer,
  kg_per_plant numeric default 1.3,
  variety text default 'Mauritius',
  notes text,
  created_at timestamptz default now()
);

-- A crop job ticked as done. job_key is made by the app, e.g. "spray-0" or "fert-0-3".
create table if not exists job_done (
  id uuid primary key default gen_random_uuid(),
  plot_id uuid not null references plots(id) on delete cascade,
  job_key text not null,
  done_on date not null default current_date,
  notes text,
  unique (plot_id, job_key)
);

create table if not exists sales (
  id uuid primary key default gen_random_uuid(),
  plot_id uuid references plots(id) on delete cascade,
  sold_on date not null default current_date,
  kg numeric,
  rate_per_kg numeric,
  amount numeric not null,
  buyer text,
  notes text
);

create table if not exists expenses (
  id uuid primary key default gen_random_uuid(),
  plot_id uuid references plots(id) on delete cascade,
  spent_on date not null default current_date,
  kind text not null,   -- rent, suckers, manure, fertilizer, chemicals, labour, transport, shade, other
  amount numeric not null,
  notes text
);

create table if not exists prices (
  id uuid primary key default gen_random_uuid(),
  priced_on date not null default current_date,
  market text default 'Vazhakulam',
  grade text default 'Green',
  rate_per_kg numeric not null
);

do $$
declare t text;
begin
  foreach t in array array['plots','job_done','sales','expenses','prices'] loop
    execute format('alter table %I enable row level security', t);
    execute format('drop policy if exists family_all on %I', t);
    execute format('create policy family_all on %I for all to authenticated using (true) with check (true)', t);
  end loop;
end $$;

-- Photo storage (land, lease agreement). Private bucket, family only.
insert into storage.buckets (id, name, public) values ('photos', 'photos', false)
on conflict (id) do nothing;

drop policy if exists family_photos on storage.objects;
create policy family_photos on storage.objects for all to authenticated
  using (bucket_id = 'photos') with check (bucket_id = 'photos');
