"""
Callisha — Database Migration SQL
Run these in Supabase SQL Editor to create the required tables.
"""

MIGRATION_SQL = """
-- ============================================
-- Callisha AI Voice Receptionist — Database Schema
-- Run this in Supabase SQL Editor
-- ============================================

-- Enable UUID generation
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ── Clinics ─────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS clinics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    phone_number TEXT,
    address TEXT,
    timezone TEXT DEFAULT 'UTC',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ── Agents ──────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS agents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    clinic_id UUID REFERENCES clinics(id) ON DELETE CASCADE,
    business_name TEXT NOT NULL,
    greeting TEXT,
    voice TEXT DEFAULT 'alloy',
    language TEXT DEFAULT 'en',
    booking_rules TEXT,
    faq_knowledge TEXT,
    fallback_response TEXT,
    transfer_phrase TEXT,
    system_prompt_override TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ── Calls ───────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS calls (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    call_sid TEXT UNIQUE NOT NULL,
    stream_sid TEXT,
    caller_number TEXT,
    called_number TEXT,
    clinic_id UUID REFERENCES clinics(id) ON DELETE SET NULL,
    status TEXT DEFAULT 'ended',
    started_at TIMESTAMPTZ,
    ended_at TIMESTAMPTZ,
    duration_seconds FLOAT,
    interruption_count INTEGER DEFAULT 0,
    avg_latency_ms FLOAT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_calls_call_sid ON calls(call_sid);
CREATE INDEX IF NOT EXISTS idx_calls_clinic_id ON calls(clinic_id);
CREATE INDEX IF NOT EXISTS idx_calls_caller ON calls(caller_number);

-- ── Transcripts ─────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS transcripts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    call_sid TEXT REFERENCES calls(call_sid) ON DELETE CASCADE,
    call_id UUID REFERENCES calls(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ── Extracted Info ──────────────────────────────────────────

CREATE TABLE IF NOT EXISTS extracted_info (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    call_sid TEXT REFERENCES calls(call_sid) ON DELETE CASCADE,
    call_id UUID REFERENCES calls(id) ON DELETE CASCADE,
    caller_name TEXT,
    caller_phone TEXT,
    appointment_date TEXT,
    appointment_time TEXT,
    intent TEXT,
    urgency TEXT,
    notes TEXT,
    requires_followup BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ── Appointments ────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS appointments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    call_sid TEXT REFERENCES calls(call_sid) ON DELETE SET NULL,
    call_id UUID REFERENCES calls(id) ON DELETE SET NULL,
    clinic_id UUID REFERENCES clinics(id) ON DELETE SET NULL,
    patient_name TEXT,
    patient_phone TEXT,
    appointment_date TEXT,
    appointment_time TEXT,
    status TEXT DEFAULT 'pending',
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_appointments_clinic ON appointments(clinic_id);
CREATE INDEX IF NOT EXISTS idx_appointments_date ON appointments(appointment_date);

-- ── RLS Policies (basic) ────────────────────────────────────

ALTER TABLE clinics ENABLE ROW LEVEL SECURITY;
ALTER TABLE agents ENABLE ROW LEVEL SECURITY;
ALTER TABLE calls ENABLE ROW LEVEL SECURITY;
ALTER TABLE transcripts ENABLE ROW LEVEL SECURITY;
ALTER TABLE extracted_info ENABLE ROW LEVEL SECURITY;
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;

-- Service role can do everything (backend uses service key)
CREATE POLICY "service_role_all" ON clinics FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "service_role_all" ON agents FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "service_role_all" ON calls FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "service_role_all" ON transcripts FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "service_role_all" ON extracted_info FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "service_role_all" ON appointments FOR ALL USING (true) WITH CHECK (true);

-- ── Insert default test clinic ──────────────────────────────

INSERT INTO clinics (name, phone_number, address) 
VALUES ('Bright Smile Dental Clinic', '+1234567890', '123 Main Street, Downtown Medical Center, Suite 200')
ON CONFLICT DO NOTHING;
"""

if __name__ == "__main__":
    print(MIGRATION_SQL)
