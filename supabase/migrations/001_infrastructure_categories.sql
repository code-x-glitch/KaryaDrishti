
-- KaryaDrishti: Migration 001
-- Create the initial infrastructure category catalogue.

create table if not exists public.infrastructure_categories (
    id uuid primary key default gen_random_uuid(),
    slug text not null unique,
    name text not null,
    sort_order integer not null unique,
    is_active boolean not null default true,
    created_at timestamptz not null default now()
);

alter table public.infrastructure_categories
enable row level security;

grant select on public.infrastructure_categories to anon, authenticated;

drop policy if exists "Anyone can read active infrastructure categories"
on public.infrastructure_categories;

create policy "Anyone can read active infrastructure categories"
on public.infrastructure_categories
for select
to anon, authenticated
using (is_active = true);

insert into public.infrastructure_categories (slug, name, sort_order)
values
    ('roads-footpaths', 'Roads and footpaths', 1),
    ('streetlights', 'Streetlights', 2),
    ('water-supply-pipelines', 'Public water supply and pipelines', 3),
    ('drainage-manholes', 'Drainage systems and manholes', 4),
    ('parks-playgrounds', 'Public parks and playgrounds', 5),
    ('government-buildings', 'Government buildings', 6),
    ('public-toilets', 'Public toilets', 7),
    ('bus-stops-shelters', 'Bus stops and bus shelters', 8),
    ('bridges', 'Bridges', 9),
    ('traffic-road-safety', 'Traffic and road safety', 10),
    ('waste-management', 'Waste management', 11),
    ('public-utilities', 'Public utilities', 12),
    ('public-transport', 'Public transport', 13),
    ('community-recreation', 'Community and recreational facilities', 14),
    ('public-services', 'Public service infrastructure', 15),
    ('accessibility', 'Accessibility infrastructure', 16)
on conflict (slug) do update
set
    name = excluded.name,
    sort_order = excluded.sort_order;

-- Verify the seeded categories.
select id, slug, name, sort_order, is_active
from public.infrastructure_categories
order by sort_order;


