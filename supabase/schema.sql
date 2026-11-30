-- Tarja — banco de dados (Supabase: SQL Editor → New query → Run)
-- Cada login pertence a uma empresa; cada empresa só enxerga os próprios modelos e etiquetas.

create table if not exists public.empresas (
  id         text primary key,
  nome       text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.tarja_users (
  email      text primary key,                         -- e-mail do login (ex.: graal@tarja.app)
  empresa_id text not null references public.empresas(id) on delete cascade,
  created_at timestamptz not null default now()
);

create schema if not exists private;
grant usage on schema private to authenticated;

-- Empresa do usuário logado (nulo se o login não estiver liberado em tarja_users)
create or replace function private.tarja_empresa() returns text
language sql stable security definer set search_path = ''
as $$ select empresa_id from public.tarja_users where email = lower(coalesce(auth.jwt() ->> 'email', '')) $$;
revoke execute on function private.tarja_empresa() from public, anon;
grant execute on function private.tarja_empresa() to authenticated;

create table if not exists public.templates (
  empresa_id text not null default private.tarja_empresa() references public.empresas(id) on delete cascade,
  id         text not null,
  name       text,
  data       jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (empresa_id, id)
);

create table if not exists public.labels (
  empresa_id text not null default private.tarja_empresa() references public.empresas(id) on delete cascade,
  id         text not null,
  name       text not null,
  tpl_id     text not null,
  data       jsonb not null,
  printed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (empresa_id, id)
);
create index if not exists labels_empresa_updated_idx on public.labels (empresa_id, updated_at desc);

alter table public.empresas    enable row level security;
alter table public.tarja_users enable row level security;
alter table public.templates   enable row level security;
alter table public.labels      enable row level security;

create policy "templates_da_empresa" on public.templates for all to authenticated
  using (empresa_id = private.tarja_empresa()) with check (empresa_id = private.tarja_empresa());
create policy "labels_da_empresa" on public.labels for all to authenticated
  using (empresa_id = private.tarja_empresa()) with check (empresa_id = private.tarja_empresa());
create policy "ver_minha_empresa" on public.empresas for select to authenticated
  using (id = private.tarja_empresa());
create policy "ver_meu_usuario" on public.tarja_users for select to authenticated
  using (email = lower(coalesce(auth.jwt() ->> 'email', '')));

-- ---------------------------------------------------------------------------
-- NOVA EMPRESA / NOVO LOGIN
-- 1) Authentication → Users → Add user → e-mail "usuario@tarja.app", senha, Auto Confirm.
-- 2) Rode (trocando os valores):
--    insert into public.empresas (id, nome) values ('loja-x', 'Loja X');
--    insert into public.tarja_users (email, empresa_id) values ('lojax@tarja.app', 'loja-x');
-- Sem a linha em tarja_users o login entra, mas não vê nem grava nada.
