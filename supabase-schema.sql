-- Ejecutar en el SQL Editor de Supabase (https://supabase.com/dashboard/project/jshouysznquecykcyblw/sql)

create table if not exists public.pollo_state (
  id text primary key,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.pollo_state enable row level security;

grant select, insert, update on public.pollo_state to anon, authenticated;

-- Permite leer y guardar solo el estado del local 'local-8nov'
create policy "pollo_state_select"
  on public.pollo_state for select
  to anon, authenticated
  using (id = 'local-8nov');

create policy "pollo_state_insert"
  on public.pollo_state for insert
  to anon, authenticated
  with check (id = 'local-8nov');

create policy "pollo_state_update"
  on public.pollo_state for update
  to anon, authenticated
  using (id = 'local-8nov')
  with check (id = 'local-8nov');
