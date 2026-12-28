import type { WebSocket } from "ws";
import type {
  Command,
  Run,
} from "../../../../../../packages/game-core/src/index";

import type { Supplies } from "../../../../../../packages/contracts/src/index";
import type { SessionSetup } from "../../../../../../packages/game-content/src/worlds";

export type RoomMember = {
  user: string;
  species: number;
  ready: boolean;
  socket?: WebSocket;
  seq: number;
  command: Command;
  lastInput: number;
  /** Capítulos do jogador ao entrar; relidos do banco na partida. */
  flags: string[];
  supplies?: Supplies;
  /** Resposta à oferta de melhoria, guardada até o próximo tick. */
  choice?: { offer: number; index: number };
  /** Ticks com conexão ativa: define quem participou. */
  present: number;
  leftAt?: number;
};

export type Room = {
  code: string;
  host: string;
  public: boolean;
  daily?: string;
  members: RoomMember[];
  updated: number;
  setup: SessionSetup;
  starting?: boolean;
  run?: Run;
  id?: string;
  timer?: ReturnType<typeof setInterval>;
  ending?: boolean;
};

export type RoomInfo = {
  code: string;
  host: string;
  public: boolean;
  daily?: string;
  started: boolean;
  setup: SessionSetup;
  members: {
    user: string;
    species: number;
    ready: boolean;
    connected: boolean;
    /** Se a missão da sala conta para este jogador. */
    eligible: boolean;
  }[];
};

export const idleCommand = (): Command => ({
  move: { x: 0, z: 0 },
  aim: { x: 0, z: -1 },
});
