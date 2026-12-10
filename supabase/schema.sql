create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 100),
  email text not null check (char_length(email) between 3 and 254),
  message text not null check (char_length(message) between 1 and 5000),
  status text not null default 'new' check (
    status in ('new', 'in_review', 'responded', 'closed')
  ),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.contact_messages
  add column if not exists status text not null default 'new',
  add column if not exists updated_at timestamptz not null default now();

alter table public.contact_messages
  drop constraint if exists contact_messages_status_check;
alter table public.contact_messages
  add constraint contact_messages_status_check
  check (status in ('new', 'in_review', 'responded', 'closed'));

alter table public.contact_messages enable row level security;

revoke all on table public.contact_messages from anon, authenticated;
grant select, insert, update on table public.contact_messages to service_role;

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  first_name text not null check (char_length(first_name) between 1 and 100),
  last_name text not null check (char_length(last_name) between 1 and 100),
  username text not null unique check (username ~ '^[a-z0-9_]{3,30}$'),
  phone text check (phone is null or char_length(phone) <= 30),
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
revoke all on table public.profiles from anon, authenticated;
grant select on table public.profiles to authenticated;
grant select, insert, update on table public.profiles to service_role;

drop policy if exists profiles_select_own on public.profiles;
create policy profiles_select_own
  on public.profiles
  for select
  to authenticated
  using ((select auth.uid()) = id);

create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, first_name, last_name, username, phone)
  values (
    new.id,
    btrim(new.raw_user_meta_data ->> 'first_name'),
    btrim(new.raw_user_meta_data ->> 'last_name'),
    lower(btrim(new.raw_user_meta_data ->> 'username')),
    nullif(btrim(new.raw_user_meta_data ->> 'phone'), '')
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_auth_user();

create table if not exists public.case_records (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique default (
    'CB-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10))
  ),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 120),
  category text not null check (
    category in ('crypto_scam', 'investment_fraud', 'payment_fraud', 'identity_theft', 'other')
  ),
  summary text not null check (char_length(summary) between 10 and 3000),
  incident_date date,
  status text not null default 'submitted' check (
    status in ('submitted', 'in_review', 'action_required', 'resolved')
  ),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists case_records_user_created_idx
  on public.case_records (user_id, created_at desc);

alter table public.case_records enable row level security;
revoke all on table public.case_records from anon, authenticated;
grant select on table public.case_records to authenticated;
grant select, insert, update on table public.case_records to service_role;

drop policy if exists case_records_select_own on public.case_records;
create policy case_records_select_own
  on public.case_records
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

create or replace function public.touch_case_record_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists case_records_updated_at on public.case_records;
create trigger case_records_updated_at
  before update on public.case_records
  for each row execute procedure public.touch_case_record_updated_at();

create table if not exists public.account_requests (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique default (
    'CBR-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10))
  ),
  user_id uuid not null references auth.users (id) on delete cascade,
  request_type text not null check (
    request_type in (
      'local_transfer',
      'international_transfer',
      'deposit',
      'crypto_withdrawal',
      'currency_swap',
      'card_support',
      'loan_inquiry',
      'tax_refund_inquiry',
      'grant_inquiry'
    )
  ),
  summary text not null check (char_length(summary) between 10 and 3000),
  status text not null default 'submitted' check (
    status in ('submitted', 'in_review', 'action_required', 'resolved')
  ),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.account_requests
  drop constraint if exists account_requests_request_type_check;

alter table public.account_requests
  add constraint account_requests_request_type_check check (
    request_type in (
      'local_transfer',
      'international_transfer',
      'deposit',
      'crypto_withdrawal',
      'currency_swap',
      'card_support',
      'loan_inquiry',
      'tax_refund_inquiry',
      'grant_inquiry'
    )
  );

create index if not exists account_requests_user_created_idx
  on public.account_requests (user_id, created_at desc);

alter table public.account_requests enable row level security;
revoke all on table public.account_requests from anon, authenticated;
grant select on table public.account_requests to authenticated;
grant select, insert, update on table public.account_requests to service_role;

drop policy if exists account_requests_select_own on public.account_requests;
create policy account_requests_select_own
  on public.account_requests
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

create or replace function public.touch_account_request_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists account_requests_updated_at on public.account_requests;
create trigger account_requests_updated_at
  before update on public.account_requests
  for each row execute procedure public.touch_account_request_updated_at();

create table if not exists public.kyc_submissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users (id) on delete cascade,
  full_name text not null check (char_length(full_name) between 1 and 160),
  email text not null check (char_length(email) between 3 and 254),
  phone text not null check (char_length(phone) between 7 and 30),
  title text not null check (
    title in ('mr', 'mrs', 'ms', 'miss', 'mx', 'dr', 'prefer_not_to_say')
  ),
  gender text not null check (
    gender in ('female', 'male', 'non_binary', 'other', 'prefer_not_to_say')
  ),
  address_line text not null check (char_length(address_line) between 1 and 200),
  city text not null check (char_length(city) between 1 and 100),
  state text not null check (char_length(state) between 1 and 100),
  nationality text not null check (char_length(nationality) between 1 and 100),
  postal_code text not null check (char_length(postal_code) between 2 and 16),
  date_of_birth date not null,
  next_of_kin_legal_name text not null check (char_length(next_of_kin_legal_name) between 1 and 160),
  next_of_kin_address text not null check (char_length(next_of_kin_address) between 1 and 200),
  next_of_kin_relationship text not null check (char_length(next_of_kin_relationship) between 1 and 100),
  next_of_kin_age integer not null check (next_of_kin_age between 0 and 120),
  government_id_document_type text not null default 'national_id' check (
    government_id_document_type in ('passport', 'national_id', 'drivers_license')
  ),
  government_id_ciphertext text not null,
  government_id_iv text not null,
  government_id_tag text not null,
  government_id_image_path text,
  government_id_image_iv text,
  government_id_image_tag text,
  government_id_image_key_ciphertext text,
  government_id_image_key_iv text,
  government_id_image_key_tag text,
  government_id_image_mime_type text,
  government_id_back_image_path text,
  government_id_back_image_iv text,
  government_id_back_image_tag text,
  government_id_back_image_key_ciphertext text,
  government_id_back_image_key_iv text,
  government_id_back_image_key_tag text,
  government_id_back_image_mime_type text,
  government_id_selfie_image_path text,
  government_id_selfie_image_iv text,
  government_id_selfie_image_tag text,
  government_id_selfie_image_key_ciphertext text,
  government_id_selfie_image_key_iv text,
  government_id_selfie_image_key_tag text,
  government_id_selfie_image_mime_type text,
  government_id_passport_photo_image_path text,
  government_id_passport_photo_image_iv text,
  government_id_passport_photo_image_tag text,
  government_id_passport_photo_image_key_ciphertext text,
  government_id_passport_photo_image_key_iv text,
  government_id_passport_photo_image_key_tag text,
  government_id_passport_photo_image_mime_type text,
  account_type text not null check (
    account_type in ('personal', 'business', 'joint', 'other')
  ),
  employment_type text not null check (
    employment_type in ('full_time', 'part_time', 'self_employed', 'unemployed', 'retired', 'student', 'other')
  ),
  annual_income_range text not null check (
    annual_income_range in (
      'under_25000',
      '25000_49999',
      '50000_99999',
      '100000_249999',
      '250000_plus',
      'prefer_not_to_say'
    )
  ),
  consented_at timestamptz not null,
  status text not null default 'pending_review' check (
    status in ('pending_review', 'in_review', 'action_required', 'verified', 'rejected')
  ),
  deletion_requested_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '365 days')
);

