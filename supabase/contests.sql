-- The questions are kept only in the database, because this repo is public.
-- Everything here is out of reach of the app, which can only call the four functions at the end.
create schema contest;
revoke all on schema contest from public, anon, authenticated;

create table contest.questions (
  id int generated always as identity primary key,
  ask text not null unique,
  options text[] not null check (array_length(options, 1) = 4), -- the first is the right one
  why text not null,
  source text not null
);
create table contest.days (day date primary key);
create table contest.contests (
  id uuid primary key default gen_random_uuid(),
  starts timestamptz not null,
  ends timestamptz not null check (ends > starts),
  prizes int[] not null,
  questions int[] not null,
  dropped_by uuid references auth.users on delete set null -- set when a player started it as a test
);
create index contests_ends on contest.contests (ends);
create index contests_dropped on contest.contests (dropped_by);
create table contest.entries (
  contest uuid not null references contest.contests on delete cascade,
  player uuid not null references public.profiles on delete cascade,
  deck int[] not null,      -- the same questions for everyone, in this player's own order
  orders int[] not null,    -- how the four options were shuffled, four numbers per question
  n int not null default 0, -- the question they're on
  asked timestamptz,        -- when it was shown; empty while they read the answer
  points int not null default 0,
  correct int not null default 0,
  combo int not null default 0,
  done timestamptz,
  primary key (contest, player)
);
create index entries_player on contest.entries (player);
alter table contest.questions enable row level security;
alter table contest.days enable row level security;
alter table contest.contests enable row level security;
alter table contest.entries enable row level security;

create function contest.pick() returns int[] language sql volatile set search_path = '' as $$
  select array_agg(id) from (select id from contest.questions order by random() limit 10) q
$$;

-- One to three contests a day (UTC), at times nobody can work out in advance.
create function contest.plan(d date) returns void language plpgsql security definer set search_path = '' as $$
declare s timestamptz; pots int[] := array[10,6,4, 25,15,10, 50,30,20]; p int;
begin
  insert into contest.days values (d) on conflict do nothing;
  if not found then return; end if;
  -- One in each third of the day, so two are never open together.
  for i in 0..floor(random() * 3)::int loop
    s := (d::timestamp at time zone 'UTC') + make_interval(mins => i * 480 + floor(random() * 420)::int);
    p := floor(random() * 3)::int * 3;
    insert into contest.contests (starts, ends, prizes, questions) values (s, s + interval '1 hour', pots[p+1:p+3], contest.pick());
  end loop;
end $$;

create function contest.places(c uuid) returns table (player uuid, points int, correct int, place int) language sql stable set search_path = '' as $$
  select player, points, correct, (row_number() over (order by points desc, done nulls last, player))::int from contest.entries where contest = c
$$;

-- Shows the question they're on, and starts its clock.
create function contest.show(c uuid, me uuid) returns jsonb language plpgsql set search_path = '' as $$
declare e contest.entries; q contest.questions; ends timestamptz;
begin
  select * into e from contest.entries where contest = c and player = me for update;
  if not found then raise exception 'not entered'; end if;
  select x.ends into ends from contest.contests x where x.id = c;
  -- Left with a question open, and its time ran out.
  if e.done is null and e.asked is not null and clock_timestamp() > e.asked + interval '8 seconds' then
    e.n := e.n + 1; e.combo := 0; e.asked := null;
  end if;
  if e.done is null and (e.n >= 10 or clock_timestamp() >= ends) then e.done := clock_timestamp(); e.asked := null; end if;
  if e.done is null then e.asked := coalesce(e.asked, clock_timestamp()); end if;
  update contest.entries set n = e.n, combo = e.combo, asked = e.asked, done = e.done where contest = c and player = me;
  if e.done is not null then return jsonb_build_object('done', true, 'points', e.points, 'right', e.correct); end if;
  select * into q from contest.questions where id = e.deck[e.n + 1];
  return jsonb_build_object('n', e.n, 'ask', q.ask, 'points', e.points, 'right', e.correct,
    'left', round(8 - extract(epoch from clock_timestamp() - e.asked), 2),
    'options', (select jsonb_agg(q.options[e.orders[e.n * 4 + i]] order by i) from generate_series(1, 4) i));
end $$;

create function public.contest_enter(c uuid) returns jsonb language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); x contest.contests;
begin
  if me is null or not exists (select 1 from public.profiles where id = me) then raise exception 'no player'; end if;
  select * into x from contest.contests where id = c and starts <= now();
  if not found then raise exception 'no contest'; end if;
  if not exists (select 1 from contest.entries where contest = c and player = me) then
    if now() > x.ends - interval '2 minutes' then raise exception 'too late'; end if;
    insert into contest.entries (contest, player, deck, orders) values (c, me,
      (select array_agg(q order by random()) from unnest(x.questions) q),
      (select array_agg(o order by k, r) from (select k, o, random() r from generate_series(1, 10) k, generate_series(1, 4) o) z))
    on conflict do nothing;
  end if;
  return contest.show(c, me);
end $$;

