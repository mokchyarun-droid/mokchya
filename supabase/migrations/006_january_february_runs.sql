-- Allow event times and distances to be announced later.
alter table public.run_events alter column start_time drop not null;
alter table public.run_events alter column distance_meters drop not null;

insert into public.run_events
 (slug, title, description, event_date, start_time, meeting_location, distance_meters, accessibility_information, registration_status, published)
values
 ('muladhar-chakra', 'Muladhar Chakra', 'Run with awareness of yourself and nature.', '2027-01-30', null, 'Baneshwor', null, 'All levels welcome.', 'Closed', true),
 ('valentines-run', 'Valentine''s Run', 'Run with your loved one. More health, more love.', '2027-02-13', null, 'Baneshwor', null, '', 'Closed', true)
on conflict (slug) do nothing;