alter table public.kyc_submissions
  add column if not exists address_line text,
  add column if not exists city text,
  add column if not exists state text,
  add column if not exists nationality text,
  add column if not exists next_of_kin_legal_name text,
  add column if not exists next_of_kin_address text,
  add column if not exists next_of_kin_relationship text,
  add column if not exists next_of_kin_age integer,
  add column if not exists government_id_document_type text not null default 'national_id'
    check (government_id_document_type in ('passport', 'national_id', 'drivers_license')),
  add column if not exists government_id_ciphertext text,
  add column if not exists government_id_iv text,
  add column if not exists government_id_tag text,
  add column if not exists government_id_image_path text,
  add column if not exists government_id_image_iv text,
  add column if not exists government_id_image_tag text,
  add column if not exists government_id_image_key_ciphertext text,
  add column if not exists government_id_image_key_iv text,
  add column if not exists government_id_image_key_tag text,
  add column if not exists government_id_image_mime_type text,
  add column if not exists government_id_back_image_path text,
  add column if not exists government_id_back_image_iv text,
  add column if not exists government_id_back_image_tag text,
  add column if not exists government_id_back_image_key_ciphertext text,
  add column if not exists government_id_back_image_key_iv text,
  add column if not exists government_id_back_image_key_tag text,
  add column if not exists government_id_back_image_mime_type text,
  add column if not exists government_id_selfie_image_path text,
  add column if not exists government_id_selfie_image_iv text,
  add column if not exists government_id_selfie_image_tag text,
  add column if not exists government_id_selfie_image_key_ciphertext text,
  add column if not exists government_id_selfie_image_key_iv text,
  add column if not exists government_id_selfie_image_key_tag text,
  add column if not exists government_id_selfie_image_mime_type text,
  add column if not exists government_id_passport_photo_image_path text,
  add column if not exists government_id_passport_photo_image_iv text,
  add column if not exists government_id_passport_photo_image_tag text,
  add column if not exists government_id_passport_photo_image_key_ciphertext text,
  add column if not exists government_id_passport_photo_image_key_iv text,
  add column if not exists government_id_passport_photo_image_key_tag text,
  add column if not exists government_id_passport_photo_image_mime_type text,
  add column if not exists account_type text,
  add column if not exists employment_type text,
  add column if not exists annual_income_range text,
  add column if not exists deletion_requested_at timestamptz;

