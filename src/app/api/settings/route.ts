import { NextResponse } from "next/server";
import { getPlatformSettings } from "@/lib/data";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const settings = await getPlatformSettings();
    return NextResponse.json({ settings });
  } catch {
    return NextResponse.json({
      settings: {
        platform_name: "منصة البورصة والتحليل المالي",
        usd_to_lyd: 7.5,
        news_enabled: true,
      },
    });
  }
}
