import type { WebSocket } from "ws";
import type {
  Command,
  Run,
} from "../../../../../../packages/game-core/src/index";

export type RoomMember = {
  user: string;
  species: number;
  ready: boolean;
  socket?: WebSocket;
  seq: number;
  command: Command;
  lastInput: number;
};

export type Room = {
  code: string;
  host: string;
  public: boolean;
  daily?: string;
  members: RoomMember[];
  updated: number;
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
  members: {
    user: string;
    species: number;
    ready: boolean;
    connected: boolean;
  }[];
};

export const idleCommand = (): Command => ({
  move: { x: 0, z: 0 },
  aim: { x: 0, z: -1 },
});