create table if not exists public.kyc_image_uploads (
  id uuid primary key default gen_random_uuid(),
  upload_session_id uuid not null,
  user_id uuid not null references auth.users (id) on delete cascade,
  side text not null check (side in ('front', 'back', 'selfie', 'passport_photo')),
  path text not null unique,
  mime_type text not null check (mime_type in ('image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/bmp')),
  plain_size bigint not null check (plain_size between 1 and 10485760),
  image_iv text not null,
  image_tag text not null,
  key_ciphertext text not null,
  key_iv text not null,
  key_tag text not null,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '24 hours'),
  unique (upload_session_id, side)
);

create index if not exists kyc_image_uploads_expiration_idx
  on public.kyc_image_uploads (expires_at);
create index if not exists kyc_image_uploads_user_session_idx
  on public.kyc_image_uploads (user_id, upload_session_id);

alter table public.kyc_image_uploads enable row level security;
revoke all on table public.kyc_image_uploads from anon, authenticated;
grant select, insert, delete on table public.kyc_image_uploads to service_role;

create index if not exists kyc_submissions_expires_at_idx
  on public.kyc_submissions (expires_at);

alter table public.kyc_submissions enable row level security;
revoke all on table public.kyc_submissions from anon, authenticated;
grant select on table public.kyc_submissions to authenticated;
grant select, insert, update, delete on table public.kyc_submissions to service_role;

drop policy if exists kyc_submissions_select_own on public.kyc_submissions;
create policy kyc_submissions_select_own
  on public.kyc_submissions
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

create or replace function public.touch_kyc_submission_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists kyc_submissions_updated_at on public.kyc_submissions;
create trigger kyc_submissions_updated_at
  before update on public.kyc_submissions
  for each row execute procedure public.touch_kyc_submission_updated_at();

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'kyc-id-images',
  'kyc-id-images',
  false,
  10485776,
  array['application/octet-stream']
)
on conflict (id) do update
set name = excluded.name,
    public = false,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists kyc_id_images_client_access_denied on storage.objects;
create policy kyc_id_images_client_access_denied
  on storage.objects as restrictive
  for all
  to anon, authenticated
  using (bucket_id <> 'kyc-id-images')
  with check (bucket_id <> 'kyc-id-images');

