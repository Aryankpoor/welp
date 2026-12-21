import type { Metadata } from "next";
import LandingPage from "./components/LandingPage";

const description = "Create, download and email invoices for free without an account, or manage customers and track payments in Welp's open-source invoicing workspace.";

export const metadata: Metadata = {
  title: "Free & Open Source Invoice Generator",
  description,
  alternates: { canonical: "/" },
  openGraph: { title: "Welp — Free & Open Source Invoice Generator", description, url: "/", siteName: "Welp", type: "website" },
  twitter: { card: "summary", title: "Welp — Free & Open Source Invoice Generator", description },
};

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "WebSite", "@id": "https://welp.co.in/#website", name: "Welp", url: "https://welp.co.in/" },
    { "@type": "WebApplication", "@id": "https://welp.co.in/#app", name: "Welp", url: "https://welp.co.in/", applicationCategory: "BusinessApplication", operatingSystem: "Any", description, isAccessibleForFree: true, offers: { "@type": "Offer", price: "0", priceCurrency: "USD" } },
    { "@type": "SoftwareSourceCode", name: "Welp source code", codeRepository: "https://github.com/Aryankpoor/welp", programmingLanguage: "TypeScript", license: "https://github.com/Aryankpoor/welp/blob/main/LICENSE", targetProduct: { "@id": "https://welp.co.in/#app" } },
  ],
};

export default function Page() {
  return <><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }} /><LandingPage /></>;
}
