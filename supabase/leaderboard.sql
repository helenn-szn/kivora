-- The 50 players with the most XP, and the player's own place. XP is counted by the app, so it's for pride and never for prizes.
create function public.leaders() returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'no player'; end if;
  return (
    with scores as (
      select p.id, p.name, p.fish, case when jsonb_typeof(s.data->'xp') = 'number' then least(greatest((s.data->>'xp')::numeric, 0), 1000000)::int else 0 end xp
      from public.profiles p join public.saves s on s.id = p.id
    ), places as (
      select *, row_number() over (order by xp desc, name) place from scores where xp > 0
    )
    select coalesce(jsonb_agg(jsonb_build_object('place', place, 'name', name, 'fish', fish, 'points', xp, 'me', id = auth.uid()) order by place), '[]')
    from places where place <= 50 or id = auth.uid()
  );
end $$;
revoke all on function public.leaders() from public, anon;
grant execute on function public.leaders() to authenticated;
