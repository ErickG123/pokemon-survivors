import type { FastifyInstance } from "fastify";
import swagger from "@fastify/swagger";

export async function registerSwaggerPlugin(app: FastifyInstance) {
  await app.register(swagger, {
    openapi: {
      info: {
        title: "Expeditions API",
        version: "1.0.0",
        description:
          "API autoritativa do Field Atlas / Expeditions (autenticação, perfis, salas cooperativas, rankings).",
      },
      tags: [
        { name: "system", description: "Saúde e prontidão do serviço" },
        { name: "auth", description: "Registro, login e sessões" },
        { name: "players", description: "Perfil, catálogo e preferências" },
        { name: "rankings", description: "Rankings globais e desafio diário" },
        { name: "multiplayer", description: "Salas cooperativas e WebSocket" },
      ],
    },
  });

  app.get("/openapi.json", { schema: { hide: true } }, async () =>
    app.swagger(),
  );
}
