import { useEffect, useState } from "react";
import { AlertTriangle, Box, CheckCircle2, Clock3, MapPin, Plus, Radio, ShieldAlert, Siren, Trash2, Users } from "lucide-react";
import AppShell from "@/components/AppShell";
import { FieldMap } from "@/components/FieldMap";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { Expedition, Incident, IncidentSeverity, IncidentStatus, IncidentType, NearestAsset } from "@shared/expedition";
import { addIncidentNote, declareIncident, getNearestAssets, listIncidents, updateIncidentStatus } from "@/lib/supabaseData";
import axios from "axios";

const typeLabel: Record<IncidentType, string> = {
  medical: "Medical",
  whiteout: "Whiteout / visibility",
  mechanical: "Mechanical failure",
  lost_comms: "Lost communications",
  crevasse: "Crevasse / terrain",
  other: "Other",
};

const severityStyles: Record<IncidentSeverity, string> = {
  watch: "border-amber-300 text-amber-700 bg-amber-50",
  urgent: "border-transparent bg-[#F05A36] text-white",
  critical: "border-transparent bg-destructive text-white",
};

const statusStyles: Record<IncidentStatus, string> = {
  declared: "border-destructive/30 text-destructive bg-destructive/5",
  responding: "border-transparent bg-[#F05A36] text-white",
  resolved: "border-transparent bg-emerald-600 text-white",
};

const assetIcon: Record<NearestAsset["kind"], typeof Users> = {
  personnel: Users,
  cargo: Box,
  resource: ShieldAlert,
};

