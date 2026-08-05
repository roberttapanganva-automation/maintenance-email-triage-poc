-- Minimal production-oriented schema sketch for the proof of concept.
-- Run only after review in a test Supabase project.

create extension if not exists pgcrypto;

create table if not exists organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_at timestamptz not null default now()
);

create table if not exists maintenance_cases (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  source_system text not null default 'microsoft_365',
  provider_message_id text not null,
  sender_email text not null,
  subject text not null,
  tenant_external_id text,
  property_external_id text,
  unit_external_id text,
  category text not null,
  urgency text not null check (urgency in ('low', 'normal', 'high', 'emergency')),
  recommended_responsibility text not null
    check (recommended_responsibility in ('tenant', 'landlord', 'unclear')),
  responsibility_evidence jsonb not null default '[]'::jsonb,
  missing_information jsonb not null default '[]'::jsonb,
  evidence_score numeric(4,3) not null default 0,
  review_required boolean not null default true,
  review_reasons jsonb not null default '[]'::jsonb,
  status text not null default 'needs_review'
    check (status in ('needs_review', 'triaged', 'approved', 'rejected')),
  raw_payload jsonb not null,
  created_at timestamptz not null default now(),
  unique (organization_id, source_system, provider_message_id)
);

create table if not exists workflow_runs (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  workflow_name text not null,
  idempotency_key text not null,
  status text not null check (status in ('started', 'succeeded', 'failed')),
  error_message text,
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  unique (organization_id, idempotency_key)
);

create table if not exists dead_letters (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid references organizations(id) on delete cascade,
  workflow_name text not null,
  idempotency_key text,
  error_message text not null,
  payload jsonb not null,
  replay_status text not null default 'pending'
    check (replay_status in ('pending', 'replayed', 'ignored')),
  created_at timestamptz not null default now()
);

alter table maintenance_cases enable row level security;
alter table workflow_runs enable row level security;
alter table dead_letters enable row level security;

-- Policies are intentionally not included because the correct policy depends
-- on the client's authentication claims and service-role architecture.
