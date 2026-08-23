import { useEffect, useState } from "react";
import { Link } from "wouter";
import { Plus, Snowflake } from "lucide-react";
import AppShell from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Expedition, ExpeditionStatus } from "@shared/expedition";
import { createExpedition, getOverviewData } from "@/lib/supabaseData";

interface DashboardSummary {
  totalExpeditions: number;
  activeExpeditions: number;
  upcomingDepartures: number;
  personnelInField: number;
  expeditions: Expedition[];
  cargoInTransit: number;
  lowStockItems: number;
  personnelTracked: number;
}

const statusStyles: Record<ExpeditionStatus, string> = {
  active: "border-transparent bg-[#F05A36] text-white",
  planning: "border-[#1c3f57]/30 text-[#1c3f57] bg-[#1c3f57]/5",
  completed: "border-transparent bg-muted text-muted-foreground",
  at_risk: "border-transparent bg-amber-500 text-white",
  cancelled: "border-destructive/30 text-destructive bg-destructive/5",
};

export default function ExpeditionsList() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({ name: "", startDate: "", personnelCount: "" });
  const expeditions = summary?.expeditions ?? [];

  const loadDashboard = async () => {
    try {
      setLoading(true);
      const data = await getOverviewData();
      const activeExpeditions = data.expeditions.filter((expedition) => expedition.status === "active");
      setSummary({ totalExpeditions: data.expeditions.length, activeExpeditions: activeExpeditions.length, upcomingDepartures: data.expeditions.filter((expedition) => expedition.status === "planning").length, personnelInField: activeExpeditions.reduce((total, expedition) => total + expedition.personnelCount, 0), expeditions: data.expeditions, cargoInTransit: data.cargo.filter((item) => item.status === "in_transit").length, lowStockItems: data.inventory.filter((item) => item.quantity <= item.reorderThreshold).length, personnelTracked: data.personnel.length });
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

  const handleCreate = async () => {
    if (!form.name.trim() || !form.startDate) return;
    setSubmitting(true);
    try {
      await createExpedition({ name: form.name.trim(), startDate: form.startDate, personnelCount: form.personnelCount ? Number(form.personnelCount) : 0 });
      setForm({ name: "", startDate: "", personnelCount: "" });
      setDialogOpen(false);
      await loadDashboard();
    } catch {
      setError("Could not create expedition.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppShell title="Expeditions">
      {error && (
        <div className="mb-6 rounded-md border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
          {error}
        </div>
      )}

      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold">Expeditions</h2>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-[#F05A36] hover:bg-[#F05A36]/90">
              <Plus size={16} className="mr-1" /> New expedition
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>New expedition</DialogTitle>
              <DialogDescription>Create a new expedition record. You can add waypoints and personnel later.</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-2">
              <div className="space-y-1.5">
                <Label htmlFor="name">Name</Label>
                <Input id="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Ross Shelf Traverse" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="startDate">Start date</Label>
                <Input id="startDate" type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="personnelCount">Personnel count</Label>
                <Input id="personnelCount" type="number" min={0} value={form.personnelCount} onChange={(e) => setForm({ ...form, personnelCount: e.target.value })} />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
              <Button onClick={handleCreate} disabled={submitting || !form.name.trim() || !form.startDate} className="bg-[#F05A36] hover:bg-[#F05A36]/90">
                {submitting ? "Creating…" : "Create"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        {loading ? (
          <CardContent className="py-10 text-center text-sm text-muted-foreground">Loading expeditions…</CardContent>
        ) : expeditions.length === 0 ? (
          <CardContent className="flex flex-col items-center gap-2 py-14 text-center">
            <Snowflake size={28} className="text-muted-foreground" />
            <p className="font-medium">No expeditions yet</p>
            <p className="text-sm text-muted-foreground">Create your first expedition to start building the operating picture.</p>
          </CardContent>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Expedition</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Mission window</TableHead>
                <TableHead>Leader</TableHead>
                <TableHead>Personnel</TableHead>
                <TableHead>Cargo</TableHead>
                <TableHead>Progress</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {expeditions.map((expedition) => (
                <TableRow key={expedition.id}>
                  <TableCell className="font-medium">
                    <Link href={`/dashboard/expeditions/${expedition.id}`} className="hover:text-[#F05A36] hover:underline">
                      <span className="block">{expedition.name}</span><span className="font-mono text-xs text-muted-foreground">{expedition.id}</span>
                    </Link>
                  </TableCell>
                  <TableCell>{expedition.location}</TableCell>
                  <TableCell>
                    <Badge className={statusStyles[expedition.status]}>{expedition.status}</Badge>
                  </TableCell>
                  <TableCell>{new Date(`${expedition.startDate}T12:00:00`).toLocaleDateString("en-GB", { day: "2-digit", month: "short" })} - {expedition.endDate ? new Date(`${expedition.endDate}T12:00:00`).toLocaleDateString("en-GB", { day: "2-digit", month: "short" }) : "TBD"}</TableCell>
                  <TableCell>{expedition.leader}</TableCell>
                  <TableCell>{expedition.personnelCount}</TableCell>
                  <TableCell>{(expedition.cargo ?? []).length}</TableCell>
                  <TableCell><span className="font-medium text-[#F05A36]">{expedition.progress}%</span><div className="mx-auto mt-1 h-1 w-16 rounded-full bg-muted"><div className="h-full rounded-full bg-[#F05A36]" style={{ width: `${expedition.progress}%` }} /></div></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Card>
    </AppShell>
  );
}
