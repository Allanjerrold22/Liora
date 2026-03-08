import type { Metadata } from "next";
import { Inter, Literata } from "next/font/google";
import "./globals.css";
import { ToastProvider } from "@/components/ui/Toast";

export const dynamic = "force-dynamic";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const literata = Literata({
  variable: "--font-literata",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Liora Studio",
  description: "Read, annotate, and collaborate on documents together",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.variable} ${literata.variable} font-sans antialiased text-gray-900 bg-background`}>
        <ToastProvider>
          {children}
        </ToastProvider>
      </body>
    </html>
  );
}
