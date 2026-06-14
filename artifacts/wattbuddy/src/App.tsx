import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ProtectedRoute } from "@/components/protected-route";
import NotFound from "@/pages/not-found";

import Login from "@/pages/login";
import Onboarding from "@/pages/onboarding";
import Home from "@/pages/home";
import Ladder from "@/pages/ladder";
import ValueFlow from "@/pages/value-flow";
import Points from "@/pages/points";
import Referrals from "@/pages/referrals";
import Settings from "@/pages/settings";
import Partners from "@/pages/partners";

const queryClient = new QueryClient();

function Router() {
  return (
    <Switch>
      <Route path="/login" component={Login} />
      <Route path="/onboarding">
        <ProtectedRoute component={Onboarding} />
      </Route>
      <Route path="/">
        <ProtectedRoute component={Home} />
      </Route>
      <Route path="/ladder">
        <ProtectedRoute component={Ladder} />
      </Route>
      <Route path="/value-flow">
        <ProtectedRoute component={ValueFlow} />
      </Route>
      <Route path="/points">
        <ProtectedRoute component={Points} />
      </Route>
      <Route path="/referrals">
        <ProtectedRoute component={Referrals} />
      </Route>
      <Route path="/settings">
        <ProtectedRoute component={Settings} />
      </Route>
      <Route path="/partners">
        <ProtectedRoute component={Partners} />
      </Route>
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
