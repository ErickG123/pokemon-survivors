CREATE TABLE IF NOT EXISTS users (
 id uuid PRIMARY KEY, name text UNIQUE NOT NULL, password_hash text NOT NULL, created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS sessions (
 token_hash text PRIMARY KEY, user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE, expires_at timestamptz NOT NULL
);
CREATE TABLE IF NOT EXISTS profiles (
 user_id uuid PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE, credits integer NOT NULL DEFAULT 0 CHECK(credits>=0), research integer NOT NULL DEFAULT 0 CHECK(research>=0)
);
CREATE TABLE IF NOT EXISTS verified_runs (
 run_id text NOT NULL, user_id uuid NOT NULL REFERENCES users(id), seed integer NOT NULL, content_version integer NOT NULL,
 outcome text NOT NULL, score integer NOT NULL CHECK(score>=0), result jsonb NOT NULL, created_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(run_id,user_id)
);
CREATE INDEX IF NOT EXISTS ranking_idx ON verified_runs(content_version,score DESC,created_at);
