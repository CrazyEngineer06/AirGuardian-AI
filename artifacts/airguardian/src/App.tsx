import { Route, Switch, Router as WouterRouter } from 'wouter';
import HomePage from '@/pages/home';
import DashboardPage from '@/pages/dashboard';
import CopilotPage from '@/pages/copilot';
import ReportsPage from '@/pages/reports';

function NotFound() {
  return (
    <div className="min-h-screen bg-navy flex items-center justify-center text-white">
      <div className="text-center">
        <h1 className="text-4xl font-bold">404</h1>
        <p className="mt-2 text-slate-400">Page not found</p>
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
