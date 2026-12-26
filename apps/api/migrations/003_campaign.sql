ALTER TABLE profiles
  ADD COLUMN IF NOT EXISTS campaign_flags jsonb NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS completed_missions jsonb NOT NULL DEFAULT '[]'::jsonb;

ALTER TABLE verified_runs
  ADD COLUMN IF NOT EXISTS mission_id text;
