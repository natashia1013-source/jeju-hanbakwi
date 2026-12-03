create table public.chat_usage (
    id bigint generated always as identity primary key,
    user_id uuid not null references auth.users(id) on delete cascade,
    started_at timestamptz not null default clock_timestamp(),
    personal_key boolean not null
);
create index chat_usage_user_latest on public.chat_usage (user_id, id desc);
create index chat_usage_free on public.chat_usage (user_id) where not personal_key;
alter table public.chat_usage enable row level security;
grant select, insert on public.chat_usage to service_role;
grant usage on sequence public.chat_usage_id_seq to service_role;

-- 같은 계정의 동시 요청이 무료 횟수를 넘기지 않도록 트랜잭션 안에서 잠급니다.
create function public.reserve_chat_request(p_user_id uuid, p_personal_key boolean)
returns text language plpgsql set search_path = public as $$
declare
    latest timestamptz;
begin
    perform pg_advisory_xact_lock(hashtextextended(p_user_id::text, 0));
    if not p_personal_key and (
        select count(*) from public.chat_usage where user_id = p_user_id and not personal_key
    ) >= 3 then
        return 'quota';
    end if;
    select started_at into latest from public.chat_usage where user_id = p_user_id order by id desc limit 1;
    if latest > clock_timestamp() - interval '15 seconds' then
        return 'rate';
    end if;
    insert into public.chat_usage(user_id, personal_key) values (p_user_id, p_personal_key);
    return 'ok';
end;
$$;
revoke all on function public.reserve_chat_request(uuid, boolean) from public, anon, authenticated;
grant execute on function public.reserve_chat_request(uuid, boolean) to service_role;
