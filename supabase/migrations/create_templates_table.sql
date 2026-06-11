-- ============================================================
-- Migration: Create templates table for JSON-driven engine
-- Run this in Supabase SQL Editor
-- ============================================================

-- Create ENUM types
CREATE TYPE template_status AS ENUM ('draft', 'published', 'archived');
CREATE TYPE template_category AS ENUM ('ats', 'executive', 'creative', 'fresh_graduate');

-- Create the templates table
CREATE TABLE IF NOT EXISTS templates (
  id            UUID              DEFAULT gen_random_uuid() PRIMARY KEY,
  name          VARCHAR(255)      NOT NULL,
  thumbnail     TEXT,
  config        JSONB             NOT NULL,
  version       INTEGER           NOT NULL DEFAULT 1,
  status        template_status   NOT NULL DEFAULT 'draft',
  category      template_category NOT NULL DEFAULT 'ats',
  is_premium    BOOLEAN           NOT NULL DEFAULT FALSE,
  tags          TEXT[]            NOT NULL DEFAULT '{}'::TEXT[],
  owner_id      UUID              REFERENCES auth.users(id) ON DELETE SET NULL,
  clone_count   INTEGER           NOT NULL DEFAULT 0,
  created_at    TIMESTAMPTZ       NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ       NOT NULL DEFAULT NOW()
);

-- Indices for fast lookups
CREATE INDEX IF NOT EXISTS idx_templates_status_category  ON templates(status, category);
CREATE INDEX IF NOT EXISTS idx_templates_premium          ON templates(is_premium);
CREATE INDEX IF NOT EXISTS idx_templates_tags             ON templates USING gin(tags);
CREATE INDEX IF NOT EXISTS idx_templates_config_gin       ON templates USING gin(config);

-- Row Level Security
ALTER TABLE templates ENABLE ROW LEVEL SECURITY;

-- Anyone can read published templates
CREATE POLICY "Public read published templates"
  ON templates FOR SELECT
  USING (status = 'published');

-- Authenticated admins can do everything
-- (Adjust the inner SELECT to match your user table/column setup)
CREATE POLICY "Admin full access"
  ON templates FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM "user" u
      WHERE u.email = auth.jwt() ->> 'email'
        AND u.type = 'admin'
    )
  );
