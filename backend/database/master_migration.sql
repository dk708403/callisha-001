-- ==========================================================
-- CALLISHA: THE MASTER PRODUCTION SCHEMA
-- ==========================================================
-- This file contains the ENTIRE database architecture for Callisha.
-- Run this in your Supabase SQL Editor to set up the platform.
-- Includes: Multi-tenancy, RAG, Routing, and Security Hardening.

-- STEP 1: ENABLE EXTENSIONS
CREATE EXTENSION IF NOT EXISTS vector;
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- STEP 2: CORE TABLES

-- 1. USERS (Organization / Workspace Owner)
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT,
  email TEXT UNIQUE,
  business_name TEXT,
  plan TEXT DEFAULT 'starter',
  
  -- Product State
  onboarding_completed BOOLEAN DEFAULT FALSE,
  
  -- Integrations
  n8n_webhook_url TEXT,
  twilio_account_sid TEXT,
  twilio_auth_token TEXT,
  twilio_app_sid TEXT,
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. AI AGENTS
CREATE TABLE IF NOT EXISTS agents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,

  agent_name TEXT NOT NULL,
  role TEXT,
  voice_provider TEXT DEFAULT 'elevenlabs',
  voice_id TEXT,

  language TEXT DEFAULT 'english',
  personality TEXT,
  system_prompt TEXT,

  status TEXT DEFAULT 'active',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. KNOWLEDGE FILES (Training Data)
CREATE TABLE IF NOT EXISTS knowledge_files (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  agent_id UUID REFERENCES agents(id) ON DELETE CASCADE,

  file_name TEXT,
  file_url TEXT,
  file_type TEXT,
  processing_status TEXT DEFAULT 'pending',

  uploaded_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. EMBEDDINGS (RAG Brain)
CREATE TABLE IF NOT EXISTS embeddings (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  agent_id UUID REFERENCES agents(id) ON DELETE CASCADE,
  chunk_text TEXT,
  embedding VECTOR(1536), -- Optimized for text-embedding-3-small
  metadata JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. CALLS (Session Logs)
CREATE TABLE IF NOT EXISTS calls (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  agent_id UUID REFERENCES agents(id) ON DELETE CASCADE,

  caller_number TEXT,
  called_number TEXT,
  call_direction TEXT DEFAULT 'inbound',

  transcript TEXT,
  ai_summary TEXT,
  sentiment TEXT,
  
  -- RAG Auditability
  knowledge_sources JSONB DEFAULT '[]',

  duration_seconds INTEGER DEFAULT 0,
  status TEXT,

  started_at TIMESTAMP WITH TIME ZONE,
  ended_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 6. PHONE NUMBERS (Multi-tenant Routing)
CREATE TABLE IF NOT EXISTS phone_numbers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    agent_id UUID REFERENCES agents(id) ON DELETE SET NULL,
    
    phone_number TEXT UNIQUE NOT NULL,
    friendly_name TEXT,
    
    provider TEXT DEFAULT 'twilio',
    is_active BOOLEAN DEFAULT TRUE,
    
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 7. APPOINTMENTS
CREATE TABLE IF NOT EXISTS appointments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,

  patient_name TEXT,
  phone_number TEXT,
  appointment_time TIMESTAMP WITH TIME ZONE,
  doctor_name TEXT,

  status TEXT DEFAULT 'confirmed',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 8. USAGE & BILLING
CREATE TABLE IF NOT EXISTS usage_tracking (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,

  total_minutes NUMERIC DEFAULT 0,
  total_calls INTEGER DEFAULT 0,
  total_calls_today INTEGER DEFAULT 0,
  total_tokens BIGINT DEFAULT 0,

  current_plan TEXT,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- STEP 3: FUNCTIONS & SEARCH

-- RAG Search Function
CREATE OR REPLACE FUNCTION match_embeddings (
  query_embedding VECTOR(1536),
  match_threshold FLOAT,
  match_count INT,
  target_agent_id UUID
)
RETURNS TABLE (
  id BIGINT,
  chunk_text TEXT,
  similarity FLOAT
)
LANGUAGE sql STABLE
AS $$
  SELECT
    embeddings.id,
    embeddings.chunk_text,
    1 - (embeddings.embedding <=> query_embedding) AS similarity
  FROM embeddings
  WHERE 
    embeddings.agent_id = target_agent_id
    AND 1 - (embeddings.embedding <=> query_embedding) > match_threshold
  ORDER BY similarity DESC
  LIMIT match_count;
$$;

-- STEP 4: SECURITY HARDENING (RLS)

-- Enable RLS on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE agents ENABLE ROW LEVEL SECURITY;
ALTER TABLE knowledge_files ENABLE ROW LEVEL SECURITY;
ALTER TABLE embeddings ENABLE ROW LEVEL SECURITY;
ALTER TABLE calls ENABLE ROW LEVEL SECURITY;
ALTER TABLE phone_numbers ENABLE ROW LEVEL SECURITY;
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE usage_tracking ENABLE ROW LEVEL SECURITY;

-- 1. Users can only see their own profile
DROP POLICY IF EXISTS "Users can manage own profile" ON users;
CREATE POLICY "Users can manage own profile" ON users 
  FOR ALL USING (auth.uid() = id);

-- 2. Agents: Access restricted to owner
DROP POLICY IF EXISTS "Users can manage own agents" ON agents;
CREATE POLICY "Users can manage own agents" ON agents 
  FOR ALL USING (auth.uid() = user_id);

-- 3. Knowledge: Restricted to agent owner
DROP POLICY IF EXISTS "Users can manage own knowledge" ON knowledge_files;
CREATE POLICY "Users can manage own knowledge" ON knowledge_files 
  FOR ALL USING (auth.uid() = user_id);

-- 4. Calls: Restricted via Agent mapping
DROP POLICY IF EXISTS "Users can view own calls" ON calls;
CREATE POLICY "Users can view own calls" ON calls 
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM agents 
      WHERE agents.id = calls.agent_id 
      AND agents.user_id = auth.uid()
    )
  );

-- 5. Routing: Restricted to owner
DROP POLICY IF EXISTS "Users can view own numbers" ON phone_numbers;
CREATE POLICY "Users can view own numbers" ON phone_numbers 
  FOR SELECT USING (auth.uid() = user_id);

-- 6. Usage: Restricted to owner
DROP POLICY IF EXISTS "Users can view own usage" ON usage_tracking;
CREATE POLICY "Users can view own usage" ON usage_tracking 
  FOR SELECT USING (auth.uid() = user_id);

-- STEP 5: PERFORMANCE INDEXES
CREATE INDEX IF NOT EXISTS idx_embeddings_agent ON embeddings(agent_id);
CREATE INDEX IF NOT EXISTS idx_calls_agent ON calls(agent_id);
CREATE INDEX IF NOT EXISTS idx_phone_routing ON phone_numbers(phone_number);
CREATE INDEX IF NOT EXISTS idx_appointments_user ON appointments(user_id);
