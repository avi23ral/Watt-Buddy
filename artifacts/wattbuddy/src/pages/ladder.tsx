import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useGetLadder, useGetMe, useVerifyGate, getGetMeQueryKey, getGetLadderQueryKey, getGetSimulationTodayQueryKey, getGetValueFlowQueryKey, getGetPointsSummaryQueryKey, getGetRecommendationsQueryKey, useGetPartnersForTier } from "@workspace/api-client-react";
import { GateKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Loader2, CheckCircle2, Lock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { formatZar } from "@/lib/format";
import { computeRungUplifts, stripTierPrefix, TIER_DESCRIPTION, type TierKey } from "@/lib/ladder";
import { useToast } from "@/hooks/use-toast";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { PartnerCard } from "@/components/partner-card";

const CATEGORY_LABELS: Record<string, string> = {
  finance: "Finance",
  hardware: "Hardware",
  software: "Software",
  regulatory: "Regulatory",
};

function PartnersList({ tier }: { tier: number }) {
  const { data } = useGetPartnersForTier(tier);
  const groups = data?.groups ?? [];
  const total = groups.reduce((n, g) => n + g.partners.length, 0);
  if (!total) return null;

  return (
    <Accordion type="single" collapsible className="mt-4">
      <AccordionItem value="partners" className="border-none">
        <AccordionTrigger className="text-sm py-2 px-4 bg-muted/50 rounded-lg hover:no-underline hover:bg-muted">
          Who can help you get here ({total})
        </AccordionTrigger>
        <AccordionContent className="pt-4 space-y-5">
          {groups.map(group => (
            <div key={group.category} className="space-y-2">
              <div className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                {CATEGORY_LABELS[group.category] ?? group.category}
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                {group.partners.map(p => (
                  <PartnerCard key={p.id} partner={p} />
                ))}
              </div>
            </div>
          ))}
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}

export default function Ladder() {
  const { data: ladder, isLoading } = useGetLadder();
  const { data: me } = useGetMe();
  const [verifyingGate, setVerifyingGate] = useState<GateKey | null>(null);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { mutateAsync: verifyGate, isPending } = useVerifyGate({
    mutation: {
      onSuccess: (_, variables) => {
        const t = ladder?.tiers.find(x => x.gate === variables.gate);
        toast({ title: "Unlocked", description: `${stripTierPrefix(t?.label ?? "")} achieved.` });
        queryClient.invalidateQueries({ queryKey: getGetMeQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetLadderQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetSimulationTodayQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetValueFlowQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetPointsSummaryQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetRecommendationsQueryKey() });
        setVerifyingGate(null);
      }
    }
  });

  const form = useForm<{
    accountNumber: string;
    meterNumber: string;
    installDate: string;
    solarKw: number | "";
    batteryKwh: number | "";
    inverterMake: string;
    inverterModel: string;
    sseGReference: string;
    vppConsent: boolean;
  }>({
    defaultValues: {
      accountNumber: "", meterNumber: "", installDate: "", solarKw: "", batteryKwh: "", inverterMake: "", inverterModel: "", sseGReference: "", vppConsent: false,
    },
  });

  const onSubmit = async (raw: Record<string, unknown>) => {
    if (!verifyingGate) return;
    const payload: Record<string, unknown> = {};
    if (verifyingGate === "eskom_account") payload.accountNumber = raw.accountNumber;
    if (verifyingGate === "smart_meter") payload.meterNumber = raw.meterNumber;
    if (verifyingGate === "solar") {
      const v = Number(raw.solarKw);
      if (!Number.isFinite(v) || v <= 0) {
        toast({ title: "Enter your solar size", description: "Solar capacity in kW must be greater than 0.", variant: "destructive" });
        return;
      }
      payload.solarKw = v;
    }
    if (verifyingGate === "battery") {
      const v = Number(raw.batteryKwh);
      if (!Number.isFinite(v) || v <= 0) {
        toast({ title: "Enter your battery size", description: "Battery capacity in kWh must be greater than 0.", variant: "destructive" });
        return;
      }
      payload.batteryKwh = v;
    }
    if (verifyingGate === "sseg") payload.sseGReference = raw.sseGReference;
    if (verifyingGate === "dispatchable_inverter") {
      payload.inverterMake = raw.inverterMake;
      payload.inverterModel = raw.inverterModel;
    }
    if (verifyingGate === "vpp") {
      if (!raw.vppConsent) {
        toast({ title: "Consent required", description: "Tick the box to enroll your battery in the VPP.", variant: "destructive" });
        return;
      }
      payload.vppConsent = true;
    }
    try {
      await verifyGate({ gate: verifyingGate, data: payload });
      form.reset();
    } catch (e) {
      toast({ title: "Verification failed", description: e instanceof Error ? e.message : "Please try again.", variant: "destructive" });
    }
  };

  if (isLoading) return <div className="min-h-[50vh] flex items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  return (
    <div className="p-4 lg:p-8 max-w-4xl mx-auto space-y-8">
      {(() => {
        const tiers = ladder?.tiers ?? [];
        const current = tiers.find(t => t.isCurrent && !t.achieved);
        const currentTotal = me?.headline.monthlySavingsZar ?? 0;
        const uplifts = computeRungUplifts(
          tiers.map(t => ({ key: t.key, achieved: t.achieved })),
          currentTotal,
        );

        return (
          <>
            {(() => {
              const currentIdx = tiers.findIndex(t => t.isCurrent && !t.achieved);
              const unlockMore = currentIdx >= 0 ? uplifts[currentIdx]?.uplift ?? 0 : 0;
              return (
                <>
                  <div className="flex flex-col gap-2">
                    <h1 className="text-3xl font-medium tracking-tight text-primary">Your earning power</h1>
                    <p className="text-muted-foreground">Each verified step unlocks more credit on your Eskom bill.</p>
                  </div>

                  <Card className="border-l-4 border-l-accent bg-gradient-to-br from-accent/5 to-transparent">
                    <CardContent className="p-6 space-y-5">
                      <div className="flex flex-wrap items-end justify-between gap-3">
                        <div>
                          <div className="text-xs uppercase tracking-wide text-muted-foreground">Currently earning</div>
                          <div className="text-3xl font-bold tabular-nums mt-1">{formatZar(currentTotal)}<span className="text-base font-normal text-muted-foreground">/mo</span></div>
                        </div>
                        {current && unlockMore > 0 && (
                          <div className="text-right">
                            <div className="text-xs uppercase tracking-wide text-muted-foreground">Unlock with next step</div>
                            <div className="text-xl font-semibold text-accent tabular-nums mt-1">+ {formatZar(unlockMore)}<span className="text-sm font-normal text-muted-foreground">/mo</span></div>
                          </div>
                        )}
                      </div>

                      <div className="flex gap-1.5">
                        {tiers.map((t, i) => (
                          <div
                            key={i}
                            className={`h-2 flex-1 rounded-full ${t.achieved ? "bg-accent" : t.isCurrent ? "bg-primary" : "bg-muted"}`}
                          />
                        ))}
                      </div>

                      {current ? (
                        <Button size="lg" className="w-full" onClick={() => setVerifyingGate(current.gate as GateKey)}>
                          Start: {stripTierPrefix(current.label)}
                        </Button>
                      ) : (
                        <div className="text-sm text-center font-medium text-primary">You're at the top — Grid Hero.</div>
                      )}
                    </CardContent>
                  </Card>
                </>
              );
            })()}

            <ol className="space-y-3">
              {tiers.map((tier, idx) => {
                const stepNum = idx + 1;
                const uplift = uplifts[idx]?.uplift ?? 0;
                const status: 'done' | 'current' | 'locked' = tier.achieved
                  ? 'done'
                  : tier.isCurrent
                  ? 'current'
                  : 'locked';

                return (
                  <li key={tier.tier}>
                    <Card
                      className={
                        status === 'current'
                          ? 'border-primary shadow-sm'
                          : status === 'done'
                          ? 'bg-muted/30 border-accent/30'
                          : 'opacity-80'
                      }
                    >
                      <CardContent className="p-4 sm:p-5 flex items-start gap-4">
                        <div
                          className={`flex items-center justify-center w-10 h-10 rounded-full shrink-0 font-semibold text-sm ${
                            status === 'done'
                              ? 'bg-accent text-accent-foreground'
                              : status === 'current'
                              ? 'bg-primary text-primary-foreground'
                              : 'bg-muted text-muted-foreground'
                          }`}
                        >
                          {status === 'done' ? (
                            <CheckCircle2 className="w-5 h-5" />
                          ) : status === 'locked' ? (
                            <Lock className="w-4 h-4" />
                          ) : (
                            stepNum
                          )}
                        </div>

                        <div className="flex-1 min-w-0 space-y-2">
                          <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                            <h3 className="font-semibold text-base">
                              Step {stepNum}: {stripTierPrefix(tier.label)}
                            </h3>
                            <div className={`text-sm tabular-nums ${status === 'locked' ? 'text-muted-foreground/60' : ''}`}>
                              <span className={status === 'locked' ? 'font-normal' : 'font-semibold text-secondary'}>
                                {uplift > 0 ? `+ ${formatZar(uplift)}` : formatZar(0)}
                              </span>
                              <span className="text-muted-foreground">/mo</span>
                            </div>
                          </div>
                          <p className="text-sm text-muted-foreground">{TIER_DESCRIPTION[tier.key as TierKey] ?? tier.description}</p>

                          <div className="flex flex-wrap items-center gap-2 pt-1">
                            {status === 'done' && (
                              <Badge variant="secondary" className="bg-accent/10 text-accent border-none">
                                <CheckCircle2 className="w-3 h-3 mr-1" /> Done
                              </Badge>
                            )}
                            {status === 'current' && (
                              <Button size="sm" onClick={() => setVerifyingGate(tier.gate as GateKey)}>
                                Start
                              </Button>
                            )}
                            {status === 'locked' && (
                              <span className="text-xs text-muted-foreground">
                                Unlocks after step {stepNum - 1}
                              </span>
                            )}
                          </div>

                          {status === 'locked' && <PartnersList tier={tier.tier} />}
                        </div>
                      </CardContent>
                    </Card>
                  </li>
                );
              })}
            </ol>
          </>
        );
      })()}

      <Dialog open={!!verifyingGate} onOpenChange={(o) => !o && setVerifyingGate(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Verify {verifyingGate?.replace('_', ' ')}</DialogTitle>
            <DialogDescription>Provide details to unlock this tier.</DialogDescription>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              {verifyingGate === 'eskom_account' && (
                <FormField control={form.control} name="accountNumber" render={({ field }) => (
                  <FormItem><FormLabel>Account Number</FormLabel><FormControl><Input {...field} required /></FormControl></FormItem>
                )} />
              )}
              {verifyingGate === 'smart_meter' && (
                <FormField control={form.control} name="meterNumber" render={({ field }) => (
                  <FormItem><FormLabel>Meter Number</FormLabel><FormControl><Input {...field} required /></FormControl></FormItem>
                )} />
              )}
              {verifyingGate === 'solar' && (
                <FormField control={form.control} name="solarKw" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Solar Capacity (kW peak)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        step="0.1"
                        min="0.1"
                        max="50"
                        inputMode="decimal"
                        placeholder="e.g. 5.5"
                        autoFocus
                        value={field.value === "" || field.value == null ? "" : String(field.value)}
                        onChange={(e) => {
                          const v = e.target.value;
                          field.onChange(v === "" ? "" : Number(v));
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
              )}
              {verifyingGate === 'battery' && (
                <FormField control={form.control} name="batteryKwh" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Battery Capacity (kWh)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        step="0.1"
                        min="0.1"
                        max="100"
                        inputMode="decimal"
                        placeholder="e.g. 13.5"
                        autoFocus
                        value={field.value === "" || field.value == null ? "" : String(field.value)}
                        onChange={(e) => {
                          const v = e.target.value;
                          field.onChange(v === "" ? "" : Number(v));
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
              )}
              {verifyingGate === 'sseg' && (
                <FormField control={form.control} name="sseGReference" render={({ field }) => (
                  <FormItem><FormLabel>SSEG Reference</FormLabel><FormControl><Input {...field} required /></FormControl></FormItem>
                )} />
              )}
              {verifyingGate === 'dispatchable_inverter' && (
                <>
                  <FormField control={form.control} name="inverterMake" render={({ field }) => (
                    <FormItem><FormLabel>Make</FormLabel><FormControl><Input {...field} required /></FormControl></FormItem>
                  )} />
                  <FormField control={form.control} name="inverterModel" render={({ field }) => (
                    <FormItem><FormLabel>Model</FormLabel><FormControl><Input {...field} required /></FormControl></FormItem>
                  )} />
                </>
              )}
              {verifyingGate === 'vpp' && (
                <FormField control={form.control} name="vppConsent" render={({ field }) => (
                  <FormItem className="flex items-center gap-2 space-y-0 pt-4">
                    <FormControl><Checkbox checked={field.value} onCheckedChange={field.onChange} /></FormControl>
                    <FormLabel>I consent to enrolling my battery in the SunPay VPP</FormLabel>
                  </FormItem>
                )} />
              )}
              <Button type="submit" className="w-full" disabled={isPending}>
                {isPending ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null} Submit
              </Button>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
