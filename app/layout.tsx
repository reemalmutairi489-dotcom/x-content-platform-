import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";
import Link from "next/link";

const geist = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "X Content Platform",
  description: "AI-powered X content strategy and posting",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${geist.variable} h-full antialiased`}>
      <body className="min-h-full bg-gray-950 text-gray-100">
        <nav className="border-b border-gray-800 px-6 py-4 flex items-center gap-8">
          <span className="font-semibold text-white tracking-tight">X Content</span>
          <div className="flex gap-6 text-sm text-gray-400">
            <Link href="/" className="hover:text-white transition-colors">Studio</Link>
            <Link href="/competitors" className="hover:text-white transition-colors">Competitors</Link>
            <Link href="/strategy" className="hover:text-white transition-colors">Strategy</Link>
            <Link href="/history" className="hover:text-white transition-colors">History</Link>
          </div>
        </nav>
        <main className="max-w-4xl mx-auto px-6 py-10">{children}</main>
      </body>
    </html>
  );
}
