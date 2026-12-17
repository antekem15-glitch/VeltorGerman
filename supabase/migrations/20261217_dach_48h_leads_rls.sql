-- Supabase Postgres Migration: public.dach_48h_leads with strict FORCE ROW LEVEL SECURITY
-- Zero PII exposure to anon / authenticated roles; writes exclusively via server-side service_role.

create table if not exists public.dach_48h_leads (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  reference_id text not null unique,
  idempotency_key text unique,
  offer_id text not null,
  variant_id text not null check (variant_id in ('A', 'B')),
  routing_queue text not null check (routing_queue in ('PRIORITY', 'STANDARD')),
  industry text not null check (industry in ('handwerk', 'dienstleistung', 'praxis_coach', 'sonstiges')),
  selected_package text not null check (selected_package in ('onepager_790', 'mehrseiten_990')),
  price_net_eur integer not null check (price_net_eur in (790, 990)),
  country text not null check (country in ('AT', 'DE', 'CH')),
  full_name text not null,
  email text not null,
  phone text not null,
  existing_website text not null default '',
  business_notes text not null default '',
  privacy_accepted boolean not null default false,
  consent_notice_version text not null,
  whatsapp_opt_in boolean not null default false,
  project_status text not null default 'new' check (project_status in ('new', 'check_scheduled', 'payment_50_received', 'preview_sent', 'site_live', 'lead_cancelled')),
  last_webhook_event_id text,
  server_consent jsonb,
  attribution jsonb not null default '{}'::jsonb
);

create index if not exists idx_dach_48h_leads_created_at on public.dach_48h_leads (created_at desc);
create index if not exists idx_dach_48h_leads_country_pkg on public.dach_48h_leads (country, selected_package);

alter table public.dach_48h_leads enable row level security;
alter table public.dach_48h_leads force row level security;

revoke all on table public.dach_48h_leads from public;
revoke all on table public.dach_48h_leads from anon;
revoke all on table public.dach_48h_leads from authenticated;
grant select, insert, update, delete on table public.dach_48h_leads to service_role;

drop policy if exists deny_anon_all on public.dach_48h_leads;
create policy deny_anon_all on public.dach_48h_leads
  as restrictive
  for all
  to anon
  using (false)
  with check (false);

drop policy if exists deny_authenticated_all on public.dach_48h_leads;
create policy deny_authenticated_all on public.dach_48h_leads
  as restrictive
  for all
  to authenticated
  using (false)
  with check (false);
