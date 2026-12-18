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
  ai_secs int not null default 0,       -- 🎙️ יתרת דיאנה בשניות – נקנית בנפרד, לא קשורה לאנרגיה
  ai_trial smallint not null default 0, -- כבר קיבלו את 2 השיעורים במתנה עם דיאנה?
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
  kind text not null,                   -- 'grant' | 'expire' | 'use_learn' | 'use_play' | 'use_ai' | 'buy' | 'buy_ai' | 'grant_ai' | 'bonus' | 'refund' | 'ask' | 'remind'
                                        -- (use_ai / buy_ai / grant_ai: delta ו־secs הם שניות של דיאנה, לא אנרגיה)
  ref text,                             -- מפתח חד־פעמי (למשל u:<ילד>:<מפגש>:<מספר>) – אותה גבייה לא נרשמת פעמיים
  note text,
  created_at timestamptz not null default now()
);
-- למי שכבר הריץ את הגרסה הקודמת של הקובץ
alter table public.energy_ledger add column if not exists secs int;
alter table public.family_wallets add column if not exists week date;
alter table public.family_wallets add column if not exists ai_secs int not null default 0;
alter table public.family_wallets add column if not exists ai_trial smallint not null default 0;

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

-- 🧪 מי לחץ "לקנות" (בדיקת ביקוש, לפני שיש תשלום). רואים ב־Table Editor ← purchase_intents
create table if not exists public.purchase_intents (
  id bigserial primary key,
  family_id uuid not null references public.families(id) on delete cascade,
  user_id uuid references auth.users(id) on delete set null,
  email text,
  offer text not null,                  -- 's' / 'm' / 'l' / 'plus' / 'd5' / 'd10' / 'd20'
  kind text not null,                   -- 'energy' | 'plan' | 'diana'
  title text,
  price_ils numeric(10,2),
  created_at timestamptz not null default now()
);
create index if not exists purchase_intents_time on public.purchase_intents(created_at desc);

alter table public.family_wallets enable row level security;
alter table public.purchase_intents enable row level security;
alter table public.energy_ledger enable row level security;
alter table public.energy_purchases enable row level security;

-- קריאה בלבד להורי המשפחה. אין מדיניות כתיבה → רק השרת (service role) כותב.
drop policy if exists wallets_read on public.family_wallets;
create policy wallets_read on public.family_wallets for select using (public.is_family_member(family_id));
drop policy if exists energy_ledger_read on public.energy_ledger;
create policy energy_ledger_read on public.energy_ledger for select using (public.is_family_member(family_id));
drop policy if exists energy_purchases_read on public.energy_purchases;
create policy energy_purchases_read on public.energy_purchases for select using (public.is_family_member(family_id));
-- purchase_intents: בלי מדיניות בכלל → רק השרת כותב וקורא (ואתם – בלוח של Supabase)
