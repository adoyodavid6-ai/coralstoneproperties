-- Listing photos: storage, and the five-photo rule.
-- PROPOSED. Not applied to any database. Run after 20261230_verification_records.sql.
-- Additive only: it adds two storage buckets and one check. No row is changed
-- and no policy is altered. Listings that are already active stay as they are;
-- the check applies only when a listing is about to go live.

begin;

-- Photos waiting for review: private, reached only by the server.
insert into storage.buckets (id, name, public) values ('listing-submissions', 'listing-submissions', false)
on conflict (id) do nothing;
-- Photos of published listings: public to view, written only by the server.
insert into storage.buckets (id, name, public) values ('listing-photos', 'listing-photos', true)
on conflict (id) do nothing;

create or replace function public.require_listing_photos()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.status = 'active'
     and (tg_op = 'INSERT' or old.status is distinct from 'active')
     and (jsonb_typeof(new.images) is distinct from 'array' or jsonb_array_length(new.images) < 5)
  then
    raise exception 'A listing needs at least 5 photos before it can go live.';
  end if;
  return new;
end;
$$;

drop trigger if exists properties_require_photos on public.properties;
create trigger properties_require_photos before insert or update of status, images on public.properties
  for each row execute function public.require_listing_photos();

commit;
