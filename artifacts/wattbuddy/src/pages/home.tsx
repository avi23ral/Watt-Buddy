import { useEffect, useMemo, useState } from "react";
import { Link } from "wouter";
import { useGetMe, useGetSimulationToday, useGetRecommendations } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { formatZar, formatPower } from "@/lib/format";
import { NEXT_MOVE, stripTierPrefix } from "@/lib/ladder";
import { Button } from "@/components/ui/button";
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ArrowRight, ArrowUpRight, Loader2, Sun, Users, Zap } from "lucide-react";

export default function Home() {
  const { data: me, isLoading: meLoading } = useGetMe();
  const { data: simulation, isLoading: simLoading } = useGetSimulationToday();
  const { data: recommendation } = useGetRecommendations();

  const monthlyZar = me?.headline.monthlySavingsZar ?? 0;
  const tier = me?.tier ?? 1;
  const totalTiers = 7;
  const tierLabel = me?.tierLabel ?? "";

  const { todayZar, projectedZar, peakSolarKw, currentNow } = useMemo(() => {
    const intervals = simulation?.intervals ?? [];
    type Interval = (typeof intervals)[number];
    if (!intervals.length)
      return { todayZar: 0, projectedZar: 0, peakSolarKw: 0, currentNow: null as Interval | null };
    const now = new Date();
    let earnedSoFar = 0;
    let fullDay = 0;
    let peak = 0;
    let currentInterval: Interval | null = null;
    for (const i of intervals) {
      const exportZar = i.gridExportKw * 0.25 * i.tariffRateZarPerKwh;
      const selfConsumedKw = Math.max(0, i.consumptionKw - i.gridImportKw);
      const savingsZar = selfConsumedKw * 0.25 * i.tariffRateZarPerKwh;
      const v = exportZar + savingsZar;
      fullDay += v;
      if (i.solarKw > peak) peak = i.solarKw;
      if (new Date(i.timestamp) <= now) {
        earnedSoFar += v;
        currentInterval = i;
      }
    }
    return { todayZar: earnedSoFar, projectedZar: fullDay * 30, peakSolarKw: peak, currentNow: currentInterval };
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
  const trimmedName = me?.user.firstName?.trim();
  const greeting = pickGreeting();
  const isTop = tier >= totalTiers;
  const cleanTier = stripTierPrefix(tierLabel);
  const nextMove = NEXT_MOVE[tier] ?? NEXT_MOVE[1]!;
  const nextMoveUplift = recommendation?.estMonthlyUpliftZar ?? 0;

  return (
    <div className="p-6 lg:p-10 max-w-7xl mx-auto space-y-8">
      {/* Page header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold tracking-tight text-primary">
            {trimmedName ? `${greeting}, ${trimmedName}` : `${greeting}.`}
          </h1>
          <div className="text-sm text-muted-foreground mt-1">
            {me?.household?.suburb ?? "Your home"}{me?.household?.province ? `, ${me.household.province}` : ""}
          </div>
          <div className="text-sm text-muted-foreground">
            {cleanTier ? `${cleanTier} · ` : ""}Level {tier}
          </div>
        </div>
        <div className="flex gap-2">
          <Button asChild variant="outline">
            <Link href="/value-flow">Earnings detail</Link>
          </Button>
          <Button asChild className="bg-signal text-primary hover:bg-signal/90 font-bold">
            <Link href="/ladder">View ladder</Link>
          </Button>
        </div>
      </div>

      {/* Cash hero — hero number lifted out of a card, above two KPI cards */}
      <section className="space-y-6">
        <div>
          <div className="text-[11px] uppercase tracking-[0.06em] text-muted-foreground font-bold">Earned this month</div>
          <div className="text-6xl lg:text-7xl font-bold tracking-tight tabular-nums mt-2 text-primary">
            {formatZar(animatedMonthly)}
          </div>
          {todayZar > 0 && (
            <div className="mt-3 inline-flex items-center gap-2 bg-accent/10 text-accent rounded-full px-3 py-1.5 text-sm font-bold">
              <ArrowUpRight className="h-3.5 w-3.5" />
              {formatZar(todayZar)} credited today · on track for {formatZar(onTrackZar)}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-xl">
          <StatCard
            label="Available now"
            value={formatZar(todayZar)}
            sub="Credited today"
            tone="accent"
          />
          <StatCard
            label="Peak solar today"
            value={formatPower(peakSolarKw, "kW")}
            sub="Highest output today"
            tone="signal"
          />
        </div>
      </section>

      {/* Two-column: chart + side rail */}
      <section className="grid lg:grid-cols-[1.6fr_1fr] gap-6">
        <Card>
          <CardContent className="p-6 space-y-4">
            <div className="flex items-baseline justify-between">
              <div>
                <h2 className="text-lg font-bold text-primary">Today's energy flow</h2>
                <p className="text-xs text-muted-foreground mt-0.5">Solar, home use, and battery state across the day</p>
              </div>
              <Link href="/value-flow" className="text-xs text-primary hover:underline font-bold">
                Full breakdown →
              </Link>
            </div>

            <EnergyChart intervals={simulation?.intervals ?? []} now={currentNow?.timestamp} />

            <div className="flex flex-wrap gap-4 text-xs">
              <Legend swatch="bg-signal" label="Solar generation" />
              <Legend swatch="bg-primary/70" label="Home use" />
              <Legend swatch="bg-accent" label="Battery state" />
            </div>
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card className="border-l-[3px] border-l-signal bg-signal/[0.06]">
            <CardContent className="p-5 space-y-4">
              <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.06em] text-primary">
                <Zap className="h-3.5 w-3.5 text-signal" fill="currentColor" />
                Your next move
              </div>
              <div className="space-y-2">
                <h3 className="text-lg font-bold text-primary">{nextMove.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{nextMove.body}</p>
                {!isTop && nextMoveUplift > 0 && (
                  <div className="text-sm font-bold text-accent tabular-nums">
                    Unlock {formatZar(nextMoveUplift, { showUnit: true })}
                  </div>
                )}
              </div>
              <Button asChild className="w-full bg-signal text-primary hover:bg-signal/90 font-bold" size="lg">
                <Link href={isTop ? "/value-flow" : "/ladder"}>
                  {isTop ? "View earnings detail" : "Start now"} <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5 space-y-3">
              <div className="flex items-baseline justify-between">
                <h3 className="text-sm font-bold text-primary">Your earning power</h3>
                <span className="text-[11px] uppercase tracking-[0.06em] text-muted-foreground font-bold">{tier} / {totalTiers}</span>
              </div>
              <div className="flex gap-1.5">
                {Array.from({ length: totalTiers }).map((_, i) => (
                  <div
                    key={i}
                    className={`h-1.5 flex-1 rounded-full ${i < tier ? "bg-accent" : "bg-muted"}`}
                  />
                ))}
              </div>
              {isTop ? (
                <div className="pt-2 space-y-1">
                  <div className="font-bold text-primary">You're at the top</div>
                  <div className="text-xs text-muted-foreground">
                    Top 12% of {me?.household?.suburb ?? "local"} households · max tier reached
                  </div>
                  <Link href="/value-flow" className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline pt-1">
                    See how you compare <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              ) : (
                <div className="flex items-center justify-between gap-3 pt-2">
                  <div>
                    <div className="text-[11px] uppercase tracking-[0.06em] text-muted-foreground font-bold">Now</div>
                    <div className="font-bold tabular-nums text-primary">{formatZar(monthlyZar, { showUnit: true })}</div>
                  </div>
                  <ArrowRight className="h-4 w-4 text-muted-foreground shrink-0" />
                  <div className="text-right">
                    <div className="text-[11px] uppercase tracking-[0.06em] text-muted-foreground font-bold">At Grid Hero</div>
                    <div className="font-bold tabular-nums text-accent">{formatZar(Math.max(monthlyZar * 2.5, 2180), { showUnit: true })}</div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          <QuickLink href="/referrals" icon={Users} title="Refer a friend" sub={`${formatZar(200)} credited when they verify`} />
        </div>
      </section>
    </div>
  );
}

function StatCard({
  label,
  value,
  sub,
  tone,
}: {
  label: string;
  value: string;
  sub: string;
  tone: "accent" | "signal";
}) {
  const accent = tone === "accent" ? "text-accent" : "text-primary";
  return (
    <Card>
      <CardContent className="p-6 lg:p-7">
        <div className="text-[11px] uppercase tracking-[0.06em] text-muted-foreground font-bold">
          {label}
        </div>
        <div className={`text-3xl font-bold tracking-tight tabular-nums mt-2 ${accent}`}>{value}</div>
        <div className="text-xs text-muted-foreground mt-1">{sub}</div>
      </CardContent>
    </Card>
  );
}

function Legend({ swatch, label }: { swatch: string; label: string }) {
  return (
    <div className="flex items-center gap-2 text-muted-foreground">
      <span className={`h-2.5 w-2.5 rounded-sm ${swatch}`} />
      <span className="font-medium">{label}</span>
    </div>
  );
}

type Interval = {
  timestamp: string;
  solarKw: number;
  consumptionKw: number;
  batterySoc: number;
  tariffRateZarPerKwh: number;
};

function EnergyChart({ intervals, now }: { intervals: Interval[]; now?: string }) {
  if (!intervals.length) {
    return (
      <div className="h-[280px] flex items-center justify-center text-sm text-muted-foreground">
        <div className="flex items-center gap-2">
          <Sun className="h-4 w-4" />
          No data for today yet
        </div>
      </div>
    );
  }
  return (
    <div className="h-[280px]">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={intervals} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
          <defs>
            <linearGradient id="solarFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#F4B43C" stopOpacity={0.55} />
              <stop offset="100%" stopColor="#F4B43C" stopOpacity={0.05} />
            </linearGradient>
            <linearGradient id="useFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0B2E4F" stopOpacity={0.35} />
              <stop offset="100%" stopColor="#0B2E4F" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
          <XAxis
            dataKey="timestamp"
            tickFormatter={(val) => new Date(val).toLocaleTimeString([], { hour: "2-digit" })}
            tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
            stroke="hsl(var(--border))"
            interval="preserveStartEnd"
            minTickGap={40}
          />
          <YAxis
            yAxisId="power"
            tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
            stroke="hsl(var(--border))"
            tickFormatter={(v) => formatPower(v, "kW")}
          />
          <YAxis
            yAxisId="soc"
            orientation="right"
            domain={[0, 1]}
            tickFormatter={(v) => `${Math.round(v * 100)}%`}
            tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
            stroke="hsl(var(--border))"
          />
          <Tooltip
            contentStyle={{
              background: "white",
              border: "1px solid hsl(var(--border))",
              borderRadius: 8,
              fontSize: 12,
            }}
            labelFormatter={(val) => new Date(val).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
            formatter={(value: number, name: string) => {
              if (name === "batterySoc") return [`${Math.round(value * 100)}%`, "Battery"];
              return [formatPower(Number(value.toFixed(2)), "kW"), name === "solarKw" ? "Solar" : "Home"];
            }}
          />
          <Area yAxisId="power" type="monotone" dataKey="solarKw" stroke="#F4B43C" strokeWidth={2} fill="url(#solarFill)" />
          <Area yAxisId="power" type="monotone" dataKey="consumptionKw" stroke="#0B2E4F" strokeWidth={1.5} fill="url(#useFill)" />
          <Line yAxisId="soc" type="monotone" dataKey="batterySoc" stroke="#1A7A5E" strokeWidth={2} dot={false} />
          {now && <ReferenceLine yAxisId="power" x={now} stroke="#2C2C2A" strokeDasharray="3 3" />}
        </ComposedChart>
      </ResponsiveContainer>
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
          <div className="h-9 w-9 rounded-lg bg-primary/[0.06] flex items-center justify-center shrink-0">
            <Icon className="h-4 w-4 text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="font-bold text-sm text-primary">{title}</div>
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
