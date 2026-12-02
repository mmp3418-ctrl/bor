# منصة البورصة والتحليل المالي

Modern bilingual (AR/EN) financial & stock market platform built with Next.js App Router, TypeScript, Tailwind CSS, and Supabase.

## Setup

1. Install dependencies:

```bash
npm install
```

2. Environment variables are already prepared in `.env.local` / `.env.example`:

```env
NEXT_PUBLIC_FINNHUB_API_KEY=...
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
```

3. Run the development server:

```bash
npm run dev
```

## Pages

- `/` Home
- `/stocks` Stocks directory
- `/stocks/[symbol]` Stock details & analyst notes
- `/news` Financial news
