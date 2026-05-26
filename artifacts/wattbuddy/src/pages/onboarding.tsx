import { useState } from "react";
import { useLocation } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { useCompleteOnboarding, getGetMeQueryKey } from "@workspace/api-client-react";
import { StartingProfile, Province } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Home, Zap, Battery, ZapOff, Loader2, CheckCircle2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Onboarding() {
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { mutateAsync: completeOnboarding, isPending } = useCompleteOnboarding({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetMeQueryKey() });
        setLocation("/");
      },
    },
  });

  const [step, setStep] = useState(1);
  const [profile, setProfile] = useState<StartingProfile>("new_to_eskom");
  const [suburb, setSuburb] = useState("");
  const [province, setProvince] = useState<Province>("Western Cape");
  const [consumption, setConsumption] = useState(800);
  const [solarKw, setSolarKw] = useState<number | "">("");
  const [batteryKwh, setBatteryKwh] = useState<number | "">("");
  const [referralCode, setReferralCode] = useState("");

  const needsSolarDetails = ["solar", "solar_registered", "solar_battery", "solar_battery_dispatchable"].includes(profile);
  const totalSteps = needsSolarDetails ? 4 : 3;
  const referralStep = needsSolarDetails ? 4 : 3;
  const trimmedReferral = referralCode.trim();

  const handleSubmit = async () => {
    try {
      await completeOnboarding({
        data: {
          startingProfile: profile,
          suburb,
          province,
          monthlyConsumptionKwh: consumption,
          ...(needsSolarDetails && {
            solarKw: Number(solarKw) || 0,
            batteryKwh: Number(batteryKwh) || 0,
          }),
          ...(referralCode && { referralCode }),
        },
      });
    } catch (e) {
      toast({
        title: "Couldn't save your setup",
        description: e instanceof Error ? e.message : "Please check your details and try again.",
        variant: "destructive",
      });
    }
  };

  const PROFILES = [
    { value: "new_to_eskom", label: "New to Eskom", desc: "No account yet.", tier: "L1" },
    { value: "eskom_customer", label: "Eskom Customer", desc: "Standard grid connection.", tier: "L1" },
    { value: "smart_meter", label: "Smart Meter", desc: "Time-of-use enabled.", tier: "L2" },
    { value: "solar", label: "Solar PV", desc: "Generating own power.", tier: "L3" },
    { value: "solar_registered", label: "Registered Solar", desc: "SSEG approved.", tier: "L4" },
    { value: "solar_battery", label: "Solar & Battery", desc: "Storing excess power.", tier: "L5" },
    { value: "solar_battery_dispatchable", label: "Dispatchable Setup", desc: "Ready for VPP.", tier: "L6" },
  ];

  return (
    <div className="min-h-[100dvh] flex flex-col items-center justify-center p-4 lg:p-8">
      <Card className="w-full max-w-2xl">
        <CardHeader>
          <CardTitle>Welcome to SunPay</CardTitle>
          <CardDescription>Let's configure your household profile. Step {step} of {totalSteps}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {step === 1 && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {PROFILES.map(p => (
                  <div
                    key={p.value}
                    className={`border rounded-xl p-4 cursor-pointer transition-colors ${profile === p.value ? 'border-primary bg-primary/5' : 'hover:border-primary/50'}`}
                    onClick={() => setProfile(p.value as StartingProfile)}
                  >
                    <div className="flex justify-between items-center mb-2">
                      <span className="font-semibold">{p.label}</span>
                      <span className="text-xs bg-muted px-2 py-1 rounded">{p.tier}</span>
                    </div>
                    <p className="text-sm text-muted-foreground">{p.desc}</p>
                  </div>
                ))}
              </div>
              <div className="flex justify-end pt-4">
                <Button onClick={() => setStep(2)}>Next</Button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <div className="space-y-2">
                <Label>City</Label>
                <Input value={suburb} onChange={e => setSuburb(e.target.value)} placeholder="e.g. Cape Town" />
              </div>
              <div className="space-y-2">
                <Label>Province</Label>
                <Select value={province} onValueChange={(v: Province) => setProvince(v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {["Western Cape", "Gauteng", "KwaZulu-Natal", "Eastern Cape", "Free State", "Mpumalanga", "Limpopo", "North West", "Northern Cape"].map(p => (
                      <SelectItem key={p} value={p}>{p}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-4">
                <div className="flex justify-between">
                  <Label>Monthly Consumption</Label>
                  <span className="text-sm font-mono">{consumption} kWh</span>
                </div>
                <Slider min={100} max={5000} step={50} value={[consumption]} onValueChange={v => setConsumption(v[0])} />
              </div>
              <div className="flex justify-between pt-4">
                <Button variant="outline" onClick={() => setStep(1)}>Back</Button>
                <Button onClick={() => setStep(3)} disabled={!suburb}>Next</Button>
              </div>
            </div>
          )}

          {step === 3 && needsSolarDetails && (
            <div className="space-y-6">
              <div className="space-y-2">
                <Label>Solar Capacity (kW)</Label>
                <Input type="number" value={solarKw} onChange={e => setSolarKw(Number(e.target.value))} placeholder="e.g. 5.5" />
              </div>
              <div className="space-y-2">
                <Label>Battery Capacity (kWh)</Label>
                <Input type="number" value={batteryKwh} onChange={e => setBatteryKwh(Number(e.target.value))} placeholder="e.g. 10" />
              </div>
              <div className="flex justify-between pt-4">
                <Button variant="outline" onClick={() => setStep(2)}>Back</Button>
                <Button onClick={() => setStep(4)}>Next</Button>
              </div>
            </div>
          )}

          {step === referralStep && (
            <div className="space-y-6">
              <div className="space-y-2">
                <Label>Referral Code (Optional)</Label>
                <Input value={referralCode} onChange={e => setReferralCode(e.target.value)} placeholder="Friend's code" />
                {trimmedReferral && (
                  <div className="flex items-start gap-2 rounded-lg border border-[#1A7A5E]/30 bg-[#1A7A5E]/5 p-3 mt-2">
                    <CheckCircle2 className="h-4 w-4 text-[#1A7A5E] mt-0.5 shrink-0" />
                    <div className="text-sm">
                      <div className="font-semibold text-[#1A7A5E]">Code accepted</div>
                      <div className="text-muted-foreground">You'll earn <span className="font-semibold text-foreground tabular-nums">R1,000</span> when you reach L7 (Dispatchable + VPP enrolled).</div>
                    </div>
                  </div>
                )}
              </div>
              <div className="flex justify-between pt-4">
                <Button variant="outline" onClick={() => setStep(needsSolarDetails ? 3 : 2)}>Back</Button>
                <Button onClick={handleSubmit} disabled={isPending}>
                  {isPending ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                  Complete Setup
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
