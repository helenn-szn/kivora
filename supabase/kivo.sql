-- How many times each player has made Kivo talk today (UTC). One live class uses about six. The free AI has a small daily limit, so everyone gets a fair share.
create table public.kivo_turns (
  player uuid primary key references public.profiles on delete cascade,
  day date not null,
  asked int not null
);
alter table public.kivo_turns enable row level security;
revoke all on public.kivo_turns from public, anon, authenticated;

create function public.kivo_turn() returns int language plpgsql security definer set search_path = '' as $$
declare today date := (now() at time zone 'UTC')::date; n int;
begin
  if auth.uid() is null or not exists (select 1 from public.profiles where id = auth.uid()) then raise exception 'no player'; end if;
  insert into public.kivo_turns as t values (auth.uid(), today, 1)
    on conflict (player) do update set asked = case when t.day = today then t.asked + 1 else 1 end, day = today
    returning asked into n;
  if n > 60 then raise exception 'enough'; end if;
  return 60 - n;
end $$;
revoke all on function public.kivo_turn() from public, anon;
grant execute on function public.kivo_turn() to authenticated;
