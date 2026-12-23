create table public.profiles (
  id uuid primary key default auth.uid() references auth.users on delete cascade,
  name text not null check (name = btrim(name) and char_length(name) between 1 and 14),
  fish jsonb not null check (octet_length(fish::text) < 200),
  created_at timestamptz not null default now()
);
create unique index profiles_name_once on public.profiles (lower(name));

create table public.saves (
  id uuid primary key default auth.uid() references auth.users on delete cascade,
  data jsonb not null check (octet_length(data::text) < 100000)
);

alter table public.profiles enable row level security;
alter table public.saves enable row level security;
revoke all on public.profiles, public.saves from anon, authenticated;
grant select, insert, update on public.profiles, public.saves to authenticated;

create policy "read own profile" on public.profiles for select to authenticated using ((select auth.uid()) = id);
create policy "add own profile" on public.profiles for insert to authenticated with check ((select auth.uid()) = id);
create policy "change own profile" on public.profiles for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);
create policy "read own save" on public.saves for select to authenticated using ((select auth.uid()) = id);
create policy "add own save" on public.saves for insert to authenticated with check ((select auth.uid()) = id);
create policy "change own save" on public.saves for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

-- Which of these names belong to another player. Used while someone picks theirs.
create function public.names_taken(names text[]) returns text[] language sql stable security definer set search_path = '' as $$
  select coalesce(array_agg(n), '{}') from unnest(names[1:8]) n
  where auth.uid() is not null and exists (select 1 from public.profiles p where lower(p.name) = lower(btrim(n)) and p.id <> auth.uid())
$$;
revoke all on function public.names_taken(text[]) from public, anon;
grant execute on function public.names_taken(text[]) to authenticated;
