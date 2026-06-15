import { useEffect, useState } from "react";
import { useAuth } from "@workspace/replit-auth-web";
import { useGetMe } from "@workspace/api-client-react";
import { Redirect, useLocation } from "wouter";
import { Loader2 } from "lucide-react";
import { Layout } from "./layout";

// Persona a fresh visitor lands on when they open the public "open demo" link.
const DEMO_DEFAULT_EMAIL = "thabo.demo@sunpay.local";
// Counts auto-login reloads within a tab session so a session that POSTs OK but
// never authenticates (e.g. cookie blocked) can't reload forever.
const DEMO_ATTEMPT_KEY = "sunpay:demo-auto-login-attempts";
const DEMO_MAX_ATTEMPTS = 2;

function FullScreenLoader({ label }: { label?: string }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-3 bg-background">
      <Loader2 className="h-8 w-8 animate-spin text-primary" />
      {label ? <p className="text-sm text-muted-foreground">{label}</p> : null}
    </div>
  );
}

// Public "open demo" entry: an unauthenticated visitor is dropped straight into a
// seeded demo persona instead of the OIDC sign-in wall. Reuses the same demo-only
// session route as the persona switcher (`/api/dev/persona-login`).
//
// Loop safety: each auto-login reload bumps a per-tab counter; after
// DEMO_MAX_ATTEMPTS we fall back to the real /login page instead of reloading
// again. A transient network/route failure falls back immediately (no reload).
// The counter is reset on successful auth (see ProtectedRoute), so a later
// logout or session expiry re-enters the demo cleanly.
function DemoAutoLogin() {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const attempts = Number(sessionStorage.getItem(DEMO_ATTEMPT_KEY) ?? "0");
    if (attempts >= DEMO_MAX_ATTEMPTS) {
      setFailed(true);
      return;
    }
    sessionStorage.setItem(DEMO_ATTEMPT_KEY, String(attempts + 1));

    void (async () => {
      try {
        const res = await fetch("/api/dev/persona-login", {
          method: "POST",
          credentials: "include",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ email: DEMO_DEFAULT_EMAIL }),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        if (!cancelled) window.location.reload();
      } catch {
        if (!cancelled) setFailed(true);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  if (failed) return <Redirect to="/login" />;
  return <FullScreenLoader label="Loading your demo…" />;
}

export function ProtectedRoute({ component: Component }: { component: React.ComponentType }) {
  const { isAuthenticated, isLoading: isAuthLoading } = useAuth();
  const { data: me, isLoading: isMeLoading } = useGetMe({
    query: { enabled: isAuthenticated } as never,
  });
  const [location] = useLocation();

  // Once we're authenticated, forget prior auto-login attempts so a future
  // logout / session expiry can re-enter the demo without being stuck.
  useEffect(() => {
    if (isAuthenticated) {
      sessionStorage.removeItem(DEMO_ATTEMPT_KEY);
    }
  }, [isAuthenticated]);

  if (isAuthLoading || (isAuthenticated && isMeLoading)) {
    return <FullScreenLoader />;
  }

  if (!isAuthenticated) {
    return <DemoAutoLogin />;
  }

  if (!me?.household && location !== "/onboarding") {
    return <Redirect to="/onboarding" />;
  }

  if (me?.household && location === "/onboarding") {
    return <Redirect to="/" />;
  }

  if (location === "/onboarding") {
    return <Component />;
  }

  return (
    <Layout>
      <Component />
    </Layout>
  );
}
