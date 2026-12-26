ALTER TABLE users ADD COLUMN IF NOT EXISTS public_ranking boolean NOT NULL DEFAULT false;
ALTER TABLE verified_runs ADD COLUMN IF NOT EXISTS challenge_date date;
CREATE INDEX IF NOT EXISTS daily_ranking_idx ON verified_runs(challenge_date,score DESC,created_at);
