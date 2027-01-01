create table if not exists public.progress_codes (
  code       text primary key check (code ~ '^[0-9ab]{6}$'),
  created_at timestamptz not null default now()
);

create table if not exists public.progress_code_members (
  profile_id uuid primary key references public.profiles(id) on delete cascade,
  code       text not null references public.progress_codes(code) on delete cascade,
  joined_at  timestamptz not null default now()
);
create index if not exists progress_code_members_code_idx on public.progress_code_members(code);

create table if not exists public.progress_code_attempts (
  id           bigint generated always as identity primary key,
  profile_id   uuid not null references public.profiles(id) on delete cascade,
  attempted_at timestamptz not null default now()
);
create index if not exists progress_code_attempts_profile_idx on public.progress_code_attempts(profile_id, attempted_at);

alter table public.progress_codes         enable row level security;
alter table public.progress_code_members  enable row level security;
alter table public.progress_code_attempts enable row level security;
revoke all on public.progress_codes, public.progress_code_members, public.progress_code_attempts from public, anon, authenticated;

create or replace function public.code_progress(p_code text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'activities', coalesce((
      select jsonb_agg(to_jsonb(a) - 'id' - 'profile_id') from (
        select distinct on (cp.activity_id) cp.*
          from public.child_progress cp
          join public.progress_code_members m on m.profile_id = cp.profile_id
         where m.code = p_code
         order by cp.activity_id, cp.best_points desc, cp.updated_at desc
      ) a), '[]'::jsonb),
    'quizzes', coalesce((
      select jsonb_agg(to_jsonb(q) - 'id' - 'profile_id') from (
        select distinct on (qr.quiz_id) qr.*
          from public.quiz_results qr
          join public.progress_code_members m on m.profile_id = qr.profile_id
         where m.code = p_code
         order by qr.quiz_id, qr.best_points desc, qr.taken_at desc
      ) q), '[]'::jsonb),
    'avatar', (
      select p.avatar
        from public.progress_code_members m
        join public.profiles p on p.id = m.profile_id
       where m.code = p_code
       order by m.joined_at
       limit 1)
  );
$$;

create or replace function public.my_progress_code() returns text
language plpgsql volatile security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  result text;
  raw bytea;
begin
  if uid is null then
    raise exception 'not signed in';
  end if;
  select code into result from public.progress_code_members where profile_id = uid;
  while result is null loop
    raw := uuid_send(gen_random_uuid());
    select string_agg(substr('0123456789ab', get_byte(raw, i) % 12 + 1, 1), '' order by i)
      into result from generate_series(0, 5) as i;
    insert into public.progress_codes(code) values (result) on conflict do nothing;
    if not found then
      result := null;
    end if;
  end loop;
  insert into public.progress_code_members(profile_id, code) values (uid, result)
    on conflict (profile_id) do nothing;
  select code into result from public.progress_code_members where profile_id = uid;
  return result;
end $$;

create or replace function public.my_shared_progress() returns jsonb
language sql stable security definer set search_path = '' as $$
  select public.code_progress(m.code)
    from public.progress_code_members m
   where m.profile_id = auth.uid();
$$;

create or replace function public.use_progress_code(p_code text, p_join boolean) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null then
    raise exception 'not signed in';
  end if;
  if (select count(*) from public.progress_code_attempts
       where profile_id = uid and attempted_at > now() - interval '1 hour') >= 10 then
    return jsonb_build_object('status', 'limited');
  end if;
  if not exists (select 1 from public.progress_codes where code = p_code) then
    delete from public.progress_code_attempts where attempted_at < now() - interval '1 day';
    insert into public.progress_code_attempts(profile_id) values (uid);
    return jsonb_build_object('status', 'missing');
  end if;
  if p_join then
    insert into public.progress_code_members(profile_id, code) values (uid, p_code)
      on conflict (profile_id) do update set code = excluded.code, joined_at = now();
  end if;
  return public.code_progress(p_code) || jsonb_build_object('status', 'ok');
end $$;

revoke execute on function public.code_progress(text) from public, anon, authenticated;
revoke execute on function public.my_progress_code() from public, anon;
revoke execute on function public.my_shared_progress() from public, anon;
revoke execute on function public.use_progress_code(text, boolean) from public, anon;
grant execute on function public.my_progress_code() to authenticated;
grant execute on function public.my_shared_progress() to authenticated;
grant execute on function public.use_progress_code(text, boolean) to authenticated;
