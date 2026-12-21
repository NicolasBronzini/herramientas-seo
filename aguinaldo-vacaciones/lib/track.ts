"use client";
import { track } from "@vercel/analytics";

export function trackEvent(name: "tool_used" | "pro_click") {
  try {
    track(name);
  } catch {
    /* analytics nunca debe romper la herramienta */
  }
}
