const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 100;

/** Accepts the raw `limit` query value and returns 1..100, defaulting to 20. */
export function parseLimit(raw: unknown): number {
  if (typeof raw !== "string" || raw.trim() === "") return DEFAULT_LIMIT;
  const value = Number(raw);
  if (!Number.isFinite(value)) return DEFAULT_LIMIT;
  return Math.min(MAX_LIMIT, Math.max(1, Math.trunc(value)));
}