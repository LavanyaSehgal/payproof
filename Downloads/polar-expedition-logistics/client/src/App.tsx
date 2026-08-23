/** Field Cartography style: fixed light theme keeps the operational proposal calm and consistently legible. */
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import Dashboard from "./pages/Dashboard";
import ExpeditionsList from "./pages/ExpeditionsList";
import ExpeditionDetail from "./pages/ExpeditionDetail";
import Cargo from "./pages/Cargo";
import Inventory from "./pages/Inventory";
import Personnel from "./pages/Personnel";
import Emergency from "./pages/Emergency";

function Router() {
   return <Switch><Route path="/" component={Home} /><Route path="/dashboard" component={Dashboard} /><Route path="/dashboard/expeditions" component={ExpeditionsList} /><Route path="/dashboard/expeditions/:id" component={ExpeditionDetail} /><Route path="/dashboard/cargo" component={Cargo} /><Route path="/dashboard/inventory" component={Inventory} /><Route path="/dashboard/personnel" component={Personnel} /><Route path="/dashboard/emergency" component={Emergency} /><Route path="/404" component={NotFound} /><Route component={NotFound} /></Switch>;
}

export default function App() {
  return <ErrorBoundary><ThemeProvider defaultTheme="light"><TooltipProvider><Toaster /><Router /></TooltipProvider></ThemeProvider></ErrorBoundary>;
}
