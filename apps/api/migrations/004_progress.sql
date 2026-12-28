-- Progresso online com os mesmos campos do save local: inventário, mochila, golpes, coleção, laboratório.
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS progress jsonb NOT NULL DEFAULT '{}'::jsonb;
-- Uma linha por operação que mexe em saldo ou estoque: repetir o pedido não repete o efeito.
CREATE TABLE IF NOT EXISTS progress_ledger (
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  op_id text NOT NULL,
  kind text NOT NULL,
  payload jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, op_id)
);
-- Coleções das extrações já verificadas entram no progresso; antes elas não eram guardadas na conta.
UPDATE profiles p SET progress = jsonb_build_object('collection', c.ids)
FROM (
  SELECT u.user_id, jsonb_agg(DISTINCT u.id) AS ids FROM (
    SELECT user_id, jsonb_array_elements(COALESCE(result->'captured','[]'::jsonb)) AS id FROM verified_runs WHERE outcome='success'
    UNION ALL SELECT user_id, unnest(ARRAY['906','909','912'])::jsonb FROM profiles
  ) u GROUP BY u.user_id
) c WHERE c.user_id=p.user_id AND p.progress='{}'::jsonb;
