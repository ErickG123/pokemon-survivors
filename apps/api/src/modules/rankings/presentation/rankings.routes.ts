import type { FastifyPluginAsync } from "fastify";
import { RankingsRepository } from "../infrastructure/rankings.repository";

export function rankingsRoutes(
  repo = new RankingsRepository(),
): FastifyPluginAsync {
  return async (app) => {
    app.get("/v1/rankings", { schema: { tags: ["rankings"] } }, async () => ({
      entries: await repo.getGlobalRankings(),
    }));

    app.get(
      "/v1/daily-ranking",
      { schema: { tags: ["rankings"] } },
      async () => ({
        entries: await repo.getDailyRankings(
          new Date().toISOString().slice(0, 10),
        ),
      }),
    );

    app.get("/v1/daily", { schema: { tags: ["rankings"] } }, async () => {
      const date = new Date().toISOString().slice(0, 10);
      return {
        version: 1,
        date,
        seed: Number(date.replaceAll("-", "")),
        contract: "research",
      };
    });
  };
}
