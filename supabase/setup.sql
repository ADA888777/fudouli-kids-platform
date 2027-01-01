-- ============================================================================
--  منصة فُضولي التعليمية للأطفال — ملف إعداد قاعدة البيانات
--  افتحي Supabase ← SQL Editor ← New query، والصقي هذا الملف كاملاً ثم Run.
--  ينشئ: الجداول العشرة + سياسات RLS + المشغّلات + العوالم والشارات.
--  (الدروس والأنشطة في src/data؛ لنسخها للقاعدة شغّلي supabase/content.sql)
--  آمن للتشغيل أكثر من مرة.
-- ============================================================================

-- ============================================================
-- منصة فُضولي التعليمية — مخطط قاعدة البيانات (Supabase / PostgreSQL)
-- شغّل هذا الملف في: Supabase Dashboard → SQL Editor
-- ============================================================

create extension if not exists "pgcrypto";

-- ---------- 1) الملفات الشخصية ----------
-- مرتبطة بجدول auth.users الخاص بـ Supabase Auth (حساب ولي الأمر أو الطفل)
create table if not exists public.profiles (
  id            uuid primary key references auth.users(id) on delete cascade,
  display_name  text not null default 'مستكشف',
  avatar        text not null default '🦊',
  birth_year    int,
  role          text not null default 'child' check (role in ('child', 'parent', 'teacher', 'admin')),
  total_points  int  not null default 0 check (total_points >= 0),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- ---------- 2) العوالم التعليمية ----------
create table if not exists public.learning_worlds (
  id          text primary key,                -- science | life | engineer | careers
  title       text not null,
  tagline     text not null default '',
  description text not null default '',
  emoji       text not null default '🌍',
  theme       text not null default 'science',
  sort_order  int  not null default 0
);

-- ---------- 3) الدروس / الموضوعات ----------
create table if not exists public.lessons (
  id          text primary key,                -- sci-space, life-money, job-doctor ...
  world_id    text not null references public.learning_worlds(id) on delete cascade,
  title       text not null,
  subtitle    text not null default '',
  emoji       text not null default '📘',
  intro       text not null default '',
  cards       jsonb not null default '[]'::jsonb,   -- بطاقات المحتوى
  career      jsonb,                                 -- تفاصيل المهنة (لعالم المهن فقط)
  sort_order  int not null default 0
);
create index if not exists lessons_world_idx on public.lessons(world_id);

-- ---------- 4) الأنشطة ----------
create table if not exists public.activities (
  id           text primary key,
  lesson_id    text not null references public.lessons(id) on delete cascade,
  world_id     text not null references public.learning_worlds(id) on delete cascade,
  title        text not null,
  description  text not null default '',
  instructions text not null default '',
  type         text not null check (type in
                 ('mcq','truefalse','fillblank','sort','match','order','finderror','scenario','sim')),
  difficulty   text not null default 'easy' check (difficulty in ('easy','medium','hard')),
  points       int  not null default 10 check (points >= 0),
  payload      jsonb not null default '{}'::jsonb,  -- عناصر النشاط (سلال/أزواج/خطوات/محاكاة)
  sort_order   int not null default 0
);
create index if not exists activities_lesson_idx on public.activities(lesson_id);

-- ---------- 5) الأسئلة ----------
create table if not exists public.questions (
  id            text primary key,
  activity_id   text references public.activities(id) on delete cascade,
  lesson_id     text references public.lessons(id) on delete cascade,
  scope         text not null default 'activity' check (scope in ('activity','quiz')),
  kind          text not null check (kind in ('mcq','truefalse','fillblank')),
  prompt        text not null,
  options       jsonb not null default '[]'::jsonb,
  correct_value text not null,
  explanation   text not null default '',
  points        int  not null default 5,
  sort_order    int  not null default 0,
  constraint questions_parent_ck check (activity_id is not null or lesson_id is not null)
);
create index if not exists questions_activity_idx on public.questions(activity_id);
create index if not exists questions_lesson_idx  on public.questions(lesson_id);

