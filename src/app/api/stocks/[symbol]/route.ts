import { NextResponse } from "next/server";
import { DataLoadError, getEnrichedStock } from "@/lib/data";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: { params: Promise<{ symbol: string }> },
) {
  try {
    const { symbol } = await context.params;
    const result = await getEnrichedStock(symbol);
    return NextResponse.json({ ...result, error: null });
  } catch (err) {
    const message =
      err instanceof DataLoadError
        ? err.message
        : err instanceof Error
          ? err.message
          : "Failed to load stock";
    console.error("[api/stocks/symbol]", message, err);
    return NextResponse.json({ stock: null, notes: [], error: message }, { status: 503 });
  }
}
