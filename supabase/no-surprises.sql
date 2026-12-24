-- Every contest is hosted by a player now. Runs after host.sql.
-- Kivora used to start its own at random. Those are no longer planned, shown or joinable, but prizes already won still arrive.
-- A contest and its scoreboard, by its code or its id.
create or replace function public.contest_board(k text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); x contest.contests;
begin
  if me is null then raise exception 'no player'; end if;
  select * into x from contest.contests where (code = upper(btrim(k)) or id::text = k) and hosted;
  if not found then return null; end if;
  return contest.item(x, me) || jsonb_build_object('now', extract(epoch from now()) * 1000,
    'rows', coalesce((select jsonb_agg(jsonb_build_object('name', f.name, 'fish', f.fish, 'points', p.points, 'me', p.player = me) order by p.place)
      from contest.places(x.id) p join public.profiles f on f.id = p.player where p.place <= 50 or p.player = me), '[]'));
end $$;

create or replace function public.contest_state() returns jsonb language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); last contest.contests;
begin
  if me is null then raise exception 'no player'; end if;
  select x.* into last from contest.contests x join contest.entries e on e.contest = x.id and e.player = me where x.hosted order by x.starts desc limit 1;
  return jsonb_build_object(
    'now', extract(epoch from now()) * 1000,
    'live', null, 'week', '[]'::jsonb, -- For pages opened before this change.
    -- Open now, or coming up. Yours come first, then the ones closing soonest.
    'list', coalesce((select jsonb_agg(contest.item(x, me) order by (x.host = me) desc nulls last, x.starts > now(), x.ends) from (
      select * from contest.contests where ends > now() and hosted order by (host = me) desc nulls last, starts > now(), ends limit 30) x), '[]'),
    'last', case when last.id is not null then jsonb_build_object('id', last.id, 'ends', extract(epoch from last.ends) * 1000, 'prizes', last.prizes,
      'mine', (select jsonb_build_object('place', place, 'points', points, 'right', correct) from contest.places(last.id) where player = me),
      'rows', (select jsonb_agg(jsonb_build_object('name', f.name, 'fish', f.fish, 'points', p.points, 'me', p.player = me) order by p.place)
        from contest.places(last.id) p join public.profiles f on f.id = p.player where p.place <= 50 or p.player = me)) end,
    'won', coalesce((select jsonb_agg(w order by w.ends) from (
      select x.id, p.place, x.prizes[p.place] prize, x.ends
        from contest.entries e join contest.contests x on x.id = e.contest cross join lateral contest.places(x.id) p
        where e.player = me and p.player = me and x.ends <= now() and x.ends > now() - interval '60 days' and p.points > 0 and x.prizes[p.place] > 0
      union all -- What nobody won goes back to the host. Place 0 means that.
      select x.id, 0, left_over, x.ends from contest.contests x cross join lateral (
        select (select coalesce(sum(m), 0) from unnest(x.prizes) m)::int - (select coalesce(sum(x.prizes[p.place]), 0) from contest.places(x.id) p where p.points > 0)::int left_over) r
        where x.host = me and x.ends <= now() and x.ends > now() - interval '60 days' and left_over > 0) w), '[]'));
end $$;

create or replace function contest.no_surprises() returns trigger language plpgsql set search_path = '' as $$
begin
  if not new.hosted then raise exception 'no surprise contests'; end if;
  return new;
end $$;
revoke all on function contest.no_surprises() from public, anon, authenticated;
create trigger hosted_only before insert on contest.contests for each row execute function contest.no_surprises();
revoke all on function public.contest_drop() from public, anon, authenticated;
