-- Basecamp becomes two topics: 2026 on its own, and 2024 with 2025. Runs after bigger-bank.sql.
-- A contest that already exists keeps the questions it was made with.
alter table contest.questions drop constraint questions_topic_check;
update contest.questions set topic = case when source in ('https://www.sui.io/blog/sui-basecamp-2024-recap', 'https://www.sui.io/blog/basecamp-2025-dubai-stack-btcfi-ai') then 'campold' else 'camp26' end where topic = 'camp';
alter table contest.questions add constraint questions_topic_check check (topic in ('basics', 'storage', 'money', 'move', 'safe', 'camp26', 'campold', 'agents'));

-- 38 more questions on 2024 and 2025 are in basecamp-years.json, added the same way as contest-bank.json.

-- In a contest about everything, both Basecamp topics share one turn, so they don't count double. Only the first four letters are compared.
create or replace function public.contest_host(name text, about text, size int, pot int, wait int, lasts int, secs int default 8, winners int default 3) returns jsonb language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); x contest.contests; label text := btrim(regexp_replace(coalesce(name, ''), '\s+', ' ', 'g')); picked int[]; used int[];
begin
  if me is null or not exists (select 1 from public.profiles where id = me) then raise exception 'no player'; end if;
  if length(label) not between 3 and 40 or label ~ '[<>[:cntrl:]]' then raise exception 'bad name'; end if;
  if about not in ('all', 'basics', 'storage', 'money', 'move', 'safe', 'camp26', 'campold', 'agents') or size not between 5 and 20 or not (pot = 0 or pot between 5 and 500)
    or wait not between 0 and 20160 or lasts not between 15 and 10080 or secs not in (8, 12, 20) or winners not in (1, 3)
    or name is null or size is null or pot is null or wait is null or lasts is null or about is null then raise exception 'bad choice'; end if;
  perform pg_advisory_xact_lock(5121, hashtext(me::text));
  if (select count(*) from contest.contests where host = me and ends > now()) >= 3 then raise exception 'three open'; end if;
  if (select count(*) from contest.contests where host = me and starts > now() - interval '1 day') >= 10 then raise exception 'enough'; end if;
  select coalesce(array_agg(u), '{}') into used from (select questions from contest.contests where host = me order by starts desc limit 3) c, unnest(c.questions) u;
  -- New ones first, and a contest about everything takes turns between the topics.
  select array_agg(id) into picked from (
    select id from (select id, id = any(used) old, row_number() over (partition by left(topic, 4) order by id = any(used), random()) turn from contest.questions where about = 'all' or topic = about) q
    order by old, turn, random() limit size) q;
  if coalesce(array_length(picked, 1), 0) < size then raise exception 'too few'; end if;
  insert into contest.contests (starts, ends, prizes, questions, hosted, host, title, topic, secs)
    values (now() + make_interval(mins => wait), now() + make_interval(mins => wait + lasts),
      case when pot = 0 then '{}'::int[] when winners = 1 then array[pot] else array[pot - pot * 3 / 10 - pot / 5, pot * 3 / 10, pot / 5] end, picked, true, me, label, about, secs)
    returning * into x;
  return contest.item(x, me);
end $$;
