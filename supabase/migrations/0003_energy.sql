-- ⚡ אנרגיה: הארנק של המשפחה, היסטוריית השימוש והרכישות.
-- הכללים (כמה חינם, כמה עולה כל דבר) – בקוד: lib/energy.js.
-- ההורים רק *קוראים*. כל שינוי ביתרה נעשה בשרת בלבד (מפתח השירות) – כדי שאי אפשר "להטעין" מהדפדפן.
-- מריצים פעם אחת: Supabase ← SQL Editor ← מדביקים ← Run.

create table if not exists public.family_wallets (
  family_id uuid primary key references public.families(id) on delete cascade,
  free int not null default 0,          -- האנרגיה החינמית של השבוע (מתחלפת כל יום ראשון)
  paid int not null default 0,          -- אנרגיה שנקנתה / בונוסים (מתאפסת בסוף התקופה; יכולה לרדת קצת מתחת ל־0 – "מסיימים את היום")
  period date not null,                 -- תחילת התקופה החודשית הנוכחית
  anchor smallint not null default 1,   -- היום בחודש שבו פג מה שנקנה (יום ההצטרפות, עד 28)
  week date,                            -- תחילת השבוע הנוכחי (יום ראשון) – החינם מתחדש כל שבוע
  kids smallint not null default 1,
  plan text,                            -- מנוי פעיל (למשל 'plus'), או null
  version int not null default 0,       -- לעדכון בטוח כשכמה מכשירים משחקים יחד
  updated_at timestamptz not null default now()
);

create table if not exists public.energy_ledger (
  id bigserial primary key,
  family_id uuid not null references public.families(id) on delete cascade,
  child_id uuid references public.children(id) on delete set null,
  delta int not null,                   -- + טעינה/חינם/בונוס, − שימוש
  secs int,                             -- בשורות שימוש: כמה שניות פעילות
  kind text not null,                   -- 'grant' | 'expire' | 'use_learn' | 'use_play' | 'use_ai' | 'buy' | 'bonus' | 'refund' | 'ask' | 'remind'
  ref text,                             -- מפתח חד־פעמי (למשל u:<ילד>:<מפגש>:<מספר>) – אותה גבייה לא נרשמת פעמיים
  note text,
  created_at timestamptz not null default now()
);
-- למי שכבר הריץ את הגרסה הקודמת של הקובץ
alter table public.energy_ledger add column if not exists secs int;
alter table public.family_wallets add column if not exists week date;

create unique index if not exists energy_ledger_ref on public.energy_ledger(family_id, ref) where ref is not null;
create index if not exists energy_ledger_family_idx on public.energy_ledger(family_id, created_at desc);

create table if not exists public.energy_purchases (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families(id) on delete cascade,
  user_id uuid references auth.users(id) on delete set null,
  pack text not null,
  energy int not null,
  amount_ils numeric(10,2) not null,
  provider text,
  provider_ref text unique,
  status text not null default 'pending' check (status in ('pending', 'paid', 'failed', 'refunded')),
  created_at timestamptz not null default now(),
  paid_at timestamptz
);

alter table public.family_wallets enable row level security;
alter table public.energy_ledger enable row level security;
alter table public.energy_purchases enable row level security;

-- קריאה בלבד להורי המשפחה. אין מדיניות כתיבה → רק השרת (service role) כותב.
drop policy if exists wallets_read on public.family_wallets;
create policy wallets_read on public.family_wallets for select using (public.is_family_member(family_id));
drop policy if exists energy_ledger_read on public.energy_ledger;
create policy energy_ledger_read on public.energy_ledger for select using (public.is_family_member(family_id));
drop policy if exists energy_purchases_read on public.energy_purchases;
create policy energy_purchases_read on public.energy_purchases for select using (public.is_family_member(family_id));
