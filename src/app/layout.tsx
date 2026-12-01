import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Toaster } from "sonner";
import { AppShell } from "@/components/layout/app-shell";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "PocketLedger — Personal Finance & Expense Tracker",
  description:
    "A little more mindful, every day. Minimalist personal finance tracker for managing monthly allowances, daily expenses, and budgets.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`}>
      <body className="min-h-full font-sans">
        <AppShell>{children}</AppShell>
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: "#FFFFFF",
              color: "#263B30",
              border: "1px solid #E3E7DF",
              borderRadius: "12px",
            },
          }}
        />
      </body>
    </html>
  );
}
