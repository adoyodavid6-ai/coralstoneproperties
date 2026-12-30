-- Verification records: the evidence behind every badge.
-- PROPOSED. Not applied to any database. Additive only: it creates one new
-- table and changes no existing table, row or policy.
-- Until it is applied, and a listing has a completed basic_review, the site
-- shows no listings and no badges.

begin;

create table if not exists public.verification_records (
  id                uuid primary key default gen_random_uuid(),
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  property_id       text references public.properties (id) on delete cascade,
  agent_id          text references public.agents (id) on delete cascade,
  kind              text not null check (kind in ('basic_review','listing','title','agent','agency','developer')),
  status            text not null default 'pending' check (status in ('pending','completed','failed','revoked')),
  checked_at        date,
  reviewer          text,
  evidence_ref      text,     -- private pointer to the evidence, never public
  approved_photos   integer,  -- listing checks: how many photos were approved
  title_search_ref  text,     -- title checks: the registry search reference
  notes             text,

  -- A listing check belongs to a listing, an agent check to an agent.
  constraint verification_subject check (
    (kind in ('basic_review','listing','title') and property_id is not null and agent_id is null)
    or (kind in ('agent','agency','developer') and agent_id is not null and property_id is null)
  ),
  -- No record can be completed without a date, a reviewer and evidence.
  constraint verification_completed_has_evidence check (
    status <> 'completed' or (
      checked_at is not null
      and coalesce(btrim(reviewer), '') <> ''
      and coalesce(btrim(evidence_ref), '') <> ''
    )
  ),
  constraint verification_listing_has_photo check (
    status <> 'completed' or kind <> 'listing' or coalesce(approved_photos, 0) >= 1
  ),
  constraint verification_title_has_search check (
    status <> 'completed' or kind <> 'title' or coalesce(btrim(title_search_ref), '') <> ''
  )
);

create index if not exists verification_records_property_idx on public.verification_records (property_id);
create index if not exists verification_records_agent_idx    on public.verification_records (agent_id);

drop trigger if exists verification_records_set_updated_at on public.verification_records;
create trigger verification_records_set_updated_at before update on public.verification_records
  for each row execute function public.set_updated_at();

alter table public.verification_records enable row level security;

-- Nobody can write with a public or signed-in key, so listers can't award
-- themselves a badge. Only the server (service role) can write.
revoke all on public.verification_records from anon, authenticated;

-- The public may read only which checks were completed and when.
grant select (property_id, agent_id, kind, checked_at) on public.verification_records to anon, authenticated;

drop policy if exists "verification public read completed" on public.verification_records;
create policy "verification public read completed" on public.verification_records
  for select using (status = 'completed');

commit;
