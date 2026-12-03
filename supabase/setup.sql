-- Kira: daily AI photo limit (counts only, no photos or personal data)
-- Run once in Supabase → SQL Editor.
create table if not exists public.kira_ai_usage (
  bucket text not null,
  day date not null,
  count integer not null default 0,
  primary key (bucket, day)
);
alter table public.kira_ai_usage enable row level security;

create or replace function public.kira_ai_take(p_bucket text, p_day date)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare c integer;
begin
  insert into kira_ai_usage (bucket, day, count) values (p_bucket, p_day, 1)
  on conflict (bucket, day) do update set count = kira_ai_usage.count + 1
  returning count into c;
  delete from kira_ai_usage where day < p_day - 7;
  return c;
end
$$;

revoke all on function public.kira_ai_take(text, date) from public, anon, authenticated;
grant execute on function public.kira_ai_take(text, date) to service_role;
