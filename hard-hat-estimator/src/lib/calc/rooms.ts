import { n } from "./util";

export const MAX_ROOMS = 6;

/** Extra-room fields shared by drywall and paint: r{i}l, r{i}w and optional r{i}h (0 = same height as room 1). */
export interface RoomsInput {
  length: number; width: number; height: number;
  /** How many rooms (1–6). */
  rooms?: number;
  /** Optional extra wall area (sq ft) for closets, soffits, bulkheads and other odd surfaces. */
  extraArea?: number;
  r2l?: number; r2w?: number; r2h?: number; r3l?: number; r3w?: number; r3h?: number; r4l?: number; r4w?: number; r4h?: number;
  r5l?: number; r5w?: number; r5h?: number; r6l?: number; r6w?: number; r6h?: number;
}

/** Room sizes as [length, width, wall height], room 1 first. */
export function roomList(input: RoomsInput): [number, number, number][] {
  const count = Math.min(MAX_ROOMS, Math.max(1, Math.round(n(input.rooms) || 1)));
  const H = n(input.height);
  const rec = input as unknown as Record<string, number>;
  const rooms: [number, number, number][] = [[n(input.length), n(input.width), H]];
  for (let i = 2; i <= count; i++) rooms.push([n(rec[`r${i}l`]), n(rec[`r${i}w`]), n(rec[`r${i}h`]) || H]);
  return rooms;
}

export const describeRooms = (rooms: [number, number, number][]) =>
  rooms.map(([l, w, h]) => `${l}×${w}${h !== rooms[0][2] ? `×${h}` : ""}`).join(", ");
