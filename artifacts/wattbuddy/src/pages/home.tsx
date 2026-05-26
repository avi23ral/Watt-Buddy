import { useEffect, useMemo, useState } from "react";
import { Link } from "wouter";
import { useGetMe, useGetSimulationToday, useGetRecommendations } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { formatZar } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { ArrowRight, ArrowUpRight, Loader2, LineChart, Users, Zap } from "lucide-react";

const GATE_LABELS: Record<string, string> = {
  eskom_account: "Connect your Eskom account",
  smart_meter: "Add your smart meter",
  solar: "Register your solar",
  sseg: "File your SSEG paperwork",
  battery: "Add your battery",
  dispatchable_inverter: "Add your inverter details",
  vpp: "Join the SunPay VPP",
};

export default function Home() {
  const { data: me, isLoading: meLoading } = useGetMe();
  const { data: simulation, isLoading: simLoading } = useGetSimulationToday();
  const { data: recommendation } = useGetRecommendations();

  const monthlyZar = me?.headline.monthlySavingsZar ?? 0;
  const tier = me?.tier ?? 1;
  const totalTiers = 7;
  const tierLabel = me?.tierLabel ?? "";

  const { todayZar, projectedZar } = useMemo(() => {
    if (!simulation?.intervals?.length) return { todayZar: 0, projectedZar: 0 };
    const now = new Date();
    let earnedSoFar = 0;
    let fullDay = 0;
    for (const i of simulation.intervals) {
      const exportZar = i.gridExportKw * 0.25 * i.tariffRateZarPerKwh;
      const selfConsumedKw = Math.max(0, i.consumptionKw - i.gridImportKw);
      const savingsZar = selfConsumedKw * 0.25 * i.tariffRateZarPerKwh;
      const v = exportZar + savingsZar;
      fullDay += v;
      if (new Date(i.timestamp) <= now) earnedSoFar += v;
    }
    return { todayZar: earnedSoFar, projectedZar: fullDay * 30 };
  }, [simulation]);

  const animatedMonthly = useCountUp(monthlyZar);

  if (meLoading || simLoading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const onTrackZar = Math.max(monthlyZar, Math.round(projectedZar));
  const firstName = me?.user.firstName ?? "there";
  const greeting = pickGreeting();

  const nextMoveLabel = recommendation?.targetGate ? GATE_LABELS[recommendation.targetGate] ?? recommendation.headline : null;
  const nextMoveUplift = recommendation?.estMonthlyUpliftZar ?? 0;

  return (
    <div className="p-4 lg:p-8 max-w-3xl mx-auto space-y-6">
      <div className="space-y-1">
        <div className="text-sm text-muted-foreground">{greeting}, {firstName}</div>
        <div className="text-xs text-muted-foreground">{me?.household?.suburb ?? "Your home"}{me?.household?.province ? `, ${me.household.province}` : ""}</div>
      </div>

      <section className="text-center py-6">
        <div className="text-[11px] text-muted-foreground uppercase tracking-[0.06em] font-medium">Earned this month</div>
        <div className="text-5xl lg:text-6xl font-medium tracking-tight tabular-nums mt-2 text-primary">
          {formatZar(animatedMonthly)}
        </div>
        {todayZar > 0 && (
          <div className="mt-3 inline-flex items-center gap-2 bg-accent/10 text-accent rounded-full px-3 py-1.5 text-sm font-medium">
            <ArrowUpRight className="h-3.5 w-3.5" />
            {formatZar(todayZar)} credited today · on track for {formatZar(onTrackZar)}
          </div>
        )}
      </section>

      {recommendation && nextMoveLabel && (
        <Card className="border-l-[3px] border-l-signal bg-signal/[0.06]">
          <CardContent className="p-5 space-y-4">
            <div className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.06em] text-primary">
              <Zap className="h-3.5 w-3.5 text-signal" fill="currentColor" />
              Your next move
            </div>
            <div className="space-y-2">
              <h2 className="text-xl font-medium">{nextMoveLabel}</h2>
              <p className="text-sm text-muted-foreground leading-relaxed">{recommendation.body}</p>
              {nextMoveUplift > 0 && (
                <div className="text-sm font-medium text-accent tabular-nums">
                  Unlock {formatZar(nextMoveUplift)}/mo
                </div>
              )}
            </div>
            <Button asChild className="w-full bg-signal text-primary hover:bg-signal/90 font-medium" size="lg">
              <Link href="/ladder">
                Start now <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardContent className="p-5 space-y-3">
          <div className="flex items-baseline justify-between">
            <h3 className="text-base font-medium">Your earning power</h3>
            <span className="text-[11px] uppercase tracking-[0.06em] text-muted-foreground">Level {tier} of {totalTiers}</span>
          </div>
          <div className="flex gap-1.5">
            {Array.from({ length: totalTiers }).map((_, i) => (
              <div
                key={i}
                className={`h-1.5 flex-1 rounded-full ${i < tier ? "bg-accent" : "bg-muted"}`}
              />
            ))}
          </div>
          <div className="flex items-center justify-between gap-4 pt-2">
            <div>
              <div className="text-[11px] uppercase tracking-[0.06em] text-muted-foreground">Now earning</div>
              <div className="font-medium tabular-nums text-primary">{formatZar(monthlyZar)}/mo</div>
              {tierLabel && <div className="text-xs text-muted-foreground mt-0.5">{tierLabel}</div>}
            </div>
            <ArrowRight className="h-4 w-4 text-muted-foreground shrink-0" />
            <div className="text-right">
              <div className="text-[11px] uppercase tracking-[0.06em] text-muted-foreground">At Grid Hero</div>
              <div className="font-medium tabular-nums text-accent">{formatZar(Math.max(monthlyZar * 2.5, 2180))}/mo</div>
              <Link href="/ladder" className="text-xs text-primary hover:underline mt-0.5 inline-block">View ladder →</Link>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-2">
        <QuickLink href="/value-flow" icon={LineChart} title="Today's energy flow" sub="Live solar, battery, grid · per kWh" />
        <QuickLink href="/referrals" icon={Users} title="Refer a friend" sub="R200 credited when they verify their meter" />
      </div>
    </div>
  );
}

function QuickLink({
  href,
  icon: Icon,
  title,
  sub,
}: {
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  sub: string;
}) {
  return (
    <Link href={href}>
      <Card className="cursor-pointer hover:bg-muted/30 transition-colors">
        <CardContent className="p-4 flex items-center gap-3">
          <div className="h-9 w-9 rounded-lg bg-muted flex items-center justify-center shrink-0">
            <Icon className="h-4 w-4 text-muted-foreground" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="font-medium text-sm">{title}</div>
            <div className="text-xs text-muted-foreground">{sub}</div>
          </div>
          <ArrowRight className="h-4 w-4 text-muted-foreground" />
        </CardContent>
      </Card>
    </Link>
  );
}

function useCountUp(target: number, duration = 900) {
  const [value, setValue] = useState(target);
  useEffect(() => {
    const start = performance.now();
    const from = 0;
    let raf = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setValue(Math.round(from + (target - from) * eased));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);
  return value;
}

function pickGreeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
}