create table if not exists public.demo_accounts (
  user_id uuid primary key references auth.users (id) on delete cascade,
  reference text not null unique default (
    'DEMO-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8))
  ),
  account_limit numeric(18, 2) not null default 0 check (account_limit >= 0),
  usd_balance numeric(18, 2) not null default 0 check (usd_balance >= 0),
  btc_balance numeric(20, 8) not null default 0 check (btc_balance >= 0),
  status text not null default 'active' check (status in ('active', 'suspended')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.demo_transactions (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique default (
    'DEMO-TXN-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8))
  ),
  user_id uuid not null references auth.users (id) on delete cascade,
  created_by uuid references auth.users (id) on delete set null,
  transaction_type text not null check (transaction_type in ('deposit', 'expense', 'transfer')),
  asset text not null check (asset in ('USD', 'BTC')),
  amount numeric(20, 8) not null check (amount > 0),
  description text not null check (char_length(description) between 1 and 200),
  status text not null default 'pending' check (status in ('pending', 'completed', 'failed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.demo_virtual_cards (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique,
  display_number text not null default 'DEMO-0000-0000-0000',
  display_code text not null default 'N/A',
  expiry_date text not null default '00/00',
  request_id uuid not null unique references public.account_requests (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  issued_by uuid references auth.users (id) on delete set null,
  status text not null default 'active' check (status in ('active', 'suspended')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.demo_virtual_cards
  add column if not exists display_number text not null default 'DEMO-0000-0000-0000',
  add column if not exists display_code text not null default 'N/A',
  add column if not exists expiry_date text not null default '00/00';

create index if not exists demo_virtual_cards_user_created_idx
  on public.demo_virtual_cards (user_id, created_at desc);

create index if not exists demo_transactions_user_created_idx
  on public.demo_transactions (user_id, created_at desc);

alter table public.demo_accounts enable row level security;
revoke all on table public.demo_accounts from anon, authenticated;
grant select on table public.demo_accounts to authenticated;
grant all on table public.demo_accounts to service_role;

drop policy if exists demo_accounts_select_own on public.demo_accounts;
create policy demo_accounts_select_own
  on public.demo_accounts
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

alter table public.demo_transactions enable row level security;
revoke all on table public.demo_transactions from anon, authenticated;
grant select on table public.demo_transactions to authenticated;
grant all on table public.demo_transactions to service_role;

drop policy if exists demo_transactions_select_own on public.demo_transactions;
create policy demo_transactions_select_own
  on public.demo_transactions
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

alter table public.demo_virtual_cards enable row level security;
revoke all on table public.demo_virtual_cards from anon, authenticated;
grant select on table public.demo_virtual_cards to authenticated;
grant all on table public.demo_virtual_cards to service_role;

drop policy if exists demo_virtual_cards_select_own on public.demo_virtual_cards;
create policy demo_virtual_cards_select_own
  on public.demo_virtual_cards
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

create or replace function public.touch_demo_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists demo_accounts_updated_at on public.demo_accounts;
create trigger demo_accounts_updated_at
  before update on public.demo_accounts
  for each row execute procedure public.touch_demo_updated_at();

drop trigger if exists demo_transactions_updated_at on public.demo_transactions;
create trigger demo_transactions_updated_at
  before update on public.demo_transactions
  for each row execute procedure public.touch_demo_updated_at();

drop trigger if exists demo_virtual_cards_updated_at on public.demo_virtual_cards;
create trigger demo_virtual_cards_updated_at
  before update on public.demo_virtual_cards
  for each row execute procedure public.touch_demo_updated_at();

create or replace function public.create_demo_account_for_kyc()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.demo_accounts (user_id)
  values (new.user_id)
  on conflict (user_id) do nothing;
  return new;
end;
$$;

drop trigger if exists kyc_create_demo_account on public.kyc_submissions;
create trigger kyc_create_demo_account
  after insert on public.kyc_submissions
  for each row execute procedure public.create_demo_account_for_kyc();

insert into public.demo_accounts (user_id)
select user_id from public.kyc_submissions
on conflict (user_id) do nothing;

create table if not exists public.admin_notes (
  id uuid primary key default gen_random_uuid(),
  admin_user_id uuid references auth.users (id) on delete set null,
  record_type text not null check (record_type in ('kyc', 'cases', 'requests', 'messages')),
  record_id uuid not null,
  note text not null check (char_length(note) between 1 and 2000),
  created_at timestamptz not null default now()
);

create index if not exists admin_notes_record_idx
  on public.admin_notes (record_type, record_id, created_at);

alter table public.admin_notes enable row level security;
revoke all on table public.admin_notes from anon, authenticated;
grant select, insert on table public.admin_notes to service_role;

create table if not exists public.admin_audit_log (
  id uuid primary key default gen_random_uuid(),
  admin_user_id uuid references auth.users (id) on delete set null,
  action text not null check (action in ('view_record', 'view_kyc_image', 'update_status', 'add_note', 'view_demo_account', 'update_demo_account', 'create_demo_transaction', 'update_demo_transaction')),
  record_type text not null check (record_type in ('kyc', 'cases', 'requests', 'messages', 'demo_accounts', 'demo_transactions')),
  record_id uuid not null,
  metadata jsonb not null default '{}'::jsonb check (jsonb_typeof(metadata) = 'object'),
  created_at timestamptz not null default now()
);

alter table public.admin_audit_log
  drop constraint if exists admin_audit_log_action_check,
  drop constraint if exists admin_audit_log_record_type_check;

alter table public.admin_audit_log
  add constraint admin_audit_log_action_check check (
    action in ('view_record', 'view_kyc_image', 'update_status', 'add_note', 'view_demo_account', 'update_demo_account', 'create_demo_transaction', 'update_demo_transaction')
  ),
  add constraint admin_audit_log_record_type_check check (
    record_type in ('kyc', 'cases', 'requests', 'messages', 'demo_accounts', 'demo_transactions')
  );

create index if not exists admin_audit_log_created_idx
  on public.admin_audit_log (created_at desc);

alter table public.admin_audit_log enable row level security;
revoke all on table public.admin_audit_log from anon, authenticated;
grant insert on table public.admin_audit_log to service_role;
