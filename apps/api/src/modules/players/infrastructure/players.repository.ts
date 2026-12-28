import { pool } from "../../../infrastructure/database/pool";
import { ProgressRepository } from "./progress.repository";

export class PlayersRepository {
  async getProfileWithHistory(userId: string) {
    const profileRes = await pool.query(
      "SELECT u.id,u.name,u.public_ranking FROM users u WHERE u.id=$1",
      [userId],
    );
    const historyRes = await pool.query(
      "SELECT run_id,outcome,score,created_at FROM verified_runs WHERE user_id=$1 ORDER BY created_at DESC LIMIT 50",
      [userId],
    );
    return {
      ...profileRes.rows[0],
      ...(await new ProgressRepository().get(userId)),
      history: historyRes.rows,
    };
  }

  async setPublicRanking(userId: string, enabled: boolean): Promise<void> {
    await pool.query("UPDATE users SET public_ranking=$1 WHERE id=$2", [
      enabled,
      userId,
    ]);
  }
}
