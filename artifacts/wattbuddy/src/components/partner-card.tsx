import { useState } from "react";
import { useCreatePartnerIntent, type Partner } from "@workspace/api-client-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Loader2, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

export function PartnerLogo({
  initials,
  logoUrl,
  name,
  isAnchor,
  size = "sm",
}: {
  initials: string;
  logoUrl?: string;
  name?: string;
  isAnchor?: boolean;
  size?: "sm" | "md";
}) {
  const src = logoUrl ? `${import.meta.env.BASE_URL}${logoUrl}` : undefined;
  return (
    <div
      className={cn(
        "shrink-0 grid place-items-center overflow-hidden rounded-md font-semibold",
        size === "sm" ? "h-8 w-8 text-[9px]" : "h-10 w-10 text-xs",
        src ? "bg-white ring-1 ring-border" : "bg-primary text-primary-foreground",
        isAnchor && "ring-1 ring-signal",
      )}
    >
      {src ? (
        <img
          src={src}
          alt={name ? `${name} logo` : ""}
          loading="lazy"
          className="h-full w-full object-contain p-1"
        />
      ) : (
        initials
      )}
    </div>
  );
}

export function PartnerCard({ partner }: { partner: Partner }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={cn(
          "group relative flex w-full flex-col gap-3 rounded-xl border bg-card p-4 text-left transition-colors",
          partner.isAnchor ? "border-signal/60 hover:border-signal" : "hover:border-primary/40",
        )}
      >
        {partner.isAnchor && (
          <span className="absolute right-3 top-3 h-2 w-2 rounded-full bg-signal" aria-hidden />
        )}
        <div className="flex items-center gap-2.5">
          <PartnerLogo
            initials={partner.logoInitials}
            logoUrl={partner.logoUrl}
            name={partner.name}
            isAnchor={partner.isAnchor}
            size="sm"
          />
          <div className="min-w-0">
            <div className="truncate text-sm font-semibold leading-tight">{partner.name}</div>
            <div className="mt-0.5 text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
              {partner.subCategory}
            </div>
          </div>
        </div>
        <p className="text-xs leading-snug text-muted-foreground">{partner.oneLiner}</p>
        <span className="mt-auto text-xs font-medium text-primary group-hover:underline">
          {partner.ctaText} →
        </span>
      </button>

      <PartnerActivationSheet partner={partner} open={open} onOpenChange={setOpen} />
    </>
  );
}

export function PartnerActivationSheet({
  partner,
  open,
  onOpenChange,
}: {
  partner: Partner;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { toast } = useToast();
  const { mutateAsync, isPending } = useCreatePartnerIntent();

  const handleActivate = async () => {
    try {
      const res = await mutateAsync({ id: partner.id, data: { intentType: "quote_requested" } });
      toast({ title: "Request sent", description: res.message });
      onOpenChange(false);
    } catch (e) {
      toast({
        title: "Something went wrong",
        description: e instanceof Error ? e.message : "Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="mx-auto max-w-lg rounded-t-2xl">
        <SheetHeader className="text-left">
          <div className="flex items-center gap-3">
            <PartnerLogo
              initials={partner.logoInitials}
              logoUrl={partner.logoUrl}
              name={partner.name}
              isAnchor={partner.isAnchor}
              size="md"
            />
            <div>
              <SheetTitle>Activate with {partner.name}</SheetTitle>
              <SheetDescription>{partner.oneLiner}</SheetDescription>
            </div>
          </div>
        </SheetHeader>

        <div className="space-y-3 py-4 text-sm">
          {[
            `We'll share your household profile with ${partner.name}.`,
            "They reach out within 24 hours — no obligation.",
            "You stay in control; nothing is purchased here.",
          ].map((line) => (
            <div key={line} className="flex items-start gap-2.5 text-muted-foreground">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
              <span>{line}</span>
            </div>
          ))}
        </div>

        <SheetFooter className="flex-col gap-2 sm:flex-col">
          <Button onClick={handleActivate} disabled={isPending} className="w-full">
            {isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
            {partner.ctaText}
          </Button>
          <Button variant="ghost" onClick={() => onOpenChange(false)} disabled={isPending}>
            Maybe later
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
