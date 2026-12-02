import { NextResponse } from "next/server";
import { getEnrichedStocks } from "@/lib/data";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const stocks = await getEnrichedStocks();
    return NextResponse.json({ stocks });
  } catch {
    return NextResponse.json({ stocks: [] });
  }
}
