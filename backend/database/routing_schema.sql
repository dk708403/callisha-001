-- TABLE: phone_numbers
-- Purpose: Maps specific Twilio numbers to AI Agents and Businesses.
-- Enables multi-tenant routing intelligence.

CREATE TABLE IF NOT EXISTS phone_numbers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    agent_id UUID REFERENCES agents(id) ON DELETE SET NULL,
    
    phone_number TEXT UNIQUE NOT NULL, -- e.g. +1415XXXXXXX
    friendly_name TEXT,
    
    provider TEXT DEFAULT 'twilio',
    is_active BOOLEAN DEFAULT TRUE,
    
    metadata JSONB DEFAULT '{}',
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index for ultra-fast routing lookups
CREATE INDEX IF NOT EXISTS idx_phone_routing ON phone_numbers(phone_number);

-- RLS Policy: Users can only see their own assigned numbers
ALTER TABLE phone_numbers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own numbers" ON phone_numbers FOR SELECT USING (auth.uid() = user_id);
