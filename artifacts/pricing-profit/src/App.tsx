import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import EntryScreen from "@/pages/entry";
import QuoteBoard from "@/pages/quotes";
import CreateQuote from "@/pages/quote-new";
import QuoteDetail from "@/pages/quote-detail";
import PricingRules from "@/pages/pricing-rules";
import Completion from "@/pages/completion";

const queryClient = new QueryClient();

function Router() {
  return (
    <Switch>
      <Route path="/" component={EntryScreen} />
      <Route path="/quotes" component={QuoteBoard} />
      <Route path="/quotes/new" component={CreateQuote} />
      <Route path="/quotes/:id" component={QuoteDetail} />
      <Route path="/pricing-rules" component={PricingRules} />
      <Route path="/completion" component={Completion} />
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
