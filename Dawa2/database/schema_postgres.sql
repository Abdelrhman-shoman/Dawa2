-- DIMS PostgreSQL Schema (core operational data)
-- Encoding: UTF-8

create extension if not exists "uuid-ossp";

-- Users & Roles
create table if not exists roles (
	id uuid primary key default uuid_generate_v4(),
	slug text unique not null, -- admin, donor, recipient, volunteer, inventory_employee, distribution_employee, pharmacist
	name text not null
);

create table if not exists users (
	id uuid primary key default uuid_generate_v4(),
	email text unique not null,
	phone text,
	password_hash text not null,
	first_name text,
	last_name text,
	is_active boolean not null default true,
	created_at timestamptz not null default now(),
	updated_at timestamptz not null default now()
);

create table if not exists user_roles (
	user_id uuid not null references users(id) on delete cascade,
	role_id uuid not null references roles(id) on delete restrict,
	primary key (user_id, role_id)
);

-- Donor & Recipient Profiles
create table if not exists donors (
	id uuid primary key default uuid_generate_v4(),
	user_id uuid unique not null references users(id) on delete cascade,
	address text,
	city text,
	zone text
);

create table if not exists recipients (
	id uuid primary key default uuid_generate_v4(),
	user_id uuid unique not null references users(id) on delete cascade,
	address text,
	city text,
	zone text
);

-- Volunteers
create table if not exists volunteers (
	id uuid primary key default uuid_generate_v4(),
	user_id uuid unique not null references users(id) on delete cascade,
	capacity integer default 0,
	active boolean not null default true,
	zones text[] -- zones the volunteer covers
);

-- Donations and Items
create type pickup_type as enum ('MINOR', 'MAJOR', 'HOME');
create type donation_status as enum ('PENDING', 'SCHEDULED', 'PICKED_UP', 'VERIFIED', 'STORED', 'DISPATCHED', 'DELIVERED', 'CANCELLED');

create table if not exists donations (
	id uuid primary key default uuid_generate_v4(),
	donor_id uuid not null references donors(id) on delete restrict,
	pickup pickup_type not null,
	status donation_status not null default 'PENDING',
	requested_pickup_at timestamptz,
	scheduled_pickup_at timestamptz,
	pickup_address text,
	created_at timestamptz not null default now(),
	updated_at timestamptz not null default now()
);

create table if not exists donation_items (
	id uuid primary key default uuid_generate_v4(),
	donation_id uuid not null references donations(id) on delete cascade,
	medicine_name text not null,
	dosage text,              -- e.g., 500mg
	form_factor text,         -- e.g., tablet, syrup
	quantity integer not null check (quantity >= 0),
	expiry_date date,
	batch_number text,
	verified boolean not null default false,
	notes text
);

-- Inventory (post-verification)
create table if not exists inventory_items (
	id uuid primary key default uuid_generate_v4(),
	donation_item_id uuid unique not null references donation_items(id) on delete cascade,
	location text, -- warehouse or shelf
	available_quantity integer not null check (available_quantity >= 0),
	reserved_quantity integer not null default 0 check (reserved_quantity >= 0),
	expiry_date date,
	indexed_at timestamptz not null default now()
);

-- Prescriptions and Requests
create type request_status as enum ('PENDING', 'VERIFIED', 'MATCHED', 'DISPATCHED', 'DELIVERED', 'REJECTED', 'CANCELLED');

create table if not exists prescriptions (
	id uuid primary key default uuid_generate_v4(),
	recipient_id uuid not null references recipients(id) on delete restrict,
	file_url text not null, -- S3 key
	extracted_data jsonb,   -- AI parsed entities
	verified boolean not null default false,
	auto_filled boolean not null default false,
	created_at timestamptz not null default now(),
	verified_by uuid references users(id) on delete set null,
	verified_at timestamptz
);

