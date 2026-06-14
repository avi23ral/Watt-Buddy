import { useEffect, useState } from "react";
import { useAuth } from "@workspace/replit-auth-web";
import { Redirect } from "wouter";
import { Button } from "@/components/ui/button";
import { formatZar } from "@/lib/format";
import { ArrowRight, ShieldCheck } from "lucide-react";

export default function Login() {
  const { isAuthenticated, login } = useAuth();

  if (isAuthenticated) {
    return <Redirect to="/" />;
  }

  return (
    <div className="min-h-[100dvh] flex flex-col bg-background selection:bg-signal/30">
      <header className="flex items-center justify-between px-6 lg:px-10 py-4 border-b border-border/60">
        <Logo size="md" />
        <Button
          onClick={() => login()}
          className="bg-signal text-primary hover:bg-signal/90 font-bold"
        >
          Sign in
        </Button>
      </header>

      <main className="flex-1 flex items-center px-6 lg:px-10 py-8 lg:py-10">
        <div className="w-full max-w-6xl mx-auto grid lg:grid-cols-[1fr_1.05fr] gap-10 lg:gap-14 items-center">
          <div className="flex flex-col gap-6 max-w-xl">
            <div className="inline-flex items-center gap-2 self-start bg-primary/[0.06] text-primary rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-[0.06em]">
              <span className="h-1.5 w-1.5 rounded-full bg-signal" />
              Built on Eskom Homeflex
            </div>

            <h1 className="text-6xl lg:text-7xl font-bold tracking-tight text-primary leading-[1.02]">
              Your solar
              <br />
              should be
              <br />
              <span className="text-signal">earning.</span>
            </h1>

            <p className="text-lg text-muted-foreground leading-snug max-w-md">
              SunPay shows you exactly what your home earns every month — credited on your Eskom bill, verified to the kilowatt-hour.
            </p>

            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 pt-1">
              <Button
                size="lg"
                className="h-14 px-8 text-base rounded-xl bg-signal text-primary hover:bg-signal/90 shadow-lg shadow-signal/20 group font-bold"
                onClick={() => login()}
              >
                See what you'd earn
                <ArrowRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" />
              </Button>
              <div className="flex items-center gap-2 text-sm text-muted-foreground font-medium">
                <ShieldCheck className="h-4 w-4 text-accent" />
                Free · No card required
              </div>
            </div>

            <button
              type="button"
              onClick={() => login()}
              className="self-start inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
            >
              No solar yet? See your install path
              <ArrowRight className="h-3.5 w-3.5" />
            </button>

            <dl className="grid grid-cols-3 gap-4 pt-4 border-t border-border/60">
              <Stat label="Avg earned" value={`${formatZar(847)}/mo`} sub="typical household" />
              <Stat label="Eligible" value="2.1M" sub="SA solar homes" />
              <Stat label="Verified" value="Homeflex" sub="Eskom tariff" />
            </dl>
          </div>

          <EnergyFlowVisual />
        </div>
      </main>

      <footer className="border-t border-border/60">
        <div className="max-w-6xl mx-auto px-6 lg:px-10 py-3 flex flex-col sm:flex-row gap-2 justify-between text-[11px] text-muted-foreground">
          <span>© SunPay 2026</span>
          <span>Built on Eskom Homeflex tariff</span>
        </div>
      </footer>
    </div>
  );
}

function Stat({ label, value, sub }: { label: string; value: string; sub: string }) {
  return (
    <div>
      <dt className="text-[11px] uppercase tracking-[0.06em] text-muted-foreground font-bold">{label}</dt>
      <dd className="mt-1 flex items-baseline gap-1">
        <span className="text-2xl font-bold tabular-nums text-primary">{value}</span>
        <span className="text-xs text-muted-foreground">{sub}</span>
      </dd>
    </div>
  );
}

