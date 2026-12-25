-- Paati's Pillbox Supabase schema
-- Run in Supabase SQL Editor before using authenticated backend routes.
-- All access is scoped to the signed-in user; never disable RLS for these tables.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  role text not null default 'patient' check (role in ('caregiver', 'patient')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.patients (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  user_id uuid unique references public.profiles(id) on delete set null,
  name text not null,
  age integer check (age is null or (age >= 0 and age <= 130)),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.medicines (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid not null references public.patients(id) on delete cascade,
  name text not null,
  dosage text not null,
  frequency text not null,
  time text not null,
  instructions text,
  start_date date,
  end_date date,
  created_at timestamptz not null default now()
);

create table if not exists public.dose_logs (
  id uuid primary key default gen_random_uuid(),
  medicine_id uuid not null references public.medicines(id) on delete cascade,
  scheduled_at timestamptz not null,
  status text not null default 'pending' check (status in ('pending', 'taken', 'missed', 'late', 'skipped')),
  taken_at timestamptz,
  confirmed_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists patients_owner_id_idx on public.patients(owner_id);
create index if not exists patients_user_id_idx on public.patients(user_id);
create index if not exists medicines_patient_id_idx on public.medicines(patient_id);
create index if not exists dose_logs_medicine_scheduled_idx on public.dose_logs(medicine_id, scheduled_at desc);

-- Automatically create a least-privilege patient profile for every self-signup.
-- Caregiver roles are assigned only by the trusted create-caregiver admin script.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, full_name, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    'patient'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute procedure public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.patients enable row level security;
alter table public.medicines enable row level security;
alter table public.dose_logs enable row level security;

drop policy if exists "profile_select_self" on public.profiles;
create policy "profile_select_self" on public.profiles for select to authenticated using (id = auth.uid());
drop policy if exists "profile_update_self" on public.profiles;
create policy "profile_update_self" on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
-- Role is provisioned only by trusted server-side admin tooling, never by signup metadata or a user update.
create or replace function public.prevent_profile_role_escalation()
returns trigger language plpgsql security invoker set search_path = '' as $$
begin
  if new.role is distinct from old.role and coalesce(current_setting('role', true), '') <> 'service_role' then
    raise exception 'Profile role can only be changed by an administrator';
  end if;
  return new;
end;
$$;
drop trigger if exists profile_role_guard on public.profiles;
create trigger profile_role_guard before update on public.profiles
for each row execute function public.prevent_profile_role_escalation();

drop policy if exists "patients_select_linked" on public.patients;
create policy "patients_select_linked" on public.patients for select to authenticated using (owner_id = auth.uid() or user_id = auth.uid());
drop policy if exists "patients_insert_owner" on public.patients;
create policy "patients_insert_owner" on public.patients for insert to authenticated with check (owner_id = auth.uid() and exists (select 1 from public.profiles pr where pr.id = auth.uid() and pr.role = 'caregiver'));
drop policy if exists "patients_update_owner" on public.patients;
create policy "patients_update_owner" on public.patients for update to authenticated using (owner_id = auth.uid() and exists (select 1 from public.profiles pr where pr.id = auth.uid() and pr.role = 'caregiver')) with check (owner_id = auth.uid() and exists (select 1 from public.profiles pr where pr.id = auth.uid() and pr.role = 'caregiver'));
drop policy if exists "patients_delete_owner" on public.patients;
create policy "patients_delete_owner" on public.patients for delete to authenticated using (owner_id = auth.uid() and exists (select 1 from public.profiles pr where pr.id = auth.uid() and pr.role = 'caregiver'));

drop policy if exists "medicines_select_linked" on public.medicines;
create policy "medicines_select_linked" on public.medicines for select to authenticated using (exists (select 1 from public.patients p where p.id = patient_id and (p.owner_id = auth.uid() or p.user_id = auth.uid())));
drop policy if exists "medicines_insert_owner" on public.medicines;
create policy "medicines_insert_owner" on public.medicines for insert to authenticated with check (exists (select 1 from public.patients p join public.profiles pr on pr.id = p.owner_id where p.id = patient_id and p.owner_id = auth.uid() and pr.role = 'caregiver'));
drop policy if exists "medicines_update_owner" on public.medicines;
create policy "medicines_update_owner" on public.medicines for update to authenticated using (exists (select 1 from public.patients p where p.id = patient_id and p.owner_id = auth.uid() and exists (select 1 from public.profiles pr where pr.id = auth.uid() and pr.role = 'caregiver'))) with check (exists (select 1 from public.patients p where p.id = patient_id and p.owner_id = auth.uid() and exists (select 1 from public.profiles pr where pr.id = auth.uid() and pr.role = 'caregiver')));
drop policy if exists "medicines_delete_owner" on public.medicines;
create policy "medicines_delete_owner" on public.medicines for delete to authenticated using (exists (select 1 from public.patients p where p.id = patient_id and p.owner_id = auth.uid() and exists (select 1 from public.profiles pr where pr.id = auth.uid() and pr.role = 'caregiver')));

drop policy if exists "doses_select_linked" on public.dose_logs;
create policy "doses_select_linked" on public.dose_logs for select to authenticated using (exists (select 1 from public.medicines m join public.patients p on p.id = m.patient_id where m.id = medicine_id and (p.owner_id = auth.uid() or p.user_id = auth.uid())));
drop policy if exists "doses_insert_owner" on public.dose_logs;
create policy "doses_insert_owner" on public.dose_logs for insert to authenticated with check (exists (select 1 from public.medicines m join public.patients p on p.id = m.patient_id join public.profiles pr on pr.id = p.owner_id where m.id = medicine_id and p.owner_id = auth.uid() and pr.role = 'caregiver'));
drop policy if exists "doses_update_linked" on public.dose_logs;
create policy "doses_update_linked" on public.dose_logs for update to authenticated using (exists (select 1 from public.medicines m join public.patients p on p.id = m.patient_id where m.id = medicine_id and (p.owner_id = auth.uid() or p.user_id = auth.uid()))) with check (exists (select 1 from public.medicines m join public.patients p on p.id = m.patient_id where m.id = medicine_id and (p.owner_id = auth.uid() or p.user_id = auth.uid())));

-- Enable Realtime for dose status updates when using Supabase Realtime.
do $$ begin
  alter publication supabase_realtime add table public.dose_logs;
exception when duplicate_object then null;
when undefined_object then null;
end $$;

-- One-time caregiver-to-patient account linking. Only token hashes are stored.
create table if not exists public.patient_invites (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid not null references public.patients(id) on delete cascade,
  token_hash text not null unique,
  expires_at timestamptz not null,
  accepted_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists patient_invites_patient_id_idx on public.patient_invites(patient_id);
alter table public.patient_invites enable row level security;
-- No direct client policies: access is only through the security-definer RPCs below.

create or replace function public.create_patient_invite(
  p_patient_id uuid, p_token_hash text, p_expires_at timestamptz
) returns void
language plpgsql security definer set search_path = '' as $$
declare current_uid uuid := auth.uid();
begin
  if current_uid is null then raise exception 'Authentication required'; end if;
  if p_expires_at <= now() or p_expires_at > now() + interval '25 hours' then
    raise exception 'Invalid invitation expiry';
  end if;
  if not exists (select 1 from public.patients p join public.profiles pr on pr.id = p.owner_id where p.id = p_patient_id and p.owner_id = current_uid and pr.role = 'caregiver' and p.user_id is null) then
    raise exception 'Patient not found, already linked, or access denied';
  end if;
  delete from public.patient_invites where patient_id = p_patient_id and accepted_at is null;
  insert into public.patient_invites(patient_id, token_hash, expires_at)
  values (p_patient_id, p_token_hash, p_expires_at);
end;
$$;

create or replace function public.accept_patient_invite(p_token_hash text)
returns public.patients
language plpgsql security definer set search_path = '' as $$
declare current_uid uuid := auth.uid(); linked_patient public.patients; invite_row public.patient_invites;
begin
  if current_uid is null then raise exception 'Authentication required'; end if;
  if not exists (select 1 from public.profiles pr where pr.id = current_uid and pr.role = 'patient') then
    raise exception 'Only patient accounts can accept invitations';
  end if;
  select * into invite_row from public.patient_invites
    where token_hash = p_token_hash and accepted_at is null and expires_at > now()
    for update;
  if invite_row.id is null then raise exception 'Invitation is invalid or expired'; end if;
  if exists (select 1 from public.patients p where p.user_id = current_uid and p.id <> invite_row.patient_id) then
    raise exception 'This patient account is already linked';
  end if;
  select * into linked_patient from public.patients where id = invite_row.patient_id for update;
  if linked_patient.id is null or (linked_patient.user_id is not null and linked_patient.user_id <> current_uid) then
    raise exception 'This patient profile is already linked to another account';
  end if;
  update public.patients set user_id = current_uid, updated_at = now()
    where id = invite_row.patient_id returning * into linked_patient;
  update public.patient_invites set accepted_at = now() where id = invite_row.id;
  return linked_patient;
end;
$$;

revoke all on function public.create_patient_invite(uuid, text, timestamptz) from public;
revoke all on function public.accept_patient_invite(text) from public;
grant execute on function public.create_patient_invite(uuid, text, timestamptz) to authenticated;
grant execute on function public.accept_patient_invite(text) to authenticated;

-- Realtime patient profile updates (caregiver edits and patient account linking).
do $$ begin
  alter publication supabase_realtime add table public.patients;
exception when duplicate_object then null;
when undefined_object then null;
end $$;

-- Realtime updates for caregiver dashboards. Add tables only when not already published.
do $$ begin
  alter publication supabase_realtime add table public.medicines;
exception when duplicate_object then null;
when undefined_object then null;
end $$;

-- Guard dose confirmation fields against accidental or forged client updates.
create or replace function public.guard_dose_log_update()
returns trigger language plpgsql security invoker set search_path = '' as $$
begin
  if new.medicine_id <> old.medicine_id or new.scheduled_at <> old.scheduled_at then
    raise exception 'A scheduled dose cannot be reassigned or rescheduled after creation';
  end if;
  if new.status is distinct from old.status then
    if new.status not in ('taken', 'late', 'missed', 'skipped', 'pending') then
      raise exception 'Invalid dose status';
    end if;
    if new.confirmed_by is distinct from auth.uid() then
      raise exception 'Dose status must be confirmed by the signed-in user';
    end if;
    if new.status in ('taken', 'late') then
      new.taken_at := coalesce(new.taken_at, now());
    elsif new.status = 'pending' then
      new.taken_at := null;
      new.confirmed_by := null;
    end if;
  elsif new.taken_at is distinct from old.taken_at or new.confirmed_by is distinct from old.confirmed_by then
    raise exception 'Dose confirmation metadata cannot be changed independently';
  end if;
  return new;
end;
$$;
drop trigger if exists dose_log_update_guard on public.dose_logs;
create trigger dose_log_update_guard before update on public.dose_logs
for each row execute function public.guard_dose_log_update();
