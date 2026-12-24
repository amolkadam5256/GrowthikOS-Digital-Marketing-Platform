import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { isRtlLocale, localeMeta } from "@/i18n/config";
import { getRequestLocale } from "@/i18n/server";
import { SmoothScroll } from "@/components/providers/SmoothScroll";
import { CommandPalette } from "@/components/providers/CommandPalette";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { Toaster } from "@/components/ui/toaster";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "GrowthikOS | AI marketing platform by Growthik Media",
    template: "%s | GrowthikOS",
  },
  description:
    "GrowthikOS brings SEO, ads, CRM, email, WhatsApp, automation and reporting into one marketing platform.",
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"
  ),
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: "GrowthikOS",
  },
  robots: {
    index: process.env.NEXT_PUBLIC_ENVIRONMENT !== "development",
    follow: process.env.NEXT_PUBLIC_ENVIRONMENT !== "development",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = await getRequestLocale();

  return (
    <html
      lang={localeMeta[locale].intlLocale}
      dir={isRtlLocale(locale) ? "rtl" : "ltr"}
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <ThemeProvider>
          <SmoothScroll>
            {children}
            <CommandPalette />
            <Toaster />
          </SmoothScroll>
        </ThemeProvider>
      </body>
    </html>
  );
}
