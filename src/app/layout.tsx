import type { Metadata } from "next";
import { Outfit } from "next/font/google"; // Modern sans-serif often used in fintech
import "./globals.css";

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  display: 'swap',
});

export const metadata: Metadata = {
  title: "FinCalc | Premium Loan & Mortgage Calculator",
  description: "Advanced financial modeling tool with real-time analytics.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${outfit.className} min-h-screen bg-[hsl(var(--background))] text-[hsl(var(--foreground))] selection:bg-primary/30`}>
        {children}
      </body>
    </html>
  );
}
