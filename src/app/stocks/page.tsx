import { StocksPage } from "@/components/StocksPage";
import { DataLoadError, getEnrichedStocks } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function Page() {
  let stocks = [] as Awaited<ReturnType<typeof getEnrichedStocks>>;
  let error: string | null = null;

  try {
    stocks = await getEnrichedStocks();
  } catch (err) {
    error =
      err instanceof DataLoadError
        ? err.message
        : err instanceof Error
          ? err.message
          : null;
    console.error("[page/stocks]", error, err);
  }

  return <StocksPage initialStocks={stocks} initialError={error} />;
}
