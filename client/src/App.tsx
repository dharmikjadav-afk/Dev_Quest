import { Switch, Route, Router as WouterRouter, useLocation } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AppShell } from "@/components/AppShell";
import { MarketingShell } from "@/components/MarketingShell";
import Landing from "@/pages/Landing";
import Features from "@/pages/Features";
import Explore from "@/pages/Explore";
import HowItWorks from "@/pages/HowItWorks";
import { AuthPage } from "@/pages/Auth";
import Dashboard from "@/pages/Dashboard";
import Roadmaps from "@/pages/Roadmaps";
import RoadmapDetail from "@/pages/RoadmapDetail";
import QuestDetail from "@/pages/QuestDetail";
import Quiz from "@/pages/Quiz";
import Profile from "@/pages/Profile";
import Generate from "@/pages/Generate";
import Leaderboard from "@/pages/Leaderboard";
import Settings from "@/pages/Settings";
import Admin from "@/pages/Admin";
import ResetPassword from "@/pages/ResetPassword";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 0,
      refetchOnWindowFocus: false,
    },
  },
});

const MARKETING_ROUTES = new Set(["/", "/features", "/explore", "/how-it-works"]);
const BARE_ROUTES = new Set(["/login", "/register", "/reset-password"]);

function RoutedApp() {
  const [location] = useLocation();

  if (BARE_ROUTES.has(location)) {
    return (
      <Switch>
        <Route path="/login">{() => <AuthPage mode="login" />}</Route>
        <Route path="/register">{() => <AuthPage mode="register" />}</Route>
        <Route path="/reset-password" component={ResetPassword} />
      </Switch>
    );
  }

  if (MARKETING_ROUTES.has(location)) {
    return (
      <MarketingShell>
        <Switch>
          <Route path="/" component={Landing} />
          <Route path="/features" component={Features} />
          <Route path="/explore" component={Explore} />
          <Route path="/how-it-works" component={HowItWorks} />
        </Switch>
      </MarketingShell>
    );
  }

  return (
    <AppShell>
      <Switch>
        <Route path="/dashboard" component={Dashboard} />
        <Route path="/roadmaps" component={Roadmaps} />
        <Route path="/roadmaps/:slug" component={RoadmapDetail} />
        <Route path="/roadmaps/:slug/quest/:questId" component={QuestDetail} />
        <Route path="/roadmaps/:slug/quest/:questId/quiz" component={Quiz} />
        <Route path="/profile" component={Profile} />
        <Route path="/generate" component={Generate} />
        <Route path="/leaderboard" component={Leaderboard} />
        <Route path="/settings" component={Settings} />
        <Route path="/admin" component={Admin} />
        <Route component={NotFound} />
      </Switch>
    </AppShell>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <RoutedApp />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
