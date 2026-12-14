import type { Metadata, Viewport } from "next";
import "./globals.css";
import { AppStoreProvider } from "@/lib/store";

export const metadata: Metadata = {
  title: {
    default: "AgroVision — Botanical intelligence for every field",
    template: "%s · AgroVision",
  },
  description:
    "AI-assisted crop disease detection, weather-based risk alerts, an agronomy assistant and a smart marketplace for growers — in English, Hindi and Bengali.",
};

export const viewport: Viewport = {
  themeColor: "#1d3427",
};

const FONTS =
  "https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300..700;1,9..144,300..600&family=Manrope:wght@400;500;600;700&family=Noto+Sans+Bengali:wght@400;500;600;700&family=Noto+Sans+Devanagari:wght@400;500;600;700&family=Noto+Serif+Bengali:wght@400;500&family=Noto+Serif+Devanagari:wght@400;500&display=swap";

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link rel="preconnect" href="https://images.unsplash.com" />
        {/* Fonts load at runtime so builds work without network access. */}
        <link rel="stylesheet" href={FONTS} />
      </head>
      <body className="min-h-full bg-ivory text-ink">
        <AppStoreProvider>{children}</AppStoreProvider>
      </body>
    </html>
  );
}
