export const jsonObject = (
  properties: Record<string, unknown>,
  required = Object.keys(properties),
) => ({
  type: "object",
  properties,
  required,
  additionalProperties: false,
});

export const credentialsSchema = jsonObject({
  name: {
    type: "string",
    minLength: 3,
    maxLength: 24,
    pattern: "^[a-zA-Z0-9_-]+$",
  },
  password: { type: "string", minLength: 10, maxLength: 128 },
});

export const roomCodeSchema = { type: "string", pattern: "^[A-F0-9]{10}$" };
/** Só o formato: existir no elenco e estar na coleção são conferidos pelo domínio. */
export const speciesSchema = { type: "integer", minimum: 1, maximum: 9999 };
export const setupSchema = jsonObject(
  {
    world: { type: "string", maxLength: 40 },
    mode: { type: "string", enum: ["expedition", "survivors", "bossrush"] },
    contract: { type: "string", enum: ["research", "defense"] },
    missionId: { type: "string", maxLength: 40 },
    eventId: { type: "string", maxLength: 40 },
  },
  ["world", "mode", "contract"],
);
export const errorResponseSchema = jsonObject({
  error: { type: "string" },
});
