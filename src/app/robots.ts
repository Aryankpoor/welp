import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/api/",
        "/home",
        "/dashboard",
        "/create-invoice",
        "/invoices",
        "/customers",
        "/settings",
        "/help",
        "/mail",
        "/email",
        "/extract",
        "/history",
        "/pay/",
        "/sign-in",
        "/sign-up",
        "/auth/",
      ],
    },
    sitemap: "https://welp.co.in/sitemap.xml",
  };
}
