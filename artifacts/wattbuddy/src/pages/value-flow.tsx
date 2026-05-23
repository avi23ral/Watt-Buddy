import { useGetValueFlow } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { formatZar } from "@/lib/format";
import { Loader2 } from "lucide-react";

export default function ValueFlow() {
  const { data, isLoading } = useGetValueFlow();

  if (isLoading) return <div className="min-h-[50vh] flex items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  if (!data) return null;

  return (
    <div className="p-4 lg:p-8 max-w-7xl mx-auto space-y-8">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight">Value Flow</h1>
        <p className="text-muted-foreground">The tri-sided monthly economics.</p>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {[
          { side: data.household, color: "text-primary", bg: "bg-primary/5" },
          { side: data.gridx, color: "text-secondary", bg: "bg-secondary/5" },
          { side: data.eskom, color: "text-foreground", bg: "bg-muted" },
        ].map(({ side, color, bg }) => (
          <Card key={side.actor} className={`flex flex-col h-full ${bg} border-none shadow-none`}>
            <CardHeader className="pb-4">
              <CardTitle className="text-lg font-semibold">{side.actor}</CardTitle>
              <div className={`text-4xl font-bold ${color} mt-2`}>
                {formatZar(side.monthlyZar)}
              </div>
            </CardHeader>
            <CardContent className="flex-1 space-y-3">
              {side.lines.map((line, i) => (
                <div key={i} className="flex justify-between items-center text-sm p-2 bg-background rounded-md border">
                  <span className="text-muted-foreground">{line.label}</span>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-medium">{formatZar(line.zar)}</span>
                    {line.kind === 'revenue' && <span className="w-2 h-2 rounded-full bg-accent" title="Revenue" />}
                    {line.kind === 'cost' && <span className="w-2 h-2 rounded-full bg-destructive" title="Cost" />}
                    {line.kind === 'savings' && <span className="w-2 h-2 rounded-full bg-secondary" title="Savings" />}
                  </div>
                </div>
              ))}
            </CardContent>
            <CardFooter className="pt-4 border-t border-border/50">
              <div className="flex w-full justify-between items-center font-semibold">
                <span>Net Value</span>
                <span className={color}>{formatZar(side.monthlyZar)}</span>
              </div>
            </CardFooter>
          </Card>
        ))}
      </div>

      <Card className="bg-muted/30">
        <CardContent className="p-6">
          <h3 className="font-semibold mb-3 text-sm">Assumptions</h3>
          <ul className="list-disc pl-5 space-y-1 text-sm text-muted-foreground">
            {data.assumptions.map((a, i) => <li key={i}>{a}</li>)}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
