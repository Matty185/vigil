-- Vigil monitoring schema

create extension if not exists "uuid-ossp";

-- Clients being monitored
create table clients (
  id               uuid primary key default uuid_generate_v4(),
  name             text not null,
  url              text not null unique,
  vercel_project_id text,
  vercel_token     text,
  github_repo      text,
  active           boolean not null default true,
  created_at       timestamptz not null default now()
);

-- Individual ping results
create table checks (
  id               uuid primary key default uuid_generate_v4(),
  client_id        uuid not null references clients(id) on delete cascade,
  checked_at       timestamptz not null default now(),
  status           text not null check (status in ('up', 'down', 'degraded')),
  response_time_ms integer,
  http_status      integer,
  error_message    text
);

create index checks_client_id_checked_at on checks(client_id, checked_at desc);

-- Downtime incidents
create table incidents (
  id               uuid primary key default uuid_generate_v4(),
  client_id        uuid not null references clients(id) on delete cascade,
  started_at       timestamptz not null default now(),
  resolved_at      timestamptz,
  diagnosis        text,
  action_taken     text,
  redeployed       boolean not null default false
);

create index incidents_client_id_started_at on incidents(client_id, started_at desc);

-- RLS: all access via service role key only
alter table clients  enable row level security;
alter table checks   enable row level security;
alter table incidents enable row level security;
