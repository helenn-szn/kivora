-- Anyone can host a contest. Runs after contests.sql.
create function contest.new_code() returns text language sql volatile set search_path = '' as $$
  select string_agg(substr('ABCDEFGHJKMNPQRSTUVWXYZ23456789', 1 + floor(random() * 31)::int, 1), '') from generate_series(1, 6)
$$;
alter table contest.questions add column topic text not null default 'basics' check (topic in ('basics', 'storage', 'money', 'move', 'safe'));
alter table contest.contests
  add column hosted boolean not null default false, -- stays true if the host deletes their account
  add column host uuid references auth.users on delete set null,
  add column title text not null default 'Kivora surprise contest',
  add column topic text not null default 'all',
  add column code text not null unique default contest.new_code();
create index contests_host on contest.contests (host);

create or replace function contest.show(c uuid, me uuid) returns jsonb language plpgsql set search_path = '' as $$
declare e contest.entries; q contest.questions; ends timestamptz; size int;
begin
  select * into e from contest.entries where contest = c and player = me for update;
  if not found then raise exception 'not entered'; end if;
  size := array_length(e.deck, 1);
  select x.ends into ends from contest.contests x where x.id = c;
  -- Left with a question open, and its time ran out.
  if e.done is null and e.asked is not null and clock_timestamp() > e.asked + interval '8 seconds' then
    e.n := e.n + 1; e.combo := 0; e.asked := null;
  end if;
  if e.done is null and (e.n >= size or clock_timestamp() >= ends) then e.done := clock_timestamp(); e.asked := null; end if;
  if e.done is null then e.asked := coalesce(e.asked, clock_timestamp()); end if;
  update contest.entries set n = e.n, combo = e.combo, asked = e.asked, done = e.done where contest = c and player = me;
  if e.done is not null then return jsonb_build_object('done', true, 'points', e.points, 'right', e.correct); end if;
  select * into q from contest.questions where id = e.deck[e.n + 1];
  return jsonb_build_object('n', e.n, 'ask', q.ask, 'points', e.points, 'right', e.correct,
    'left', round(8 - extract(epoch from clock_timestamp() - e.asked), 2),
    'options', (select jsonb_agg(q.options[e.orders[e.n * 4 + i]] order by i) from generate_series(1, 4) i));
end $$;

create or replace function public.contest_enter(c uuid) returns jsonb language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); x contest.contests;
begin
  if me is null or not exists (select 1 from public.profiles where id = me) then raise exception 'no player'; end if;
  select * into x from contest.contests where id = c and starts <= now();
  if not found then raise exception 'no contest'; end if;
  if x.host = me then raise exception 'own contest'; end if;
  if not exists (select 1 from contest.entries where contest = c and player = me) then
    if now() > x.ends - interval '2 minutes' then raise exception 'too late'; end if;
    insert into contest.entries (contest, player, deck, orders) values (c, me,
      (select array_agg(q order by random()) from unnest(x.questions) q),
      (select array_agg(o order by k, r) from (select k, o, random() r from generate_series(1, array_length(x.questions, 1)) k, generate_series(1, 4) o) z))
    on conflict do nothing;
  end if;
  return contest.show(c, me);
end $$;

create or replace function public.contest_answer(c uuid, q int, pick int) returns jsonb language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); e contest.entries; a contest.questions; ends timestamptz; took numeric; ok boolean; late boolean; got int := 0; final boolean;
begin
  select * into e from contest.entries where contest = c and player = me for update;
  if not found or e.done is not null or e.asked is null or e.n <> q then raise exception 'not open'; end if;
  select x.ends into ends from contest.contests x where x.id = c;
  final := e.n + 1 >= array_length(e.deck, 1);
  took := extract(epoch from clock_timestamp() - e.asked);
  -- A second and a half for a slow connection. Those answers earn no speed points.
  late := pick is null or pick not between 0 and 3 or took > 9.5 or clock_timestamp() >= ends;
  ok := not late and e.orders[e.n * 4 + pick + 1] = 1;
  if ok then
    got := 100 + round(greatest(0, 8 - took) * 10)::int + e.combo * 50;
  end if;
  select * into a from contest.questions where id = e.deck[e.n + 1];
  update contest.entries set points = points + got, correct = correct + ok::int, combo = case when ok then combo + 1 else 0 end,
    n = n + 1, asked = null, done = case when final then clock_timestamp() end
    where contest = c and player = me;
  return jsonb_build_object('ok', ok, 'late', late, 'points', e.points + got, 'right', e.correct + ok::int,
    'combo', case when ok then e.combo + 1 else 0 end, 'last', final, 'why', a.why, 'source', a.source,
    'answer', array_position(e.orders[e.n * 4 + 1 : e.n * 4 + 4], 1) - 1);
end $$;

-- One contest, as this player sees it.
create function contest.item(x contest.contests, me uuid) returns jsonb language sql stable set search_path = '' as $$
  select jsonb_build_object('id', x.id, 'code', x.code, 'title', x.title, 'topic', x.topic, 'size', array_length(x.questions, 1), 'prizes', x.prizes,
    'starts', extract(epoch from x.starts) * 1000, 'ends', extract(epoch from x.ends) * 1000,
    'open', now() between x.starts and x.ends - interval '2 minutes',
    'host', case when x.hosted then coalesce((select jsonb_build_object('name', f.name, 'fish', f.fish, 'me', f.id = me) from public.profiles f where f.id = x.host), '{"name": "Someone who left", "me": false}') end,
    'players', (select count(*) from contest.entries where contest = x.id),
    'mine', (select jsonb_build_object('place', p.place, 'points', p.points, 'right', p.correct, 'done', e.done is not null)
      from contest.places(x.id) p join contest.entries e on e.contest = x.id and e.player = p.player where p.player = me))
