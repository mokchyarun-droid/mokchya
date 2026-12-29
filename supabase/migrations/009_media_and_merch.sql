begin;
create table if not exists public.about_media (
 id uuid primary key default gen_random_uuid(),
 url text not null, media_type text not null check (media_type in ('image','video')),
 caption text not null default '', created_at timestamptz not null default now()
);
create table if not exists public.merch_products (
 id uuid primary key default gen_random_uuid(),
 name text not null, description text not null default '', image_url text not null,
 price_npr numeric(10,2) not null check (price_npr > 0),
 active boolean not null default true, created_at timestamptz not null default now()
);
create table if not exists public.merch_orders (
 id uuid primary key default gen_random_uuid(),
 product_id uuid not null references public.merch_products(id),
 product_name text not null, unit_price_npr numeric(10,2) not null,
 quantity integer not null check (quantity between 1 and 99),
 customer_name text not null, phone text not null, address text not null,
 status text not null default 'new' check (status in ('new','contacted','fulfilled','cancelled')),
 created_at timestamptz not null default now()
);
alter table public.about_media enable row level security;
alter table public.merch_products enable row level security;
alter table public.merch_orders enable row level security;
revoke all on public.about_media, public.merch_products, public.merch_orders from anon, authenticated;
grant select on public.about_media, public.merch_products to anon, authenticated;
grant all on public.about_media, public.merch_products, public.merch_orders to service_role;
create policy public_about_media on public.about_media for select to anon, authenticated using (true);
create policy public_merch_products on public.merch_products for select to anon, authenticated using (active);
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('mokchya-community-media','mokchya-community-media',true,52428800,
 array['image/png','image/jpeg','image/webp','video/mp4','video/webm'])
on conflict (id) do nothing;
notify pgrst, 'reload schema';
commit;
