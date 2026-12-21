export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://example.vercel.app").replace(/\/$/, "");
export const WAITLIST_URL = process.env.NEXT_PUBLIC_WAITLIST_URL ?? "";
export const ADS_ENABLED = process.env.NEXT_PUBLIC_ADS === "true";
