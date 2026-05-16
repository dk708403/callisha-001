-- ==========================================
-- CALLISHA PREMIUM SAAS BACKEND ARCHITECTURE
-- ==========================================

-- STEP 1: ENABLE EXTENSIONS
create extension if not exists vector;
create extension if not exists pgcrypto;

-- STEP 2: TABLES

-- 1. USERS
create table users (
  id uuid primary key default gen_random_uuid(),
  full_name text,
  email text unique,
  business_name text,
  plan text default 'starter',
  created_at timestamp with time zone default now()
);

-- 2. AI AGENTS
create table agents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) on delete cascade,

  agent_name text not null,
  role text,
  voice_provider text,
  voice_id text,

  language text default 'english',
  personality text,

  system_prompt text,

  status text default 'active',

  created_at timestamp with time zone default now()
);

-- 3. KNOWLEDGE FILES
create table knowledge_files (
  id uuid primary key default gen_random_uuid(),

  user_id uuid references users(id) on delete cascade,
  agent_id uuid references agents(id) on delete cascade,

  file_name text,
  file_url text,
  file_type text,

  processing_status text default 'pending',

  uploaded_at timestamp with time zone default now()
);

-- 4. EMBEDDINGS (RAG CORE)
create table embeddings (
  id bigint generated always as identity primary key,

  agent_id uuid references agents(id) on delete cascade,

  chunk_text text,

  embedding vector(1536), -- Optimized for text-embedding-3-small

  metadata jsonb,

  created_at timestamp with time zone default now()
);

-- 5. CALLS
create table calls (
  id uuid primary key default gen_random_uuid(),

  agent_id uuid references agents(id) on delete cascade,

  caller_number text,

  call_direction text,

  transcript text,

  ai_summary text,

  sentiment text,

  duration_seconds integer,

  status text,

  started_at timestamp with time zone,
  ended_at timestamp with time zone,

  created_at timestamp with time zone default now()
);

-- 6. CALL EVENTS
create table call_events (
  id bigint generated always as identity primary key,

  call_id uuid references calls(id) on delete cascade,

  event_type text,

  event_payload jsonb,

  created_at timestamp with time zone default now()
);

-- 7. APPOINTMENTS
create table appointments (
  id uuid primary key default gen_random_uuid(),

  user_id uuid references users(id) on delete cascade,

  patient_name text,
  phone_number text,

  appointment_time timestamp with time zone,

  doctor_name text,

  status text default 'confirmed',

  created_at timestamp with time zone default now()
);

-- 8. USAGE TRACKING
create table usage_tracking (
  id bigint generated always as identity primary key,

  user_id uuid references users(id) on delete cascade,

  total_minutes numeric default 0,

  total_calls integer default 0,

  total_calls_today integer default 0,

  total_tokens bigint default 0,

  current_plan text,

  updated_at timestamp with time zone default now()
);

-- STEP 3: ENABLE ROW LEVEL SECURITY
alter table users enable row level security;
alter table agents enable row level security;
alter table knowledge_files enable row level security;
alter table embeddings enable row level security;
alter table calls enable row level security;
alter table call_events enable row level security;
alter table appointments enable row level security;
alter table usage_tracking enable row level security;

-- STEP 4: CREATE SECURITY POLICIES
create policy "Users can view own data" on users for select using (auth.uid() = id);
create policy "Users can view own agents" on agents for select using (auth.uid() = user_id);
create policy "Users can view own calls" on calls for select using (exists (select 1 from agents where agents.id = calls.agent_id and agents.user_id = auth.uid()));
create policy "Users can view own appointments" on appointments for select using (auth.uid() = user_id);

-- STEP 5: VECTOR SEARCH FUNCTION (RAG)
create or replace function match_embeddings (
  query_embedding vector(1536),
  match_threshold float,
  match_count int,
  target_agent_id uuid
)
returns table (
  id bigint,
  chunk_text text,
  similarity float
)
language sql stable
as $$
  select
    embeddings.id,
    embeddings.chunk_text,
    1 - (embeddings.embedding <=> query_embedding) as similarity
  from embeddings
  where 
    embeddings.agent_id = target_agent_id
    and 1 - (embeddings.embedding <=> query_embedding) > match_threshold
  order by similarity desc
  limit match_count;
$$;

-- STEP 6: INDEXES
create index idx_embeddings_agent on embeddings(agent_id);
create index idx_calls_agent on calls(agent_id);
create index idx_agents_user on agents(user_id);
create index idx_appointments_user on appointments(user_id);