-- ---------- 6) تقدّم الطفل ----------
create table if not exists public.child_progress (
  id            uuid primary key default gen_random_uuid(),
  profile_id    uuid not null references public.profiles(id) on delete cascade,
  activity_id   text not null,
  lesson_id     text references public.lessons(id) on delete set null,
  world_id      text references public.learning_worlds(id) on delete set null,
  correct_count int not null default 0,
  total_count   int not null default 0,
  best_points   int not null default 0,
  attempts      int not null default 1,
  completed     boolean not null default false,
  completed_at  timestamptz,
  updated_at    timestamptz not null default now(),
  unique (profile_id, activity_id)   -- يمنع تكرار سجل النشاط لنفس الطفل
);
alter table public.child_progress drop constraint if exists child_progress_activity_id_fkey;
create index if not exists child_progress_profile_idx on public.child_progress(profile_id);

-- ---------- 7) نتائج الاختبارات ----------
create table if not exists public.quiz_results (
  id            uuid primary key default gen_random_uuid(),
  profile_id    uuid not null references public.profiles(id) on delete cascade,
  quiz_id       text not null,
  lesson_id     text references public.lessons(id) on delete set null,
  correct_count int not null default 0,
  total_count   int not null default 0,
  percent       int not null default 0 check (percent between 0 and 100),
  best_points   int not null default 0,
  attempts      int not null default 1,
  taken_at      timestamptz not null default now(),
  unique (profile_id, quiz_id)
);

-- ---------- 8) سجل النقاط ----------
-- source_key يمنع احتساب نفس الإنجاز مرتين (idempotency)
create table if not exists public.points_transactions (
  id          uuid primary key default gen_random_uuid(),
  profile_id  uuid not null references public.profiles(id) on delete cascade,
  amount      int  not null check (amount <> 0),
  reason      text not null check (reason in ('activity','quiz','badge','bonus')),
  source_key  text not null,
  created_at  timestamptz not null default now(),
  unique (profile_id, source_key)
);
create index if not exists points_profile_idx on public.points_transactions(profile_id);

-- ---------- 9) الشارات المتاحة ----------
create table if not exists public.badges (
  id          text primary key,
  title       text not null,
  description text not null default '',
  emoji       text not null default '🏅',
  rule        jsonb not null default '{}'::jsonb,  -- شرط الحصول على الشارة
  sort_order  int not null default 0
);

-- ---------- 10) شارات كل طفل ----------
create table if not exists public.child_badges (
  profile_id uuid not null references public.profiles(id) on delete cascade,
  badge_id   text not null references public.badges(id) on delete cascade,
  earned_at  timestamptz not null default now(),
  primary key (profile_id, badge_id)
);

-- ============================================================
-- أمان الصفوف (RLS): المحتوى للقراءة للجميع، وبيانات الطفل لصاحبها فقط
-- ============================================================
alter table public.profiles            enable row level security;
alter table public.learning_worlds     enable row level security;
alter table public.lessons             enable row level security;
alter table public.activities          enable row level security;
alter table public.questions           enable row level security;
alter table public.badges              enable row level security;
alter table public.child_progress      enable row level security;
alter table public.quiz_results        enable row level security;
alter table public.points_transactions enable row level security;
alter table public.child_badges        enable row level security;

