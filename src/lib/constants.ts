export const ENV = {
  FINNHUB_API_KEY:
    process.env.NEXT_PUBLIC_FINNHUB_API_KEY ||
    "dc841cpr01qmf0if70rgdc841cpr01qmf0if70s0",
  SUPABASE_URL:
    process.env.NEXT_PUBLIC_SUPABASE_URL ||
    "https://bkchxepmfwyemgfobpjp.supabase.co",
  SUPABASE_ANON_KEY:
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    "sb_publishable_d3JWjc-jHy3cyC-6kJySWA_igcAIqtU",
} as const;

export const DEFAULT_PLATFORM_NAME = "منصة البورصة والتحليل المالي";
export const DEFAULT_USD_TO_LYD = 7.5;
/** News stays off until Admin explicitly enables it. */
export const DEFAULT_NEWS_ENABLED = false;

export type CuratedSector =
  | "technology"
  | "finance"
  | "healthcare"
  | "energy"
  | "consumer"
  | "industrial"
  | "automotive";

export interface CuratedStock {
  symbol: string;
  name: string;
  sector: CuratedSector;
  nameAr?: string;
}

/** Broad liquid US/global universe used alongside Supabase active stocks. */
export const DEFAULT_STOCKS: CuratedStock[] = [
  // Technology
  { symbol: "AAPL", name: "Apple Inc.", sector: "technology", nameAr: "أبل" },
  { symbol: "MSFT", name: "Microsoft Corporation", sector: "technology", nameAr: "مايكروسوفت" },
  { symbol: "NVDA", name: "NVIDIA Corporation", sector: "technology", nameAr: "إنفيديا" },
  { symbol: "GOOGL", name: "Alphabet Inc.", sector: "technology", nameAr: "ألفابت" },
  { symbol: "META", name: "Meta Platforms, Inc.", sector: "technology", nameAr: "ميتا" },
  { symbol: "AVGO", name: "Broadcom Inc.", sector: "technology", nameAr: "برودكوم" },
  { symbol: "ORCL", name: "Oracle Corporation", sector: "technology", nameAr: "أوراكل" },
  { symbol: "CRM", name: "Salesforce, Inc.", sector: "technology", nameAr: "سيلزفورس" },
  { symbol: "AMD", name: "Advanced Micro Devices", sector: "technology", nameAr: "إيه إم دي" },
  { symbol: "INTC", name: "Intel Corporation", sector: "technology", nameAr: "إنتل" },
  { symbol: "CSCO", name: "Cisco Systems, Inc.", sector: "technology", nameAr: "سيسكو" },
  { symbol: "ADBE", name: "Adobe Inc.", sector: "technology", nameAr: "أدوبي" },
  { symbol: "IBM", name: "International Business Machines", sector: "technology", nameAr: "آي بي إم" },
  { symbol: "QCOM", name: "QUALCOMM Incorporated", sector: "technology", nameAr: "كوالكوم" },
  { symbol: "TXN", name: "Texas Instruments", sector: "technology", nameAr: "تكساس إنسترومنتس" },

  // Finance
  { symbol: "JPM", name: "JPMorgan Chase & Co.", sector: "finance", nameAr: "جي بي مورغان" },
  { symbol: "BAC", name: "Bank of America Corp.", sector: "finance", nameAr: "بنك أوف أمريكا" },
  { symbol: "WFC", name: "Wells Fargo & Company", sector: "finance", nameAr: "ويلز فارجو" },
  { symbol: "GS", name: "Goldman Sachs Group", sector: "finance", nameAr: "جولدمان ساكس" },
  { symbol: "MS", name: "Morgan Stanley", sector: "finance", nameAr: "مورغان ستانلي" },
  { symbol: "V", name: "Visa Inc.", sector: "finance", nameAr: "فيزا" },
  { symbol: "MA", name: "Mastercard Incorporated", sector: "finance", nameAr: "ماستركارد" },
  { symbol: "AXP", name: "American Express Company", sector: "finance", nameAr: "أمريكان إكسبريس" },
  { symbol: "BLK", name: "BlackRock, Inc.", sector: "finance", nameAr: "بلاك روك" },
  { symbol: "SCHW", name: "Charles Schwab Corporation", sector: "finance", nameAr: "تشارلز شواب" },

  // Healthcare
  { symbol: "JNJ", name: "Johnson & Johnson", sector: "healthcare", nameAr: "جونسون آند جونسون" },
  { symbol: "UNH", name: "UnitedHealth Group", sector: "healthcare", nameAr: "يونايتد هيلث" },
  { symbol: "PFE", name: "Pfizer Inc.", sector: "healthcare", nameAr: "فايزر" },
  { symbol: "MRK", name: "Merck & Co., Inc.", sector: "healthcare", nameAr: "ميرك" },
  { symbol: "ABBV", name: "AbbVie Inc.", sector: "healthcare", nameAr: "آبيفي" },
  { symbol: "LLY", name: "Eli Lilly and Company", sector: "healthcare", nameAr: "إيلي ليلي" },
  { symbol: "TMO", name: "Thermo Fisher Scientific", sector: "healthcare", nameAr: "ثيرمو فيشر" },
  { symbol: "AMGN", name: "Amgen Inc.", sector: "healthcare", nameAr: "أمجين" },

  // Consumer
  { symbol: "AMZN", name: "Amazon.com, Inc.", sector: "consumer", nameAr: "أمازون" },
  { symbol: "WMT", name: "Walmart Inc.", sector: "consumer", nameAr: "وول مارت" },
  { symbol: "COST", name: "Costco Wholesale", sector: "consumer", nameAr: "كوستكو" },
  { symbol: "PG", name: "Procter & Gamble", sector: "consumer", nameAr: "بروكتر آند جامبل" },
  { symbol: "KO", name: "Coca-Cola Company", sector: "consumer", nameAr: "كوكا كولا" },
  { symbol: "PEP", name: "PepsiCo, Inc.", sector: "consumer", nameAr: "بيبسيكو" },
  { symbol: "MCD", name: "McDonald's Corporation", sector: "consumer", nameAr: "ماكدونالدز" },
  { symbol: "NKE", name: "NIKE, Inc.", sector: "consumer", nameAr: "نايكي" },
  { symbol: "SBUX", name: "Starbucks Corporation", sector: "consumer", nameAr: "ستاربكس" },
  { symbol: "DIS", name: "The Walt Disney Company", sector: "consumer", nameAr: "ديزني" },

  // Energy
  { symbol: "XOM", name: "Exxon Mobil Corporation", sector: "energy", nameAr: "إكسون موبيل" },
  { symbol: "CVX", name: "Chevron Corporation", sector: "energy", nameAr: "شيفرون" },
  { symbol: "COP", name: "ConocoPhillips", sector: "energy", nameAr: "كونوكو فيليبس" },
  { symbol: "SLB", name: "Schlumberger Limited", sector: "energy", nameAr: "شلمبرجير" },
  { symbol: "EOG", name: "EOG Resources, Inc.", sector: "energy", nameAr: "إي أو جي" },

  // Industrial
  { symbol: "CAT", name: "Caterpillar Inc.", sector: "industrial", nameAr: "كاتربيلر" },
  { symbol: "GE", name: "GE Aerospace", sector: "industrial", nameAr: "جنرال إلكتريك" },
  { symbol: "HON", name: "Honeywell International", sector: "industrial", nameAr: "هونيويل" },
  { symbol: "UPS", name: "United Parcel Service", sector: "industrial", nameAr: "يو بي إس" },
  { symbol: "BA", name: "Boeing Company", sector: "industrial", nameAr: "بوينغ" },
  { symbol: "RTX", name: "RTX Corporation", sector: "industrial", nameAr: "آر تي إكس" },
  { symbol: "DE", name: "Deere & Company", sector: "industrial", nameAr: "جون دير" },

  // Automotive
  { symbol: "TSLA", name: "Tesla, Inc.", sector: "automotive", nameAr: "تسلا" },
  { symbol: "F", name: "Ford Motor Company", sector: "automotive", nameAr: "فورد" },
  { symbol: "GM", name: "General Motors Company", sector: "automotive", nameAr: "جنرال موتورز" },
  { symbol: "TM", name: "Toyota Motor Corporation", sector: "automotive", nameAr: "تويوتا" },
  { symbol: "RIVN", name: "Rivian Automotive", sector: "automotive", nameAr: "ريفيان" },
];

export const SECTOR_KEYS: Array<CuratedSector | "all"> = [
  "all",
  "technology",
  "finance",
  "healthcare",
  "energy",
  "consumer",
  "industrial",
  "automotive",
];

export const MARKET_API_BASE = "https://finnhub.io/api/v1";
export const MARKET_BATCH_SIZE = 10;