function Logo({ size = "md" }: { size?: "md" | "xl" }) {
  const dim = size === "xl" ? 56 : 32;
  const font = size === "xl" ? "text-4xl" : "text-2xl";
  return (
    <div className="flex items-center gap-3">
      <svg width={dim} height={dim} viewBox="0 0 28 28" fill="none" aria-hidden>
        <circle cx="14" cy="14" r="5.5" fill="#F4B43C" />
        {[...Array(8)].map((_, i) => {
          const angle = (i * Math.PI) / 4;
          const x1 = 14 + Math.cos(angle) * 9;
          const y1 = 14 + Math.sin(angle) * 9;
          const x2 = 14 + Math.cos(angle) * 13;
          const y2 = 14 + Math.sin(angle) * 13;
          return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#F4B43C" strokeWidth="2" strokeLinecap="round" />;
        })}
      </svg>
      <span className={`${font} font-bold tracking-tight text-primary`}>SunPay</span>
    </div>
  );
}

function EnergyFlowVisual() {
  return (
    <div className="relative">
      <div className="absolute -inset-10 pointer-events-none">
        <div className="absolute inset-0 rounded-full bg-signal/15 blur-3xl" />
      </div>

      <div className="relative bg-card border border-border rounded-3xl p-6 lg:p-8 shadow-xl shadow-primary/5">
        <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.06em] text-muted-foreground mb-2 font-bold">
          <span>Today · live</span>
          <span className="flex items-center gap-1.5 text-accent">
            <span className="h-1.5 w-1.5 rounded-full bg-accent animate-pulse" />
            Earning
          </span>
        </div>

        <SankeySvg />

        <div className="mt-2 pt-4 border-t border-border flex items-end justify-between">
          <div>
            <div className="text-[11px] uppercase tracking-[0.06em] text-muted-foreground font-bold">Credited this month</div>
            <CashCounter target={847} />
          </div>
          <div className="text-right">
            <div className="text-[11px] uppercase tracking-[0.06em] text-muted-foreground font-bold">Available now</div>
            <div className="text-lg font-bold text-accent tabular-nums">{formatZar(34)} today</div>
          </div>
        </div>
      </div>
    </div>
  );
}

function CashCounter({ target }: { target: number }) {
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
  }, [target]);
  return (
    <div className="text-4xl font-bold tracking-tight tabular-nums text-primary">
      {formatZar(value)}
    </div>
  );
}

