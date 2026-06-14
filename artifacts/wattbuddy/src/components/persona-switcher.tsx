import { useState } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatZar } from "@/lib/format";
import { Loader2, MapPin, Sparkles } from "lucide-react";

type DemoPersona = {
  email: string;
  name: string;
  firstName: string;
  tier: number;
  tierLabel: string;
  suburb: string;
  province: string;
  monthlyZar: number;
  seeded: boolean;
};

const PERSONA_EMAIL_SUFFIX = "@sunpay.local";

/** Render only for demo persona accounts or in local dev. */
export function shouldShowPersonaSwitcher(email: string | null | undefined): boolean {
  return (typeof email === "string" && email.endsWith(PERSONA_EMAIL_SUFFIX)) || import.meta.env.DEV;
}

export function PersonaSwitcher() {
  const [open, setOpen] = useState(false);
  const [personas, setPersonas] = useState<DemoPersona[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [switching, setSwitching] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function loadPersonas() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/dev/personas", { credentials: "include" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = (await res.json()) as { personas: DemoPersona[] };
      setPersonas(data.personas);
    } catch {
      setError("Couldn't load personas. Has the seed script been run?");
    } finally {
      setLoading(false);
    }
  }

  async function switchTo(email: string) {
    setSwitching(email);
    setError(null);
    try {
      const res = await fetch("/api/dev/persona-login", {
        method: "POST",
        credentials: "include",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const base = (import.meta.env.BASE_URL ?? "/").replace(/\/+$/, "") || "/";
      window.location.assign(base);
    } catch {
      setError("Couldn't switch persona. Has the seed script been run?");
      setSwitching(null);
    }
  }

  return (
    <Sheet
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (next && !personas && !loading) void loadPersonas();
      }}
    >
      <SheetTrigger asChild>
        <button
          type="button"
          className="inline-flex items-center gap-1.5 rounded-full border border-signal/40 bg-signal/10 px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.06em] text-primary outline-none hover-elevate focus-visible:ring-2 focus-visible:ring-primary/30"
          data-testid="button-persona-switcher"
        >
          <Sparkles className="h-3 w-3 text-signal" fill="currentColor" />
          Demo
        </button>
      </SheetTrigger>
      <SheetContent className="w-full sm:max-w-md overflow-y-auto">
        <SheetHeader>
          <SheetTitle>Demo personas</SheetTitle>
        </SheetHeader>

        <p className="mt-1 text-sm text-muted-foreground">
          Switch accounts instantly for the recording — no logging in and out.
        </p>

        {error && (
          <div className="mt-4 rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive">
            {error}
          </div>
        )}

        {loading && (
          <div className="mt-8 flex items-center justify-center text-muted-foreground">
            <Loader2 className="h-5 w-5 animate-spin" />
          </div>
        )}

        <div className="mt-4 flex flex-col gap-3">
          {personas?.map((p) => (
            <div
              key={p.email}
              className="rounded-xl border border-border bg-card p-4"
              data-testid={`card-persona-${p.firstName.toLowerCase()}`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="font-medium text-primary">{p.name}</div>
                  <div className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                    <MapPin className="h-3 w-3 shrink-0" />
                    <span className="truncate">
                      {p.suburb} · {p.province}
                    </span>
                  </div>
                </div>
                <Badge variant="secondary" className="shrink-0">
                  {p.tierLabel}
                </Badge>
              </div>

              <div className="mt-3 flex items-end justify-between gap-3">
                <div>
                  <div className="text-[11px] uppercase tracking-[0.06em] text-muted-foreground">
                    Earns / month
                  </div>
                  <div className="font-medium tabular-nums text-primary">
                    {formatZar(p.monthlyZar)}
                  </div>
                </div>
                <Button
                  size="sm"
                  onClick={() => void switchTo(p.email)}
                  disabled={switching !== null}
                  className="bg-signal text-primary hover:bg-signal/90 font-bold"
                  data-testid={`button-switch-${p.firstName.toLowerCase()}`}
                >
                  {switching === p.email ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    "Switch to this persona"
                  )}
                </Button>
              </div>
            </div>
          ))}
        </div>
      </SheetContent>
    </Sheet>
  );
}
