import { campaignMissions } from "../../../../../../packages/game-content/src/campaign";
import { pool } from "../../../infrastructure/database/pool";

export type AwardResultInput = {
  outcome: string;
  credits: number;
  research: number;
  damage: number;
  defeated: number;
  ticks: number;
};

export class ExpeditionsRepository {
  async awardRunRewards(
    runId: string,
    userId: string,
    seed: number,
    result: AwardResultInput,
    challengeDate?: string,
    missionId?: string,
  ): Promise<void> {
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      const score =
        result.outcome === "success"
          ? Math.max(
              0,
              result.defeated * 100 +
                result.damage -
                Math.floor(result.ticks / 60),
            )
          : 0;
      const ins = await client.query(
        "INSERT INTO verified_runs(run_id,user_id,seed,content_version,outcome,score,result,challenge_date,mission_id) VALUES($1,$2,$3,1,$4,$5,$6,$7,$8) ON CONFLICT DO NOTHING RETURNING run_id",
        [
          runId,
          userId,
          seed,
          result.outcome,
          score,
          result,
          challengeDate || null,
          missionId || null,
        ],
      );
      if (ins.rowCount) {
        let bonusCredits = 0;
        let bonusResearch = 0;
        const mission =
          result.outcome === "success" && missionId
            ? campaignMissions.find((m) => m.id === missionId)
            : undefined;
        if (mission) {
          const prof = await client.query<{
            campaign_flags: string[];
            completed_missions: string[];
          }>(
            "SELECT campaign_flags, completed_missions FROM profiles WHERE user_id=$1 FOR UPDATE",
            [userId],
          );
          const flags = prof.rows[0]?.campaign_flags || [];
          const completed = prof.rows[0]?.completed_missions || [];
          const eligible =
            (!mission.requiresFlag || flags.includes(mission.requiresFlag)) &&
            !completed.includes(mission.id);
          if (eligible) {
            bonusCredits = mission.bonusCredits;
            bonusResearch = mission.bonusResearch;
            const nextFlags = flags.includes(mission.grantFlag)
              ? flags
              : [...flags, mission.grantFlag];
            const nextCompleted = [...completed, mission.id];
            await client.query(
              "UPDATE profiles SET campaign_flags=$1::jsonb, completed_missions=$2::jsonb WHERE user_id=$3",
              [
                JSON.stringify(nextFlags),
                JSON.stringify(nextCompleted),
                userId,
              ],
            );
          }
        }
        await client.query(
          "UPDATE profiles SET credits=credits+$1,research=research+$2 WHERE user_id=$3",
          [
            result.credits + bonusCredits,
            result.research + bonusResearch,
            userId,
          ],
        );
      }
      await client.query("COMMIT");
    } catch (err) {
      await client.query("ROLLBACK");
      throw err;
    } finally {
      client.release();
    }
  }
}
