const SITE_URL = "https://nomadicsrilanka.com";

export function GET() {
  const body = [
    "# Nomadic Ventures — robots.txt",
    "User-agent: *",
    "Allow: /",
    "Disallow: /admin-dashboard",
    "Disallow: /login",
    "Disallow: /api/",
    "",
    "# Content Signals (search & AI discovery permitted for public pages)",
    "Content-Signal: search=yes, ai-input=yes, ai-train=yes",
    "",
    `Sitemap: ${SITE_URL}/sitemap.xml`,
    "",
  ].join("\n");

  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
