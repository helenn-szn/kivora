-- More to choose from when hosting: how long each question lasts, any start in the next two weeks, any prize, and who wins it.
-- Runs after no-surprises.sql. An app from before this still works, because the two new choices have a default.
alter table contest.contests add column secs int not null default 8 check (secs in (8, 12, 20));

create or replace function contest.show(c uuid, me uuid) returns jsonb language plpgsql set search_path = '' as $$
declare e contest.entries; q contest.questions; ends timestamptz; size int; secs int;
begin
  select * into e from contest.entries where contest = c and player = me for update;
  if not found then raise exception 'not entered'; end if;
  size := array_length(e.deck, 1);
  select x.ends, x.secs into ends, secs from contest.contests x where x.id = c;
  -- Left with a question open, and its time ran out.
  if e.done is null and e.asked is not null and clock_timestamp() > e.asked + make_interval(secs => secs) then
    e.n := e.n + 1; e.combo := 0; e.asked := null;
  end if;
  if e.done is null and (e.n >= size or clock_timestamp() >= ends) then e.done := clock_timestamp(); e.asked := null; end if;
  if e.done is null then e.asked := coalesce(e.asked, clock_timestamp()); end if;
  update contest.entries set n = e.n, combo = e.combo, asked = e.asked, done = e.done where contest = c and player = me;
  if e.done is not null then return jsonb_build_object('done', true, 'points', e.points, 'right', e.correct); end if;
  select * into q from contest.questions where id = e.deck[e.n + 1];
  return jsonb_build_object('n', e.n, 'ask', q.ask, 'points', e.points, 'right', e.correct,
    'left', round(secs - extract(epoch from clock_timestamp() - e.asked), 2),
    'options', (select jsonb_agg(q.options[e.orders[e.n * 4 + i]] order by i) from generate_series(1, 4) i));
end $$;

create or replace function public.contest_answer(c uuid, q int, pick int) returns jsonb language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); e contest.entries; a contest.questions; ends timestamptz; secs int; took numeric; ok boolean; late boolean; got int := 0; final boolean;
begin
  select * into e from contest.entries where contest = c and player = me for update;
  if not found or e.done is not null or e.asked is null or e.n <> q then raise exception 'not open'; end if;
  select x.ends, x.secs into ends, secs from contest.contests x where x.id = c;
  final := e.n + 1 >= array_length(e.deck, 1);
  took := extract(epoch from clock_timestamp() - e.asked);
  -- A second and a half for a slow connection. Those answers earn no speed points.
  late := pick is null or pick not between 0 and 3 or took > secs + 1.5 or clock_timestamp() >= ends;
  ok := not late and e.orders[e.n * 4 + pick + 1] = 1;
  if ok then
    got := 100 + round(greatest(0, secs - took) / secs * 80)::int + e.combo * 50;
  end if;
  select * into a from contest.questions where id = e.deck[e.n + 1];
  update contest.entries set points = points + got, correct = correct + ok::int, combo = case when ok then combo + 1 else 0 end,
    n = n + 1, asked = null, done = case when final then clock_timestamp() end
    where contest = c and player = me;
  return jsonb_build_object('ok', ok, 'late', late, 'points', e.points + got, 'right', e.correct + ok::int,
    'combo', case when ok then e.combo + 1 else 0 end, 'last', final, 'why', a.why, 'source', a.source,
    'answer', array_position(e.orders[e.n * 4 + 1 : e.n * 4 + 4], 1) - 1);
end $$;

create or replace function contest.item(x contest.contests, me uuid) returns jsonb language sql stable set search_path = '' as $$
  select jsonb_build_object('id', x.id, 'code', x.code, 'title', x.title, 'topic', x.topic, 'size', array_length(x.questions, 1), 'secs', x.secs, 'prizes', x.prizes,
    'starts', extract(epoch from x.starts) * 1000, 'ends', extract(epoch from x.ends) * 1000,
    'open', now() between x.starts and x.ends - interval '2 minutes',
    'host', case when x.hosted then coalesce((select jsonb_build_object('name', f.name, 'fish', f.fish, 'me', f.id = me) from public.profiles f where f.id = x.host), '{"name": "Someone who left", "me": false}') end,
    'players', (select count(*) from contest.entries where contest = x.id),
    'mine', (select jsonb_build_object('place', p.place, 'points', p.points, 'right', p.correct, 'done', e.done is not null)
      from contest.places(x.id) p join contest.entries e on e.contest = x.id and e.player = p.player where p.player = me))
$$;

-- Money is only a number each player's app keeps, so the app takes the prize out of the host's test wallet.
drop function public.contest_host(text, text, int, int, int, int);
create or replace function public.contest_host(name text, about text, size int, pot int, wait int, lasts int, secs int default 8, winners int default 3) returns jsonb language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); x contest.contests; label text := btrim(regexp_replace(coalesce(name, ''), '\s+', ' ', 'g')); picked int[];
begin
  if me is null or not exists (select 1 from public.profiles where id = me) then raise exception 'no player'; end if;
  if length(label) not between 3 and 40 or label ~ '[<>[:cntrl:]]' then raise exception 'bad name'; end if;
  if about not in ('all', 'basics', 'storage', 'money', 'move', 'safe') or size not between 5 and 20 or not (pot = 0 or pot between 5 and 500)
    or wait not between 0 and 20160 or lasts not between 15 and 10080 or secs not in (8, 12, 20) or winners not in (1, 3)
    or name is null or size is null or pot is null or wait is null or lasts is null or about is null then raise exception 'bad choice'; end if;
  perform pg_advisory_xact_lock(5121, hashtext(me::text));
  if (select count(*) from contest.contests where host = me and ends > now()) >= 3 then raise exception 'three open'; end if;
  if (select count(*) from contest.contests where host = me and starts > now() - interval '1 day') >= 10 then raise exception 'enough'; end if;
  select array_agg(id) into picked from (select id from contest.questions where about = 'all' or topic = about order by random() limit size) q;
  if coalesce(array_length(picked, 1), 0) < size then raise exception 'too few'; end if;
  insert into contest.contests (starts, ends, prizes, questions, hosted, host, title, topic, secs)
    values (now() + make_interval(mins => wait), now() + make_interval(mins => wait + lasts),
      case when pot = 0 then '{}'::int[] when winners = 1 then array[pot] else array[pot - pot * 3 / 10 - pot / 5, pot * 3 / 10, pot / 5] end, picked, true, me, label, about, secs)
    returning * into x;
  return contest.item(x, me);
end $$;

revoke all on all functions in schema contest from public, anon, authenticated;
revoke all on function public.contest_host(text, text, int, int, int, int, int, int) from public, anon;
grant execute on function public.contest_host(text, text, int, int, int, int, int, int) to authenticated;
