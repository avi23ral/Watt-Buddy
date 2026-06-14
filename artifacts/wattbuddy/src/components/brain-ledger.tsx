import { useGetBrainLedger } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { BrainBadge } from "@/components/brain-badge";
import { formatZar, formatRelativeTime } from "@/lib/format";
import { Check } from "lucide-react";

/**
 * Moment 4: the action ledger. What the Brain actually did for this household
 * this month — each row leads with the action and ends with the Rand it earned.
 */
export function BrainLedger() {
  const { data, isLoading } = useGetBrainLedger();
  const entries = (data?.entries ?? []).slice(0, 5);
  const earning = entries.filter((e) => e.actionType !== "watch");

  if (isLoading) return null;

  return (
    <Card>
      <CardContent className="p-6 space-y-4">
        <div className="flex items-center gap-2">
          <BrainBadge />
          <h3 className="text-sm font-bold text-primary">What the Brain did for you this month</h3>
        </div>

        {earning.length === 0 ? (
          <p className="text-sm text-muted-foreground leading-relaxed">
            {entries[0]?.description ??
              "Watching your area for opportunities. Upgrades unlock automated actions."}
          </p>
        ) : (
          <ul className="divide-y divide-border/60">
            {earning.map((entry) => (
              <li key={entry.id} className="flex items-center gap-3 py-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent/10">
                  <Check className="h-3.5 w-3.5 text-accent" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-medium text-foreground truncate">
                    {entry.description}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {formatRelativeTime(entry.timestamp)}
                  </div>
                </div>
                <div className="text-sm font-bold tabular-nums text-accent shrink-0">
                  + {formatZar(entry.resultRand)}
                </div>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
