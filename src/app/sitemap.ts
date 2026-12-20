import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["/","/documentation","/documentation/getting-started","/documentation/customers","/documentation/invoices","/documentation/payments","/documentation/proof-and-status","/documentation/logo-and-settings","/documentation/privacy","/documentation/developer","/documentation/walkthrough","/legal/terms","/legal/privacy","/legal/data-retention"].map(path => ({ url: "https://welp.co.in" + path }));
}
