import { StockDetailPage } from "@/components/StockDetailPage";
import { DataLoadError, getEnrichedStock } from "@/lib/data";
import { normalizeSymbol } from "@/lib/symbol";

export const dynamic = "force-dynamic";

export default async function Page({
  params,
}: {
  params: Promise<{ symbol: string }>;
}) {
  const { symbol } = await params;
  const normalized = normalizeSymbol(symbol);
  let stock = null as Awaited<ReturnType<typeof getEnrichedStock>>["stock"];
  let notes = [] as Awaited<ReturnType<typeof getEnrichedStock>>["notes"];
  let error: string | null = null;

  try {
    const result = await getEnrichedStock(normalized);
    stock = result.stock;
    notes = result.notes;
  } catch (err) {
    error =
      err instanceof DataLoadError
        ? err.message
        : err instanceof Error
          ? err.message
          : null;
    console.error("[page/stock-detail]", error, err);
  }

  return (
    <StockDetailPage
      symbol={normalized}
      initialStock={stock}
      initialNotes={notes}
      initialError={error}
    />
  );
}