$$;

-- Money is only a number each player's app keeps, so the app takes the prize out of the host's test wallet.
create function public.contest_host(name text, about text, size int, pot int, wait int, lasts int) returns jsonb language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); x contest.contests; label text := btrim(regexp_replace(coalesce(name, ''), '\s+', ' ', 'g')); picked int[];
begin
  if me is null or not exists (select 1 from public.profiles where id = me) then raise exception 'no player'; end if;
  if length(label) not between 3 and 40 or label ~ '[<>[:cntrl:]]' then raise exception 'bad name'; end if;
  if about not in ('all', 'basics', 'storage', 'money', 'move', 'safe') or size not in (5, 10) or pot not in (0, 10, 20, 50)
    or wait not in (0, 60, 1440) or lasts not in (15, 60, 1440) then raise exception 'bad choice'; end if;
  perform pg_advisory_xact_lock(5121, hashtext(me::text));
  if (select count(*) from contest.contests where host = me and ends > now()) >= 3 then raise exception 'three open'; end if;
  if (select count(*) from contest.contests where host = me and starts > now() - interval '1 day') >= 10 then raise exception 'enough'; end if;
  select array_agg(id) into picked from (select id from contest.questions where about = 'all' or topic = about order by random() limit size) q;
  insert into contest.contests (starts, ends, prizes, questions, hosted, host, title, topic)
    values (now() + make_interval(mins => wait), now() + make_interval(mins => wait + lasts),
      case pot when 10 then array[5,3,2] when 20 then array[10,6,4] when 50 then array[25,15,10] else '{}'::int[] end, picked, true, me, label, about)
    returning * into x;
  return contest.item(x, me);
end $$;

-- Only while nobody has entered.
create function public.contest_cancel(c uuid) returns void language plpgsql security definer set search_path = '' as $$
begin
  perform 1 from contest.contests where id = c and host = auth.uid() and ends > now() for update;
  if not found then raise exception 'not yours'; end if;
  if exists (select 1 from contest.entries where contest = c) then raise exception 'has players'; end if;
  delete from contest.contests where id = c;
end $$;

-- A contest and its scoreboard, by its code or its id. A surprise contest stays hidden until it starts.
create function public.contest_board(k text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); x contest.contests;
begin
  if me is null then raise exception 'no player'; end if;
  select * into x from contest.contests where (code = upper(btrim(k)) or id::text = k) and (hosted or starts <= now());
  if not found then return null; end if;
  return contest.item(x, me) || jsonb_build_object('now', extract(epoch from now()) * 1000,
    'rows', coalesce((select jsonb_agg(jsonb_build_object('name', f.name, 'fish', f.fish, 'points', p.points, 'me', p.player = me) order by p.place)
      from contest.places(x.id) p join public.profiles f on f.id = p.player where p.place <= 50 or p.player = me), '[]'));
end $$;

create or replace function public.contest_state() returns jsonb language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); live contest.contests; last contest.contests; today date := (now() at time zone 'UTC')::date;
begin
  if me is null then raise exception 'no player'; end if;
  perform contest.plan(today); perform contest.plan(today + 1);
  select * into live from contest.contests where starts <= now() and ends > now() and not hosted order by ends limit 1;
  select x.* into last from contest.contests x join contest.entries e on e.contest = x.id and e.player = me order by x.starts desc limit 1;
  return jsonb_build_object(
    'now', extract(epoch from now()) * 1000,
    'live', case when live.id is not null then contest.item(live, me) end,
    -- Open now, or coming up. Yours come first, then the ones closing soonest.
    'list', coalesce((select jsonb_agg(contest.item(x, me) order by (x.host = me) desc nulls last, x.starts > now(), x.ends) from (
      select * from contest.contests where ends > now() and (hosted or starts <= now()) order by (host = me) desc nulls last, starts > now(), ends limit 30) x), '[]'),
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
        where x.host = me and x.ends <= now() and x.ends > now() - interval '60 days' and left_over > 0) w), '[]'),
    -- Only Kivora's own contests count here, or friends could host each other to the top.
    'week', coalesce((select jsonb_agg(w order by w.won desc, w.wins desc, w.name) from (
      select f.name, f.fish, sum(x.prizes[p.place])::int won, count(*)::int wins, f.id = me me
      from contest.contests x cross join lateral contest.places(x.id) p join public.profiles f on f.id = p.player
      where not x.hosted and x.ends <= now() and x.ends > date_trunc('week', now() at time zone 'UTC') at time zone 'UTC' and p.place <= 3 and p.points > 0
      group by f.id order by won desc, wins desc, f.name limit 50) w), '[]'));
end $$;

revoke all on all functions in schema contest from public, anon, authenticated;
revoke all on function public.contest_host(text, text, int, int, int, int), public.contest_cancel(uuid), public.contest_board(text) from public, anon;
grant execute on function public.contest_host(text, text, int, int, int, int), public.contest_cancel(uuid), public.contest_board(text) to authenticated;
