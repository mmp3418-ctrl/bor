import { HomePage } from "@/components/HomePage";
import { getEnrichedStocks } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function Page() {
  let featured = [] as Awaited<ReturnType<typeof getEnrichedStocks>>;
  try {
    const stocks = await getEnrichedStocks();
    featured = [...stocks]
      .sort(
        (a, b) =>
          Math.abs(b.quote?.percentChange ?? 0) - Math.abs(a.quote?.percentChange ?? 0),
      )
      .slice(0, 4);
  } catch {
    featured = [];
  }

  return <HomePage featured={featured} />;
}
