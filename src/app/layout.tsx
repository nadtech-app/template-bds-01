import type { Metadata } from "next";
import Header from "@/components/sites/novasky/Header";
import Footer from "@/components/sites/novasky/Footer";
import "./globals.css";

export const metadata: Metadata = { title: { default: "NOVASKY", template: "%s | NOVASKY" }, description: "Kết nối cơ hội, lan tỏa giá trị, đồng hành bền vững." };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="vi" suppressHydrationWarning><head><link rel="preconnect" href="https://fonts.googleapis.com" /><link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" /><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Montserrat:wght@300;400;500;600;700;800&display=swap" /></head><body suppressHydrationWarning><Header />{children}<Footer /></body></html>;
}
