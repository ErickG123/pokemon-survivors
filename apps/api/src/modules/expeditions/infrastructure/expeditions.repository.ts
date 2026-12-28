import { gainsOf, settle, type Gains, type RunResult } from "../../../../../../packages/contracts/src/index";
import { lockProgress, saveProgress, transaction } from "../../players/infrastructure/progress.repository";

export class ExpeditionsRepository {
  /** Grava o resultado e aplica as recompensas pela mesma regra do jogo local. Repetir a chamada não repete o ganho. */
  async settleRun(
    userId: string,
    result: RunResult,
    loot: Record<string, number> = {},
    challengeDate?: string,
  ): Promise<Gains | undefined> {
    return transaction(async (client) => {
      const before = await lockProgress(client, userId);
      const score =
        result.outcome === "success"
          ? Math.max(0, result.defeated * 100 + result.damage - Math.floor(result.ticks / 60))
          : 0;
      const ins = await client.query(
        "INSERT INTO verified_runs(run_id,user_id,seed,content_version,outcome,score,result,challenge_date,mission_id) VALUES($1,$2,$3,1,$4,$5,$6,$7,$8) ON CONFLICT DO NOTHING RETURNING run_id",
        [result.id, userId, result.seed, result.outcome, score, result, challengeDate || null, result.missionId || null],
      );
      if (!ins.rowCount) return undefined;
      const after = settle(before, result, loot);
      await saveProgress(client, userId, after);
      return gainsOf(before, after);
    });
  }
}
