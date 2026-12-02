import { NextResponse } from "next/server";
import { DataLoadError, getEnrichedStocks } from "@/lib/data";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const stocks = await getEnrichedStocks();
    return NextResponse.json({ stocks, error: null });
  } catch (err) {
    const message =
      err instanceof DataLoadError
        ? err.message
        : err instanceof Error
          ? err.message
          : "Failed to load stocks";
    console.error("[api/stocks]", message, err);
    return NextResponse.json({ stocks: [], error: message }, { status: 503 });
  }
}
