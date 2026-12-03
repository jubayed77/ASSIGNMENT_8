
import type { Metadata } from "next";
import { Playfair_Display, Inter, Geist } from "next/font/google";

import "./globals.css";

import { cn } from "@/lib/utils";
import type { LayoutProps } from "@/types";
import NavBarpage from "@/components/home/navbar/NabBar";
import Footer from "@/components/home/footer/Footer";
import ToastProvider from "@/components/toast-provider";

const geist = Geist({ subsets: ["latin"], variable: "--font-sans" });

const playfair = Playfair_Display({
  variable: "--font-heading",
  subsets: ["latin"],
  weight: ["600", "700"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-body",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Book Library",
  description: "A small online book library to explore and discover books.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={cn(
        "h-full",
        playfair.variable,
        inter.variable,
        "font-sans",
        geist.variable
      )}
    >
      <body className="flex min-h-full flex-col overflow-x-hidden">

        <NavBarpage />

        <div className="flex w-full flex-1 flex-col">{children}</div>

        <Footer />

        <ToastProvider />
      </body>
    </html>
  );
}
