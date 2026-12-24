-- The NFT each player wears. Players can't write here: only the "wear" function does, after checking on Sui who owns it.
create table public.pictures (
  id uuid primary key references public.profiles on delete cascade,
  nft text not null check (nft ~ '^0x[0-9a-f]{64}$'),
  owner text not null check (owner ~ '^0x[0-9a-f]{64}$'),
  name text not null check (char_length(name) <= 60),
  image text not null check (image ~ '^https://' and char_length(image) < 500),
  checked timestamptz not null default now()
);
-- One player per NFT, so two people can't both wear the same one.
create unique index pictures_nft_once on public.pictures (nft);
alter table public.pictures enable row level security;
revoke all on public.pictures from public, anon, authenticated;
grant select, insert, update, delete on public.pictures to service_role;

-- The pictures of these players, by name. One that hasn't been checked for a week isn't shown.
create function public.pictures_of(names text[]) returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_object_agg(p.name, x.image), '{}')
  from public.profiles p join public.pictures x on x.id = p.id
  where auth.uid() is not null and x.checked > now() - interval '7 days'
    and lower(p.name) in (select lower(n) from unnest(names[1:60]) n)
$$;
revoke all on function public.pictures_of(text[]) from public, anon;
grant execute on function public.pictures_of(text[]) to authenticated;
