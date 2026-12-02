import type { StockNote, StockNotePreview } from "./types";

export function noteBody(note: StockNote): string {
  return (note.content || "").trim();
}

export function noteSnippet(note: StockNote, max = 110): string {
  const body = noteBody(note);
  const source = (note.title || body).trim();
  if (!source) return "";
  if (source.length <= max) return source;
  return `${source.slice(0, max).trim()}…`;
}

export function normalizeSentiment(value: string | null | undefined): string {
  return (value || "").trim().toLowerCase();
}

export function toNotePreview(note: StockNote): StockNotePreview {
  return {
    id: String(note.id),
    title: note.title || null,
    snippet: noteSnippet(note),
    sentiment: note.sentiment || null,
    target_price: typeof note.target_price === "number" ? note.target_price : null,
  };
}
