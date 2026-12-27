import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";
import "./globals.css";

const defaultUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "http://localhost:3000";

const description =
  "Évite les météores, attrape les étoiles et grimpe au classement.";

export const metadata: Metadata = {
  metadataBase: new URL(defaultUrl),
  title: { default: "Météore Arena", template: "%s | Météore Arena" },
  description,
  openGraph: {
    title: "Météore Arena",
    description,
    locale: "fr_FR",
    type: "website",
  },
};

export const viewport: Viewport = { themeColor: "#060b1a" };

const geistSans = Geist({
  variable: "--font-geist-sans",
  display: "swap",
  subsets: ["latin"],
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr">
      <body className={`${geistSans.className} antialiased`}>{children}</body>
    </html>
  );
}