-- المحتوى التعليمي: قراءة عامة
do $$
declare t text;
begin
  foreach t in array array['learning_worlds','lessons','activities','questions','badges'] loop
    execute format(
      'drop policy if exists "read_public_%1$s" on public.%1$I;
       create policy "read_public_%1$s" on public.%1$I for select using (true);', t);
  end loop;
end $$;

-- الملف الشخصي: كل مستخدم يرى ويعدّل ملفه فقط
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles for select using (auth.uid() = id);
drop policy if exists "profiles_upsert_own" on public.profiles;
create policy "profiles_upsert_own" on public.profiles for insert with check (auth.uid() = id);
drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles for update using (auth.uid() = id);

-- بيانات التقدم: لصاحبها فقط
do $$
declare t text;
begin
  foreach t in array array['child_progress','quiz_results','points_transactions','child_badges'] loop
    execute format(
      'drop policy if exists "own_select_%1$s" on public.%1$I;
       create policy "own_select_%1$s" on public.%1$I for select using (auth.uid() = profile_id);
       drop policy if exists "own_insert_%1$s" on public.%1$I;
       create policy "own_insert_%1$s" on public.%1$I for insert with check (auth.uid() = profile_id);
       drop policy if exists "own_update_%1$s" on public.%1$I;
       create policy "own_update_%1$s" on public.%1$I for update using (auth.uid() = profile_id);', t);
  end loop;
end $$;

-- ============================================================
-- تحديث مجموع النقاط تلقائياً عند إضافة معاملة نقاط
-- ============================================================
create or replace function public.apply_points() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  update public.profiles
     set total_points = greatest(0, total_points + new.amount - case when tg_op = 'UPDATE' then old.amount else 0 end),
         updated_at   = now()
   where id = new.profile_id;
  return new;
end $$;

drop trigger if exists trg_apply_points on public.points_transactions;
create trigger trg_apply_points after insert or update of amount on public.points_transactions
for each row execute function public.apply_points();

-- إنشاء ملف شخصي تلقائياً عند تسجيل مستخدم جديد
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'display_name', 'مستكشف'))
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists trg_new_user on auth.users;
create trigger trg_new_user after insert on auth.users
for each row execute function public.handle_new_user();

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


-- ============================================================================
--  العوالم الأربعة والشارات
-- ============================================================================

begin;

