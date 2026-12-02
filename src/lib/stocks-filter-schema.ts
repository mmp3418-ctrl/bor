import { z } from "zod";

export const stocksFilterSchema = z.object({
  query: z.string().max(80),
  filter: z.enum(["all", "gainers", "losers", "notes"]),
  sector: z.enum([
    "all",
    "technology",
    "finance",
    "healthcare",
    "energy",
    "consumer",
    "industrial",
    "automotive",
  ]),
  sort: z.enum(["default", "price_desc", "gainers", "losers"]),
});

export type StocksFilterValues = z.infer<typeof stocksFilterSchema>;

export const stocksFilterDefaults: StocksFilterValues = {
  query: "",
  filter: "all",
  sector: "all",
  sort: "default",
};
