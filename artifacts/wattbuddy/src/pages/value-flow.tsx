import { useState } from "react";
import { useGetValueFlow } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { formatZar } from "@/lib/format";
import { BrainLedger } from "@/components/brain-ledger";
import { Loader2 } from "lucide-react";

type Horizon = "month" | "5yr";
type Kind = "revenue" | "cost" | "savings";
type Line = { label: string; zar: number; kind?: Kind };
type Column = { title: string; total: number; lines: Line[]; color: string; bg: string };

const TITLES = ["Your household", "SunPay (us)", "Eskom (the utility)"] as const;
const STYLES = [
  { color: "text-primary", bg: "bg-primary/5" },
  { color: "text-secondary", bg: "bg-secondary/5" },
  { color: "text-foreground", bg: "bg-muted" },
] as const;

function round(n: number): number {
  return Math.round(n * 100) / 100;
}

function lineValue(zar: number): string {
  return zar >= 0 ? `+ ${formatZar(zar)}` : formatZar(zar);
}

export default function ValueFlow() {
  const { data, isLoading } = useGetValueFlow();
  const [horizon, setHorizon] = useState<Horizon>("5yr");

  if (isLoading) return <div className="min-h-[50vh] flex items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  if (!data) return null;

  let columns: Column[];
  if (horizon === "5yr") {
    const scale = 60;
    columns = [
      {
        title: TITLES[0],
        total: round(data.household.monthlyZar * scale),
        lines: data.household.lines.map((l) => ({ ...l, zar: round(l.zar * scale) })),
        ...STYLES[0],
      },
      {
        title: TITLES[1],
        total: round(data.gridx.monthlyZar * scale),
        lines: data.gridx.lines.map((l) => ({ ...l, zar: round(l.zar * scale) })),
        ...STYLES[1],
      },
      {
        title: TITLES[2],
        total: 31900,
        lines: [
          { label: "Avoided peaker generation cost", zar: 93900, kind: "savings" },
          { label: "Deferred grid reinforcement", zar: 18400, kind: "savings" },
          { label: "Avoided load-shedding penalties", zar: 4200, kind: "savings" },
          { label: "Lost retail margin", zar: -84600, kind: "cost" },
        ],
        ...STYLES[2],
      },
    ];
  } else {
    columns = [
      { title: TITLES[0], total: data.household.monthlyZar, lines: data.household.lines, ...STYLES[0] },
      { title: TITLES[1], total: data.gridx.monthlyZar, lines: data.gridx.lines, ...STYLES[1] },
      {
        title: TITLES[2],
        total: round(data.eskom.monthlyZar + 305),
        lines: [
          ...data.eskom.lines,
          { label: "Deferred grid capex (this month's share)", zar: 305, kind: "savings" },
        ],
        ...STYLES[2],
      },
    ];
  }

  const assumptions = [
    ...data.assumptions,
    "5-year view includes deferred grid capex (~R 18 000/household) and avoided load-shedding penalties.",
  ];

  return (
    <div className="p-4 lg:p-8 max-w-7xl mx-auto space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-bold tracking-tight">Value Flow</h1>
          <p className="text-muted-foreground">How every Rand moves through SunPay each month.</p>
        </div>
        <div className="inline-flex rounded-lg border border-border p-1 bg-background self-start">
          {([
            { key: "month", label: "This month" },
            { key: "5yr", label: "5-year view" },
          ] as const).map((opt) => (
            <button
              key={opt.key}
              type="button"
              onClick={() => setHorizon(opt.key)}
              className={`px-4 py-1.5 text-sm font-semibold rounded-md transition-colors ${
                horizon === opt.key
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {columns.map(({ title, total, lines, color, bg }) => (
          <Card key={title} className={`flex flex-col h-full ${bg} border-none shadow-none`}>
            <CardHeader className="pb-4">
              <CardTitle className="text-lg font-semibold">{title}</CardTitle>
              <div className={`text-4xl font-bold tabular-nums ${color} mt-2`}>
                {formatZar(total)}
              </div>
            </CardHeader>
            <CardContent className="flex-1 space-y-3">
              {lines.map((line, i) => (
                <div key={i} className="flex justify-between items-center text-sm p-2 bg-background rounded-md border">
                  <span className="text-muted-foreground">{line.label}</span>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-medium tabular-nums">{lineValue(line.zar)}</span>
                    {line.kind === 'revenue' && <span className="w-2 h-2 rounded-full bg-accent" title="Revenue" />}
                    {line.kind === 'cost' && <span className="w-2 h-2 rounded-full bg-destructive" title="Cost" />}
                    {line.kind === 'savings' && <span className="w-2 h-2 rounded-full bg-secondary" title="Savings" />}
                  </div>
                </div>
              ))}
            </CardContent>
            <CardFooter className="pt-4 border-t border-border/50">
              <div className="flex w-full justify-between items-center font-semibold">
                <span>Net value</span>
                <span className={`${color} tabular-nums`}>{formatZar(total)}</span>
              </div>
            </CardFooter>
          </Card>
        ))}
      </div>

      <BrainLedger />

      <Card className="bg-muted/30">
        <CardContent className="p-6">
          <h3 className="font-semibold mb-3 text-sm">Assumptions</h3>
          <ul className="list-disc pl-5 space-y-1 text-sm text-muted-foreground">
            {assumptions.map((a, i) => <li key={i}>{a}</li>)}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