function SankeySvg() {
  const gold = "#F4B43C";
  const karoo = "#0B2E4F";
  const veld = "#1A7A5E";

  return (
    <svg viewBox="0 0 460 280" className="w-full h-auto" role="img" aria-label="Solar to cash flow">
      <g transform="translate(46, 50)">
        <circle r="14" fill={gold} />
        {[...Array(8)].map((_, i) => {
          const angle = (i * Math.PI) / 4;
          const x1 = Math.cos(angle) * 20;
          const y1 = Math.sin(angle) * 20;
          const x2 = Math.cos(angle) * 28;
          const y2 = Math.sin(angle) * 28;
          return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={gold} strokeWidth="2" strokeLinecap="round" />;
        })}
      </g>

      <path d="M 80 70 Q 110 90 138 122" stroke={gold} strokeWidth="1.5" strokeDasharray="5 4" fill="none">
        <animate attributeName="stroke-dashoffset" from="0" to="-18" dur="1.6s" repeatCount="indefinite" />
      </path>

      <g transform="translate(132, 122)">
        <rect width="86" height="44" rx="3" fill={karoo} />
        {[1, 2, 3].map((i) => (
          <line key={`v${i}`} x1={i * (86 / 4)} y1="2" x2={i * (86 / 4)} y2="42" stroke={gold} strokeWidth="0.4" opacity="0.5" />
        ))}
        <line x1="2" y1="22" x2="84" y2="22" stroke={gold} strokeWidth="0.4" opacity="0.5" />
        <text x="43" y="64" textAnchor="middle" fontSize="9" fill={karoo} fontWeight="700" letterSpacing="0.5">
          SOLAR ARRAY
        </text>
        <text x="43" y="78" textAnchor="middle" fontSize="10" fill={karoo} className="tabular-nums" fontWeight="500">
          6 kWp
        </text>
      </g>

      <path d="M 220 144 L 268 144" stroke={gold} strokeWidth="1.5" strokeDasharray="5 4" fill="none" markerEnd="url(#arrowGold)">
        <animate attributeName="stroke-dashoffset" from="0" to="-18" dur="1.6s" repeatCount="indefinite" />
      </path>

      <g transform="translate(296, 144)">
        <circle r="28" fill="white" stroke={karoo} strokeWidth="2" />
        <text x="0" y="-2" textAnchor="middle" fontSize="9" fill={karoo} fontWeight="700" letterSpacing="0.5">
          SUNPAY
        </text>
        <text x="0" y="10" textAnchor="middle" fontSize="9" fill={karoo} fontWeight="700" letterSpacing="0.5">
          HUB
        </text>
      </g>

      {[
        { y: 60, label: "HOME" },
        { y: 144, label: "BATTERY" },
        { y: 228, label: "GRID" },
      ].map((d, i) => (
        <g key={d.label}>
          <path
            d={`M 324 144 Q 360 144 384 ${d.y}`}
            stroke={gold}
            strokeWidth="1.5"
            strokeDasharray="5 4"
            fill="none"
            markerEnd="url(#arrowGold)"
          >
            <animate attributeName="stroke-dashoffset" from="0" to="-18" dur="1.8s" begin={`${i * 0.2}s`} repeatCount="indefinite" />
          </path>

          <g transform={`translate(396, ${d.y - 18})`}>
            <rect width="44" height="36" rx="4" fill="none" stroke={karoo} strokeWidth="1.5" />
            {d.label === "HOME" && (
              <path d="M 12 22 L 22 12 L 32 22 L 32 30 L 12 30 Z" fill="none" stroke={karoo} strokeWidth="1.5" strokeLinejoin="round" />
            )}
            {d.label === "BATTERY" && (
              <g>
                <rect x="13" y="14" width="18" height="14" rx="1" fill="none" stroke={karoo} strokeWidth="1.5" />
                <rect x="18" y="11" width="8" height="3" fill={karoo} />
                <rect x="15" y="20" width="10" height="6" fill={veld} />
              </g>
            )}
            {d.label === "GRID" && (
              <g stroke={karoo} strokeWidth="1.5" fill="none">
                <line x1="22" y1="8" x2="22" y2="30" />
                <line x1="14" y1="16" x2="30" y2="16" />
                <line x1="16" y1="22" x2="20" y2="30" />
                <line x1="28" y1="22" x2="24" y2="30" />
              </g>
            )}
            <text x="22" y="50" textAnchor="middle" fontSize="9" fill={karoo} fontWeight="700" letterSpacing="0.5">
              {d.label}
            </text>
          </g>
        </g>
      ))}

      <path d="M 396 246 Q 240 280 88 244" stroke={gold} strokeWidth="1.5" strokeDasharray="2 5" fill="none">
        <animate attributeName="stroke-dashoffset" from="0" to="-21" dur="2.4s" repeatCount="indefinite" />
      </path>

      <g transform="translate(30, 230)">
        <rect width="116" height="34" rx="6" fill="none" stroke={veld} strokeWidth="1.5" />
        <text x="10" y="14" fontSize="8" fill={veld} fontWeight="700" letterSpacing="0.5">
          CREDITED
        </text>
        <text x="10" y="28" fontSize="14" fill={karoo} fontWeight="700" className="tabular-nums">
          {formatZar(847)}
        </text>
      </g>
      <text x="190" y="266" fontSize="9" fill={karoo} fontWeight="700" letterSpacing="0.5" textAnchor="middle">
        CASH RETURN
      </text>

      <defs>
        <marker id="arrowGold" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M 0 0 L 10 5 L 0 10 z" fill={gold} />
        </marker>
      </defs>
    </svg>
  );
}
