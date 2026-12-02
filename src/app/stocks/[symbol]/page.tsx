import { StockDetailPage } from "@/components/StockDetailPage";
import { getEnrichedStock } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function Page({
  params,
}: {
  params: Promise<{ symbol: string }>;
}) {
  const { symbol } = await params;
  let stock = null as Awaited<ReturnType<typeof getEnrichedStock>>["stock"];
  let notes = [] as Awaited<ReturnType<typeof getEnrichedStock>>["notes"];

  try {
    const result = await getEnrichedStock(symbol);
    stock = result.stock;
    notes = result.notes;
  } catch {
    stock = null;
    notes = [];
  }

  return (
    <StockDetailPage
      symbol={symbol.toUpperCase()}
      initialStock={stock}
      initialNotes={notes}
    />
  );
}
