import { ADS_ENABLED } from "@/lib/site";

/** Espacio publicitario. Queda apagado hasta que NEXT_PUBLIC_ADS=true. */
export function AdSlot({ slot = "principal" }: { slot?: string }) {
  if (!ADS_ENABLED) return null;
  return (
    <div
      data-ad-slot={slot}
      className="my-8 flex min-h-[90px] items-center justify-center rounded-xl border border-dashed border-slate-300 text-xs text-slate-400"
    >
      Publicidad
    </div>
  );
}
