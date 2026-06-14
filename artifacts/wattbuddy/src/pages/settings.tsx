import { useState, useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useLocation, Link } from "wouter";
import { useGetMe, useCompleteOnboarding, useResetAccount } from "@workspace/api-client-react";
import { useAuth } from "@workspace/replit-auth-web";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Loader2, Check, X, LogOut, RotateCcw } from "lucide-react";
import { Province } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";

const CAPABILITY_LABELS: Record<string, string> = {
  eskom_account: "Eskom account",
  smart_meter: "Smart meter",
  solar: "Solar PV",
  sseg: "SSEG registration",
  battery: "Battery storage",
  dispatchable_inverter: "Dispatchable inverter",
  vpp: "VPP enrolment",
};

export default function Settings() {
  const { data: me, isLoading, refetch } = useGetMe();
  const { logout } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [, navigate] = useLocation();

  const { mutateAsync: update, isPending } = useCompleteOnboarding({
    mutation: {
      onSuccess: () => {
        toast({ title: "Settings saved" });
        refetch();
      }
    }
  });

  const { mutateAsync: resetAccount, isPending: isResetting } = useResetAccount({
    mutation: {
      onSuccess: async () => {
        await queryClient.invalidateQueries();
        toast({ title: "Account reset", description: "Starting from scratch — onboarding loading." });
        navigate("/onboarding");
      },
      onError: () => {
        toast({ title: "Reset failed", description: "Could not reset your account.", variant: "destructive" });
      },
    },
  });

  const [suburb, setSuburb] = useState("");
  const [province, setProvince] = useState<Province>("Western Cape");
  const [consumption, setConsumption] = useState(800);
  const [solarKw, setSolarKw] = useState<number | "">("");
  const [batteryKwh, setBatteryKwh] = useState<number | "">("");

  useEffect(() => {
    if (me?.household) {
      setSuburb(me.household.suburb);
      setProvince(me.household.province as Province);
      setConsumption(me.household.monthlyConsumptionKwh);
      setSolarKw(me.household.solarKw || "");
      setBatteryKwh(me.household.batteryKwh || "");
    }
  }, [me]);

  if (isLoading) return <div className="min-h-[50vh] flex items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  const handleSave = async () => {
    if (!me?.capabilities) return;

    // Send the current capability state so a profile edit never downgrades
    // gates. sseg/vpp aren't representable here; the server preserves them.
    const c = me.capabilities;
    await update({
      data: {
        suburb,
        province,
        monthlyConsumptionKwh: consumption,
        solarKw: Number(solarKw) || 0,
        batteryKwh: Number(batteryKwh) || 0,
        hasEskomAccount: c.eskom_account,
        hasSmartMeter: c.smart_meter,
        hasInverter: c.dispatchable_inverter,
      }
    });
  };

  return (
    <div className="p-4 lg:p-8 max-w-2xl mx-auto space-y-8">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground">Manage your household profile.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Household Details</CardTitle>
          <CardDescription>Update your home setup for accurate simulation.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label>Suburb</Label>
            <Input value={suburb} onChange={e => setSuburb(e.target.value)} />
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
            <div className="flex justify-between"><Label>Monthly Consumption</Label><span className="text-sm">{consumption} kWh</span></div>
            <Slider min={100} max={5000} step={50} value={[consumption]} onValueChange={v => setConsumption(v[0])} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Solar (kW)</Label>
              <Input
                type="number"
                min="0"
                step="0.1"
                value={solarKw === "" ? "" : String(solarKw)}
                onChange={e => setSolarKw(e.target.value === "" ? "" : Number(e.target.value))}
              />
            </div>
            <div className="space-y-2">
              <Label>Battery (kWh)</Label>
              <Input
                type="number"
                min="0"
                step="0.1"
                value={batteryKwh === "" ? "" : String(batteryKwh)}
                onChange={e => setBatteryKwh(e.target.value === "" ? "" : Number(e.target.value))}
              />
            </div>
          </div>
          <Button onClick={handleSave} disabled={isPending} className="w-full">
            {isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null} Save Changes
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Capabilities Checklist</CardTitle>
          <CardDescription>Capabilities are unlocked by verifying gates on the Ladder page.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {me?.capabilities && Object.entries(me.capabilities).map(([key, achieved]) => (
              <div key={key} className="flex items-center gap-3 text-sm">
                {achieved ? <Check className="h-5 w-5 text-accent" /> : <X className="h-5 w-5 text-muted-foreground/50" />}
                <span className={achieved ? 'font-medium' : 'text-muted-foreground'}>{CAPABILITY_LABELS[key] ?? key}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card className="border-dashed border-destructive/40">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <RotateCcw className="h-4 w-4 text-destructive" />
            Reset account
          </CardTitle>
          <CardDescription>
            Wipes your household, capabilities, points, streaks, and recommendations so you can re-run the first-time experience. Your login and referral code stay intact.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                variant="outline"
                className="border-destructive/40 text-destructive hover:bg-destructive/10 hover:text-destructive"
                disabled={isResetting}
              >
                {isResetting ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <RotateCcw className="mr-2 h-4 w-4" />
                )}
                Reset and re-run onboarding
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Reset your account?</AlertDialogTitle>
                <AlertDialogDescription>
                  This deletes your household, capabilities, points, streaks, and recommendations. You'll be taken back to onboarding. This cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  onClick={() => resetAccount()}
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                >
                  Yes, reset
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </CardContent>
      </Card>

      <div className="pt-8 flex flex-col items-center gap-4">
        <Link href="/partners" className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
          About our partners
        </Link>
        <Button variant="ghost" className="text-destructive hover:bg-destructive/10 hover:text-destructive" onClick={() => logout()}>
          <LogOut className="mr-2 h-4 w-4" /> Log Out
        </Button>
      </div>
    </div>
  );
}
