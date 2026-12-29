import { STATE_BOARDS, type StateBoard } from "./stateBoards";

/** URL slug for a state's bids page, e.g. "New Mexico" → "new-mexico". */
export const stateSlug = (b: StateBoard) => b.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
export const boardBySlug = (slug: string) => STATE_BOARDS.find((b) => stateSlug(b) === slug);
