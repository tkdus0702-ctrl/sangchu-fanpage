import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = "https://sangchu-fanpage.vercel.app";
  return ["/", "/profile", "/schedule", "/songbook", "/notice", "/statistics"].map(path => ({
    url: `${base}${path}`,
  }));
}
