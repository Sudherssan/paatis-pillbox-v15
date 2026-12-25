-- Paati's Pillbox V10 migration
-- Run once in Supabase SQL Editor. Check and resolve any existing duplicate rows first.
create unique index if not exists dose_logs_medicine_scheduled_unique
  on public.dose_logs(medicine_id, scheduled_at);

-- Realtime is required for caregiver/patient dose status updates.
do $$ begin
  alter publication supabase_realtime add table public.dose_logs;
exception when duplicate_object then null;
when undefined_object then null;
end $$;
