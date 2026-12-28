import { describe, it, expect } from "vitest";
import {
  hashPassword,
  verifyPassword,
} from "../apps/api/src/modules/auth/application/password";
import { RoomService } from "../apps/api/src/modules/multiplayer/application/room.service";
import { ExpeditionsRepository } from "../apps/api/src/modules/expeditions/infrastructure/expeditions.repository";

describe("API — Unidade (Auth Password e RoomService)", () => {
  it("gera hash scrypt único com salt e verifica corretamente", async () => {
    const h1 = await hashPassword("secret-pass-123");
    const h2 = await hashPassword("secret-pass-123");
    expect(h1).not.toBe(h2);
    expect(await verifyPassword("secret-pass-123", h1)).toBe(true);
    expect(await verifyPassword("wrong-pass-123", h1)).toBe(false);
    expect(await verifyPassword("secret-pass-123", "malformed")).toBe(false);
  });

  it("gerencia ciclo de vida da sala cooperativa com invariantes", async () => {
    const svc = new RoomService(new ExpeditionsRepository());
    const room = svc.createRoom("user-1", 906, true);
    expect(room.code).toMatch(/^[A-F0-9]{10}$/);
    expect(svc.listPublicRooms()).toHaveLength(1);

    // Duplicate user or invalid species rejected
    expect(() => svc.createRoom("user-1", 906, true)).toThrow();
    expect(() => svc.joinRoom(room.code, "user-2", 999)).toThrow();

    const joined = svc.joinRoom(room.code, "user-2", 909);
    expect(joined.members).toHaveLength(2);

    const ready = svc.readyRoom(room.code, "user-2", true);
    expect(ready.members[1].ready).toBe(true);

    // Cannot start without active sockets & all ready
    await expect(svc.startRoom(room.code, "user-1")).rejects.toThrow();

    // Host transfer on leave
    svc.leaveRoom(room.code, "user-1");
    expect(svc.listPublicRooms()[0].host).toBe("user-2");
    svc.leaveRoom(room.code, "user-2");
    expect(svc.listPublicRooms()).toHaveLength(0);
    await svc.shutdown();
  });
});
