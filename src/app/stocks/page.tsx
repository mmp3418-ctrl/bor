import { StocksPage } from "@/components/StocksPage";
import { getEnrichedStocks } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function Page() {
  let stocks = [] as Awaited<ReturnType<typeof getEnrichedStocks>>;
  try {
    stocks = await getEnrichedStocks();
  } catch {
    stocks = [];
  }
  return <StocksPage initialStocks={stocks} />;
}