create table if not exists requests (
	id uuid primary key default uuid_generate_v4(),
	recipient_id uuid not null references recipients(id) on delete restrict,
	prescription_id uuid references prescriptions(id) on delete set null,
	status request_status not null default 'PENDING',
	created_at timestamptz not null default now(),
	updated_at timestamptz not null default now()
);

create table if not exists request_items (
	id uuid primary key default uuid_generate_v4(),
	request_id uuid not null references requests(id) on delete cascade,
	medicine_name text not null,
	dosage text,
	quantity integer not null check (quantity > 0)
);

-- Matching
create type match_status as enum ('PENDING', 'VERIFIED', 'DISPATCHED', 'DELIVERED', 'REJECTED', 'CANCELLED');

create table if not exists matches (
	id uuid primary key default uuid_generate_v4(),
	request_id uuid not null references requests(id) on delete cascade,
	prescription_id uuid references prescriptions(id) on delete set null,
	inventory_item_id uuid not null references inventory_items(id) on delete restrict,
	matched_quantity integer not null check (matched_quantity > 0),
	match_confidence numeric(5,2), -- 0..100
	verified_by uuid references users(id) on delete set null,
	status match_status not null default 'PENDING',
	created_at timestamptz not null default now(),
	updated_at timestamptz not null default now()
);

-- Logistics: pickups and deliveries
create type job_status as enum ('PENDING', 'IN_PROGRESS', 'COMPLETED', 'FAILED', 'CANCELLED');
create type job_type as enum ('PICKUP', 'DELIVERY');

create table if not exists jobs (
	id uuid primary key default uuid_generate_v4(),
	job job_type not null,
	status job_status not null default 'PENDING',
	volunteer_id uuid references volunteers(id) on delete set null,
	donation_id uuid references donations(id) on delete set null,
	request_id uuid references requests(id) on delete set null,
	scheduled_at timestamptz,
	started_at timestamptz,
	completed_at timestamptz,
	address text,
	proof_photo_url text, -- S3 key
	qr_confirmation_code text
);

-- Notifications
create type notification_channel as enum ('EMAIL', 'SMS', 'IN_APP');

create table if not exists notifications (
	id uuid primary key default uuid_generate_v4(),
	user_id uuid not null references users(id) on delete cascade,
	channel notification_channel not null,
	template_key text not null,
	payload jsonb not null,
	sent_at timestamptz,
	status text not null default 'QUEUED',
	error text
);

-- Audit log
create table if not exists audit_logs (
	id uuid primary key default uuid_generate_v4(),
	actor_user_id uuid references users(id) on delete set null,
	entity_type text not null,
	entity_id uuid,
	action text not null, -- CREATED, UPDATED, STATUS_CHANGED, APPROVED, REJECTED, AI_SUGGESTED, etc.
	before_data jsonb,
	after_data jsonb,
	ip_address inet,
	user_agent text,
	created_at timestamptz not null default now()
);

-- Indices (selected)
create index if not exists idx_donations_status on donations(status);
create index if not exists idx_inventory_expiry on inventory_items(expiry_date);
create index if not exists idx_requests_status on requests(status);
create index if not exists idx_matches_request on matches(request_id);
create index if not exists idx_jobs_volunteer_status on jobs(volunteer_id, status);

-- Triggers to keep updated_at fresh
create or replace function set_updated_at() returns trigger as $$
begin
	new.updated_at = now();
	return new;
end;
$$ language plpgsql;

do $$
begin
	if not exists (select 1 from pg_trigger where tgname = 'tr_donations_updated_at') then
		create trigger tr_donations_updated_at before update on donations
		for each row execute function set_updated_at();
	end if;
	if not exists (select 1 from pg_trigger where tgname = 'tr_requests_updated_at') then
		create trigger tr_requests_updated_at before update on requests
		for each row execute function set_updated_at();
	end if;
	if not exists (select 1 from pg_trigger where tgname = 'tr_matches_updated_at') then
		create trigger tr_matches_updated_at before update on matches
		for each row execute function set_updated_at();
	end if;
end $$;


