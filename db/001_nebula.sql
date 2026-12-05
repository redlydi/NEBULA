create table if not exists users (
  id text primary key,
  telegram_id text unique,
  username text,
  first_name text,
  language_code text,
  referral_code text not null unique,
  referred_by text references users (id),
  created_at timestamptz not null default now()
);

create table if not exists subscriptions (
  id text primary key,
  user_id text not null references users (id),
  plan_id text not null,
  period text not null,
  status text not null,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  traffic_limit_bytes bigint,
  traffic_used_bytes bigint not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists subscriptions_user_idx on subscriptions (user_id, status);

create table if not exists access_links (
  id text primary key,
  user_id text not null references users (id),
  token text not null unique,
  status text not null,
  created_at timestamptz not null default now(),
  revoked_at timestamptz
);

create table if not exists link_fetches (
  id text primary key,
  link_id text not null references access_links (id),
  user_agent text not null,
  fetched_at timestamptz not null default now()
);

create index if not exists link_fetches_link_idx on link_fetches (link_id, fetched_at);

create table if not exists payments (
  id text primary key,
  user_id text not null references users (id),
  provider text not null,
  external_id text,
  plan_id text not null,
  period text not null,
  amount_minor integer not null,
  currency text not null,
  promo_code text,
  extra_days integer not null default 0,
  status text not null,
  created_at timestamptz not null default now()
);

create unique index if not exists payments_external_idx
  on payments (external_id)
  where external_id is not null;

create table if not exists ledger (
  id text primary key,
  user_id text not null references users (id),
  source_user_id text references users (id),
  days integer not null,
  note text not null,
  created_at timestamptz not null default now()
);

create table if not exists promo_codes (
  code text primary key,
  percent integer not null default 0,
  extra_days integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists events (
  id text primary key,
  level text not null,
  kind text not null,
  message text not null,
  created_at timestamptz not null default now()
);
