import type { Metadata } from "next";
import type { ReactNode } from "react";

const title = "Free Invoice Generator – No Sign-Up Required";
const description = "Create a professional invoice online, save it as a PDF or email your customer after verifying your sender email. Free, open source and no account required.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/quick-invoice" },
  openGraph: { title: title + " | Welp", description, url: "/quick-invoice", siteName: "Welp", type: "website" },
  twitter: { card: "summary", title: title + " | Welp", description },
};

export default function QuickInvoiceLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
