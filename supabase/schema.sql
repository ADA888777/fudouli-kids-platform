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
