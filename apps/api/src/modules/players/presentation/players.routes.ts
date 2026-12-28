import type { FastifyPluginAsync } from "fastify";
import { BadRequestError, UnauthorizedError } from "../../../shared/errors";
import { jsonObject } from "../../../shared/schemas";
import type { AuthService } from "../../auth/application/auth.service";
import { Rejected, type Action } from "../../../../../../packages/contracts/src/index";
import { ProgressRepository } from "../infrastructure/progress.repository";
import { PlayersRepository } from "../infrastructure/players.repository";

export function playersRoutes(
  authService: AuthService,
  repo = new PlayersRepository(),
  progress = new ProgressRepository(),
): FastifyPluginAsync {
  return async (app) => {
    app.get("/v1/profile", { schema: { tags: ["players"] } }, async (req) => {
      const id = await authService.resolveSubject(req.cookies.exp_session);
      if (!id) throw new UnauthorizedError();
      return repo.getProfileWithHistory(id);
    });

    app.get("/v1/catalog", { schema: { tags: ["players"] } }, async () => ({
      version: 1,
      starters: [906, 909, 912],
    }));

    app.post<{ Body: { op: string; action: Action } }>(
      "/v1/profile/actions",
      {
        schema: {
          tags: ["players"],
          body: jsonObject({
            op: { type: "string", pattern: "^[A-Za-z0-9-]{8,64}$" },
            action: jsonObject(
              {
                type: { type: "string", enum: ["buy", "sell", "carry", "train", "equip", "study", "report", "deliver", "claim", "annotate", "master", "gear", "path"] },
                item: { type: "string", maxLength: 40 },
                quantity: { type: "integer", minimum: 0, maximum: 99 },
                species: { type: "integer" },
                move: { type: "string", maxLength: 40 },
                biome: { type: "string", maxLength: 40 },
                to: { type: "integer" },
                achievement: { type: "string", maxLength: 40 },
              },
              ["type"],
            ),
          }),
        },
      },
      async (req) => {
        const id = await authService.resolveSubject(req.cookies.exp_session);
        if (!id) throw new UnauthorizedError();
        try {
          return await progress.act(id, req.body.op, req.body.action);
        } catch (err) {
          if (err instanceof Rejected) throw new BadRequestError(err.message);
          throw err;
        }
      },
    );

    app.post<{ Body: { enabled: boolean } }>(
      "/v1/ranking-opt-in",
      {
        schema: {
          tags: ["players"],
          body: jsonObject({ enabled: { type: "boolean" } }),
          response: { 200: jsonObject({ ok: { type: "boolean" } }) },
        },
      },
      async (req) => {
        const id = await authService.resolveSubject(req.cookies.exp_session);
        if (!id) throw new UnauthorizedError();
        await repo.setPublicRanking(id, req.body.enabled);
        return { ok: true };
      },
    );
  };
}
