import { useGetAllPartners } from "@workspace/api-client-react";
import { Loader2, ArrowLeft } from "lucide-react";
import { Link } from "wouter";
import { PartnerCard } from "@/components/partner-card";

const CATEGORY_LABELS: Record<string, string> = {
  finance: "Finance",
  hardware: "Hardware",
  software: "Software",
  regulatory: "Regulatory",
};

const CATEGORY_BLURBS: Record<string, string> = {
  finance: "Funding your system, from pre-approval to payout.",
  hardware: "The kit on your roof, in your garage, and on your wall.",
  software: "Platforms that run, monitor, and trade your energy.",
  regulatory: "The bodies that license, register, and pay you.",
};

export default function Partners() {
  const { data, isLoading } = useGetAllPartners();

  if (isLoading)
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );

  const groups = data?.groups ?? [];

  return (
    <div className="p-4 lg:p-8 max-w-6xl mx-auto space-y-8">
      <div className="space-y-3">
        <Link href="/settings" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" /> Back to settings
        </Link>
        <div className="space-y-2">
          <h1 className="text-3xl font-medium tracking-tight text-primary">Our partner ecosystem</h1>
          <p className="max-w-2xl text-muted-foreground">
            SunPay connects you to South Africa's leading energy partners — finance, hardware,
            software, and the regulators that make it all count. Tap any partner to register your
            interest; they'll reach out, no obligation.
          </p>
        </div>
      </div>

      <div className="space-y-10">
        {groups.map(group => (
          <section key={group.category} className="space-y-4">
            <div className="space-y-1">
              <h2 className="text-lg font-semibold text-primary">
                {CATEGORY_LABELS[group.category] ?? group.category}
              </h2>
              <p className="text-sm text-muted-foreground">{CATEGORY_BLURBS[group.category]}</p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {group.partners.map(p => (
                <PartnerCard key={p.id} partner={p} />
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