-- pick is the option as shown, 0 to 3, or -1 when time ran out or they left the page.
create function public.contest_answer(c uuid, q int, pick int) returns jsonb language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); e contest.entries; a contest.questions; ends timestamptz; took numeric; ok boolean; late boolean; got int := 0;
begin
  select * into e from contest.entries where contest = c and player = me for update;
  if not found or e.done is not null or e.asked is null or e.n <> q then raise exception 'not open'; end if;
  select x.ends into ends from contest.contests x where x.id = c;
  took := extract(epoch from clock_timestamp() - e.asked);
  -- A second and a half for a slow connection. Those answers earn no speed points.
  late := pick is null or pick not between 0 and 3 or took > 9.5 or clock_timestamp() >= ends;
  ok := not late and e.orders[e.n * 4 + pick + 1] = 1;
  if ok then
    got := 100 + round(greatest(0, 8 - took) * 10)::int + e.combo * 50;
  end if;
  select * into a from contest.questions where id = e.deck[e.n + 1];
  update contest.entries set points = points + got, correct = correct + ok::int, combo = case when ok then combo + 1 else 0 end,
    n = n + 1, asked = null, done = case when e.n >= 9 then clock_timestamp() end
    where contest = c and player = me;
  return jsonb_build_object('ok', ok, 'late', late, 'points', e.points + got, 'right', e.correct + ok::int,
    'combo', case when ok then e.combo + 1 else 0 end, 'last', e.n >= 9, 'why', a.why, 'source', a.source,
    'answer', array_position(e.orders[e.n * 4 + 1 : e.n * 4 + 4], 1) - 1);
end $$;

-- Starts a five-minute contest by hand, for testing and demos.
create function public.contest_drop() returns void language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid();
begin
  if me is null or not exists (select 1 from public.profiles where id = me) then raise exception 'no player'; end if;
  perform pg_advisory_xact_lock(5120);
  if exists (select 1 from contest.contests where starts <= now() and ends > now()) then return; end if;
  if (select count(*) from contest.contests where dropped_by = me and starts > now() - interval '1 day') >= 10 then raise exception 'enough'; end if;
  insert into contest.contests (starts, ends, prizes, questions, dropped_by) values (now(), now() + interval '5 minutes', array[10,6,4], contest.pick(), me);
end $$;

-- What's on, how the player's last contest went, what they've won, and this week's winners.
create function public.contest_state() returns jsonb language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); live contest.contests; last contest.contests; today date := (now() at time zone 'UTC')::date;
begin
  if me is null then raise exception 'no player'; end if;
  perform contest.plan(today); perform contest.plan(today + 1);
  select * into live from contest.contests where starts <= now() and ends > now() order by ends limit 1;
  select x.* into last from contest.contests x join contest.entries e on e.contest = x.id and e.player = me order by x.starts desc limit 1;
  return jsonb_build_object(
    'now', extract(epoch from now()) * 1000,
    'live', case when live.id is not null then jsonb_build_object('id', live.id, 'ends', extract(epoch from live.ends) * 1000, 'prizes', live.prizes,
      'open', now() <= live.ends - interval '2 minutes', 'players', (select count(*) from contest.entries where contest = live.id),
      'mine', (select jsonb_build_object('place', p.place, 'done', e.done is not null) from contest.places(live.id) p join contest.entries e on e.contest = live.id and e.player = p.player where p.player = me)) end,
    'last', case when last.id is not null then jsonb_build_object('id', last.id, 'ends', extract(epoch from last.ends) * 1000, 'prizes', last.prizes,
      'mine', (select jsonb_build_object('place', place, 'points', points, 'right', correct) from contest.places(last.id) where player = me),
      'rows', (select jsonb_agg(jsonb_build_object('name', f.name, 'fish', f.fish, 'points', p.points, 'me', p.player = me) order by p.place)
        from contest.places(last.id) p join public.profiles f on f.id = p.player where p.place <= 50 or p.player = me)) end,
    'won', coalesce((select jsonb_agg(jsonb_build_object('id', x.id, 'place', p.place, 'prize', x.prizes[p.place]) order by x.ends)
      from contest.entries e join contest.contests x on x.id = e.contest cross join lateral contest.places(x.id) p
      where e.player = me and p.player = me and x.ends <= now() and x.ends > now() - interval '60 days' and p.place <= 3 and p.points > 0), '[]'),
    'week', coalesce((select jsonb_agg(w order by w.won desc, w.wins desc, w.name) from (
      select f.name, f.fish, sum(x.prizes[p.place])::int won, count(*)::int wins, f.id = me me
      from contest.contests x cross join lateral contest.places(x.id) p join public.profiles f on f.id = p.player
      where x.ends <= now() and x.ends > date_trunc('week', now() at time zone 'UTC') at time zone 'UTC' and p.place <= 3 and p.points > 0
      group by f.id order by won desc, wins desc, f.name limit 50) w), '[]'));
end $$;

revoke all on all functions in schema contest from public, anon, authenticated;
revoke all on function public.contest_enter(uuid), public.contest_answer(uuid, int, int), public.contest_drop(), public.contest_state() from public, anon;
grant execute on function public.contest_enter(uuid), public.contest_answer(uuid, int, int), public.contest_drop(), public.contest_state() to authenticated;

create or replace function contest.plan(d date) returns void language plpgsql security definer set search_path = '' as $$
declare s timestamptz; pots int[] := array[10,6,4, 25,15,10, 50,30,20]; p int; i int;
begin
  insert into contest.days values (d) on conflict do nothing;
  if not found then return; end if;
  -- One to three thirds of the day, picked at random, so two are never open together.
  for i in select x from generate_series(0, 2) x order by random() limit 1 + floor(random() * 3)::int loop
    s := (d::timestamp at time zone 'UTC') + make_interval(mins => i * 480 + floor(random() * 420)::int);
    p := floor(random() * 3)::int * 3;
    insert into contest.contests (starts, ends, prizes, questions) values (s, s + interval '1 hour', pots[p+1:p+3], contest.pick());
  end loop;
end $$;
revoke all on function contest.plan(date) from public, anon, authenticated;
