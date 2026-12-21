import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["/","/quick-invoice","/open-source-invoice-generator","/guides/how-to-create-an-invoice","/invoice-generator-for-freelancers","/guides/how-to-save-an-invoice-as-pdf","/guides/how-to-send-an-invoice-by-email","/invoice-template","/documentation","/documentation/getting-started","/documentation/customers","/documentation/invoices","/documentation/quick-invoice","/documentation/payments","/documentation/proof-and-status","/documentation/logo-and-settings","/documentation/privacy","/documentation/developer","/documentation/walkthrough","/legal/terms","/legal/privacy","/legal/data-retention"].map(path => ({ url: "https://welp.co.in" + path }));
}
