import { Link } from "wouter";
import { useGetBrainInsight } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetTrigger,
} from "@/components/ui/sheet";
import { BrainBadge } from "@/components/brain-badge";
import { formatZar } from "@/lib/format";
import { ArrowRight } from "lucide-react";

/**
 * Moment 1: the Brain's narrated next move. Replaces the static "Your next move"
 * card. Three lines (observation, recommendation, Rand value), a CTA, and a
 * "Why this?" sheet that opens the same reasoning already in the payload.
 */
export function BrainInsight() {
  const { data: insight, isLoading } = useGetBrainInsight();

  if (isLoading || !insight) {
    return (
      <Card className="border-l-[3px] border-l-signal bg-signal/[0.06]">
        <CardContent className="p-5">
          <div className="h-4 w-20 rounded bg-muted animate-pulse" />
          <div className="mt-4 h-16 rounded bg-muted/60 animate-pulse" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-l-[3px] border-l-signal bg-signal/[0.06]">
      <CardContent className="p-5 space-y-4">
        <BrainBadge />

        <div className="space-y-2">
          <p className="text-base font-bold text-primary leading-snug">{insight.observation}</p>
          <p className="text-sm text-muted-foreground leading-relaxed">{insight.recommendation}</p>
          {insight.value_rand > 0 && (
            <div className="text-sm font-bold text-accent tabular-nums">
              Worth {formatZar(insight.value_rand, { showUnit: true })}/month going forward
            </div>
          )}
        </div>

        <Button
          asChild
          className="w-full bg-signal text-primary hover:bg-signal/90 font-bold"
          size="lg"
        >
          <Link href={insight.cta_action}>
            {insight.cta_label} <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </Button>

        <Sheet>
          <SheetTrigger className="text-xs font-bold text-primary hover:underline">
            Why this?
          </SheetTrigger>
          <SheetContent className="overflow-y-auto">
            <SheetHeader>
              <SheetTitle className="flex items-center gap-2">
                <BrainBadge /> How the Brain reasoned
              </SheetTitle>
              <SheetDescription>
                The same numbers your dashboard runs on — nothing hidden.
              </SheetDescription>
            </SheetHeader>

            <div className="mt-6 space-y-6">
              <section>
                <h4 className="text-[11px] uppercase tracking-[0.06em] text-muted-foreground font-bold">
                  Inputs
                </h4>
                <ul className="mt-2 space-y-1.5">
                  {insight.reasoning.inputs.map((input, i) => (
                    <li key={i} className="text-sm text-foreground flex gap-2">
                      <span className="text-signal">·</span>
                      <span>{input}</span>
                    </li>
                  ))}
                </ul>
              </section>

              <section>
                <h4 className="text-[11px] uppercase tracking-[0.06em] text-muted-foreground font-bold">
                  The math
                </h4>
                <p className="mt-2 text-sm text-foreground leading-relaxed">
                  {insight.reasoning.math}
                </p>
              </section>

              <section>
                <h4 className="text-[11px] uppercase tracking-[0.06em] text-muted-foreground font-bold">
                  Confidence
                </h4>
                <div className="mt-2 inline-flex items-center gap-2 rounded-full bg-accent/10 text-accent px-3 py-1 text-sm font-bold capitalize">
                  {insight.reasoning.confidence}
                  <span className="font-normal text-muted-foreground normal-case">
                    {insight.reasoning.confidence === "high"
                      ? "· stable across your last 7 days"
                      : "· some day-to-day variation"}
                  </span>
                </div>
              </section>
            </div>
          </SheetContent>
        </Sheet>
      </CardContent>
    </Card>
  );
}
