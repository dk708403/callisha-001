-- Migration: Add knowledge_sources to calls table
ALTER TABLE calls ADD COLUMN IF NOT EXISTS knowledge_sources JSONB;
