import { useGetPointsSummary } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatRelativeTime, formatZar, formatKwh } from "@/lib/format";
import { Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function Points() {
  const { data, isLoading } = useGetPointsSummary();

  if (isLoading) return <div className="min-h-[50vh] flex items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  if (!data) return null;

  return (
    <div className="p-4 lg:p-8 max-w-5xl mx-auto space-y-8">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-medium tracking-tight text-primary">Activity</h1>
        <p className="text-muted-foreground">A verified log of your contribution to the grid.</p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm font-medium">Lifetime Points</CardTitle></CardHeader>
          <CardContent><div className="text-3xl font-bold text-primary">{data.totalPoints.toLocaleString()}</div></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm font-medium">This Month</CardTitle></CardHeader>
          <CardContent><div className="text-3xl font-bold">{data.thisMonthPoints.toLocaleString()}</div></CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {data.streaks.map(s => (
          <Card key={s.kind}>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm capitalize text-muted-foreground font-normal">
                {s.kind.replace(/_/g, ' ')}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between items-baseline">
                <div className="text-2xl font-semibold tabular-nums">{s.current}<span className="text-sm text-muted-foreground ml-1">days</span></div>
                <div className="text-xs text-muted-foreground">Best: {s.longest}</div>
              </div>
              <div className="flex gap-1">
                {Array.from({ length: 14 }).map((_, i) => (
                  <div
                    key={i}
                    className={`h-1.5 flex-1 rounded-full ${i < Math.min(s.current, 14) ? "bg-accent" : "bg-muted"}`}
                  />
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
          <CardDescription>Your latest points events.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Time</TableHead>
                <TableHead>Event</TableHead>
                <TableHead>Impact</TableHead>
                <TableHead className="text-right">Points</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.recentEvents.map(e => (
                <TableRow key={e.id}>
                  <TableCell className="text-sm text-muted-foreground whitespace-nowrap">{formatRelativeTime(e.occurredAt)}</TableCell>
                  <TableCell>
                    <div className="flex flex-col gap-1">
                      <span className="font-medium">{e.label}</span>
                      <Badge variant="outline" className="w-fit text-[10px] uppercase">{e.source.replace(/_/g, ' ')}</Badge>
                    </div>
                  </TableCell>
                  <TableCell className="text-sm">
                    {e.kwh ? formatKwh(e.kwh) : "-"}
                    {e.zarValue ? ` / ${formatZar(e.zarValue)}` : ""}
                  </TableCell>
                  <TableCell className="text-right font-bold text-primary">+{e.points}</TableCell>
                </TableRow>
              ))}
              {data.recentEvents.length === 0 && (
                <TableRow>
                  <TableCell colSpan={4} className="text-center text-muted-foreground h-24">No events yet.</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
