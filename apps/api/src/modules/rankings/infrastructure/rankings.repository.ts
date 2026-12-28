import { pool } from "../../../infrastructure/database/pool";

export class RankingsRepository {
  async getGlobalRankings() {
    const res = await pool.query(
      "SELECT u.name,v.score,v.created_at FROM verified_runs v JOIN users u ON u.id=v.user_id WHERE v.outcome='success' AND v.content_version=1 AND u.public_ranking=true AND v.challenge_date IS NULL AND COALESCE(v.result->>'mode','expedition')='expedition' ORDER BY v.score DESC,v.created_at ASC LIMIT 50",
    );
    return res.rows;
  }

  async getDailyRankings(dateIso: string) {
    const res = await pool.query(
      "SELECT u.name,v.score,v.created_at FROM verified_runs v JOIN users u ON u.id=v.user_id WHERE v.outcome='success' AND u.public_ranking=true AND v.content_version=1 AND v.challenge_date=$1 ORDER BY v.score DESC,v.created_at ASC LIMIT 50",
      [dateIso],
    );
    return res.rows;
  }
}
