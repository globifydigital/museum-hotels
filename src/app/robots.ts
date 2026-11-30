import type { MetadataRoute } from "next";
import { SITE_URL } from "@/data/site";

/* Allow all crawlers everywhere, and point them at the sitemap. Nothing on the site is index-blocked. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