export default function Emergency() {
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [expeditions, setExpeditions] = useState<Expedition[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [assets, setAssets] = useState<NearestAsset[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [noteText, setNoteText] = useState("");
  const [form, setForm] = useState({
    type: "medical" as IncidentType,
    severity: "urgent" as IncidentSeverity,
    title: "",
    location: "",
    declaredBy: "",
    expeditionId: "",
    notes: "",
  });

  const selected = incidents.find((i) => i.id === selectedId) ?? null;

  const load = async () => {
    try {
      setLoading(true);
      const [inc, expRes] = await Promise.all([listIncidents(), axios.get<{ expeditions: Expedition[] }>("/api/expeditions")]);
      setIncidents(inc);
      setExpeditions(expRes.data.expeditions ?? []);
      setError(null);
      if (!selectedId && inc.length > 0) setSelectedId(inc[0].id);
    } catch {
      setError("Could not load incident data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!selectedId) {
      setAssets([]);
      return;
    }
    getNearestAssets(selectedId).then(setAssets).catch(() => setAssets([]));
  }, [selectedId]);

  const handleDeclare = async () => {
    if (!form.title.trim() || !form.location.trim() || !form.declaredBy.trim()) return;
    setSubmitting(true);
    try {
      const incident = await declareIncident({
        type: form.type,
        severity: form.severity,
        title: form.title.trim(),
        location: form.location.trim(),
        declaredBy: form.declaredBy.trim(),
        expeditionId: form.expeditionId || undefined,
        notes: form.notes.trim() || undefined,
      });
      setForm({ type: "medical", severity: "urgent", title: "", location: "", declaredBy: "", expeditionId: "", notes: "" });
      setDialogOpen(false);
      await load();
      setSelectedId(incident.id);
    } catch {
      setError("Could not declare incident.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusChange = async (status: IncidentStatus) => {
    if (!selected) return;
    try {
      const updated = await updateIncidentStatus(selected.id, status, "Base command");
      setIncidents((prev) => prev.map((i) => (i.id === updated.id ? updated : i)));
    } catch {
      setError("Could not update incident status.");
    }
  };

  const handleDelete = async () => {
    if (!selected) return;
    if (!confirm(`Delete incident "${selected.title}"? This can't be undone.`)) return;
    setDeleting(true);
    try {
      await axios.delete(`/api/incidents/${selected.id}`);
      const remaining = incidents.filter((i) => i.id !== selected.id);
      setIncidents(remaining);
      setSelectedId(remaining.length > 0 ? remaining[0].id : null);
      setError(null);
    } catch {
      setError("Could not delete incident.");
    } finally {
      setDeleting(false);
    }
  };

  const handleAddNote = async () => {
    if (!selected || !noteText.trim()) return;
    try {
      const updated = await addIncidentNote(selected.id, noteText.trim(), "Base command");
      setIncidents((prev) => prev.map((i) => (i.id === updated.id ? updated : i)));
      setNoteText("");
    } catch {
      setError("Could not add note.");
    }
  };

  const active = incidents.filter((i) => i.status !== "resolved");

  return (
    <AppShell title="Emergency response">
      {error && <div className="mb-6 rounded-md border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">{error}</div>}

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">Response console</h2>
          <p className="text-sm text-muted-foreground">One brief for a declared incident: who's nearby, what's on hand, and what happens next.</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
        <Button className="bg-red-600 hover:bg-red-700 text-white">
        <Siren size={16} className="mr-1" /> Declare incident
  </Button>
</DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Declare an incident</DialogTitle>
              <DialogDescription>This immediately surfaces the nearest people, cargo, and medical/safety resources to base command.</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-2">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>Type</Label>
                  <Select value={form.type} onValueChange={(v) => setForm({ ...form, type: v as IncidentType })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>{(Object.keys(typeLabel) as IncidentType[]).map((t) => <SelectItem key={t} value={t}>{typeLabel[t]}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Severity</Label>
                  <Select value={form.severity} onValueChange={(v) => setForm({ ...form, severity: v as IncidentSeverity })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent><SelectItem value="watch">Watch</SelectItem><SelectItem value="urgent">Urgent</SelectItem><SelectItem value="critical">Critical</SelectItem></SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="title">Title</Label>
                <Input id="title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Field medic requested — Transect 4" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="location">Location</Label>
                  <Input id="location" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="e.g. Transect 4" />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="declaredBy">Declared by</Label>
                  <Input id="declaredBy" value={form.declaredBy} onChange={(e) => setForm({ ...form, declaredBy: e.target.value })} placeholder="Your name" />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label>Expedition</Label>
                <Select value={form.expeditionId} onValueChange={(v) => setForm({ ...form, expeditionId: v })}>
                  <SelectTrigger><SelectValue placeholder="Unassigned" /></SelectTrigger>
                  <SelectContent>{expeditions.map((e) => <SelectItem key={e.id} value={e.id}>{e.name}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="notes">Notes</Label>
                <Textarea id="notes" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="What's known so far" />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
              <Button onClick={handleDeclare} disabled={submitting || !form.title.trim() || !form.location.trim() || !form.declaredBy.trim()} className="bg-destructive hover:bg-destructive/90">
                {submitting ? "Declaring…" : "Declare"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="mb-6 grid grid-cols-2 gap-4 md:grid-cols-4">
        <Card><CardContent className="pt-5"><p className="text-sm text-muted-foreground">Active incidents</p><p className="mt-1 text-3xl font-semibold text-destructive">{active.length}</p></CardContent></Card>
        <Card><CardContent className="pt-5"><p className="text-sm text-muted-foreground">Critical</p><p className="mt-1 text-3xl font-semibold">{incidents.filter((i) => i.severity === "critical" && i.status !== "resolved").length}</p></CardContent></Card>
        <Card><CardContent className="pt-5"><p className="text-sm text-muted-foreground">Responding</p><p className="mt-1 text-3xl font-semibold text-[#F05A36]">{incidents.filter((i) => i.status === "responding").length}</p></CardContent></Card>
        <Card><CardContent className="pt-5"><p className="text-sm text-muted-foreground">Resolved (all time)</p><p className="mt-1 text-3xl font-semibold text-emerald-600">{incidents.filter((i) => i.status === "resolved").length}</p></CardContent></Card>
      </div>

      {loading ? (
        <p className="text-sm text-muted-foreground">Loading incidents…</p>
      ) : incidents.length === 0 ? (
        <Card><CardContent className="flex flex-col items-center gap-2 py-14 text-center">
          <ShieldAlert size={28} className="text-muted-foreground" />
          <p className="font-medium">No incidents declared</p>
          <p className="text-sm text-muted-foreground">Base command is nominal. Declare an incident above to test the response flow.</p>
        </CardContent></Card>
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-2 lg:col-span-1">
            {incidents.map((incident) => (
              <button
                key={incident.id}
                onClick={() => setSelectedId(incident.id)}
                className={`w-full rounded-md border p-3 text-left transition-colors ${selectedId === incident.id ? "border-[#F05A36] bg-[#F05A36]/5" : "hover:bg-muted/50"}`}
              >
                <div className="mb-1 flex items-center justify-between gap-2">
                  <Badge className={severityStyles[incident.severity]}>{incident.severity}</Badge>
                  <Badge variant="outline" className={statusStyles[incident.status]}>{incident.status}</Badge>
                </div>
                <p className="text-sm font-medium">{incident.title}</p>
                <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground"><MapPin size={12} /> {incident.location}</p>
              </button>
            ))}
          </div>

          {selected && (
            <div className="space-y-6 lg:col-span-2">
              <Card className="border-destructive/30">
                <CardHeader>
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <CardTitle className="flex items-center gap-2 text-base"><AlertTriangle size={17} className="text-destructive" /> {selected.title}</CardTitle>
                      <p className="mt-1 text-xs text-muted-foreground">{typeLabel[selected.type]} · declared by {selected.declaredBy} · {selected.location}</p>
                    </div>
                    <div className="flex gap-2">
                      {selected.status !== "responding" && selected.status !== "resolved" && (
                        <Button size="sm" className="bg-[#F05A36] hover:bg-[#F05A36]/90" onClick={() => handleStatusChange("responding")}><Radio size={14} className="mr-1" /> Mark responding</Button>
                      )}
                      {selected.status !== "resolved" && (
                        <Button size="sm" variant="outline" onClick={() => handleStatusChange("resolved")}><CheckCircle2 size={14} className="mr-1" /> Resolve</Button>
                      )}
                      <Button size="sm" variant="outline" className="text-destructive hover:bg-destructive/5" onClick={handleDelete} disabled={deleting}>
                        <Trash2 size={14} className="mr-1" /> {deleting ? "Deleting…" : "Delete"}
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                {selected.notes && <CardContent><p className="text-sm text-muted-foreground">{selected.notes}</p></CardContent>}
              </Card>

              <Card>
                <CardHeader><CardTitle className="text-base">Nearest people, cargo & medical/safety resources</CardTitle></CardHeader>
                <CardContent className="space-y-4">
                  <FieldMap
                    points={[
                      { name: selected.title, location: selected.location, detail: "Incident site", emphasized: true },
                      ...assets.map((a) => ({ name: a.name, location: a.location, detail: a.detail })),
                    ]}
                  />
                  {assets.length === 0 ? (
                    <p className="text-sm text-muted-foreground">No nearby assets found in the tracked data yet.</p>
                  ) : (
                    assets.map((asset) => {
                      const Icon = assetIcon[asset.kind];
                      return (
                        <div key={`${asset.kind}-${asset.id}`} className="flex items-center justify-between gap-3 border-b pb-3 last:border-0 last:pb-0">
                          <div className="flex items-center gap-3">
                            <Icon size={16} className="text-muted-foreground" />
                            <div>
                              <p className="text-sm font-medium">{asset.name}</p>
                              <p className="text-xs text-muted-foreground">{asset.location} · {asset.detail}</p>
                            </div>
                          </div>
                          <span className="font-mono text-xs text-muted-foreground">{asset.distanceKm !== undefined ? `${asset.distanceKm} km` : "same site"}</span>
                        </div>
                      );
                    })
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader><CardTitle className="flex items-center gap-2 text-base"><Clock3 size={17} /> Response timeline</CardTitle></CardHeader>
                <CardContent className="space-y-3">
                  {selected.timeline.slice().reverse().map((entry) => (
                    <div key={entry.id} className="flex gap-3 text-sm">
                      <span className="font-mono text-xs text-muted-foreground">{new Date(entry.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
                      <span>{entry.label}</span>
                    </div>
                  ))}
                  <div className="flex gap-2 border-t pt-3">
                    <Input value={noteText} onChange={(e) => setNoteText(e.target.value)} placeholder="Add a response update…" onKeyDown={(e) => e.key === "Enter" && handleAddNote()} />
                    <Button variant="outline" onClick={handleAddNote} disabled={!noteText.trim()}><Plus size={14} /></Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      )}
    </AppShell>
  );
}