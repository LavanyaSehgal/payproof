import { useEffect, useState, type ReactNode } from "react";
import { ArrowLeft, Bell, CalendarDays, CheckCircle2, CircleAlert, Clock3, MapPin, Package, ShieldAlert, Users } from "lucide-react";
import { Link, useParams } from "wouter";
import AppShell from "@/components/AppShell";
import { FieldMap } from "@/components/FieldMap";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { Expedition, ExpeditionStatus, ResourceStatus } from "@shared/expedition";
import { getExpedition } from "@/lib/supabaseData";

const statusStyles: Record<ExpeditionStatus, string> = { active: "bg-[#F05A36] text-white", planning: "bg-[#1c3f57]/10 text-[#1c3f57]", completed: "bg-emerald-600 text-white", at_risk: "bg-amber-500 text-white", cancelled: "bg-destructive/10 text-destructive" };
const statusLabels: Record<ExpeditionStatus, string> = { active: "Active", planning: "Planned", completed: "Completed", at_risk: "At risk", cancelled: "Cancelled" };
const resourceStyles: Record<ResourceStatus, string> = { good: "text-emerald-700 bg-emerald-50", low: "text-amber-700 bg-amber-50", critical: "text-red-700 bg-red-50" };
const formatDate = (value?: string) => value ? new Date(`${value.slice(0, 10)}T12:00:00`).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) : "-";

