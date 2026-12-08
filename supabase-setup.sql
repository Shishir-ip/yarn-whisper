-- Yarn Whisper — Supabase setup. Run this whole file in Supabase SQL Editor (one time).
create extension if not exists pgcrypto;

create table if not exists products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null,
  description text default '',
  price numeric not null default 0,
  discount_percent int not null default 0,
  images jsonb not null default '[]',
  variants jsonb not null default '[]',
  category text default 'Other',
  stock int,
  material text default '',
  size text default '',
  care text default '',
  active boolean not null default true,
  featured boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists banners (
  id uuid primary key default gen_random_uuid(),
  title text default '',
  subtitle text default '',
  image_url text not null,
  link text default '/shop',
  active boolean not null default true,
  sort_order int not null default 0,
  starts_at timestamptz,
  ends_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists campaigns (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null,
  description text default '',
  banner_image text default '',
  product_ids jsonb not null default '[]',
  active boolean not null default true,
  starts_at timestamptz,
  ends_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists orders (
  id uuid primary key default gen_random_uuid(),
  order_number text unique not null,
  customer_name text not null,
  phone text not null,
  address text not null,
  note text default '',
  items jsonb not null default '[]',
  subtotal numeric not null default 0,
  savings numeric not null default 0,
  coupon_code text default '',
  coupon_discount numeric not null default 0,
  total numeric not null default 0,
  status text not null default 'pending',
  delivery_note text default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists custom_requests (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null,
  phone text not null,
  description text not null,
  photo_url text default '',
  budget text default '',
  status text not null default 'new',
  admin_note text default ''
);

create table if not exists coupons (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  percent_off int not null default 10,
  min_order numeric not null default 0,
  usage_limit int,
  used_count int not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists settings (
  key text primary key,
  value jsonb
);

-- API access: service role (server) gets full access; RLS keeps anon/authenticated out.
grant usage on schema public to service_role, anon, authenticated;
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;
alter default privileges in schema public grant all on tables to service_role;
alter default privileges in schema public grant all on sequences to service_role;

-- Lock everything down: only the server (service role key) can touch data.
alter table products enable row level security;
alter table banners enable row level security;
alter table campaigns enable row level security;
alter table orders enable row level security;
alter table coupons enable row level security;
alter table settings enable row level security;
alter table custom_requests enable row level security;

-- Public bucket for product photos uploaded from the admin panel.
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

drop policy if exists "public read product images" on storage.objects;
create policy "public read product images" on storage.objects
  for select using (bucket_id = 'product-images');

-- Default site settings (editable later from Admin → Settings).
insert into settings (key, value) values
  ('announcement', '"Free delivery on orders over ৳2000 — handmade with love 🧶"'),
  ('facebook_url', '"https://www.facebook.com/share/1AMDhES7zD/"'),
  ('instagram_url', '""'),
  ('whatsapp', '""'),
  ('contact_email', '""'),
  ('hero_title', '"Bespoke Crochet Artistry"'),
  ('hero_subtitle', '"Handmade flowers, clips, keychains and keepsakes — crocheted stitch by stitch, just for you."'),
  ('delivery_note', '"Delivery all over Bangladesh. Charges confirmed when we contact you."'),
  ('testimonials', '[]'),
  ('telegram_url', '""'),
  ('other_label', '""'),
  ('other_url', '""'),
  ('contact_hours', '"We usually reply within a few hours, every day 10am–10pm (BST)."')
on conflict (key) do nothing;