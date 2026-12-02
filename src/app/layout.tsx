import type { Metadata } from "next";
import { IBM_Plex_Sans_Arabic, IBM_Plex_Sans, IBM_Plex_Mono } from "next/font/google";
import { AppProviders } from "@/context/AppProviders";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { getPlatformSettings } from "@/lib/data";
import { DEFAULT_PLATFORM_NAME } from "@/lib/constants";
import "./globals.css";

const ibmPlexArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-ibm-plex-arabic",
  display: "swap",
});

const ibmPlexSans = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-ibm-plex-sans",
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-ibm-plex-mono",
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
    <html
      lang="ar"
      dir="rtl"
      className={`${ibmPlexArabic.variable} ${ibmPlexSans.variable} ${ibmPlexMono.variable} h-full`}
      suppressHydrationWarning
    >
      <body className="flex min-h-full flex-col overflow-x-clip bg-background text-ink antialiased">
        <AppProviders initialSettings={initialSettings}>
          <Header />
          <main className="relative z-0 min-w-0 flex-1 overflow-x-clip">{children}</main>
          <Footer />
        </AppProviders>
      </body>
    </html>
  );
}
