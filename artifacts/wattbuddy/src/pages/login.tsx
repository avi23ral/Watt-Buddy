import { useEffect, useState } from "react";
import { useAuth } from "@workspace/replit-auth-web";
import { Redirect } from "wouter";
import { Button } from "@/components/ui/button";
import { ArrowRight, ArrowUpRight, ShieldCheck, Zap } from "lucide-react";

export default function Login() {
  const { isAuthenticated, login } = useAuth();

  if (isAuthenticated) {
    return <Redirect to="/" />;
  }

  return (
    <div className="min-h-[100dvh] flex flex-col bg-background selection:bg-primary/20">
      <header className="flex items-center justify-between px-6 lg:px-12 pt-6 lg:pt-8">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-full bg-primary flex items-center justify-center shadow-sm">
            <Zap className="h-5 w-5 text-white fill-white" />
          </div>
          <span className="text-2xl font-bold tracking-tight text-foreground">wattbuddy</span>
        </div>
        <Button variant="ghost" onClick={() => login()} className="hidden sm:inline-flex">
          Sign in
        </Button>
      </header>

      <main className="flex-1 flex items-center px-6 lg:px-12 py-10 lg:py-16">
        <div className="w-full max-w-6xl mx-auto grid lg:grid-cols-[1.1fr_0.9fr] gap-12 lg:gap-16 items-center">
          <div className="flex flex-col gap-8 max-w-2xl">
            <div className="inline-flex items-center gap-2 self-start bg-accent/10 text-accent rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wide">
              <span className="h-1.5 w-1.5 rounded-full bg-accent animate-pulse" />
              Built for South Africa · Eskom Homeflex
            </div>

            <h1 className="text-5xl lg:text-7xl font-bold tracking-tight text-foreground leading-[1.02]">
              Turn your solar
              <br />
              into a <span className="text-accent">salary</span>.
            </h1>

            <p className="text-lg lg:text-xl text-muted-foreground leading-relaxed max-w-lg">
              Wattbuddy shows you exactly what your home is earning every month — from the sun on your roof to credits on your bill. No solar yet? We help you get there.
            </p>

            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 pt-2">
              <Button
                size="lg"
                className="h-14 px-8 text-lg rounded-2xl shadow-lg shadow-primary/20 group"
                onClick={() => login()}
              >
                See what you'd earn
                <ArrowRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" />
              </Button>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <ShieldCheck className="h-4 w-4 text-accent" />
                Free to join · No card required
              </div>
            </div>
          </div>

          <CashHero />
        </div>
      </main>

      <footer className="border-t border-border/60">
        <div className="max-w-6xl mx-auto px-6 lg:px-12 py-4 flex flex-col sm:flex-row gap-2 justify-between text-xs text-muted-foreground">
          <span>© Wattbuddy — paying South African homes for their solar.</span>
          <span>Pricing transparency · Built on Eskom Homeflex tariff</span>
        </div>
      </footer>
    </div>
  );
}

function CashHero() {
  const target = 847;
  const [value, setValue] = useState(0);

  useEffect(() => {
    const start = performance.now();
    const duration = 1400;
    let raf = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setValue(Math.round(target * eased));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const months = [
    { label: "Jun", saved: 180, earned: 60, avoided: 40 },
    { label: "Jul", saved: 240, earned: 95, avoided: 60 },
    { label: "Aug", saved: 310, earned: 140, avoided: 90 },
    { label: "Sep", saved: 380, earned: 195, avoided: 120 },
    { label: "Oct", saved: 460, earned: 240, avoided: 147 },
  ];
  const max = Math.max(...months.map((m) => m.saved + m.earned + m.avoided));

  return (
    <div className="relative">
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="h-[480px] w-[480px] rounded-full bg-gradient-to-br from-accent/15 via-primary/10 to-transparent blur-3xl" />
      </div>

      <div className="relative bg-card border border-border rounded-3xl p-8 shadow-2xl shadow-primary/5">
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <span>A real Wattbuddy household this month</span>
          <span className="flex items-center gap-1 text-accent font-medium">
            <ArrowUpRight className="h-3.5 w-3.5" /> +18%
          </span>
        </div>

        <div className="mt-2 flex items-baseline gap-2">
          <span className="text-7xl font-bold tracking-tight tabular-nums">R{value.toLocaleString()}</span>
          <span className="text-lg text-muted-foreground">earned</span>
        </div>

        <div className="mt-3 inline-flex items-center gap-2 bg-accent/10 text-accent rounded-full px-3 py-1 text-sm">
          <span className="h-1.5 w-1.5 rounded-full bg-accent" />
          R34 today · on track for R1,240
        </div>

        <div className="mt-8">
          <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-3">
            5-month progression
          </div>
          <div className="flex items-end gap-3 h-32">
            {months.map((m, i) => {
              const total = m.saved + m.earned + m.avoided;
              const h = (total / max) * 100;
              const isLast = i === months.length - 1;
              return (
                <div key={m.label} className="flex-1 flex flex-col items-center gap-2">
                  <div
                    className="w-full rounded-md overflow-hidden flex flex-col-reverse transition-all"
                    style={{ height: `${h}%` }}
                  >
                    <div className="bg-accent" style={{ height: `${(m.saved / total) * 100}%` }} />
                    <div className="bg-primary" style={{ height: `${(m.earned / total) * 100}%` }} />
                    <div className="bg-muted-foreground/30" style={{ height: `${(m.avoided / total) * 100}%` }} />
                  </div>
                  <div className={`text-[11px] ${isLast ? "text-foreground font-semibold" : "text-muted-foreground"}`}>
                    {m.label}
                  </div>
                </div>
              );
            })}
          </div>
          <div className="mt-3 flex items-center gap-4 text-[11px] text-muted-foreground">
            <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-sm bg-accent" /> Saved on bill</span>
            <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-sm bg-primary" /> Grid credits</span>
          </div>
        </div>
      </div>
    </div>
  );
}
