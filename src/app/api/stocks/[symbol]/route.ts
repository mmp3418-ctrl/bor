import { NextResponse } from "next/server";
import { getEnrichedStock } from "@/lib/data";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: { params: Promise<{ symbol: string }> },
) {
  try {
    const { symbol } = await context.params;
    const result = await getEnrichedStock(symbol);
    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ stock: null, notes: [] });
  }
}
