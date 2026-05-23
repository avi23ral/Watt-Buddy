import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useGetLadder, useVerifyGate, getGetMeQueryKey, getGetLadderQueryKey, getGetSimulationTodayQueryKey, getGetValueFlowQueryKey, getGetPointsSummaryQueryKey, getGetRecommendationsQueryKey, useGetPartnersForTier } from "@workspace/api-client-react";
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
import { useToast } from "@/hooks/use-toast";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

function PartnersList({ tier }: { tier: number }) {
  const { data } = useGetPartnersForTier(tier);
  if (!data?.partners?.length) return null;

  return (
    <Accordion type="single" collapsible className="mt-4">
      <AccordionItem value="partners" className="border-none">
        <AccordionTrigger className="text-sm py-2 px-4 bg-muted/50 rounded-lg hover:no-underline hover:bg-muted">
          Recommended Partners
        </AccordionTrigger>
        <AccordionContent className="pt-4 grid gap-3">
          {data.partners.map(p => (
            <div key={p.id} className="p-3 border rounded-md bg-card flex justify-between items-center gap-4">
              <div>
                <div className="font-medium text-sm">{p.name}</div>
                <div className="text-xs text-muted-foreground">{p.blurb}</div>
              </div>
              <Button size="sm" variant="secondary" disabled>Coming Soon</Button>
            </div>
          ))}
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}

export default function Ladder() {
  const { data: ladder, isLoading } = useGetLadder();
  const [verifyingGate, setVerifyingGate] = useState<GateKey | null>(null);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { mutateAsync: verifyGate, isPending } = useVerifyGate({
    mutation: {
      onSuccess: (_, variables) => {
        const t = ladder?.tiers.find(x => x.gate === variables.gate);
        toast({ title: `Unlocked!`, description: `${t?.label} achieved.` });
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
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight">Adoption Ladder</h1>
        <p className="text-muted-foreground">Climb the tiers to unlock more revenue.</p>
      </div>

      <div className="space-y-4 relative before:absolute before:inset-0 before:ml-7 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-border before:to-transparent">
        {ladder?.tiers.map((tier) => (
          <div key={tier.tier} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
            <div className={`flex items-center justify-center w-14 h-14 rounded-full border-4 shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10 ${tier.achieved ? 'bg-accent border-accent text-accent-foreground' : tier.isCurrent ? 'bg-background border-primary text-primary animate-pulse' : 'bg-background border-muted text-muted-foreground'}`}>
              {tier.achieved ? <CheckCircle2 className="w-6 h-6" /> : tier.isCurrent ? <span className="font-bold text-lg">L{tier.tier}</span> : <Lock className="w-5 h-5" />}
            </div>
            
            <Card className={`w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] ${tier.isCurrent ? 'border-primary shadow-lg' : tier.achieved ? 'bg-muted/30 border-accent/20' : 'opacity-70'}`}>
              <CardContent className="p-5 flex flex-col gap-4">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-bold text-lg">{tier.label}</h3>
                    <p className="text-sm text-muted-foreground">{tier.description}</p>
                  </div>
                  <div className="text-right">
                    <div className="text-xl font-bold text-secondary">{formatZar(tier.estMonthlyValueZar)}</div>
                    <div className="text-xs text-muted-foreground">/mo</div>
                  </div>
                </div>
                
                <div className="flex items-center justify-between mt-2 pt-4 border-t">
                  <div className="text-sm font-medium">Gate: {tier.gate.replace('_', ' ')}</div>
                  {tier.isCurrent && !tier.achieved && (
                    <Button size="sm" onClick={() => setVerifyingGate(tier.gate as GateKey)}>
                      Verify
                    </Button>
                  )}
                  {tier.achieved && <Badge variant="secondary" className="bg-accent/10 text-accent border-none">Completed</Badge>}
                </div>
                
                {!tier.isCurrent && !tier.achieved && (
                  <PartnersList tier={tier.tier} />
                )}
              </CardContent>
            </Card>
          </div>
        ))}
      </div>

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
                    <FormLabel>I consent to enrolling my battery in the Wattbuddy VPP</FormLabel>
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
