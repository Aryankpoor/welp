import type { Metadata } from "next";
import React from "react";
import AppNavigation from "@/app/components/AppNavigation";
import WorkspaceShell from "@/app/components/WorkspaceShell";
import { WorkspaceMenuProvider } from "@/app/components/WorkspaceMenuContext";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://welp.co.in"),
  title: { default: "Welp — Free Invoicing Software", template: "%s | Welp" },
  description: "Manage customers and create invoices with Welp.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className="dark">
      <body>
        <WorkspaceMenuProvider>
          <AppNavigation />
          <WorkspaceShell>{children}</WorkspaceShell>
        </WorkspaceMenuProvider>
      </body>
    </html>
  );
}
