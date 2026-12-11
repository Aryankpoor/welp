import type { Metadata } from "next";
import { PT_Sans } from "next/font/google";
import React from "react";
import AppNavigation from "@/app/components/AppNavigation";
import "./globals.css";

const font = PT_Sans({ weight: ["400", "700"], subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Welp — Invoicing made simple",
  description: "Manage customers and create invoices with Welp.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={font.className}>
        <AppNavigation />
        <br />
        <br />
        {children}
      </body>
    </html>
  );
}
