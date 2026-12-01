import type { Metadata } from "next";
import { Playfair_Display, Inter, Geist } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import NavBarpage from "@/components/home/navbar/NabBar";
import FooterPage from "@/components/home/footer/footer";
import ToastProvider from "@/components/toast-provider";

const geist = Geist({subsets:['latin'],variable:'--font-sans'});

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
      className={cn("h-full", playfair.variable, inter.variable, "font-sans", geist.variable)}
    >
      <body className="flex min-h-full flex-col">
        <NavBarpage />
        <div className="flex flex-1 flex-col">{children}</div>
        <FooterPage />
        <ToastProvider />
      </body>
    </html>
  );
}
