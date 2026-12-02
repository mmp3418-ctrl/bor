import { NextResponse } from "next/server";
import { getFilteredNews, getPlatformSettings } from "@/lib/data";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const [news, settings] = await Promise.all([getFilteredNews(), getPlatformSettings()]);
    return NextResponse.json({
      news: settings.news_enabled ? news : [],
      newsEnabled: settings.news_enabled,
    });
  } catch {
    return NextResponse.json({ news: [], newsEnabled: false });
  }
}
