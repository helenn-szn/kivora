-- The flyer for a contest: which of our designs, or the host's own picture. Runs after host.sql.
create table public.flyers (
  contest uuid primary key references contest.contests on delete cascade,
  look text not null check (look in ('kivo', 'trophy', 'coins', 'topic')),
  image text check (char_length(image) <= 340000 and image ~ '^data:image/(webp|jpeg);base64,[A-Za-z0-9+/]+=*$')
);
alter table public.flyers enable row level security;
revoke all on public.flyers from public, anon, authenticated;

-- Only the host, and only until it closes.
create function public.flyer_set(c uuid, look text, image text) returns void language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from contest.contests x where x.id = c and x.host = auth.uid() and x.ends > now()) then raise exception 'not yours'; end if;
  insert into public.flyers (contest, look, image) values (c, flyer_set.look, flyer_set.image)
    on conflict (contest) do update set look = excluded.look, image = excluded.image;
end $$;

create function public.flyer_of(c uuid) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('look', f.look, 'image', f.image) from public.flyers f where f.contest = c and auth.uid() is not null
$$;
revoke all on function public.flyer_set(uuid, text, text), public.flyer_of(uuid) from public, anon;
grant execute on function public.flyer_set(uuid, text, text), public.flyer_of(uuid) to authenticated;
