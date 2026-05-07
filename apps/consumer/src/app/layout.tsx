import type { Metadata } from "next";
import { Playfair_Display, Inter } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { LanguageProvider } from "@/components/providers/LanguageProvider";
import { SiteConfigProvider } from "@/components/providers/SiteConfigProvider";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import WhatsAppButton from "@/components/ui/WhatsAppButton";
import { getSiteInit } from "@/lib/api";

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

// Dynamic metadata — pulled from site config at build/ISR time
export async function generateMetadata(): Promise<Metadata> {
  const siteData = await getSiteInit();
  const { seo, brand } = siteData.config;

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

  return {
    metadataBase: new URL(siteUrl),
    title: seo.seo_title,
    description: seo.seo_description,
    keywords: seo.seo_keywords,
    icons: {
      icon: brand.logo_url,
      apple: brand.logo_url,
    },
    openGraph: {
      title: seo.seo_title,
      description: brand.tagline,
      type: "website",
      images: [seo.og_image_url],
    },
  };
}

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  viewportFit: 'cover',
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Fetch all site config from API (ISR with 5 min revalidation)
  const siteData = await getSiteInit();

  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${playfair.variable} ${inter.variable} antialiased`}
      >
        <LanguageProvider>
          <ThemeProvider>
            <SiteConfigProvider initialData={siteData}>
              <Header />
              <main>{children}</main>
              <Footer />
              <WhatsAppButton />
            </SiteConfigProvider>
          </ThemeProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
