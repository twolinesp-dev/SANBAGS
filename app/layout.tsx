import type { Metadata } from "next";
import { Inter, Outfit } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
});

import { ImageProvider } from "@/components/ImageProvider";

export const metadata: Metadata = {
  title: "SANBAGS | Premium Bag Manufacturing Since 1996",
  description: "Crafting luxury, high-quality bags for school, travel, and business since 1996.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${outfit.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-off-white text-dark-text selection:bg-brand-gold selection:text-white">
        <ImageProvider>
          {children}
        </ImageProvider>
      </body>
    </html>
  );
}
