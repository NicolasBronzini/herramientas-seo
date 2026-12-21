"use client";
import { trackEvent } from "@/lib/track";
import { WAITLIST_URL } from "@/lib/site";

export function ProBox({ text }: { text: string }) {
  const href = WAITLIST_URL || "#pro";
  return (
    <aside id="pro" className="mt-10 rounded-2xl border border-indigo-200 bg-indigo-50 p-5">
      <p className="text-sm font-semibold text-indigo-900">Versión Pro (próximamente)</p>
      <p className="mt-1 text-sm text-indigo-800">{text}</p>
      <a
        href={href}
        target={WAITLIST_URL ? "_blank" : undefined}
        rel="noopener noreferrer"
        onClick={() => trackEvent("pro_click")}
        className="btn mt-3"
      >
        Quiero que me avisen
      </a>
    </aside>
  );
}
