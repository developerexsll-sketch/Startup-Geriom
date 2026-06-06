import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Landing from "./pages/Landing";
import Profile from "./pages/Profile";
import Dashboard from "./pages/Dashboard";
import StartupForm from "./pages/StartupForm";
import StartupDetail from "./pages/StartupDetail";
import StartupEdit from "./pages/StartupEdit";
import MemberForm from "./pages/MemberForm";
import MemberEdit from "./pages/MemberEdit";
import StartupsList from "./pages/StartupsList";

function Router() {
  return (
    <Switch>
      <Route path={"/"} component={Landing} />
      <Route path={"/profile"} component={Profile} />
      <Route path={"/dashboard"} component={Dashboard} />
      <Route path={"/startups"} component={StartupsList} />
      <Route path={"/startups/new"} component={StartupForm} />
      <Route path={"/startups/:id/edit"} component={StartupEdit} />
      <Route path={"/startups/:id"} component={StartupDetail} />
      <Route path={"/startups/:startupId/members/new"} component={MemberForm} />
      <Route path={"/startups/:startupId/members/:memberId/edit"} component={MemberEdit} />
      <Route path={"/404"} component={NotFound} />
      {/* Final fallback route */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider
        defaultTheme="light"
      >
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
