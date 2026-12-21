import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  // Always advertise the canonical public origin, not a deployment alias.
  const baseUrl = "https://offqira.com";

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin/", "/dashboard/"],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
