begin;
alter table public.run_events add column if not exists route_file_url text;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('mokchya-run-routes','mokchya-run-routes',true,5242880,
 array['image/png','image/jpeg','image/webp','application/pdf','application/gpx+xml'])
on conflict (id) do nothing;
notify pgrst, 'reload schema';
commit;
