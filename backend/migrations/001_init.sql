create extension if not exists "uuid-ossp";
create extension if not exists pg_trgm;

create table if not exists users (
  id uuid primary key default uuid_generate_v4(),
  email text not null unique,
  password_hash text,
  name text,
  avatar_url text,
  google_id text unique,
  auth_provider text not null default 'email',
  role text not null default 'user' check (role in ('user', 'admin')),
  storage_used_bytes bigint not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists categories (
  id uuid primary key default uuid_generate_v4(),
  name text not null unique,
  description text
);

insert into categories (name, description) values
('Certificates','Academic and official certificates'),
('Bills','Utility and recurring bills'),
('Receipts','Receipts and payment confirmations'),
('Tickets','Travel and event tickets'),
('Notes','Text notes and idea captures'),
('Personal Documents','Identity and personal records'),
('Educational Documents','Education related documents'),
('Medical Documents','Medical records and prescriptions'),
('Photos','Images and screenshots'),
('Voice Notes','Audio memories and transcripts'),
('Links','Saved web links'),
('Others','Uncategorized memories')
on conflict (name) do nothing;

create table if not exists files (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references users(id) on delete cascade,
  original_name text not null,
  mime_type text not null,
  file_size_bytes bigint not null,
  storage_provider text not null,
  storage_key text not null,
  storage_url text not null,
  thumbnail_url text,
  extracted_text text,
  detected_language text,
  category_name text references categories(name),
  metadata jsonb not null default '{}',
  upload_source text not null default 'manual',
  memory_score int not null default 50 check (memory_score between 0 and 100),
  access_count int not null default 0,
  last_accessed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

create table if not exists summaries (
  id uuid primary key default uuid_generate_v4(),
  file_id uuid not null references files(id) on delete cascade,
  user_id uuid not null references users(id) on delete cascade,
  short_summary text,
  medium_summary text,
  detailed_summary text,
  created_at timestamptz not null default now()
);

create table if not exists tags (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references users(id) on delete cascade,
  name text not null,
  ai_generated boolean not null default false,
  created_at timestamptz not null default now(),
  unique (user_id, name)
);

create table if not exists file_tags (
  file_id uuid not null references files(id) on delete cascade,
  tag_id uuid not null references tags(id) on delete cascade,
  primary key (file_id, tag_id)
);

create table if not exists collections (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references users(id) on delete cascade,
  name text not null,
  description text,
  ai_generated boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, name)
);

create table if not exists collection_files (
  collection_id uuid not null references collections(id) on delete cascade,
  file_id uuid not null references files(id) on delete cascade,
  added_at timestamptz not null default now(),
  primary key (collection_id, file_id)
);

create table if not exists embeddings (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references users(id) on delete cascade,
  file_id uuid not null references files(id) on delete cascade,
  provider text not null,
  model text not null,
  vector_ref text not null,
  dimensions int not null,
  created_at timestamptz not null default now()
);

create table if not exists chat_history (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references users(id) on delete cascade,
  user_message text not null,
  assistant_message text not null,
  source_file_ids uuid[] not null default '{}',
  created_at timestamptz not null default now()
);

create table if not exists search_history (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references users(id) on delete cascade,
  query text not null,
  filters jsonb not null default '{}',
  result_count int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists activity_logs (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references users(id) on delete set null,
  action text not null,
  entity_type text not null,
  entity_id uuid,
  ip_address inet,
  metadata jsonb not null default '{}',
  created_at timestamptz not null default now()
);

create table if not exists duplicate_candidates (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references users(id) on delete cascade,
  file_id uuid not null references files(id) on delete cascade,
  duplicate_file_id uuid not null references files(id) on delete cascade,
  similarity_score numeric(5,4) not null,
  status text not null default 'suggested',
  created_at timestamptz not null default now(),
  unique (file_id, duplicate_file_id)
);

create index if not exists idx_files_user_created on files(user_id, created_at desc) where deleted_at is null;
create index if not exists idx_files_category on files(user_id, category_name) where deleted_at is null;
create index if not exists idx_files_metadata on files using gin(metadata);
create index if not exists idx_files_text_trgm on files using gin(extracted_text gin_trgm_ops);
create index if not exists idx_tags_user_name on tags(user_id, name);
create index if not exists idx_embeddings_user_file on embeddings(user_id, file_id);
create index if not exists idx_chat_user_created on chat_history(user_id, created_at desc);
create index if not exists idx_search_user_created on search_history(user_id, created_at desc);
create index if not exists idx_activity_user_created on activity_logs(user_id, created_at desc);
