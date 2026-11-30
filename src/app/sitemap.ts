import type { MetadataRoute } from "next";
import { SITE_URL } from "@/data/site";
import { ALL_STAY_ROOMS } from "@/data/stay";

/* Every public page, including one entry per room, so Google can discover the whole site. */
export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const pages = ["", "/about", "/stay", "/restaurant", "/wellness", "/destinations", "/events", "/gallery", "/contact"];
  const rooms = ALL_STAY_ROOMS.map((r) => `/stay/${r.id}`);
  return [...pages, ...rooms].map((path) => ({
    url: `${SITE_URL}${path}`,
    lastModified: now,
    changeFrequency: "monthly" as const,
    priority: path === "" ? 1 : path.startsWith("/stay/") ? 0.6 : 0.8,
  }));
}
