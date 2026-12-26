import type { FastifyPluginAsync } from "fastify";
import { UnauthorizedError } from "../../../shared/errors";
import {
  jsonObject,
  roomCodeSchema,
  speciesSchema,
} from "../../../shared/schemas";
import type { AuthService } from "../../auth/application/auth.service";
import type { RoomService } from "../application/room.service";

export function multiplayerRoutes(
  authService: AuthService,
  roomService: RoomService,
): FastifyPluginAsync {
  return async (app) => {
    const requireUser = async (token?: string): Promise<string> => {
      const id = await authService.resolveSubject(token);
      if (!id) throw new UnauthorizedError();
      return id;
    };

    app.get("/v1/rooms", { schema: { tags: ["multiplayer"] } }, async () => ({
      rooms: roomService.listPublicRooms(),
    }));

    app.post<{ Body: { species: number; public: boolean; daily?: boolean } }>(
      "/v1/rooms",
      {
        schema: {
          tags: ["multiplayer"],
          body: jsonObject(
            {
              species: speciesSchema,
              public: { type: "boolean" },
              daily: { type: "boolean" },
            },
            ["species", "public"],
          ),
        },
      },
      async (req) => {
        const id = await requireUser(req.cookies.exp_session);
        return roomService.createRoom(
          id,
          req.body.species,
          req.body.public,
          req.body.daily,
        );
      },
    );

    app.post<{ Params: { code: string }; Body: { species: number } }>(
      "/v1/rooms/:code/join",
      {
        schema: {
          tags: ["multiplayer"],
          params: jsonObject({ code: roomCodeSchema }),
          body: jsonObject({ species: speciesSchema }),
        },
      },
      async (req) => {
        const id = await requireUser(req.cookies.exp_session);
        return roomService.joinRoom(req.params.code, id, req.body.species);
      },
    );

    app.post<{ Params: { code: string }; Body: { ready: boolean } }>(
      "/v1/rooms/:code/ready",
      {
        schema: {
          tags: ["multiplayer"],
          params: jsonObject({ code: roomCodeSchema }),
          body: jsonObject({ ready: { type: "boolean" } }),
        },
      },
      async (req) => {
        const id = await requireUser(req.cookies.exp_session);
        return roomService.readyRoom(req.params.code, id, req.body.ready);
      },
    );

    for (const action of ["start", "leave"] as const) {
      app.post<{ Params: { code: string } }>(
        `/v1/rooms/:code/${action}`,
        {
          schema: {
            tags: ["multiplayer"],
            params: jsonObject({ code: roomCodeSchema }),
          },
        },
        async (req) => {
          const id = await requireUser(req.cookies.exp_session);
          return action === "start"
            ? roomService.startRoom(req.params.code, id)
            : roomService.leaveRoom(req.params.code, id);
        },
      );
    }

    app.get<{ Params: { code: string } }>(
      "/v1/rooms/:code/socket",
      {
        websocket: true,
        schema: {
          tags: ["multiplayer"],
          params: jsonObject({ code: roomCodeSchema }),
        },
      },
      async (socket, req) => {
        try {
          const id = await authService.resolveSubject(req.cookies.exp_session);
          if (!id) throw new Error();
          roomService.connectSocket(req.params.code, id, socket);
        } catch {
          socket.close(1008, "Acesso negado");
        }
      },
    );
  };
}
