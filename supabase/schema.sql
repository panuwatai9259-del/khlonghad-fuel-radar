create table if not exists public.stations (
  id bigint generated always as identity primary key,
  name text not null,
  brand text not null,
  district text not null,
  province text not null default 'สระแก้ว',
  address text not null,
  lat double precision not null,
  lng double precision not null,
  distance_km numeric not null default 0,
  diesel_status text not null default 'available',
  gas95_status text not null default 'available',
  gas91_status text not null default 'available',
  e20_status text not null default 'available',
  report_count integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint stations_diesel_status_check check (diesel_status in ('available','low','out')),
  constraint stations_gas95_status_check check (gas95_status in ('available','low','out')),
  constraint stations_gas91_status_check check (gas91_status in ('available','low','out')),
  constraint stations_e20_status_check check (e20_status in ('available','low','out'))
);

create table if not exists public.fuel_reports (
  id bigint generated always as identity primary key,
  station_id bigint not null references public.stations(id) on delete cascade,
  fuel_type text not null,
  status text not null,
  reporter_name text,
  created_at timestamptz not null default now(),
  constraint fuel_reports_fuel_type_check check (fuel_type in ('diesel','gas95','gas91','e20')),
  constraint fuel_reports_status_check check (status in ('available','low','out'))
);

create index if not exists idx_fuel_reports_station_id on public.fuel_reports(station_id);
create index if not exists idx_fuel_reports_created_at on public.fuel_reports(created_at desc);

alter table public.stations enable row level security;
alter table public.fuel_reports enable row level security;

create policy "public can read stations" on public.stations for select using (true);
create policy "public can read reports" on public.fuel_reports for select using (true);
create policy "public can insert reports" on public.fuel_reports for insert with check (true);