insert into public.learning_worlds (id, title, tagline, description, emoji, theme, sort_order) values ('science', 'مستكشف العلوم', 'جرّب ولاحظ واكتشف', 'ارحل إلى الفضاء، وغُص في أعماق البحار، وتجوّل داخل جسم الإنسان، وجرّب تجارب علمية ممتعة.', '🔭', 'science', 0) on conflict (id) do update set title = excluded.title, tagline = excluded.tagline, description = excluded.description, emoji = excluded.emoji, theme = excluded.theme, sort_order = excluded.sort_order;
insert into public.learning_worlds (id, title, tagline, description, emoji, theme, sort_order) values ('life', 'أكاديمية الحياة', 'مهارات تحتاجها كل يوم', 'تعلّم كيف تدير مصروفك وتدّخر، وكيف تبقى آمناً، وتنظّم وقتك، وتتخذ قرارات ذكية.', '🌟', 'life', 1) on conflict (id) do update set title = excluded.title, tagline = excluded.tagline, description = excluded.description, emoji = excluded.emoji, theme = excluded.theme, sort_order = excluded.sort_order;
insert into public.learning_worlds (id, title, tagline, description, emoji, theme, sort_order) values ('engineer', 'مهندس المستقبل', 'ابنِ، وصّل، وحلّ', 'ابنِ أبراجاً وجسوراً، وركّب دوائر كهربائية، ووجّه روبوتاً، وحلّ ألغازاً تحتاج تفكيراً.', '🛠️', 'build', 2) on conflict (id) do update set title = excluded.title, tagline = excluded.tagline, description = excluded.description, emoji = excluded.emoji, theme = excluded.theme, sort_order = excluded.sort_order;
insert into public.learning_worlds (id, title, tagline, description, emoji, theme, sort_order) values ('careers', 'عالم المهن', 'جرّب ١٢ مهنة بنفسك', 'عِش يوماً في حياة طبيب ومهندس ومبرمج وطيار ورائد فضاء… واكتشف المهنة التي تشبهك.', '🎒', 'jobs', 3) on conflict (id) do update set title = excluded.title, tagline = excluded.tagline, description = excluded.description, emoji = excluded.emoji, theme = excluded.theme, sort_order = excluded.sort_order;
insert into public.badges (id, title, description, emoji, sort_order) values ('first-step', 'أول خطوة', 'أكملتَ أول نشاط في المنصة.', '👣', 0) on conflict (id) do update set title = excluded.title, description = excluded.description, emoji = excluded.emoji;
insert into public.badges (id, title, description, emoji, sort_order) values ('little-explorer', 'مستكشف صغير', 'أكملتَ ٣ أنشطة في عالم مستكشف العلوم.', '🔎', 1) on conflict (id) do update set title = excluded.title, description = excluded.description, emoji = excluded.emoji;
insert into public.badges (id, title, description, emoji, sort_order) values ('future-scientist', 'عالم المستقبل', 'أكملتَ كل أنشطة عالم مستكشف العلوم.', '🧪', 2) on conflict (id) do update set title = excluded.title, description = excluded.description, emoji = excluded.emoji;
insert into public.badges (id, title, description, emoji, sort_order) values ('creative-engineer', 'مهندس مبدع', 'أكملتَ ٤ أنشطة في عالم مهندس المستقبل.', '⚙️', 3) on conflict (id) do update set title = excluded.title, description = excluded.description, emoji = excluded.emoji;
insert into public.badges (id, title, description, emoji, sort_order) values ('saving-hero', 'بطل الادخار', 'وصلتَ إلى هدف الادخار في الحصالة.', '🐷', 4) on conflict (id) do update set title = excluded.title, description = excluded.description, emoji = excluded.emoji;
insert into public.badges (id, title, description, emoji, sort_order) values ('life-ready', 'جاهز للحياة', 'أكملتَ ٥ أنشطة في أكاديمية الحياة.', '🌟', 5) on conflict (id) do update set title = excluded.title, description = excluded.description, emoji = excluded.emoji;
insert into public.badges (id, title, description, emoji, sort_order) values ('careers-expert', 'خبير المهن', 'جرّبتَ أنشطة في ٦ مهن أو أكثر.', '🎓', 6) on conflict (id) do update set title = excluded.title, description = excluded.description, emoji = excluded.emoji;
insert into public.badges (id, title, description, emoji, sort_order) values ('quiz-champion', 'بطل التحديات', 'نجحتَ في ٥ اختبارات.', '🏆', 7) on conflict (id) do update set title = excluded.title, description = excluded.description, emoji = excluded.emoji;
insert into public.badges (id, title, description, emoji, sort_order) values ('perfect-mind', 'العقل الذهبي', 'حصلتَ على الدرجة الكاملة في ٣ اختبارات.', '🥇', 8) on conflict (id) do update set title = excluded.title, description = excluded.description, emoji = excluded.emoji;
insert into public.badges (id, title, description, emoji, sort_order) values ('point-collector', 'جامع النقاط', 'جمعتَ ٣٠٠ نقطة.', '💎', 9) on conflict (id) do update set title = excluded.title, description = excluded.description, emoji = excluded.emoji;
insert into public.badges (id, title, description, emoji, sort_order) values ('grand-master', 'سيّد العوالم', 'أكملتَ نشاطاً واحداً على الأقل في كل العوالم الأربعة.', '👑', 10) on conflict (id) do update set title = excluded.title, description = excluded.description, emoji = excluded.emoji;
insert into public.badges (id, title, description, emoji, sort_order) values ('unstoppable', 'لا يتوقف', 'جمعتَ ٨٠٠ نقطة. أنت بطل حقيقي!', '🚀', 11) on conflict (id) do update set title = excluded.title, description = excluded.description, emoji = excluded.emoji;

commit;

-- ============================================================================
--  تم ✅ — ثم ضعي في .env:
--     VITE_SUPABASE_URL=...
--     VITE_SUPABASE_ANON_KEY=...
-- ============================================================================
