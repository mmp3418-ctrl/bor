import { HomePage } from "@/components/HomePage";
import { DataLoadError, getEnrichedStocks } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function Page() {
  let featured = [] as Awaited<ReturnType<typeof getEnrichedStocks>>;
  let error: string | null = null;

  try {
    const stocks = await getEnrichedStocks();
    featured = [...stocks]
      .sort(
        (a, b) =>
          Math.abs(b.quote?.percentChange ?? 0) - Math.abs(a.quote?.percentChange ?? 0),
      )
      .slice(0, 4);
  } catch (err) {
    error =
      err instanceof DataLoadError
        ? err.message
        : err instanceof Error
          ? err.message
          : null;
    console.error("[page/home]", error, err);
  }

  return <HomePage featured={featured} initialError={error} />;
}
