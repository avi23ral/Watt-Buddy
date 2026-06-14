import { useGetBrainTomorrow } from "@workspace/api-client-react";
import { BrainBadge } from "@/components/brain-badge";
import { formatZar } from "@/lib/format";
import { Cloud } from "lucide-react";

/**
 * Moment 2: tomorrow's forecast strip, shown above the energy chart. The Brain
 * looks one day ahead — peak window, expected dispatch value, cloud cover.
 */
export function BrainForecast() {
  const { data: tomorrow, isLoading } = useGetBrainTomorrow();
  if (isLoading || !tomorrow) return null;

  const { peakWindow, expectedDispatchRand, cloudCoverPercent } = tomorrow;
  const hasDispatch = expectedDispatchRand.high > 0;

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-primary/10 bg-primary/[0.03] px-4 py-3">
      <div className="flex items-center gap-3">
        <BrainBadge />
        <div className="text-sm text-primary">
          <span className="font-bold">Tomorrow's peak:</span>{" "}
          {peakWindow.start}–{peakWindow.end}
          {hasDispatch && (
            <>
              {" · expected dispatch "}
              <span className="font-bold tabular-nums text-accent">
                {formatZar(expectedDispatchRand.low)}–{formatZar(expectedDispatchRand.high)}
              </span>
            </>
          )}
        </div>
      </div>
      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <Cloud className="h-3.5 w-3.5" />
        {cloudCoverPercent}% cloud cover
      </div>
    </div>
  );
}
