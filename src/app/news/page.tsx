import { NewsPage } from "@/components/NewsPage";
import { getFilteredNews, getPlatformSettings } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function Page() {
  let news = [] as Awaited<ReturnType<typeof getFilteredNews>>;
  let newsEnabled = true;

  try {
    const [items, settings] = await Promise.all([getFilteredNews(), getPlatformSettings()]);
    news = items;
    newsEnabled = settings.news_enabled;
  } catch {
    news = [];
    newsEnabled = true;
  }

  return <NewsPage initialNews={news} newsEnabled={newsEnabled} />;
}
