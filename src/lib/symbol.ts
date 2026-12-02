/** Normalize ticker symbols for consistent stocks / stock_notes matching. */
export function normalizeSymbol(value: string | null | undefined): string {
  return String(value || "")
    .trim()
    .toUpperCase();
}
