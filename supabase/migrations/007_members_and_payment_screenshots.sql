begin;

-- Deleting an event also removes its registrations.
alter table public.registrations drop constraint if exists registrations_event_id_fkey;
alter table public.registrations add constraint registrations_event_id_fkey
 foreign key (event_id) references public.run_events(id) on delete cascade;

-- Keep historical references while accepting screenshots for new registrations.
alter table public.registrations alter column payment_reference drop not null;
alter table public.registrations add column if not exists payment_screenshot_path text;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('mokchya-payment-screenshots','mokchya-payment-screenshots',false,5242880,array['image/png','image/jpeg','image/webp'])
on conflict (id) do nothing;

notify pgrst, 'reload schema';
commit;
