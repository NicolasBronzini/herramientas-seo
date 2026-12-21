import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${SITE_URL}/`, changeFrequency: "monthly", priority: 1 },
    { url: `${SITE_URL}/dividir-pdf`, changeFrequency: "monthly", priority: 0.9 },
    { url: `${SITE_URL}/comprimir-pdf`, changeFrequency: "monthly", priority: 0.9 },
    { url: `${SITE_URL}/rotar-pdf`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/privacidad`, changeFrequency: "yearly", priority: 0.2 },
  ];
}
