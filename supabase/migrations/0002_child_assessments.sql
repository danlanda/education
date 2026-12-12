-- 🧩 "התמונה של הילד": שאלון קשיי למידה שההורה ממלא (בלי שאלות על בריאות, קשב או רגש).
-- נשמר בטבלה נפרדת – לא בהגדרות של הילד – כדי שהתשובות לא יגיעו למשחק (שנטען במכשיר של הילד).
-- המשחק מקבל רק את מה שנגזר מהן (רמת קריאה, תחומים לחיזוק, אורך הפסקה) דרך children.settings.
-- כל שאלון שהושלם נשמר כשורה (היסטוריה – אפשר לראות שינוי לאורך זמן). יש לכל ילד לכל היותר טיוטה אחת.

create table if not exists public.child_assessments (
  id uuid primary key default gen_random_uuid(),
  child_id uuid not null references public.children(id) on delete cascade,
  version int not null default 2,                 -- גרסת השאלון (שאלות שמשתנות בעתיד)
  grade int,                                      -- הכיתה בזמן המילוי (0 = גן)
  status text not null default 'draft' check (status in ('draft', 'done')),
  answers jsonb not null default '{}'::jsonb,     -- התשובות: מזהה שאלה → מספר האפשרות
  result jsonb not null default '{}'::jsonb,      -- התמונה שחושבה (רמה לכל תחום, תחומים לחיזוק)
  created_by uuid default auth.uid() references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  completed_at timestamptz
);

create index if not exists child_assessments_child_idx on public.child_assessments(child_id, created_at desc);
create unique index if not exists child_assessments_one_draft on public.child_assessments(child_id) where status = 'draft';

create or replace function public.touch_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;
drop trigger if exists child_assessments_touch on public.child_assessments;
create trigger child_assessments_touch before update on public.child_assessments
  for each row execute function public.touch_updated_at();

-- רק הורים של אותה משפחה רואים ומשנים
alter table public.child_assessments enable row level security;
drop policy if exists child_assessments_rw on public.child_assessments;
create policy child_assessments_rw on public.child_assessments for all
  using (public.is_child_member(child_id)) with check (public.is_child_member(child_id));
