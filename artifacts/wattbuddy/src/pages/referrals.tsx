import { useState } from "react";
import { useGetMyReferrals, useApplyReferralCode } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Copy, Share2, Loader2, Check } from "lucide-react";
import { formatZar } from "@/lib/format";
import { useToast } from "@/hooks/use-toast";

export default function Referrals() {
  const { data, isLoading, refetch } = useGetMyReferrals();
  const [copied, setCopied] = useState(false);
  const [codeToApply, setCodeToApply] = useState("");
  const { toast } = useToast();
  const { mutateAsync: applyCode, isPending: applying } = useApplyReferralCode({
    mutation: { onSuccess: () => refetch() }
  });

  if (isLoading) return <div className="min-h-[50vh] flex items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  if (!data) return null;

  const shareText = `Join me on Wattbuddy — turn your solar into rand. Use my code ${data.code} when you sign up. https://wattbuddy.replit.app`;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(data.code);
    setCopied(true);
    toast({ description: "Code copied to clipboard!" });
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({ text: shareText });
    } else {
      navigator.clipboard.writeText(shareText);
      toast({ description: "Share message copied to clipboard!" });
    }
  };

  const handleApply = async () => {
    if (!codeToApply) return;
    try {
      await applyCode({ data: { code: codeToApply } });
      toast({ title: "Success", description: "Referral code applied." });
    } catch (e) {
      toast({ title: "Error", description: "Invalid code.", variant: "destructive" });
    }
  };

  return (
    <div className="p-4 lg:p-8 max-w-4xl mx-auto space-y-8">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight">Referrals</h1>
        <p className="text-muted-foreground">Invite friends and earn together.</p>
      </div>

      <Card className="bg-primary/5 border-primary/20">
        <CardContent className="p-8 flex flex-col items-center justify-center text-center gap-6">
          <div className="space-y-2">
            <h2 className="text-lg font-medium">Your Referral Code</h2>
            <div className="text-5xl font-mono font-bold tracking-widest text-primary bg-background py-4 px-8 rounded-xl border border-primary/30 shadow-inner">
              {data.code}
            </div>
          </div>
          <div className="flex gap-4">
            <Button variant="outline" size="lg" onClick={copyToClipboard} className="w-32">
              {copied ? <Check className="mr-2 h-4 w-4" /> : <Copy className="mr-2 h-4 w-4" />}
              {copied ? "Copied" : "Copy"}
            </Button>
            <Button size="lg" onClick={handleShare} className="w-32">
              <Share2 className="mr-2 h-4 w-4" /> Share
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-3 gap-4">
        <Card><CardContent className="p-6 text-center"><div className="text-3xl font-bold">{data.totalReferred}</div><div className="text-sm text-muted-foreground">Friends</div></CardContent></Card>
        <Card><CardContent className="p-6 text-center"><div className="text-3xl font-bold text-secondary">{formatZar(data.totalCreditedZar)}</div><div className="text-sm text-muted-foreground">Earned</div></CardContent></Card>
        <Card><CardContent className="p-6 text-center"><div className="text-3xl font-bold text-primary">{data.totalPoints}</div><div className="text-sm text-muted-foreground">Points</div></CardContent></Card>
      </div>

      {!data.referredBy && (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Got a friend's code?</CardTitle>
          </CardHeader>
          <CardContent className="flex gap-4">
            <Input value={codeToApply} onChange={e => setCodeToApply(e.target.value)} placeholder="Enter code" className="max-w-xs" />
            <Button onClick={handleApply} disabled={applying || !codeToApply}>Apply</Button>
          </CardContent>
        </Card>
      )}

      {data.referredBy && (
        <p className="text-sm text-muted-foreground">Referred by <span className="font-mono font-medium text-foreground">{data.referredBy}</span></p>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Your Referrals</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4">
          {data.referrals.map(r => (
            <div key={r.id} className="flex items-center justify-between p-4 border rounded-lg">
              <div>
                <div className="font-medium">{r.displayName}</div>
                <div className="text-xs text-muted-foreground">Joined {new Date(r.referredAt).toLocaleDateString()}</div>
              </div>
              <div className="flex items-center gap-4">
                {r.creditedZar ? <span className="font-bold text-secondary">+{formatZar(r.creditedZar)}</span> : null}
                <Badge variant={r.status === 'credited' ? 'default' : 'secondary'} className={r.status === 'credited' ? 'bg-accent hover:bg-accent' : ''}>
                  {r.status}
                </Badge>
              </div>
            </div>
          ))}
          {data.referrals.length === 0 && (
            <div className="text-center text-muted-foreground py-8">No referrals yet. Share your code!</div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
