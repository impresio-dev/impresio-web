import { ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ErrorBoundary } from '@/components/error-boundary';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import NotFound from '@/pages/not-found';
import { Route, Switch, useLocation, Router as WouterRouter } from 'wouter';

import { AppShell } from './components/app-shell';
import LandingPage from './pages/index';
import DashboardPage from './pages/dashboard';
import LeaderboardsPage from './pages/leaderboards';
import PostsPage from './pages/posts';
import PointsPage from './pages/points';
import WalletPage from './pages/wallet';
import WhitepaperPage from './pages/whitepaper';
import DocsPage from './pages/docs';
import HowItWorksPage from './pages/how-it-works';
import PoolPage from './pages/pool';
import BoostPage from './pages/boost';
import RedeemPage from './pages/redeem';
import LiveFeedPage from './pages/live';
import GuidePage from './pages/guide';
import TermsPage from './pages/terms';
import PrivacyPage from './pages/privacy';

const queryClient = new QueryClient();

function Router() {
  return (
    <AppShell>
      <RoutedErrorBoundary>
        <Switch>
          <Route path="/" component={LandingPage} />
          <Route path="/whitepaper" component={WhitepaperPage} />
          <Route path="/docs" component={DocsPage} />
          <Route path="/how-it-works" component={HowItWorksPage} />
          <Route path="/live" component={LiveFeedPage} />
          <Route path="/terms" component={TermsPage} />
          <Route path="/privacy" component={PrivacyPage} />

          <Route path="/dashboard" component={DashboardPage} />
          <Route path="/leaderboards" component={LeaderboardsPage} />
          <Route path="/pool" component={PoolPage} />
          <Route path="/posts" component={PostsPage} />
          <Route path="/points" component={PointsPage} />
          <Route path="/wallet" component={WalletPage} />
          <Route path="/boost" component={BoostPage} />
          <Route path="/redeem" component={RedeemPage} />
          <Route path="/guide" component={GuidePage} />
          <Route component={NotFound} />
        </Switch>
      </RoutedErrorBoundary>
    </AppShell>
  );
}

function RoutedErrorBoundary({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  return <ErrorBoundary resetKey={location}>{children}</ErrorBoundary>;
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
