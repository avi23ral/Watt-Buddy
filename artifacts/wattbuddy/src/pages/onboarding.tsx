import { useEffect, useRef, useState } from "react";
import { useLocation } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { useCompleteOnboarding, getGetMeQueryKey } from "@workspace/api-client-react";
import { Province } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Zap,
  Gauge,
  Sun,
  BatteryCharging,
  Cpu,
  Ban,
  MapPin,
  LocateFixed,
  Loader2,
  Check,
  ChevronDown,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { formatZar } from "@/lib/format";
import { useToast } from "@/hooks/use-toast";
import { lookupPostalCode, nearestCity } from "@/data/sa-locations";

type CapKey = "eskom" | "smartMeter" | "solar" | "battery" | "inverter" | "none";

const SOLAR_SIZES = [
  { value: 3, label: "Small", hint: "≈3 kWp" },
  { value: 6, label: "Medium", hint: "≈6 kWp" },
  { value: 10, label: "Large", hint: "≈10 kWp" },
];
const BATTERY_SIZES = [
  { value: 5, label: "Small", hint: "≈5 kWh" },
  { value: 10, label: "Medium", hint: "≈10 kWh" },
  { value: 15, label: "Large", hint: "≈15 kWh" },
];
const BILL_BRACKETS = [
  { value: 800, label: "Under R1 500", hint: "Lower usage" },
  { value: 1600, label: "R1 500 – R3 500", hint: "Typical home" },
  { value: 3000, label: "Over R3 500", hint: "Higher usage" },
];

const CAP_CARDS: { key: CapKey; label: string; icon: typeof Zap; poweredBy?: string }[] = [
  { key: "eskom", label: "Eskom account", icon: Zap, poweredBy: "Eskom" },
  { key: "smartMeter", label: "Smart meter", icon: Gauge, poweredBy: "Conlog" },
  { key: "solar", label: "Solar panels", icon: Sun, poweredBy: "Sunsynk · Versofy" },
  { key: "battery", label: "Battery", icon: BatteryCharging, poweredBy: "Freedom Won" },
  { key: "inverter", label: "Smart inverter", icon: Cpu, poweredBy: "Sunsynk · SolarEdge" },
  { key: "none", label: "None of these yet", icon: Ban },
];

function SegmentedControl<T extends number>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string; hint?: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div className="grid grid-cols-3 gap-2">
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            onClick={() => onChange(o.value)}
            className={cn(
              "rounded-xl border px-3 py-3 text-center transition-colors",
              active
                ? "border-signal bg-signal/10 ring-1 ring-signal"
                : "border-border hover:border-signal/50",
            )}
          >
            <div className="text-sm font-semibold">{o.label}</div>
            {o.hint && (
              <div className="text-xs text-muted-foreground mt-0.5">{o.hint}</div>
            )}
          </button>
        );
      })}
    </div>
  );
}

