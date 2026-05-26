import { useState, useEffect } from "react";
import { Link } from "wouter";
import { useGetMe, useGetSimulationToday, useGetRecommendations, useGetPointsSummary } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { formatZar, formatKwh, formatKw, formatPercent } from "@/lib/format";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine, ComposedChart, Line } from "recharts";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Play, Pause, ChevronRight, Loader2, ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function Home() {
  const { data: me, isLoading: meLoading } = useGetMe();
  const { data: simulation, isLoading: simLoading } = useGetSimulationToday();
  const { data: recommendations } = useGetRecommendations();
  const { data: pointsSummary } = useGetPointsSummary();

  const [scrubIndex, setScrubIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying && simulation?.intervals?.length) {
      interval = setInterval(() => {
        setScrubIndex((prev) => (prev + 1) % simulation.intervals.length);
      }, 200);
    }
    return () => clearInterval(interval);
  }, [isPlaying, simulation]);

  if (meLoading || simLoading) {
    return <div className="min-h-[50vh] flex items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  }

  const activeInterval = simulation?.intervals[scrubIndex];

  const WINDOW_INTERVALS = 8;
  const totalIntervals = simulation?.intervals.length ?? 0;
  const windowStart = totalIntervals
    ? Math.min(
        Math.max(0, scrubIndex - Math.floor(WINDOW_INTERVALS / 2)),
        Math.max(0, totalIntervals - WINDOW_INTERVALS),
      )
    : 0;
  const windowEnd = Math.min(totalIntervals, windowStart + WINDOW_INTERVALS);
  const visibleIntervals = simulation?.intervals.slice(windowStart, windowEnd) ?? [];
  const windowLabel = visibleIntervals.length
    ? `${new Date(visibleIntervals[0]!.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} – ${new Date(visibleIntervals[visibleIntervals.length - 1]!.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
    : "";

  return (
    <div className="p-4 lg:p-8 max-w-7xl mx-auto space-y-8">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight">Overview</h1>
        <p className="text-muted-foreground">Your 24h energy simulation and value flow.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Live Energy Simulation</CardTitle>
          <CardDescription>
            Daily forecast based on weather and your tariff. Showing a 2-hour window
            {windowLabel ? ` (${windowLabel})` : ""}.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={visibleIntervals} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                <XAxis 
                  dataKey="timestamp" 
                  tickFormatter={(val) => new Date(val).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} 
                  tick={{ fontSize: 12 }} 
                  stroke="hsl(var(--muted-foreground))"
                  interval="preserveStartEnd"
                  minTickGap={20}
                />
                <YAxis yAxisId="power" tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))" />
                <YAxis yAxisId="soc" orientation="right" tickFormatter={(v) => `${(v * 100).toFixed(0)}%`} tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))" />
                
                <Area yAxisId="power" type="monotone" dataKey="consumptionKw" stackId="1" stroke="hsl(var(--secondary))" fill="hsl(var(--secondary))" fillOpacity={0.3} />
                <Area yAxisId="power" type="monotone" dataKey="solarKw" stackId="2" stroke="hsl(var(--primary))" fill="hsl(var(--primary))" fillOpacity={0.5} />
                <Line yAxisId="soc" type="monotone" dataKey="batterySoc" stroke="hsl(var(--accent))" strokeWidth={2} dot={false} />
                
                {activeInterval && (
                  <ReferenceLine yAxisId="power" x={activeInterval.timestamp} stroke="hsl(var(--foreground))" strokeDasharray="3 3" />
                )}
              </ComposedChart>
            </ResponsiveContainer>
          </div>

          <div className="flex flex-col md:flex-row gap-6 items-start md:items-center">
            <div className="flex-1 flex items-center gap-4 w-full">
              <Button variant="outline" size="icon" onClick={() => setIsPlaying(!isPlaying)} className="shrink-0">
                {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              </Button>
              <Slider 
                value={[scrubIndex]} 
                max={Math.max(0, totalIntervals - 1)} 
                step={1} 
                onValueChange={(v) => { setScrubIndex(v[0]); setIsPlaying(false); }} 
                className="flex-1"
              />
            </div>
            
            {activeInterval && (
              <div className="flex flex-wrap gap-3 text-sm shrink-0 bg-muted/30 p-3 rounded-lg border border-border">
                <div className="font-mono font-medium">{new Date(activeInterval.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                <div className="flex items-center gap-1 text-primary"><span className="w-2 h-2 rounded-full bg-primary" /> {formatKw(activeInterval.solarKw)}</div>
                <div className="flex items-center gap-1 text-secondary"><span className="w-2 h-2 rounded-full bg-secondary" /> {formatKw(activeInterval.consumptionKw)}</div>
                <div className="flex items-center gap-1 text-accent"><span className="w-2 h-2 rounded-full bg-accent" /> {formatPercent(activeInterval.batterySoc)}</div>
                <Badge variant="outline" className={
                  activeInterval.touWindow === 'peak' ? 'border-destructive text-destructive' :
                  activeInterval.touWindow === 'standard' ? 'border-amber-500 text-amber-500' :
                  'border-accent text-accent'
                }>
                  {activeInterval.touWindow}
                </Badge>
                {activeInterval.dispatchActive && <Badge className="bg-accent text-accent-foreground">Dispatch Active</Badge>}
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {me && (
        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">You save</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-secondary">{formatZar(me.headline.monthlySavingsZar)}</div>
              <Link href="/value-flow" className="text-xs text-muted-foreground flex items-center mt-2 hover:text-foreground">View details <ChevronRight className="h-3 w-3 ml-1" /></Link>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Wattbuddy earns</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-primary">{formatZar(me.headline.monthlyGridxRevenueZar)}</div>
              <Link href="/value-flow" className="text-xs text-muted-foreground flex items-center mt-2 hover:text-foreground">View details <ChevronRight className="h-3 w-3 ml-1" /></Link>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Eskom avoids</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{formatZar(me.headline.monthlyEskomAvoidedCostZar)}</div>
              <Link href="/value-flow" className="text-xs text-muted-foreground flex items-center mt-2 hover:text-foreground">View details <ChevronRight className="h-3 w-3 ml-1" /></Link>
            </CardContent>
          </Card>
        </div>
      )}

      {recommendations && (
        <Card className="bg-gradient-to-br from-primary/5 to-accent/5 border-primary/20">
          <CardContent className="p-6 flex flex-col md:flex-row gap-6 items-center justify-between">
            <div className="space-y-2">
              <h3 className="font-semibold text-lg">{recommendations.headline}</h3>
              <p className="text-muted-foreground">{recommendations.body}</p>
              <div className="text-sm font-medium text-primary">Est. uplift {formatZar(recommendations.estMonthlyUpliftZar)}/mo</div>
            </div>
            <Button asChild className="shrink-0">
              <Link href="/ladder">Verify {recommendations.targetGate} <ArrowRight className="ml-2 h-4 w-4" /></Link>
            </Button>
          </CardContent>
        </Card>
      )}

      {pointsSummary && (
        <Card>
          <CardContent className="p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="text-2xl font-bold">{pointsSummary.totalPoints.toLocaleString()} <span className="text-sm font-normal text-muted-foreground">pts</span></div>
              <div className="flex gap-2">
                {pointsSummary.streaks.map(s => (
                  <Badge key={s.kind} variant="secondary" className="flex items-center gap-1">
                    {s.current > 0 ? "🔥" : ""} {s.current}d {s.kind.replace('_', ' ')}
                  </Badge>
                ))}
              </div>
            </div>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/points">View Points <ChevronRight className="ml-1 h-4 w-4" /></Link>
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
