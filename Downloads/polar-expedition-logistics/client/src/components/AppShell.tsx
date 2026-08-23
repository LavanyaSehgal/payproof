import { type ReactNode } from "react";
import { Link, Route, useLocation } from "wouter";
import { ArrowLeft, Box, Compass, Fuel, LayoutDashboard, Map, ShieldAlert, Users } from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/expeditions", label: "Expeditions", icon: Map },
  { href: "/dashboard/cargo", label: "Cargo tracking", icon: Box },
  { href: "/dashboard/inventory", label: "Inventory", icon: Fuel },
  { href: "/dashboard/personnel", label: "Personnel", icon: Users },
  { href: "/dashboard/emergency", label: "Emergency response", icon: ShieldAlert },
];

export default function AppShell({ title, children }: { title: string; children: ReactNode }) {
  const [location] = useLocation();

  return (
    <div className="min-h-screen bg-background flex">
      <aside className="hidden md:flex w-60 shrink-0 flex-col border-r bg-[#0f1f2e] text-white">
        <div className="flex items-center gap-2 px-5 py-5 font-semibold tracking-wide border-b border-white/10">
          <Compass size={18} className="text-[#F05A36]" />
          POLAR OPS
        </div>
        <nav className="flex-1 px-3 py-4 space-y-1">
          {navItems.map(({ href, label, icon: Icon }) => {
            const active = location === href;
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "flex items-center gap-2.5 rounded-md px-3 py-2 text-sm transition-colors",
                  active ? "bg-[#F05A36] text-white" : "text-white/70 hover:bg-white/10 hover:text-white"
                )}
              >
                <Icon size={16} />
                {label}
              </Link>
            );
          })}
        </nav>
        <Link href="/" className="flex items-center gap-2 px-5 py-4 text-sm text-white/60 hover:text-white border-t border-white/10 transition-colors">
          <ArrowLeft size={15} /> Back to overview
        </Link>
      </aside>

      <div className="flex-1 min-w-0">
        <header className="flex items-center justify-between border-b bg-[#0f1f2e] px-6 py-4 text-white md:hidden">
          <Link href="/" className="flex items-center gap-2 text-sm text-white/70 hover:text-white transition-colors">
            <ArrowLeft size={16} /> Back
          </Link>
          <span className="font-semibold tracking-wide">{title}</span>
        </header>

        <div className="hidden md:flex items-center justify-between border-b px-6 py-4">
          <h1 className="text-lg font-semibold">{title}</h1>
        </div>

        <nav className="flex md:hidden gap-1 overflow-x-auto border-b px-3 py-2">
          {navItems.map(({ href, label }) => {
            const active = location === href;
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium",
                  active ? "bg-[#F05A36] text-white" : "bg-muted text-muted-foreground"
                )}
              >
                {label}
              </Link>
            );
          })}
        </nav>

        <main className="mx-auto max-w-6xl px-6 py-8">{children}</main>
      </div>
    </div>
  );
}
