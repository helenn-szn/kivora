-- Which account each Sui wallet opens, and the one-time messages wallets sign to log in.
-- Only the wallet-login function can touch these.
create table public.wallets (
  address text primary key check (address ~ '^0x[0-9a-f]{64}$'),
  player uuid not null unique references auth.users on delete cascade
);
create table public.wallet_codes (
  code text primary key,
  address text not null,
  message text not null,
  made timestamptz not null default now()
);
create index wallet_codes_made on public.wallet_codes (made);
alter table public.wallets enable row level security;
alter table public.wallet_codes enable row level security;
revoke all on public.wallets, public.wallet_codes from public, anon, authenticated;
grant select, insert, delete on public.wallets, public.wallet_codes to service_role;
