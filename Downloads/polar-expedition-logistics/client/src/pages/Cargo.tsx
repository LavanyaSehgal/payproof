import { useEffect, useState } from "react";
import { Box, Plus, Search } from "lucide-react";
import  AppShell  from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { createCargo, getOverviewData, updateCargoStatus } from "@/lib/supabaseData";

type CargoStatus = "staged" | "in_transit" | "delivered" | "discrepancy";

interface CargoItem {
  id: string;
  manifestId: string;
  description: string;
  status: CargoStatus;
  origin: string;
  destination: string;
  weightKg: number;
  currentLocation?: string;
  eta?: string;
  priority?: string;
  expeditionId?: string;
}

const statusStyles: Record<CargoStatus, string> = {
  staged: "border-[#1c3f57]/30 text-[#1c3f57] bg-[#1c3f57]/5",
  in_transit: "border-transparent bg-[#F05A36] text-white",
  delivered: "border-transparent bg-emerald-600 text-white",
  discrepancy: "border-destructive/30 text-destructive bg-destructive/5",
};

const statusLabel: Record<CargoStatus, string> = {
  staged: "Staged",
  in_transit: "In transit",
  delivered: "Delivered",
  discrepancy: "At risk",
};

export default function Cargo() {
  const [items, setItems] = useState<CargoItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ manifestId: "", description: "", origin: "", destination: "", weightKg: "" });
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | CargoStatus>("all");
  const visibleItems = items.filter((item) => (statusFilter === "all" || item.status === statusFilter) && `${item.manifestId} ${item.description} ${item.destination} ${item.expeditionId ?? ""}`.toLowerCase().includes(query.toLowerCase()));

  const load = async () => {
    try {
      setLoading(true);
      const data = await getOverviewData();
      setItems(Array.isArray(data.cargo) ? data.cargo : []);
      setError(null);
    } catch {
      setError("Could not load cargo data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async () => {
    if (!form.manifestId.trim() || !form.description.trim() || !form.origin.trim() || !form.destination.trim()) return;
    setSubmitting(true);
    try {
      await createCargo({ manifestId: form.manifestId.trim(), description: form.description.trim(), origin: form.origin.trim(), destination: form.destination.trim(), weightKg: form.weightKg ? Number(form.weightKg) : 0 });
      setForm({ manifestId: "", description: "", origin: "", destination: "", weightKg: "" });
      setDialogOpen(false);
      await load();
    } catch {
      setError("Could not create cargo record.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusChange = async (id: string, status: CargoStatus) => {
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, status } : i)));
    try {
      await updateCargoStatus(id, status);
    } catch {
      setError("Could not update cargo status.");
      load();
    }
  };

  return (
    <AppShell title="Cargo tracking">
      {error && (
        <div className="mb-6 rounded-md border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">{error}</div>
      )}

      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold">Manifests</h2>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-[#F05A36] hover:bg-[#F05A36]/90">
              <Plus size={16} className="mr-1" /> New manifest
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>New cargo manifest</DialogTitle>
              <DialogDescription>Record a new cargo item moving between locations.</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-2">
              <div className="space-y-1.5">
                <Label htmlFor="manifestId">Manifest ID</Label>
                <Input id="manifestId" value={form.manifestId} onChange={(e) => setForm({ ...form, manifestId: e.target.value })} placeholder="e.g. M-2201" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="description">Description</Label>
                <Input id="description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="e.g. Fuel drums, medical cache" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="origin">Origin</Label>
                  <Input id="origin" value={form.origin} onChange={(e) => setForm({ ...form, origin: e.target.value })} placeholder="Base Alpha" />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="destination">Destination</Label>
                  <Input id="destination" value={form.destination} onChange={(e) => setForm({ ...form, destination: e.target.value })} placeholder="South Camp" />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="weightKg">Weight (kg)</Label>
                <Input id="weightKg" type="number" min={0} value={form.weightKg} onChange={(e) => setForm({ ...form, weightKg: e.target.value })} />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
              <Button
                onClick={handleCreate}
                disabled={submitting || !form.manifestId.trim() || !form.description.trim() || !form.origin.trim() || !form.destination.trim()}
                className="bg-[#F05A36] hover:bg-[#F05A36]/90"
              >
                {submitting ? "Creating…" : "Create"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="mb-6 grid grid-cols-2 gap-4 md:grid-cols-4">
        <Card><CardContent className="pt-5"><p className="text-sm text-muted-foreground">Total cargo</p><p className="mt-1 text-3xl font-semibold">{items.length}</p></CardContent></Card>
        <Card><CardContent className="pt-5"><p className="text-sm text-muted-foreground">In transit</p><p className="mt-1 text-3xl font-semibold text-[#F05A36]">{items.filter((item) => item.status === "in_transit").length}</p></CardContent></Card>
        <Card><CardContent className="pt-5"><p className="text-sm text-muted-foreground">Delivered</p><p className="mt-1 text-3xl font-semibold text-emerald-600">{items.filter((item) => item.status === "delivered").length}</p></CardContent></Card>
        <Card><CardContent className="pt-5"><p className="text-sm text-muted-foreground">At risk</p><p className="mt-1 text-3xl font-semibold text-destructive">{items.filter((item) => item.status === "discrepancy").length}</p></CardContent></Card>
      </div>

      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1"><Search size={16} className="absolute left-3 top-2.5 text-muted-foreground" /><Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search cargo, destination, expedition..." className="pl-9" /></div>
        <Select value={statusFilter} onValueChange={(value) => setStatusFilter(value as "all" | CargoStatus)}><SelectTrigger className="w-full sm:w-44"><SelectValue placeholder="All statuses" /></SelectTrigger><SelectContent><SelectItem value="all">All statuses</SelectItem>{(Object.keys(statusLabel) as CargoStatus[]).map((status) => <SelectItem key={status} value={status}>{statusLabel[status]}</SelectItem>)}</SelectContent></Select>
      </div>

     <Card>
  {loading ? (
    <CardContent className="py-10 text-center text-sm text-muted-foreground">
      Loading cargo…
    </CardContent>
  ) : visibleItems.length === 0 ? (
    <CardContent className="flex flex-col items-center gap-2 py-14 text-center">
      <Box size={28} className="text-muted-foreground" />
      <p className="font-medium">No cargo tracked yet</p>
      <p className="text-sm text-muted-foreground">
        Create a manifest to start tracking chain of custody.
      </p>
    </CardContent>
  ) : (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Manifest</TableHead>
          <TableHead>Description</TableHead>
          <TableHead>Route</TableHead>
            <TableHead>Current / ETA</TableHead>
            <TableHead>Expedition</TableHead>
            <TableHead>Priority</TableHead>
          <TableHead>Weight</TableHead>
          <TableHead>Status</TableHead>
        </TableRow>
      </TableHeader>

      <TableBody>
        {visibleItems.map((item) => (
          <TableRow key={item.id}>
            <TableCell className="font-medium">
              {item.manifestId}
            </TableCell>

            <TableCell>{item.description}</TableCell>

            <TableCell className="text-sm text-muted-foreground">
              {item.origin} → {item.destination}
            </TableCell>
            <TableCell className="text-sm"><span>{item.currentLocation ?? item.origin}</span><span className="block text-xs text-muted-foreground">ETA {item.eta ?? "Pending"}</span></TableCell>
            <TableCell className="font-mono text-xs">{item.expeditionId ?? "Unassigned"}</TableCell>
            <TableCell>{item.priority ?? "Standard"}</TableCell>

            <TableCell>{item.weightKg} kg</TableCell>

            <TableCell>
              <Select
                value={item.status}
                onValueChange={(value) =>
                  handleStatusChange(item.id, value as CargoStatus)
                }
              >
                <SelectTrigger className="mx-auto h-8 w-[150px] text-xs">
                  <SelectValue>
                    <Badge className={statusStyles[item.status]}>
                      {statusLabel[item.status]}
                    </Badge>
                  </SelectValue>
                </SelectTrigger>

                <SelectContent>
                  {(Object.keys(statusLabel) as CargoStatus[]).map((s) => (
                    <SelectItem key={s} value={s}>
                      {statusLabel[s]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )}
</Card>
</AppShell> ); }