export default function ExpeditionDetail() {
  const { id } = useParams<{ id: string }>();
  const [expedition, setExpedition] = useState<Expedition | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => { getExpedition(id ?? "").then(setExpedition).catch(() => setError("Could not load this expedition. It may not exist.")).finally(() => setLoading(false)); }, [id]);

  if (loading) return <AppShell title="Expedition"><p className="text-sm text-muted-foreground">Loading expedition brief...</p></AppShell>;
  if (!expedition) return <AppShell title="Expedition"><div className="rounded-md border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">{error ?? "Expedition not found."}</div><Link href="/dashboard/expeditions" className="mt-4 inline-flex items-center gap-1 text-sm text-[#F05A36] hover:underline"><ArrowLeft size={14} /> Back to expeditions</Link></AppShell>;

  return <AppShell title={expedition.name}>
    <Link href="/dashboard/expeditions" className="mb-5 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft size={14} /> All expeditions</Link>
    <section className="mb-7 border-b pb-6"><div className="flex flex-wrap items-start justify-between gap-4"><div><p className="mb-2 font-mono text-xs tracking-widest text-muted-foreground">{expedition.id} / FIELD BRIEF</p><h2 className="text-3xl font-semibold tracking-tight">{expedition.name}</h2><p className="mt-2 flex items-center gap-1.5 text-sm text-muted-foreground"><MapPin size={15} /> {expedition.location}</p></div><Badge className={statusStyles[expedition.status]}>{statusLabels[expedition.status]}</Badge></div><div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5"><Fact label="Leader" value={expedition.leader} /><Fact label="Mission window" value={`${formatDate(expedition.startDate)} - ${formatDate(expedition.endDate)}`} /><Fact label="Personnel" value={`${expedition.personnelCount} deployed`} /><Fact label="Cargo" value={`${expedition.cargo.length || "No"} items`} /><div><p className="text-xs text-muted-foreground">Progress</p><p className="mt-1 text-2xl font-semibold text-[#F05A36]">{expedition.progress}%</p><div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted"><div className="h-full bg-[#F05A36]" style={{ width: `${expedition.progress}%` }} /></div></div></div></section>
    <div className="grid gap-6 lg:grid-cols-3"><div className="space-y-6 lg:col-span-2">
      <Card><CardHeader><CardTitle className="flex items-center gap-2 text-base"><MapPin size={17} /> Route & itinerary</CardTitle></CardHeader><CardContent><FieldMap
    className="mb-5"
    showRoute
    points={[
      ...expedition.waypoints.map((w) => ({ name: w.name, location: w.name, detail: w.notes, emphasized: w.status === "current" })),
      ...expedition.personnel.map((p) => ({ name: p.name, location: p.currentLocation, detail: `${p.role} · ${p.status.replace("_", " ")}` })),
    ]}
  /><p className="text-sm leading-6 text-muted-foreground">{expedition.route.summary}</p><div className="mt-5 space-y-4">{expedition.waypoints.map((point) => <div key={point.id} className="flex gap-3"><div className="mt-0.5">{point.status === "complete" ? <CheckCircle2 size={17} className="text-emerald-600" /> : point.status === "current" ? <MapPin size={17} className="text-[#F05A36]" /> : <Clock3 size={17} className="text-muted-foreground" />}</div><div className="flex-1"><div className="flex flex-wrap justify-between gap-2"><p className="font-medium">{point.name}</p><span className="font-mono text-xs text-muted-foreground">{point.eta}</span></div><p className="text-sm text-muted-foreground">{point.notes}</p></div></div>)}</div><div className="mt-5 grid gap-4 border-t pt-4 text-sm sm:grid-cols-3"><Fact label="Current location" value={expedition.route.currentLocation} /><Fact label="Next destination" value={expedition.route.nextDestination} /><Fact label="Timeline" value={expedition.route.estimatedTimeline} /></div><p className="mt-4 text-xs text-muted-foreground">Fuel checkpoints: {expedition.route.fuelCheckpoints.join(" · ") || "To be confirmed"}</p></CardContent></Card>
      <DataTable title="Personnel assigned" icon={<Users size={17} />} empty="No personnel assigned yet.">{expedition.personnel.map((person) => <div key={person.id} className="grid gap-2 border-t py-3 text-center text-sm sm:grid-cols-[1.2fr_1fr_1fr_auto]"><div><p className="font-medium">{person.name}</p><p className="font-mono text-xs text-muted-foreground">{person.id}</p></div><span>{person.role}</span><span className="text-muted-foreground">{person.currentLocation}</span><Badge variant="outline" className="mx-auto w-fit">{person.status.replace("_", " ")}</Badge></div>)}</DataTable>
      <DataTable title="Cargo manifest" icon={<Package size={17} />} empty="No cargo assigned yet.">{expedition.cargo.map((item) => <div key={item.id} className="grid gap-2 border-t py-3 text-center text-sm sm:grid-cols-[1fr_1.2fr_.7fr_auto]"><div><p className="font-medium">{item.description}</p><p className="font-mono text-xs text-muted-foreground">{item.id} · {item.type}</p></div><span className="text-muted-foreground">{item.currentLocation} → {item.destination}</span><span>{item.weightKg} kg</span><Badge variant="outline" className="mx-auto w-fit">{item.status.replace("_", " ")}</Badge></div>)}</DataTable>
    </div><div className="space-y-6">
      <Card><CardHeader><CardTitle className="flex items-center gap-2 text-base"><Package size={17} /> Inventory / resources</CardTitle></CardHeader><CardContent className="space-y-3">{expedition.resources.length ? expedition.resources.map((resource) => <div key={resource.id} className="flex items-center justify-between gap-3 border-b pb-3 last:border-0 last:pb-0"><div><p className="text-sm font-medium">{resource.name}</p><p className="text-xs text-muted-foreground">{resource.quantity} · {resource.location}</p></div><Badge className={resourceStyles[resource.status]}>{resource.status}</Badge></div>) : <p className="text-sm text-muted-foreground">No resources assigned yet.</p>}</CardContent></Card>
      <Card><CardHeader><CardTitle className="flex items-center gap-2 text-base"><Bell size={17} /> Operational status</CardTitle></CardHeader><CardContent><div className="rounded-md bg-[#1c3f57]/5 p-3"><p className="text-xs text-muted-foreground">Weather / operations</p><p className="mt-1 text-sm font-medium">{expedition.weatherStatus}</p></div><p className="mb-3 mt-5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Alerts</p>{expedition.alerts.length ? expedition.alerts.map((alert) => <div key={alert.id} className="mb-3 flex gap-2 text-sm"><CircleAlert size={16} className={alert.severity === "critical" ? "text-destructive" : "text-amber-600"} /><div><p className="font-medium">{alert.title}</p><p className="text-xs leading-5 text-muted-foreground">{alert.detail} · {alert.timestamp}</p></div></div>) : <p className="text-sm text-muted-foreground">No active alerts.</p>}<div className="mt-4 border-t pt-4"><p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground"><CalendarDays size={14} /> Upcoming milestone</p><p className="mt-2 text-sm">{expedition.route.nextDestination} arrival · {expedition.waypoints.find((point) => point.name === expedition.route.nextDestination)?.eta ?? "Schedule pending"}</p></div></CardContent></Card>
      <Card className="border-[#F05A36]/30"><CardHeader><CardTitle className="flex items-center gap-2 text-base"><ShieldAlert size={17} className="text-[#F05A36]" /> Contingency plan</CardTitle></CardHeader><CardContent><p className="text-sm leading-6 text-muted-foreground">{expedition.contingencyPlan}</p></CardContent></Card>
    </div></div>
  </AppShell>;
}

function Fact({ label, value }: { label: string; value: string }) { return <div><p className="text-xs text-muted-foreground">{label}</p><p className="mt-1 text-sm font-medium">{value}</p></div>; }
function DataTable({ title, icon, empty, children }: { title: string; icon: ReactNode; empty: string; children: ReactNode }) { return <Card><CardHeader><CardTitle className="flex items-center gap-2 text-base">{icon} {title}</CardTitle></CardHeader><CardContent>{children || <p className="text-sm text-muted-foreground">{empty}</p>}</CardContent></Card>; }
