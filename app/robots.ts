import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/admin", "/add", "/queue-overlay", "/soop-test"] },
    sitemap: "https://sangchu-fanpage.vercel.app/sitemap.xml",
  };
}