function ProgressDots({ screen }: { screen: number }) {
  return (
    <div className="flex items-center justify-center gap-2">
      {[1, 2, 3].map((s) => (
        <span
          key={s}
          className={cn(
            "h-2 rounded-full transition-all duration-300",
            s === screen ? "w-6 bg-signal" : "w-2 bg-muted-foreground/30",
          )}
        />
      ))}
    </div>
  );
}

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

  const [screen, setScreen] = useState(1);
  const dir = useRef<1 | -1>(1);
  const [entered, setEntered] = useState(true);

  // Screen 1 — location
  const [suburb, setSuburb] = useState("");
  const [province, setProvince] = useState<Province | "">("");
  const [postal, setPostal] = useState("");
  const [postalError, setPostalError] = useState(false);
  const [showManual, setShowManual] = useState(false);
  const [geoMethod, setGeoMethod] = useState<null | "geo" | "postal" | "manual">(null);
  const [geoLoading, setGeoLoading] = useState(false);

  // Screen 2 — capabilities
  const [caps, setCaps] = useState<Set<CapKey>>(new Set());
  const [solarKw, setSolarKw] = useState(6);
  const [batteryKwh, setBatteryKwh] = useState(10);

  // Screen 3 — bill
  const [bracket, setBracket] = useState(1600);
  const [exactMode, setExactMode] = useState(false);
  const [exactKwh, setExactKwh] = useState<number | "">("");
  const [showReferral, setShowReferral] = useState(false);
  const [referralCode, setReferralCode] = useState("");

  useEffect(() => {
    setEntered(false);
    const id = requestAnimationFrame(() => setEntered(true));
    return () => cancelAnimationFrame(id);
  }, [screen]);

  const goTo = (next: number, direction: 1 | -1) => {
    dir.current = direction;
    setScreen(next);
  };

  const locationReady = suburb.trim().length > 0 && province !== "";
  const capsReady = caps.size > 0;

  const useMyLocation = () => {
    if (!("geolocation" in navigator)) {
      setShowManual(true);
      setGeoMethod("manual");
      return;
    }
    setGeoLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const m = nearestCity(pos.coords.latitude, pos.coords.longitude);
        setSuburb(m.suburb);
        setProvince(m.province);
        setGeoMethod("geo");
        setPostal("");
        setPostalError(false);
        setShowManual(false);
        setGeoLoading(false);
      },
      () => {
        setGeoLoading(false);
        setShowManual(true);
        setGeoMethod("manual");
        toast({
          title: "Couldn't get your location",
          description: "No problem — enter your postal code or pick your province.",
        });
      },
      { enableHighAccuracy: false, timeout: 8000 },
    );
  };

  const onPostalChange = (raw: string) => {
    const digits = raw.replace(/\D/g, "").slice(0, 4);
    setPostal(digits);
    setPostalError(false);
    if (digits.length === 4) {
      const m = lookupPostalCode(digits);
      if (m) {
        setSuburb(m.suburb);
        setProvince(m.province);
        setGeoMethod("postal");
        setShowManual(false);
      } else {
        setPostalError(true);
        setShowManual(true);
        setGeoMethod("manual");
      }
    }
  };

  const toggleCap = (key: CapKey) => {
    setCaps((prev) => {
      const next = new Set(prev);
      if (key === "none") {
        return next.has("none") ? new Set() : new Set<CapKey>(["none"]);
      }
      next.delete("none");
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const handleSubmit = async () => {
    const monthlyConsumptionKwh = exactMode
      ? Math.min(5000, Math.max(100, Number(exactKwh) || bracket))
      : bracket;
    const trimmedReferral = referralCode.trim();
    try {
      await completeOnboarding({
        data: {
          suburb: suburb.trim(),
          province: province as Province,
          monthlyConsumptionKwh,
          tariff: "homeflex",
          solarKw: caps.has("solar") ? solarKw : 0,
          batteryKwh: caps.has("battery") ? batteryKwh : 0,
          hasEskomAccount: caps.has("eskom"),
          hasSmartMeter: caps.has("smartMeter"),
          hasInverter: caps.has("inverter"),
          ...(trimmedReferral ? { referralCode: trimmedReferral } : {}),
        },
      });
    } catch (e) {
      toast({
        title: "Couldn't save your setup",
        description:
          e instanceof Error ? e.message : "Please check your details and try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-[100dvh] flex flex-col items-center justify-center bg-background p-4">
      <div className="w-full max-w-md space-y-8">
        <ProgressDots screen={screen} />

        <div
          className="transition-all duration-300 ease-out"
          style={{
            transform: entered ? "translateX(0)" : `translateX(${dir.current * 28}px)`,
            opacity: entered ? 1 : 0,
          }}
        >
          {/* ---------- Screen 1: Location ---------- */}
          {screen === 1 && (
            <div className="space-y-6">
              <div className="space-y-2">
                <h1 className="text-2xl font-bold tracking-tight text-primary">
                  Where's home?
                </h1>
                <p className="text-muted-foreground">
                  We use your area's sunshine and tariff to model your numbers.
                </p>
              </div>

              {locationReady && geoMethod !== "manual" && (
                <div className="flex items-center gap-2 rounded-xl border border-accent/30 bg-accent/5 p-3">
                  <MapPin className="h-5 w-5 text-accent shrink-0" />
                  <span className="text-sm font-medium">
                    {suburb}, {province}
                  </span>
                  <Check className="h-4 w-4 text-accent ml-auto" />
                </div>
              )}

              <Button
                onClick={useMyLocation}
                disabled={geoLoading}
                className="w-full bg-signal text-signal-foreground hover:bg-signal/90 h-12 text-base"
              >
                {geoLoading ? (
                  <Loader2 className="h-5 w-5 animate-spin mr-2" />
                ) : (
                  <LocateFixed className="h-5 w-5 mr-2" />
                )}
                Use my location
              </Button>

              <div className="flex items-center gap-3">
                <div className="h-px flex-1 bg-border" />
                <span className="text-xs text-muted-foreground">or postal code</span>
                <div className="h-px flex-1 bg-border" />
              </div>

              <div className="space-y-2">
                <Input
                  inputMode="numeric"
                  value={postal}
                  onChange={(e) => onPostalChange(e.target.value)}
                  placeholder="4-digit code, e.g. 8001"
                  className="h-12 text-center text-lg tracking-widest"
                />
                {postalError && (
                  <p className="text-xs text-muted-foreground">
                    We don't have that code — pick your province below.
                  </p>
                )}
              </div>

              {!showManual && (
                <button
                  type="button"
                  onClick={() => {
                    setShowManual(true);
                    setGeoMethod("manual");
                  }}
                  className="text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground"
                >
                  Enter province & suburb manually
                </button>
              )}

              {showManual && (
                <div className="space-y-4 rounded-xl border border-border p-4">
                  <div className="space-y-2">
                    <Label>Province</Label>
                    <Select
                      value={province || undefined}
                      onValueChange={(v: Province) => setProvince(v)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Choose province" />
                      </SelectTrigger>
                      <SelectContent>
                        {Object.values(Province).map((p) => (
                          <SelectItem key={p} value={p}>
                            {p}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Suburb / city</Label>
                    <Input
                      value={suburb}
                      onChange={(e) => setSuburb(e.target.value)}
                      placeholder="e.g. Sea Point"
                    />
                  </div>
                </div>
              )}

              <Button
                onClick={() => goTo(2, 1)}
                disabled={!locationReady}
                className="w-full h-12 text-base"
              >
                Continue
              </Button>
            </div>
          )}

          {/* ---------- Screen 2: Capabilities ---------- */}
          {screen === 2 && (
            <div className="space-y-6">
              <div className="space-y-2">
                <h1 className="text-2xl font-bold tracking-tight text-primary">
                  What have you got?
                </h1>
                <p className="text-muted-foreground">
                  Tap everything you already have. Skip what you don't.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {CAP_CARDS.map((c) => {
                  const active = caps.has(c.key);
                  const Icon = c.icon;
                  return (
                    <button
                      key={c.key}
                      type="button"
                      onClick={() => toggleCap(c.key)}
                      className={cn(
                        "relative flex flex-col items-start gap-3 rounded-2xl border p-4 text-left transition-colors min-h-[104px]",
                        active
                          ? "border-signal bg-signal/10 ring-1 ring-signal"
                          : "border-border hover:border-signal/50",
                      )}
                    >
                      {active && (
                        <span className="absolute top-3 right-3 grid h-5 w-5 place-items-center rounded-full bg-signal text-signal-foreground">
                          <Check className="h-3.5 w-3.5" />
                        </span>
                      )}
                      <Icon
                        className={cn(
                          "h-6 w-6",
                          active ? "text-signal" : "text-muted-foreground",
                        )}
                      />
                      <span className="text-sm font-semibold leading-tight">
                        {c.label}
                      </span>
                      {c.poweredBy && (
                        <span className="text-[10px] leading-tight text-muted-foreground">
                          powered by {c.poweredBy}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {caps.has("solar") && (
                <div className="space-y-2">
                  <Label>Solar system size</Label>
                  <SegmentedControl
                    options={SOLAR_SIZES}
                    value={solarKw}
                    onChange={setSolarKw}
                  />
                </div>
              )}

              {caps.has("battery") && (
                <div className="space-y-2">
                  <Label>Battery size</Label>
                  <SegmentedControl
                    options={BATTERY_SIZES}
                    value={batteryKwh}
                    onChange={setBatteryKwh}
                  />
                </div>
              )}

              <div className="flex flex-col gap-3 pt-2">
                <Button
                  onClick={() => goTo(3, 1)}
                  disabled={!capsReady}
                  className="w-full h-12 text-base"
                >
                  Continue
                </Button>
                <button
                  type="button"
                  onClick={() => goTo(1, -1)}
                  className="text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground mx-auto"
                >
                  Back
                </button>
              </div>
            </div>
          )}

          {/* ---------- Screen 3: Bill ---------- */}
          {screen === 3 && (
            <div className="space-y-6">
              <div className="space-y-2">
                <h1 className="text-2xl font-bold tracking-tight text-primary">
                  Roughly your monthly bill?
                </h1>
                <p className="text-muted-foreground">
                  A ballpark is fine — we refine it from your usage.
                </p>
              </div>

              {!exactMode && (
                <SegmentedControl
                  options={BILL_BRACKETS}
                  value={bracket}
                  onChange={setBracket}
                />
              )}

              {exactMode ? (
                <div className="space-y-2">
                  <Label>Monthly usage (kWh)</Label>
                  <Input
                    inputMode="numeric"
                    value={exactKwh}
                    onChange={(e) =>
                      setExactKwh(e.target.value === "" ? "" : Number(e.target.value.replace(/\D/g, "")))
                    }
                    placeholder="e.g. 1 200"
                    className="h-12"
                  />
                  <button
                    type="button"
                    onClick={() => setExactMode(false)}
                    className="text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground"
                  >
                    Use a bill range instead
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setExactMode(true)}
                  className="text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground"
                >
                  I'd rather enter my exact usage
                </button>
              )}

              <div className="rounded-xl border border-border">
                <button
                  type="button"
                  onClick={() => setShowReferral((v) => !v)}
                  className="flex w-full items-center justify-between p-4 text-sm font-medium"
                >
                  Have a referral code?
                  <ChevronDown
                    className={cn(
                      "h-4 w-4 text-muted-foreground transition-transform",
                      showReferral && "rotate-180",
                    )}
                  />
                </button>
                {showReferral && (
                  <div className="space-y-2 px-4 pb-4">
                    <Input
                      value={referralCode}
                      onChange={(e) => setReferralCode(e.target.value.toUpperCase())}
                      placeholder="Friend's code"
                    />
                    {referralCode.trim() && (
                      <div className="flex items-start gap-2 rounded-lg border border-accent/30 bg-accent/5 p-3">
                        <Check className="h-4 w-4 text-accent mt-0.5 shrink-0" />
                        <div className="text-sm text-muted-foreground">
                          You'll both earn{" "}
                          <span className="font-semibold text-foreground tabular-nums">
                            {formatZar(50)}
                          </span>{" "}
                          once you reach L3 Producer.
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="flex flex-col gap-3 pt-2">
                <Button
                  onClick={handleSubmit}
                  disabled={isPending}
                  className="w-full bg-signal text-signal-foreground hover:bg-signal/90 h-12 text-base"
                >
                  {isPending && <Loader2 className="h-5 w-5 animate-spin mr-2" />}
                  See my dashboard
                </Button>
                <button
                  type="button"
                  onClick={() => goTo(2, -1)}
                  className="text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground mx-auto"
                >
                  Back
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
