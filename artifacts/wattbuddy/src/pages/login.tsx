import { useAuth } from "@workspace/replit-auth-web";
import { Redirect } from "wouter";
import { Button } from "@/components/ui/button";
import { Zap, ShieldCheck, ArrowRightLeft, TrendingUp } from "lucide-react";

export default function Login() {
  const { isAuthenticated, login } = useAuth();

  if (isAuthenticated) {
    return <Redirect to="/" />;
  }

  return (
    <div className="min-h-[100dvh] flex flex-col bg-background selection:bg-primary/20">
      <main className="flex-1 flex flex-col items-center justify-center p-6 lg:p-12 relative overflow-hidden">
        {/* Decorative background grid */}
        <div className="absolute inset-0 pointer-events-none opacity-[0.03]" 
             style={{ backgroundImage: 'linear-gradient(to right, #000 1px, transparent 1px), linear-gradient(to bottom, #000 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
        
        <div className="w-full max-w-4xl grid lg:grid-cols-2 gap-12 lg:gap-24 items-center z-10">
          <div className="flex flex-col gap-8">
            <div className="inline-flex items-center gap-2 bg-primary/10 text-primary w-fit px-3 py-1 rounded-full text-sm font-medium">
              <Zap className="h-4 w-4" />
              <span>For South African Solar Households</span>
            </div>
            
            <h1 className="text-5xl lg:text-7xl font-bold tracking-tight text-foreground leading-[1.1]">
              Make your inverter <span className="text-primary">earn</span> money.
            </h1>
            
            <p className="text-xl text-muted-foreground leading-relaxed max-w-lg">
              Wattbuddy orchestrates your home battery and solar to maximize savings on Eskom Homeflex. Climb the adoption ladder, participate in VPPs, and see the value flow in real rand.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <Button size="lg" className="h-14 px-8 text-lg rounded-xl" onClick={() => login()}>
                Log In / Get Started
              </Button>
            </div>
          </div>

          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-tr from-primary/20 to-accent/20 rounded-[2.5rem] blur-3xl" />
            <div className="relative bg-card border border-border shadow-2xl rounded-3xl p-8 flex flex-col gap-6">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                  <ArrowRightLeft className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg">Tri-Sided Value Flow</h3>
                  <p className="text-muted-foreground text-sm">Save on your bill, earn from GridX.</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-xl bg-accent/10 flex items-center justify-center text-accent">
                  <TrendingUp className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg">7-Tier Adoption Ladder</h3>
                  <p className="text-muted-foreground text-sm">Gamified progression from Joiner to Grid Hero.</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-xl bg-secondary/10 flex items-center justify-center text-secondary">
                  <ShieldCheck className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg">Deterministic Simulation</h3>
                  <p className="text-muted-foreground text-sm">See exactly how your system performs.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
