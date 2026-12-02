import type { Metadata } from "next";
import { Cairo, Manrope } from "next/font/google";
import { AppProviders } from "@/context/AppProviders";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { getPlatformSettings } from "@/lib/data";
import { DEFAULT_PLATFORM_NAME } from "@/lib/constants";
import "./globals.css";

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  variable: "--font-cairo",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  let name = DEFAULT_PLATFORM_NAME;
  try {
    const settings = await getPlatformSettings();
    name = settings.platform_name || DEFAULT_PLATFORM_NAME;
  } catch {
    name = DEFAULT_PLATFORM_NAME;
  }

  return {
    title: {
      default: name,
      template: `%s | ${name}`,
    },
    description:
      "منصة حديثة لتتبع الأسهم، تحويل الدولار إلى الدينار الليبي، وأخبار وتحليلات السوق المالية.",
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  let initialSettings = undefined as Awaited<ReturnType<typeof getPlatformSettings>> | undefined;
  try {
    initialSettings = await getPlatformSettings();
  } catch {
    initialSettings = undefined;
  }

  return (
    <html lang="ar" dir="rtl" className={`${cairo.variable} ${manrope.variable} h-full`} suppressHydrationWarning>
      <body className="min-h-full flex flex-col bg-[var(--background)] text-[var(--foreground)] antialiased">
        <AppProviders initialSettings={initialSettings}>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
        </AppProviders>
      </body>
    </html>
  );
}
