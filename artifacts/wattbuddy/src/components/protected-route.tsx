import { useAuth } from "@workspace/replit-auth-web";
import { useGetMe } from "@workspace/api-client-react";
import { Redirect, useLocation } from "wouter";
import { Loader2 } from "lucide-react";
import { Layout } from "./layout";

export function ProtectedRoute({ component: Component }: { component: React.ComponentType }) {
  const { isAuthenticated, isLoading: isAuthLoading } = useAuth();
  const { data: me, isLoading: isMeLoading } = useGetMe({
    query: { enabled: isAuthenticated } as never,
  });
  const [location] = useLocation();

  if (isAuthLoading || (isAuthenticated && isMeLoading)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Redirect to="/login" />;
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
