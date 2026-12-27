-- Rasbora Da Dhaba — persistent rate limiting + response cache
-- Run in your Supabase SQL editor, then set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.
-- Service role key is server-only; never expose it to the browser.

create table if not exists public.recipe_usage (
  visitor_key text primary key,
  usage_day date not null,
  generation_count integer not null default 0,
  last_request_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.recipe_cache (
  cache_key text primary key,
  recipe jsonb not null,
  created_at timestamptz not null default now()
);

create or replace function public.consume_recipe_quota(
  p_key text,
  p_day date,
  p_daily_limit integer,
  p_cooldown_seconds integer
) returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_row public.recipe_usage%rowtype;
  v_now timestamptz := now();
  v_new_count integer;
begin
  select * into v_row from public.recipe_usage where visitor_key = p_key for update;

  if not found then
    insert into public.recipe_usage (visitor_key, usage_day, generation_count, last_request_at, updated_at)
    values (p_key, p_day, 1, v_now, v_now);
    return jsonb_build_object(
      'allowed', true,
      'reason', 'ok',
      'remaining', greatest(p_daily_limit - 1, 0)
    );
  end if;

  if v_row.usage_day = p_day and v_row.generation_count >= p_daily_limit then
    return jsonb_build_object(
      'allowed', false,
      'reason', 'daily',
      'remaining', 0,
      'reset_at', to_char((p_day + 1)::timestamp, 'YYYY-MM-DD"T"HH24:MI:SS"Z"')
    );
  end if;

  if p_cooldown_seconds > 0
     and v_row.usage_day = p_day
     and extract(epoch from (v_now - v_row.last_request_at)) < p_cooldown_seconds then
    return jsonb_build_object(
      'allowed', false,
      'reason', 'cooldown',
      'remaining', greatest(p_daily_limit - v_row.generation_count, 0)
    );
  end if;

  if v_row.usage_day = p_day then
    v_new_count := v_row.generation_count + 1;
  else
    v_new_count := 1;
  end if;

  update public.recipe_usage
  set usage_day = p_day,
      generation_count = v_new_count,
      last_request_at = v_now,
      updated_at = v_now
  where visitor_key = p_key;

  return jsonb_build_object(
    'allowed', true,
    'reason', 'ok',
    'remaining', greatest(p_daily_limit - v_new_count, 0)
  );
end;
$$;

revoke all on function public.consume_recipe_quota(text, date, integer, integer) from public, anon, authenticated;
grant execute on function public.consume_recipe_quota(text, date, integer, integer) to service_role;

alter table public.recipe_usage enable row level security;
alter table public.recipe_cache enable row level security;
-- No anon/authenticated policies: only the server-side service_role accesses these tables.
