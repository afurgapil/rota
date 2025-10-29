create extension if not exists "pgcrypto";

create table if not exists public.demo_accounts (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  username text not null unique,
  password_hash text not null,
  expires_at timestamptz not null,
  issued_to text,
  status text not null default 'active',
  metadata jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  constraint demo_accounts_status_check check (status in ('active','inactive','expired'))
);

create index if not exists demo_accounts_expires_at_idx on public.demo_accounts (expires_at);

create table if not exists public.demo_sessions (
  id uuid primary key default gen_random_uuid(),
  account_id uuid not null references public.demo_accounts (id) on delete cascade,
  token_hash text not null unique,
  expires_at timestamptz not null,
  created_at timestamptz not null default timezone('utc', now()),
  ip_address inet,
  user_agent text
);

create index if not exists demo_sessions_account_id_idx on public.demo_sessions (account_id);
create index if not exists demo_sessions_token_hash_idx on public.demo_sessions (token_hash);
create index if not exists demo_sessions_expires_at_idx on public.demo_sessions (expires_at);

alter table public.demo_accounts enable row level security;
alter table public.demo_sessions enable row level security;

create policy "Service role can manage demo accounts" on public.demo_accounts
  for all using (auth.role() = 'service_role')
  with check (auth.role() = 'service_role');

create policy "Service role can manage demo sessions" on public.demo_sessions
  for all using (auth.role() = 'service_role')
  with check (auth.role() = 'service_role');
