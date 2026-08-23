import { useEffect, useState } from "react";
import { Edit2, Fuel, Minus, Plus, Trash2 } from "lucide-react";
import AppShell from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { adjustInventory, createInventory, deleteInventory, getOverviewData } from "@/lib/supabaseData";

interface InventoryItem {
  id: string;
  name: string;
  category: string;
  quantity: number;
  unit: string;
  reorderThreshold: number;
  location: string;
  availableQuantity?: number;
  assignedQuantity?: number;
  condition?: string;
  expeditionId?: string;
}

export default function Inventory() {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [deleteItem, setDeleteItem] = useState<InventoryItem | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [form, setForm] = useState({ name: "", category: "", quantity: "", unit: "", reorderThreshold: "", location: "" });

  const load = async () => {
    try {
      setLoading(true);
      const data = await getOverviewData();
      setItems(Array.isArray(data.inventory) ? data.inventory : []);
      setError(null);
    } catch {
      setError("Could not load inventory data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async () => {
    if (!form.name.trim() || !form.category.trim() || !form.unit.trim() || !form.location.trim() || !form.quantity) return;
    setSubmitting(true);
    try {
      await createInventory({ name: form.name.trim(), category: form.category.trim(), quantity: Number(form.quantity), unit: form.unit.trim(), reorderThreshold: form.reorderThreshold ? Number(form.reorderThreshold) : 0, location: form.location.trim() });
      setForm({ name: "", category: "", quantity: "", unit: "", reorderThreshold: "", location: "" });
      setDialogOpen(false);
      await load();
    } catch {
      setError("Could not create inventory item.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleAdjust = async (id: string, delta: number) => {
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, quantity: Math.max(0, i.quantity + delta) } : i)));
    try {
      await adjustInventory(id, delta);
    } catch {
      setError("Could not adjust quantity.");
      load();
    }
  };

  const handleDelete = async () => {
    if (!deleteItem) return;
    setDeleting(true);
    try {
      await deleteInventory(deleteItem.id);
      setItems((prev) => prev.filter((item) => item.id !== deleteItem.id));
      setDeleteItem(null);
      toast.success("Inventory item deleted successfully.");
    } catch {
      setError("Could not delete inventory item.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <AppShell title="Inventory management">
      {error && (
        <div className="mb-6 rounded-md border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">{error}</div>
      )}

      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold">Stock</h2>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-[#F05A36] hover:bg-[#F05A36]/90">
              <Plus size={16} className="mr-1" /> New item
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>New inventory item</DialogTitle>
              <DialogDescription>Track a consumable or safety-critical stock item across camps.</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-2">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="name">Name</Label>
                  <Input id="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Diesel fuel" />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="category">Category</Label>
                  <Input id="category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} placeholder="Fuel" />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="quantity">Quantity</Label>
                  <Input id="quantity" type="number" min={0} value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="unit">Unit</Label>
                  <Input id="unit" value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} placeholder="liters" />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="reorderThreshold">Reorder at</Label>
                  <Input id="reorderThreshold" type="number" min={0} value={form.reorderThreshold} onChange={(e) => setForm({ ...form, reorderThreshold: e.target.value })} />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="location">Location</Label>
                <Input id="location" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="South Camp" />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
              <Button
                onClick={handleCreate}
                disabled={submitting || !form.name.trim() || !form.category.trim() || !form.unit.trim() || !form.location.trim() || !form.quantity}
                className="bg-[#F05A36] hover:bg-[#F05A36]/90"
              >
                {submitting ? "Creating…" : "Create"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="mb-6 grid grid-cols-2 gap-4 md:grid-cols-4">
        <Card><CardContent className="pt-5"><p className="text-sm text-muted-foreground">Total items</p><p className="mt-1 text-3xl font-semibold">{items.length}</p></CardContent></Card>
        <Card><CardContent className="pt-5"><p className="text-sm text-muted-foreground">Available</p><p className="mt-1 text-3xl font-semibold text-emerald-600">{items.filter((item) => item.quantity > item.reorderThreshold).length}</p></CardContent></Card>
        <Card><CardContent className="pt-5"><p className="text-sm text-muted-foreground">Low stock</p><p className="mt-1 text-3xl font-semibold text-amber-600">{items.filter((item) => item.quantity > 0 && item.quantity <= item.reorderThreshold).length}</p></CardContent></Card>
        <Card><CardContent className="pt-5"><p className="text-sm text-muted-foreground">Critical</p><p className="mt-1 text-3xl font-semibold text-destructive">{items.filter((item) => item.quantity === 0).length}</p></CardContent></Card>
      </div>

      <Card>
        {loading ? (
          <CardContent className="py-10 text-center text-sm text-muted-foreground">Loading inventory…</CardContent>
        ) : (items?.length ?? 0) === 0 ? (
          <CardContent className="flex flex-col items-center gap-2 py-14 text-center">
            <Fuel size={28} className="text-muted-foreground" />
            <p className="font-medium">No inventory tracked yet</p>
            <p className="text-sm text-muted-foreground">Add stock items to start forecasting consumption.</p>
          </CardContent>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="text-center">Name</TableHead>
                <TableHead className="text-center">Category</TableHead>
                <TableHead className="text-center">Location</TableHead>
                <TableHead className="text-center">Quantity</TableHead>
                <TableHead className="text-center">Available / assigned</TableHead>
                <TableHead className="text-center">Condition</TableHead>
                <TableHead className="text-center">Expedition</TableHead>
                <TableHead className="text-center">Adjust</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(items ?? []).map((item) => {
                const low = item.quantity <= item.reorderThreshold;
                return (
                  <TableRow key={item.id}>
                    <TableCell className="text-center font-medium">{item.name}</TableCell>
                    <TableCell className="text-center text-sm text-muted-foreground">{item.category}</TableCell>
                    <TableCell className="text-center text-sm text-muted-foreground">{item.location}</TableCell>
                    <TableCell className="text-center">
                      <span className={low ? "text-destructive font-medium" : ""}>{item.quantity} {item.unit}</span>
                      <Badge className={`ml-2 ${item.quantity === 0 ? "border-destructive/30 text-destructive bg-destructive/5" : low ? "border-amber-300 text-amber-700 bg-amber-50" : "border-emerald-200 text-emerald-700 bg-emerald-50"}`}>{item.quantity === 0 ? "Critical" : low ? "Low stock" : "Available"}</Badge>
                    </TableCell>
                    <TableCell className="text-center">{item.availableQuantity ?? item.quantity} / {item.assignedQuantity ?? 0}</TableCell>
                    <TableCell className="text-center text-sm text-muted-foreground">{item.condition ?? "Serviceable"}</TableCell>
                    <TableCell className="text-center font-mono text-xs">{item.expeditionId ?? "Unassigned"}</TableCell>
                    <TableCell className="text-center">
                      <div className="inline-flex items-center justify-center gap-1">
                        <Button size="icon" variant="ghost" className="h-7 w-7" aria-label={`Edit ${item.name}`} title={`Edit ${item.name}`}>
                          <Edit2 size={13} />
                        </Button>
                        <Button size="icon" variant="outline" className="h-7 w-7" onClick={() => handleAdjust(item.id, -1)}>
                          <Minus size={13} />
                        </Button>
                        <Button size="icon" variant="outline" className="h-7 w-7" onClick={() => handleAdjust(item.id, 1)}>
                          <Plus size={13} />
                        </Button>
                        <Button size="icon" variant="ghost" className="h-7 w-7 text-destructive hover:text-destructive" aria-label={`Delete ${item.name}`} title={`Delete ${item.name}`} onClick={() => setDeleteItem(item)}>
                          <Trash2 size={13} />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
      </Card>

      <AlertDialog open={deleteItem !== null} onOpenChange={(open) => !open && !deleting && setDeleteItem(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Inventory Item?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete {deleteItem?.name}? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={(event) => { event.preventDefault(); void handleDelete(); }} disabled={deleting} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              {deleting ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AppShell>
  );
}
