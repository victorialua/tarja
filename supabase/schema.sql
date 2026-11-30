-- Tarja — banco de dados (rode no Supabase: SQL Editor → New query → Run)

create table if not exists public.templates (
  id          text primary key,
  name        text,
  data        jsonb not null,
  updated_at  timestamptz not null default now()
);

create table if not exists public.labels (
  id          text primary key,
  name        text not null,
  tpl_id      text not null,
  data        jsonb not null,
  printed_at  timestamptz,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index if not exists labels_updated_idx on public.labels (updated_at desc);

-- Segurança: só quem fez login (o usuário da empresa) lê e grava. Visitantes sem login não veem nada.
alter table public.templates enable row level security;
alter table public.labels    enable row level security;

drop policy if exists "empresa_templates" on public.templates;
create policy "empresa_templates" on public.templates
  for all to authenticated using (true) with check (true);

drop policy if exists "empresa_labels" on public.labels;
create policy "empresa_labels" on public.labels
  for all to authenticated using (true) with check (true);
