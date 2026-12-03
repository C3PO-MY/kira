-- Kira: iPhone step sync (step counts only, keyed by a hashed sync code)
-- Run once in Supabase → SQL Editor.
create table if not exists public.kira_steps (
  bucket text not null,
  day date not null,
  steps integer not null check (steps between 0 and 100000),
  updated_at timestamptz not null default now(),
  primary key (bucket, day)
);
alter table public.kira_steps enable row level security;
revoke all on table public.kira_steps from anon, authenticated;

create or replace function public.kira_steps_put(p_bucket text, p_day date, p_steps integer)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into kira_steps (bucket, day, steps, updated_at) values (p_bucket, p_day, p_steps, now())
  on conflict (bucket, day) do update set steps = excluded.steps, updated_at = now();
  delete from kira_steps where day < current_date - 60;
end
$$;

create or replace function public.kira_steps_get(p_bucket text, p_from date)
returns table (day date, steps integer, updated_at timestamptz)
language sql
security definer
set search_path = public
as $$
  select s.day, s.steps, s.updated_at from kira_steps s
  where s.bucket = p_bucket and s.day >= p_from order by s.day;
$$;

revoke all on function public.kira_steps_put(text, date, integer) from public, anon, authenticated;
revoke all on function public.kira_steps_get(text, date) from public, anon, authenticated;
grant execute on function public.kira_steps_put(text, date, integer) to service_role;
grant execute on function public.kira_steps_get(text, date) to service_role;
