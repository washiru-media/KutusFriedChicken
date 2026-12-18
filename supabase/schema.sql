-- KUTUS FRIED CHICKEN & CHIPS — Supabase setup
-- Run this in Supabase SQL Editor. Review your project URL/anon key configuration first.
-- RLS is enabled. Never use the service_role key in browser JavaScript.

create extension if not exists pgcrypto;

create table if not exists public.user_roles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('admin'))
);

create table if not exists public.menu_items (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null,
  description text not null default '',
  price numeric(10,2) not null check (price >= 0),
  image_url text,
  badge text,
  portion text,
  is_available boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  customer_phone text not null,
  fulfilment text not null check (fulfilment in ('Home delivery','Collection')),
  delivery_address text,
  notes text,
  items jsonb not null,
  subtotal numeric(10,2) not null default 0 check (subtotal >= 0),
  payment_method text not null default 'cash' check (payment_method = 'cash'),
  status text not null default 'pending' check (status in ('pending','accepted','preparing','ready','dispatched','completed','cancelled')),
  source text not null default 'website',
  created_at timestamptz not null default now()
);

alter table public.user_roles enable row level security;
alter table public.menu_items enable row level security;
alter table public.orders enable row level security;

-- An authenticated user may read only their own role record so the admin UI can verify access.
drop policy if exists "Users can read own role" on public.user_roles;
create policy "Users can read own role" on public.user_roles
for select to authenticated using (user_id = auth.uid());

-- Public visitors can read only available menu items.
drop policy if exists "Public can view available menu" on public.menu_items;
create policy "Public can view available menu" on public.menu_items
for select to anon, authenticated using (is_available = true);

-- Only designated admins can manage menu items and read all menu rows.
drop policy if exists "Admins manage menu" on public.menu_items;
create policy "Admins manage menu" on public.menu_items
for all to authenticated
using (exists (select 1 from public.user_roles r where r.user_id = auth.uid() and r.role = 'admin'))
with check (exists (select 1 from public.user_roles r where r.user_id = auth.uid() and r.role = 'admin'));

-- A public checkout may create an order record. No public read/update/delete access.
drop policy if exists "Public can submit orders" on public.orders;
create policy "Public can submit orders" on public.orders
for insert to anon, authenticated
with check (
  length(trim(customer_name)) between 1 and 100
  and length(trim(customer_phone)) between 7 and 20
  and jsonb_typeof(items) = 'array'
  and jsonb_array_length(items) between 1 and 30
  and fulfilment in ('Home delivery','Collection')
  and payment_method = 'cash'
  and subtotal >= 0
);

drop policy if exists "Admins view orders" on public.orders;
create policy "Admins view orders" on public.orders
for select to authenticated
using (exists (select 1 from public.user_roles r where r.user_id = auth.uid() and r.role = 'admin'));

drop policy if exists "Admins update orders" on public.orders;
create policy "Admins update orders" on public.orders
for update to authenticated
using (exists (select 1 from public.user_roles r where r.user_id = auth.uid() and r.role = 'admin'))
with check (exists (select 1 from public.user_roles r where r.user_id = auth.uid() and r.role = 'admin'));

drop policy if exists "Admins delete orders" on public.orders;
create policy "Admins delete orders" on public.orders
for delete to authenticated
using (exists (select 1 from public.user_roles r where r.user_id = auth.uid() and r.role = 'admin'));

-- Add your own admin user AFTER creating that user in Supabase Authentication:
-- insert into public.user_roles (user_id, role)
-- values ('REPLACE-WITH-AUTH-USER-UUID', 'admin');

-- Optional: add initial menu items using the admin dashboard after assigning your admin role.
