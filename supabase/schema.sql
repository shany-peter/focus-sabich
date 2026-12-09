-- The menu table for the site. Run this file first, then seed.sql.
-- Safe to run again: every statement checks what already exists.

-- 1. The table. One row per dish.
create table if not exists public.menu_items (
  id          bigint generated always as identity primary key,
  name        text    not null,                -- the dish name, shown on the site
  description text,                            -- one short line under the name
  price       numeric(8, 2) not null,          -- in shekels, shown as ₪32
  category    text    not null,                -- סביחים, תוספות or שתייה
  available   boolean not null default true,   -- false hides the dish from the site
  image       text,                            -- a path like /dishes/sabich-classic.webp, or empty
  sort_order  integer not null default 0       -- the order inside the category
);

-- 2. Row Level Security: with RLS on, nobody reaches a row unless a policy allows it.
alter table public.menu_items enable row level security;

-- 3. Privileges. The site reads with the publishable key, which acts as the anon role
--    (or authenticated, for a signed-in visitor). Those two may only read.
--    Some projects grant every privilege on new tables automatically and some grant none,
--    so this sets the exact list either way.
revoke all on table public.menu_items from anon, authenticated;
grant select on table public.menu_items to anon, authenticated;

-- The secret key (server-side tools only, never the site) acts as service_role.
-- It skips RLS, but it still needs table privileges to change the menu.
grant select, insert, update, delete on table public.menu_items to service_role;

-- 4. The one policy: everyone may read the menu. There are no write policies,
--    so the publishable key can never change a price.
drop policy if exists "Anyone can read the menu" on public.menu_items;
create policy "Anyone can read the menu"
  on public.menu_items
  for select
  to anon, authenticated
  using (true);
