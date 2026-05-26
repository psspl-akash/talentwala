import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque } from "next/font/google";
import "./globals.css";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-bricolage",
  display: "swap",
  axes: ["opsz"],
});

export const viewport: Viewport = {
  themeColor: "#263291",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export const metadata: Metadata = {
  metadataBase: new URL("https://talentwale.com"),
  title: "India's #1 AI-Powered Job Site for Manufacturing Industries",
  description:
    "Find jobs in your city on Talentwale.com – India's 1st AI-powered job portal for manufacturing industries. Apply now for the latest vacancies and openings!",
  openGraph: {
    type: "website",
    title: "India's #1 AI-Powered Job Site for Manufacturing Industries",
    description:
      "Find jobs in your city on Talentwale.com – India's 1st AI-powered job portal for manufacturing industries. Apply now for the latest vacancies and openings!",
    url: "https://talentwale.com",
    siteName: "Talentwale",
    images: [
      {
        url: "/seo/default-og-image.jpg",
        width: 1200,
        height: 630,
        type: "image/jpeg",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "India's #1 AI-Powered Job Site for Manufacturing Industries",
    description:
      "Find jobs in your city on Talentwale.com – India's 1st AI-powered job portal for manufacturing industries.",
    site: "@Talentwale",
    images: ["/seo/default-og-image.jpg"],
  },
  icons: {
    icon: "/seo/favicon.ico",
    apple: "/seo/apple-touch-icon.png",
  },
  robots: "index, follow",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${bricolage.variable} h-full`}>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
