import { useEffect, useState } from "react";
import { Loader2, Sparkles } from "lucide-react";
import { formatZar } from "@/lib/format";
import { stripTierPrefix } from "@/lib/ladder";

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

/**
 * Prominent segmented control for the top of the home screen that lets the demo
 * jump between the three seeded personas. Reuses the same demo-only session
 * routes as the header PersonaSwitcher (`/api/dev/personas` +
 * `/api/dev/persona-login`); switching does a full reload so every query refetches.
 */
export function PersonaToggle({ currentEmail }: { currentEmail?: string | null }) {
  const [personas, setPersonas] = useState<DemoPersona[] | null>(null);
  const [switching, setSwitching] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const res = await fetch("/api/dev/personas", { credentials: "include" });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = (await res.json()) as { personas: DemoPersona[] };
        if (!cancelled) setPersonas(data.personas);
      } catch {
        if (!cancelled) setError("Couldn't load demo profiles. Has the seed script been run?");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  async function switchTo(email: string) {
    if (email === currentEmail || switching) return;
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
      setError("Couldn't switch profile.");
      setSwitching(null);
    }
  }

  if (!personas) {
    if (error) {
      return (
        <div className="rounded-2xl border border-border bg-card p-3 sm:p-4" data-testid="persona-toggle-error">
          <div className="text-xs text-destructive">{error}</div>
        </div>
      );
    }
    return (
      <div className="rounded-2xl border border-border bg-card p-3 sm:p-4" data-testid="persona-toggle-loading">
        <div className="mb-3 h-3.5 w-28 animate-pulse rounded bg-muted" />
        <div className="grid grid-cols-3 gap-2">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-[52px] animate-pulse rounded-xl bg-muted/60" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-border bg-card p-3 sm:p-4" data-testid="persona-toggle">
      <div className="mb-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.06em] text-muted-foreground">
          <Sparkles className="h-3 w-3 text-signal" fill="currentColor" />
          Demo profile
        </div>
        <span className="hidden text-[11px] text-muted-foreground sm:inline">
          Switch to preview another household
        </span>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {personas.map((p) => {
          const active = p.email === currentEmail;
          const busy = switching === p.email;
          return (
            <button
              key={p.email}
              type="button"
              onClick={() => void switchTo(p.email)}
              disabled={switching !== null}
              aria-pressed={active}
              data-testid={`toggle-persona-${p.firstName.toLowerCase()}`}
              className={`relative rounded-xl border px-3 py-2.5 text-left outline-none transition-colors focus-visible:ring-2 focus-visible:ring-primary/30 ${
                active
                  ? "border-signal bg-signal/15 ring-1 ring-signal/40"
                  : "border-border bg-background hover-elevate"
              } ${switching !== null && !busy ? "opacity-60" : ""}`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-bold text-primary">{p.firstName}</span>
                {busy ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" />
                ) : active ? (
                  <span className="h-2 w-2 rounded-full bg-signal" />
                ) : null}
              </div>
              <div className="mt-0.5 truncate text-[11px] text-muted-foreground">
                {stripTierPrefix(p.tierLabel)} · {formatZar(p.monthlyZar)}
              </div>
            </button>
          );
        })}
      </div>

      {error && <div className="mt-2 text-xs text-destructive">{error}</div>}
    </div>
  );
}
