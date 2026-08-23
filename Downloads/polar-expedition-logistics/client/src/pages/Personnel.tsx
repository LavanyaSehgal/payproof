import { useEffect, useState } from "react";
import { Plus, Users } from "lucide-react";
import AppShell from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { checkInPersonnel, createPersonnel, getOverviewData } from "@/lib/supabaseData";

type PersonnelStatus = "in_field" | "in_transit" | "at_base" | "overdue";

interface PersonnelMember {
  id: string;
  name: string;
  role: string;
  status: PersonnelStatus;
  currentLocation: string;
  lastCheckIn: string;
  expeditionId?: string;
  communicationStatus?: string;
  deploymentDate?: string;
}

const statusStyles: Record<PersonnelStatus, string> = {
  in_field: "border-transparent bg-[#F05A36] text-white",
  in_transit: "border-[#1c3f57]/30 text-[#1c3f57] bg-[#1c3f57]/5",
  at_base: "border-transparent bg-emerald-600 text-white",
  overdue: "border-destructive/30 text-destructive bg-destructive/5",
};

const statusLabel: Record<PersonnelStatus, string> = {
  in_field: "In field",
  in_transit: "In transit",
  at_base: "At base",
  overdue: "Emergency / overdue",
};

export default function Personnel() {
  const [items, setItems] = useState<PersonnelMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ name: "", role: "", currentLocation: "" });

  const load = async () => {
    try {
      setLoading(true);
      const data = await getOverviewData();
      setItems(data.personnel ?? []);
      setError(null);
    } catch {
      setError("Could not load personnel data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async () => {
    if (!form.name.trim() || !form.role.trim() || !form.currentLocation.trim()) return;
    setSubmitting(true);
    try {
      await createPersonnel({ name: form.name.trim(), role: form.role.trim(), currentLocation: form.currentLocation.trim() });
      setForm({ name: "", role: "", currentLocation: "" });
      setDialogOpen(false);
      await load();
    } catch {
      setError("Could not add personnel record.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleCheckIn = async (id: string) => {
    try {
      await checkInPersonnel(id);
      await load();
    } catch {
      setError("Could not check in.");
    }
  };

  return (
    <AppShell title="Personnel movement">
      {error && (
        <div className="mb-6 rounded-md border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">{error}</div>
      )}

      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold">Field roster</h2>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-[#F05A36] hover:bg-[#F05A36]/90">
              <Plus size={16} className="mr-1" /> Add person
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add personnel record</DialogTitle>
              <DialogDescription>Track a team member's role and current location.</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-2">
              <div className="space-y-1.5">
                <Label htmlFor="name">Name</Label>
                <Input id="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Jamie Carter" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="role">Role</Label>
                <Input id="role" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} placeholder="Field guide" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="currentLocation">Current location</Label>
                <Input id="currentLocation" value={form.currentLocation} onChange={(e) => setForm({ ...form, currentLocation: e.target.value })} placeholder="Base Alpha" />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
              <Button
                onClick={handleCreate}
                disabled={submitting || !form.name.trim() || !form.role.trim() || !form.currentLocation.trim()}
                className="bg-[#F05A36] hover:bg-[#F05A36]/90"
              >
                {submitting ? "Adding…" : "Add"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="mb-6 grid grid-cols-2 gap-4 md:grid-cols-4">
        <Card><CardContent className="pt-5"><p className="text-sm text-muted-foreground">Total personnel</p><p className="mt-1 text-3xl font-semibold">{items.length}</p></CardContent></Card>
        <Card><CardContent className="pt-5"><p className="text-sm text-muted-foreground">Active</p><p className="mt-1 text-3xl font-semibold text-[#F05A36]">{items.filter((item) => item.status === "in_field").length}</p></CardContent></Card>
        <Card><CardContent className="pt-5"><p className="text-sm text-muted-foreground">In transit</p><p className="mt-1 text-3xl font-semibold">{items.filter((item) => item.status === "in_transit").length}</p></CardContent></Card>
        <Card><CardContent className="pt-5"><p className="text-sm text-muted-foreground">Emergency / alert</p><p className="mt-1 text-3xl font-semibold text-destructive">{items.filter((item) => item.status === "overdue").length}</p></CardContent></Card>
      </div>

      <Card>
        {loading ? (
          <CardContent className="py-10 text-center text-sm text-muted-foreground">Loading personnel…</CardContent>
        ) : items.length === 0 ? (
          <CardContent className="flex flex-col items-center gap-2 py-14 text-center">
            <Users size={28} className="text-muted-foreground" />
            <p className="font-medium">No personnel tracked yet</p>
            <p className="text-sm text-muted-foreground">Add team members to start tracking check-ins.</p>
          </CardContent>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Expedition</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Communication</TableHead>
                <TableHead>Deployed</TableHead>
                <TableHead>Last check-in</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((p) => (
                <TableRow key={p.id}>
                  <TableCell className="font-medium">{p.name}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{p.role}</TableCell>
                  <TableCell className="font-mono text-xs">{p.expeditionId ?? "Unassigned"}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{p.currentLocation}</TableCell>
                  <TableCell>
                    <Badge className={statusStyles[p.status]}>{statusLabel[p.status]}</Badge>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">{p.communicationStatus ?? "Online"}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{p.deploymentDate ?? "-"}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{new Date(p.lastCheckIn).toLocaleString()}</TableCell>
                  <TableCell className="text-right">
                    <Button size="sm" variant="outline" onClick={() => handleCheckIn(p.id)}>Check in</Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Card>
    </AppShell>
  );
}
