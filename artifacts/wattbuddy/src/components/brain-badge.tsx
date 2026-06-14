import { Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * The SunPay Brain badge. Highveld Gold background, Deep Karoo navy text,
 * pill-rounded, 12px. Reused in every Brain moment across the app.
 * (Brief calls for ti-sparkles; lucide Sparkles is used as the project's
 * only icon set — no new icon dependency added.)
 */
export function BrainBadge({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full bg-signal text-primary font-bold uppercase tracking-[0.04em] leading-none",
        "px-2 py-1 text-[12px]",
        className,
      )}
    >
      <Sparkles className="h-3 w-3" fill="currentColor" />
      Brain
    </span>
  );
}
