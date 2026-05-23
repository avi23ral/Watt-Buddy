import { useAuth } from "@workspace/replit-auth-web";
import { Redirect } from "wouter";
import { Button } from "@/components/ui/button";
import {
  Zap,
  ArrowRight,
  Users,
  ShieldCheck,
  BarChart3,
  Bell,
  TrendingUp,
  Sun,
  Battery,
  Tag,
  Home,
  PiggyBank,
  Activity,
  User,
} from "lucide-react";

export default function Login() {
  const { isAuthenticated, login } = useAuth();

  if (isAuthenticated) {
    return <Redirect to="/" />;
  }

  return (
    <div className="min-h-[100dvh] flex flex-col bg-background selection:bg-primary/20">
      {/* Top bar */}
      <header className="flex items-center justify-between px-6 lg:px-12 pt-6 lg:pt-8">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-full bg-primary flex items-center justify-center shadow-sm">
            <Zap className="h-5 w-5 text-white fill-white" />
          </div>
          <span className="text-2xl font-bold tracking-tight text-foreground">wattbuddy</span>
        </div>
        <div className="hidden sm:flex items-center gap-2 bg-card border border-border rounded-full px-4 py-2 shadow-sm">
          <span
            className="h-4 w-6 rounded-sm bg-gradient-to-b from-[#007749] via-[#ffffff] to-[#001489] relative overflow-hidden"
            aria-hidden
          >
            <span className="absolute inset-y-0 left-0 w-2 bg-[#de3831]" />
            <span className="absolute inset-y-0 left-1 w-1 bg-[#ffb612]" />
          </span>
          <span className="text-sm font-medium text-foreground">Proudly for South Africa</span>
        </div>
      </header>

      <main className="flex-1 flex items-center px-6 lg:px-12 py-10 lg:py-16">
        <div className="w-full max-w-7xl mx-auto grid lg:grid-cols-2 gap-12 items-center">
          {/* Left: copy + CTA */}
          <div className="flex flex-col gap-8 max-w-xl">
            <h1 className="text-5xl lg:text-7xl font-bold tracking-tight text-foreground leading-[1.05]">
              Lower your
              <br />
              power bill.
              <br />
              <span className="text-primary">Together.</span>
            </h1>

            <p className="text-lg lg:text-xl text-muted-foreground leading-relaxed">
              Wattbuddy helps South African households save by sharing solar, batteries and better prices.
            </p>

            <div className="grid grid-cols-3 gap-4 pt-2 max-w-md">
              <FeaturePill icon={Users} tint="primary" title="Share & save" sub="Power your home together." />
              <FeaturePill icon={ShieldCheck} tint="accent" title="Fair prices" sub="Transparent, no surprises." />
              <FeaturePill icon={BarChart3} tint="secondary" title="Real savings" sub="Track. Save. Repeat." />
            </div>

            <div className="flex flex-col gap-2 pt-4">
              <Button
                size="lg"
                className="h-14 px-8 text-lg rounded-2xl w-fit shadow-lg shadow-primary/20 group"
                onClick={() => login()}
              >
                Get started
                <ArrowRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" />
              </Button>
              <p className="text-sm text-muted-foreground pl-1">It's free to join.</p>
            </div>
          </div>

          {/* Right: phone mockup + benefit cards */}
          <div className="relative flex items-center justify-center lg:justify-end">
            {/* Soft halo */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="h-[520px] w-[520px] rounded-full bg-gradient-to-br from-primary/20 via-primary/5 to-transparent blur-2xl" />
            </div>

            <div className="relative flex items-center gap-6 lg:gap-8">
              <PhoneMockup />

              <div className="hidden md:flex flex-col gap-4 w-60">
                <BenefitCard icon={Zap} tint="primary" title="Lower bills" sub="Save up to 30% every month." />
                <BenefitCard icon={Users} tint="primary" title="Power together" sub="Join your community and save more." />
                <BenefitCard icon={ShieldCheck} tint="secondary" title="Reliable & fair" sub="Safe, secure and built for SA." />
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="border-t border-border/60 bg-card/40">
        <div className="max-w-7xl mx-auto px-6 lg:px-12 py-4 text-center text-sm text-muted-foreground">
          Better energy. Lower bills. Stronger communities. <span className="text-primary">♥</span> South Africa.
        </div>
      </footer>
    </div>
  );
}

function FeaturePill({
  icon: Icon,
  tint,
  title,
  sub,
}: {
  icon: React.ComponentType<{ className?: string }>;
  tint: "primary" | "accent" | "secondary";
  title: string;
  sub: string;
}) {
  const tintClasses = {
    primary: "bg-primary/10 text-primary",
    accent: "bg-accent/10 text-accent",
    secondary: "bg-secondary/10 text-secondary",
  }[tint];

  return (
    <div className="flex flex-col gap-2">
      <div className={`h-10 w-10 rounded-xl flex items-center justify-center ${tintClasses}`}>
        <Icon className="h-5 w-5" />
      </div>
      <div>
        <div className="font-semibold text-foreground text-sm">{title}</div>
        <div className="text-xs text-muted-foreground leading-tight mt-0.5">{sub}</div>
      </div>
    </div>
  );
}

function BenefitCard({
  icon: Icon,
  tint,
  title,
  sub,
}: {
  icon: React.ComponentType<{ className?: string }>;
  tint: "primary" | "accent" | "secondary";
  title: string;
  sub: string;
}) {
  const tintClasses = {
    primary: "bg-primary/10 text-primary",
    accent: "bg-accent/10 text-accent",
    secondary: "bg-secondary/10 text-secondary",
  }[tint];
  return (
    <div className="bg-card border border-border rounded-2xl p-4 shadow-sm flex gap-3 items-start">
      <div className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 ${tintClasses}`}>
        <Icon className="h-5 w-5" />
      </div>
      <div>
        <div className="font-semibold text-foreground text-sm">{title}</div>
        <div className="text-xs text-muted-foreground leading-snug mt-0.5">{sub}</div>
      </div>
    </div>
  );
}

function PhoneMockup() {
  return (
    <div className="relative w-[300px] h-[600px] rounded-[2.5rem] bg-card border-[10px] border-foreground/90 shadow-2xl overflow-hidden">
      {/* Notch */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-6 bg-foreground/90 rounded-b-2xl z-10" />

      <div className="h-full overflow-hidden bg-background pt-8 px-4 pb-2 flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-base font-semibold text-foreground">Good morning, Thandi</div>
          </div>
          <Bell className="h-5 w-5 text-muted-foreground" />
        </div>

        <div className="rounded-2xl border border-border p-4 bg-card">
          <div className="text-xs text-muted-foreground">This month you've saved</div>
          <div className="flex items-baseline justify-between mt-1">
            <div className="text-3xl font-bold text-accent">R374</div>
            <TrendingUp className="h-4 w-4 text-accent" />
          </div>
          <div className="text-[11px] text-muted-foreground mt-1">vs. last month</div>
          <svg viewBox="0 0 200 50" className="mt-2 w-full h-10">
            <polyline
              points="0,38 25,32 50,34 75,26 100,22 125,24 150,16 175,18 200,8"
              fill="none"
              stroke="hsl(var(--accent))"
              strokeWidth="2"
            />
          </svg>
        </div>

        <PhoneRow icon={Sun} tint="primary" title="Share Solar" sub="Use local solar, save more" />
        <PhoneRow icon={Battery} tint="secondary" title="Store Smart" sub="Get more from your battery" />
        <PhoneRow icon={Tag} tint="accent" title="Better Prices" sub="Unlock better energy rates" />

        <div className="mt-auto pt-3 border-t border-border flex items-center justify-around text-[10px]">
          <NavItem icon={Home} label="Home" active />
          <NavItem icon={PiggyBank} label="Savings" />
          <NavItem icon={Activity} label="Activity" />
          <NavItem icon={User} label="Profile" />
        </div>
      </div>
    </div>
  );
}

function PhoneRow({
  icon: Icon,
  tint,
  title,
  sub,
}: {
  icon: React.ComponentType<{ className?: string }>;
  tint: "primary" | "accent" | "secondary";
  title: string;
  sub: string;
}) {
  const tintClasses = {
    primary: "bg-primary/10 text-primary",
    accent: "bg-accent/10 text-accent",
    secondary: "bg-secondary/10 text-secondary",
  }[tint];
  return (
    <div className="rounded-2xl border border-border p-3 bg-card flex items-center gap-3">
      <div className={`h-9 w-9 rounded-lg flex items-center justify-center shrink-0 ${tintClasses}`}>
        <Icon className="h-4 w-4" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-sm font-semibold text-foreground truncate">{title}</div>
        <div className="text-[11px] text-muted-foreground truncate">{sub}</div>
      </div>
      <ArrowRight className="h-4 w-4 text-muted-foreground" />
    </div>
  );
}

function NavItem({
  icon: Icon,
  label,
  active,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  active?: boolean;
}) {
  return (
    <div className={`flex flex-col items-center gap-0.5 ${active ? "text-primary" : "text-muted-foreground"}`}>
      <Icon className="h-4 w-4" />
      <span>{label}</span>
    </div>
  );
}
