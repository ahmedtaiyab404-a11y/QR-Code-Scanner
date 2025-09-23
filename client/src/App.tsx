import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/theme-provider";
import HomePage from "@/pages/home";
import ScanPage from "@/pages/scan";
import GeneratePage from "@/pages/generate";
import HistoryPage from "@/pages/history";
import BottomNavigation from "@/components/bottom-navigation";
import { useIsMobile } from "@/hooks/use-mobile";

function Router() {
  const isMobile = useIsMobile();
  
  return (
    <div className="flex flex-col min-h-screen">
      <main className="flex-1 relative overflow-hidden">
        <Switch>
          <Route path="/" component={HomePage} />
          <Route path="/scan" component={ScanPage} />
          <Route path="/generate" component={GeneratePage} />
          <Route path="/history" component={HistoryPage} />
          <Route component={HomePage} />
        </Switch>
      </main>
      {isMobile && <BottomNavigation />}
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
