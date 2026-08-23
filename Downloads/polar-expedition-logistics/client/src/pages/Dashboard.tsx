import { useEffect, useState } from "react";
import { Link } from "wouter";
import { AlertTriangle, Box, CalendarClock, CheckCircle2, Users } from "lucide-react";
import AppShell from "@/components/AppShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { Expedition } from "@shared/expedition";
import { getOverviewData } from "@/lib/supabaseData";

interface DashboardSummary {
  totalExpeditions: number;
  activeExpeditions: number;
  upcomingDepartures: number;
  personnelInField: number;
  expeditions: Expedition[];
  cargoInTransit: number;
  totalCargo: number;
  lowStockItems: number;
  personnelTracked: number;
}

const statusStyles: Record<Expedition["status"], string> = {
  active: "border-transparent bg-[#F05A36] text-white",
  planning: "border-[#1c3f57]/30 text-[#1c3f57] bg-[#1c3f57]/5",
  completed: "border-transparent bg-muted text-muted-foreground",
  at_risk: "border-transparent bg-amber-500 text-white",
  cancelled: "border-destructive/30 text-destructive bg-destructive/5",
};

export default function Dashboard() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const expeditions = summary?.expeditions ?? [];
  const loadDashboard = async () => {
    try {
      setLoading(true);
      const data = await getOverviewData();
      const activeExpeditions = data.expeditions.filter((expedition) => expedition.status === "active");
      setSummary({ totalExpeditions: data.expeditions.length, activeExpeditions: activeExpeditions.length, upcomingDepartures: data.expeditions.filter((expedition) => expedition.status === "planning").length, personnelInField: activeExpeditions.reduce((total, expedition) => total + expedition.personnelCount, 0), expeditions: data.expeditions, cargoInTransit: data.cargo.filter((item) => item.status === "in_transit").length, totalCargo: data.cargo.length, lowStockItems: data.inventory.filter((item) => item.quantity <= item.reorderThreshold).length, personnelTracked: data.personnel.length });
      setError(null);
    } catch {
      setError("Could not load expedition data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const criticalAlerts = expeditions.flatMap((expedition) => (expedition.alerts ?? []).filter((alert) => alert.severity === "critical"));
  const activeMissions = expeditions.filter((expedition) => expedition.status === "active" || expedition.status === "at_risk");

  return (
    <AppShell title="Overview">
      {error && (
        <div className="mb-6 rounded-md border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
          {error}
        </div>
      )}

      <div className="mb-8 grid grid-cols-2 gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">Active expeditions</CardTitle>
          </CardHeader>
          <CardContent className="text-3xl font-semibold text-[#F05A36]">
            {loading ? "—" : summary?.activeExpeditions ?? 0}
          </CardContent>
        </Card>
        <Card><CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground flex items-center gap-1"><Box size={14} /> Total cargo</CardTitle></CardHeader><CardContent className="text-3xl font-semibold">{loading ? "—" : summary?.totalCargo ?? 0}</CardContent></Card>
        <Card><CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground flex items-center gap-1"><CalendarClock size={14} /> Upcoming missions</CardTitle></CardHeader><CardContent className="text-3xl font-semibold">{loading ? "—" : summary?.upcomingDepartures ?? 0}</CardContent></Card>
        <Card><CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground flex items-center gap-1"><AlertTriangle size={14} /> Critical alerts</CardTitle></CardHeader><CardContent className="text-3xl font-semibold text-destructive">{loading ? "—" : criticalAlerts.length}</CardContent></Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">Cargo in transit</CardTitle>
          </CardHeader>
          <CardContent className="text-3xl font-semibold">
            {loading ? "—" : summary?.cargoInTransit ?? 0}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">Low stock items</CardTitle>
          </CardHeader>
          <CardContent className="text-3xl font-semibold">
            {loading ? "—" : summary?.lowStockItems ?? 0}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
              <CardTitle className="text-sm text-muted-foreground flex items-center gap-1">
              <Users size={14} /> Personnel deployed
            </CardTitle>
          </CardHeader>
          <CardContent className="text-3xl font-semibold">
            {loading ? "—" : summary?.personnelInField ?? 0}
          </CardContent>
        </Card>
      </div>

      <div className="mb-8 grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2"><CardHeader><CardTitle className="text-base">Mission pulse</CardTitle></CardHeader><CardContent className="space-y-4">{activeMissions.length === 0 ? <p className="text-sm text-muted-foreground">No active missions reported.</p> : activeMissions.map((expedition) => <Link key={expedition.id} href={`/dashboard/expeditions/${expedition.id}`} className="block rounded-md border p-3 transition-colors hover:border-[#F05A36]"><div className="flex flex-wrap items-center justify-between gap-2"><div><p className="font-medium">{expedition.name}</p><p className="font-mono text-xs text-muted-foreground">{expedition.id} · {expedition.location}</p></div><Badge className={statusStyles[expedition.status]}>{expedition.status.replace("_", " ")}</Badge></div><div className="mt-3 flex items-center gap-3"><div className="h-1.5 flex-1 rounded-full bg-muted"><div className="h-full rounded-full bg-[#F05A36]" style={{ width: `${expedition.progress}%` }} /></div><span className="text-xs font-medium text-[#F05A36]">{expedition.progress}%</span></div></Link>)}</CardContent></Card>
        <Card><CardHeader><CardTitle className="text-base">Mission mix</CardTitle></CardHeader><CardContent className="space-y-3 text-sm"><div className="flex justify-between"><span className="text-muted-foreground">Active / at risk</span><strong>{activeMissions.length}</strong></div><div className="flex justify-between"><span className="text-muted-foreground">Planned</span><strong>{expeditions.filter((expedition) => expedition.status === "planning").length}</strong></div><div className="flex justify-between"><span className="text-muted-foreground">Completed</span><strong>{expeditions.filter((expedition) => expedition.status === "completed").length}</strong></div><Link href="/dashboard/expeditions" className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-[#F05A36] hover:underline"><CheckCircle2 size={15} /> View expedition management</Link></CardContent></Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2"><Card><CardHeader><CardTitle className="flex items-center gap-2 text-base"><AlertTriangle size={17} /> Inventory & alert watch</CardTitle></CardHeader><CardContent className="space-y-3 text-sm"><div className="flex justify-between"><span className="text-muted-foreground">Items below reorder level</span><strong className="text-amber-600">{summary?.lowStockItems ?? 0}</strong></div>{criticalAlerts.length ? criticalAlerts.slice(0, 3).map((alert) => <div key={alert.id} className="border-t pt-3"><p className="font-medium text-destructive">{alert.title}</p><p className="text-xs text-muted-foreground">{alert.detail}</p></div>) : <p className="border-t pt-3 text-muted-foreground">No critical expedition alerts.</p>}</CardContent></Card><Card><CardHeader><CardTitle className="flex items-center gap-2 text-base"><Users size={17} /> Personnel status</CardTitle></CardHeader><CardContent className="space-y-3 text-sm"><div className="flex justify-between"><span className="text-muted-foreground">Deployed in active missions</span><strong>{summary?.personnelInField ?? 0}</strong></div><div className="flex justify-between"><span className="text-muted-foreground">Personnel records tracked</span><strong>{summary?.personnelTracked ?? 0}</strong></div><div className="border-t pt-3 text-muted-foreground">Recent activity: Cargo M-2041 departed Kangerlussuaq 2h ago.</div><Link href="/dashboard/personnel" className="inline-flex text-sm font-medium text-[#F05A36] hover:underline">Open personnel roster</Link></CardContent></Card></div>
    </AppShell>
  );
}
