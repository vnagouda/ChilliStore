import type { Metadata, Viewport } from "next";
import {
  Cormorant_Garamond,
  Plus_Jakarta_Sans,
  Source_Code_Pro,
} from "next/font/google";
import { MotionConfig } from "framer-motion";
import { CartProvider } from "@/context/CartContext";
import { SmoothScrollProvider } from "@/components/SmoothScrollProvider";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jakarta",
  display: "swap",
});

const sourceCode = Source_Code_Pro({
  subsets: ["latin"],
  weight: ["500", "600"],
  variable: "--font-source-code",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Y V R Chilli — Single-Origin Andhra Chilies & Cold-Ground Powders",
  description:
    "Forged by the Andhra Sun. Luxury single-origin sun-dried whole chilies and sub-38°C cold-ground powders from heritage family farms in Guntur and Prakasam.",
  keywords: [
    "Y V R Chilli",
    "Guntur Sannam S4",
    "Teja Volcanic Chili Powder",
    "Byadgi Velvet",
    "Andhra Pradesh Chilies",
    "Single-Origin Spices India",
  ],
};

export const viewport: Viewport = {
  themeColor: "#0B0909",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`dark ${cormorant.variable} ${jakarta.variable} ${sourceCode.variable}`}
    >
      <body className="bg-surface text-on-surface font-body antialiased selection:bg-primary selection:text-on-primary">
        <MotionConfig reducedMotion="user">
          <CartProvider>
            <SmoothScrollProvider>{children}</SmoothScrollProvider>
          </CartProvider>
        </MotionConfig>
      </body>
    </html>
  );
}
