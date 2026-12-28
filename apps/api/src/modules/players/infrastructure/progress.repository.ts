import type { PoolClient } from "pg";
import {
  applyAction,
  depart,
  refund,
  repairProgress,
  type Action,
  type Progress,
  type Supplies,
} from "../../../../../../packages/contracts/src/index";
import { venture } from "../../../../../../packages/game-content/src/ventures";
import { pool } from "../../../infrastructure/database/pool";

type Row = { credits: number; research: number; campaign_flags: string[]; completed_missions: string[]; progress: Partial<Progress> };

/** Lê e bloqueia a linha até o fim da transação: operações do mesmo jogador entram em fila. */
export async function lockProgress(client: PoolClient, userId: string): Promise<Progress> {
  const res = await client.query<Row>(
    "SELECT credits,research,campaign_flags,completed_missions,progress FROM profiles WHERE user_id=$1 FOR UPDATE",
    [userId],
  );
  if (!res.rows[0]) throw new Error("Perfil inexistente");
  return toProgress(res.rows[0]);
}
const toProgress = (row: Row): Progress =>
  repairProgress({
    ...row.progress,
    credits: row.credits,
    research: row.research,
    campaignFlags: row.campaign_flags,
    completedMissions: row.completed_missions,
  });
export async function saveProgress(client: PoolClient, userId: string, p: Progress) {
  const { credits, research, campaignFlags, completedMissions, ...rest } = p;
  await client.query(
    "UPDATE profiles SET credits=$2,research=$3,campaign_flags=$4::jsonb,completed_missions=$5::jsonb,progress=$6::jsonb WHERE user_id=$1",
    [userId, credits, research, JSON.stringify(campaignFlags), JSON.stringify(completedMissions), JSON.stringify(rest)],
  );
}
export async function transaction<T>(work: (client: PoolClient) => Promise<T>): Promise<T> {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const out = await work(client);
    await client.query("COMMIT");
    return out;
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}
/** Registra a operação; devolve falso se ela já tinha acontecido. */
const claim = async (client: PoolClient, userId: string, opId: string, kind: string, payload: unknown) =>
  !!(
    await client.query(
      "INSERT INTO progress_ledger(user_id,op_id,kind,payload) VALUES($1,$2,$3,$4) ON CONFLICT DO NOTHING RETURNING op_id",
      [userId, opId, kind, JSON.stringify(payload)],
    )
  ).rowCount;

export class ProgressRepository {
  async get(userId: string): Promise<Progress> {
    const res = await pool.query<Row>(
      "SELECT credits,research,campaign_flags,completed_missions,progress FROM profiles WHERE user_id=$1",
      [userId],
    );
    if (!res.rows[0]) throw new Error("Perfil inexistente");
    return toProgress(res.rows[0]);
  }

  async act(userId: string, opId: string, action: Action): Promise<Progress> {
    return transaction(async (client) => {
      const before = await lockProgress(client, userId);
      if (!(await claim(client, userId, "act:" + opId, action.type, action))) return before;
      const after = applyAction(before, action);
      await saveProgress(client, userId, after);
      return after;
    });
  }

  /** Partida do grupo: todos têm a mochila debitada na mesma transação, ou ninguém tem. */
  async departAll(runId: string, users: string[], mode: string, call?: { eventId: string; host: string }): Promise<Record<string, { supplies: Supplies; progress: Progress }>> {
    return transaction(async (client) => {
      const out: Record<string, { supplies: Supplies; progress: Progress }> = {};
      // Ordem fixa evita bloqueio cruzado entre salas.
      for (const user of [...users].sort()) {
        const { progress, supplies } = depart(await lockProgress(client, user), mode, call?.eventId, call?.host === user);
        // O registro guarda também o material do evento: se a sessão não acontecer, volta tudo.
        const cost = call?.host === user ? venture(call.eventId)?.cost : undefined,
          taken = cost ? { ...supplies, [cost.item]: (supplies[cost.item] || 0) + cost.quantity } : supplies;
        if (await claim(client, user, "depart:" + runId, "depart", taken)) await saveProgress(client, user, progress);
        out[user] = { supplies, progress };
      }
      return out;
    });
  }

  /** Devolve a mochila de uma sessão que o servidor não conseguiu levar até o fim. */
  async refundRun(runId: string): Promise<void> {
    await transaction(async (client) => {
      const open = await client.query<{ user_id: string; payload: Supplies }>(
        "SELECT l.user_id,l.payload FROM progress_ledger l WHERE l.op_id=$1 AND NOT EXISTS(SELECT 1 FROM verified_runs v WHERE v.run_id=$2 AND v.user_id=l.user_id) ORDER BY l.user_id",
        ["depart:" + runId, runId],
      );
      for (const { user_id, payload } of open.rows) {
        const p = await lockProgress(client, user_id);
        if (await claim(client, user_id, "refund:" + runId, "refund", payload)) await saveProgress(client, user_id, refund(p, payload));
      }
    });
  }

  /** Partidas interrompidas por queda do processo. Nenhuma sessão dura duas horas. */
  async refundOrphans(): Promise<void> {
    const res = await pool.query<{ run: string }>(
      `SELECT DISTINCT substr(l.op_id,8) AS run FROM progress_ledger l
       WHERE l.kind='depart' AND l.created_at < now() - interval '2 hours'
         AND NOT EXISTS(SELECT 1 FROM progress_ledger r WHERE r.user_id=l.user_id AND r.op_id='refund:'||substr(l.op_id,8))
         AND NOT EXISTS(SELECT 1 FROM verified_runs v WHERE v.run_id=substr(l.op_id,8) AND v.user_id=l.user_id)`,
    );
    for (const { run } of res.rows) await this.refundRun(run);
  }
}
