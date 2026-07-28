import { Route, Switch, Router as WouterRouter } from 'wouter';
import HomePage from '@/pages/home';
import DashboardPage from '@/pages/dashboard';
import CopilotPage from '@/pages/copilot';
import ReportsPage from '@/pages/reports';

function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-page">
      <div className="text-center">
        <h1 className="numeric text-5xl font-semibold text-ink">404</h1>
        <p className="mt-2 text-sm text-ink-2">Page not found</p>
        <a
          href={import.meta.env.BASE_URL}
          className="mt-6 inline-flex min-h-10 items-center rounded-lg border border-line-2 bg-surface px-4 text-sm font-semibold text-ink transition-colors hover:bg-mist"
        >
          Back to home
        </a>
      </div>
    </div>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={HomePage} />
      <Route path="/dashboard" component={DashboardPage} />
      <Route path="/copilot" component={CopilotPage} />
      <Route path="/reports" component={ReportsPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
      <Router />
    </WouterRouter>
  );
}

export default App;
