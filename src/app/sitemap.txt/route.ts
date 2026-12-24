import sitemap from "../sitemap";

export const dynamic = "force-static";

export function GET() {
  const urls = sitemap().map(({ url }) => url).join("\n") + "\n";

  return new Response(urls, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
