import { Router, type Request, type Response } from "express";
import {
  listExpeditions,
  getExpedition,
  createExpedition,
  updateExpedition,
  deleteExpedition,
  getDashboardSummary,
  type ExpeditionStatus,
  listCargo,
  createCargo,
  updateCargoStatus,
  deleteCargo,
  type CargoStatus,
  listInventory,
  createInventoryItem,
  adjustInventoryQuantity,
  deleteInventoryItem,
  listPersonnel,
  createPersonnel,
  checkInPersonnel,
  deletePersonnel,
  type PersonnelStatus,
  addWaypoint,
  removeWaypoint,
  listIncidents,
  getIncident,
  createIncident,
  updateIncident,
  addIncidentTimelineEntry,
  deleteIncident,
  findNearestAssets,
  type IncidentType,
  type IncidentSeverity,
  type IncidentStatus,
} from "./store.js";

const VALID_STATUSES: ExpeditionStatus[] = ["planning", "active", "completed", "at_risk", "cancelled"];
const VALID_CARGO_STATUSES: CargoStatus[] = ["staged", "in_transit", "delivered", "discrepancy"];
const VALID_PERSONNEL_STATUSES: PersonnelStatus[] = ["in_field", "in_transit", "at_base", "overdue"];
const VALID_INCIDENT_TYPES: IncidentType[] = ["medical", "whiteout", "mechanical", "lost_comms", "crevasse", "other"];
const VALID_INCIDENT_SEVERITIES: IncidentSeverity[] = ["watch", "urgent", "critical"];
const VALID_INCIDENT_STATUSES: IncidentStatus[] = ["declared", "responding", "resolved"];

export const apiRouter = Router();

// GET /api/dashboard - summary stats + expedition list, one call for the dashboard page
apiRouter.get("/dashboard", (_req: Request, res: Response) => {
  res.json(getDashboardSummary());
});

// GET /api/expeditions - list all
apiRouter.get("/expeditions", (_req: Request, res: Response) => {
  res.json({ expeditions: listExpeditions() });
});

// GET /api/expeditions/:id - single expedition
apiRouter.get("/expeditions/:id", (req: Request, res: Response) => {
  const expedition = getExpedition(req.params.id);
  if (!expedition) {
    return res.status(404).json({ error: "Expedition not found" });
  }
  res.json(expedition);
});

// POST /api/expeditions - create
apiRouter.post("/expeditions", (req: Request, res: Response) => {
  const { name, status, startDate, endDate, personnelCount, waypoints } = req.body ?? {};

  if (typeof name !== "string" || name.trim().length === 0) {
    return res.status(400).json({ error: "name is required" });
  }
  if (typeof startDate !== "string" || startDate.trim().length === 0) {
    return res.status(400).json({ error: "startDate is required" });
  }
  if (status !== undefined && !VALID_STATUSES.includes(status)) {
    return res.status(400).json({ error: `status must be one of: ${VALID_STATUSES.join(", ")}` });
  }

  const expedition = createExpedition({
    name: name.trim(),
    status,
    startDate,
    endDate: typeof endDate === "string" ? endDate : undefined,
    personnelCount: typeof personnelCount === "number" ? personnelCount : undefined,
    waypoints: Array.isArray(waypoints) ? waypoints : undefined,
  });

  res.status(201).json(expedition);
});

// PATCH /api/expeditions/:id - update
apiRouter.patch("/expeditions/:id", (req: Request, res: Response) => {
  const { name, status, startDate, endDate, personnelCount } = req.body ?? {};

  if (status !== undefined && !VALID_STATUSES.includes(status)) {
    return res.status(400).json({ error: `status must be one of: ${VALID_STATUSES.join(", ")}` });
  }

  const expedition = updateExpedition(req.params.id, {
    name: typeof name === "string" ? name : undefined,
    status,
    startDate: typeof startDate === "string" ? startDate : undefined,
    endDate: typeof endDate === "string" ? endDate : undefined,
    personnelCount: typeof personnelCount === "number" ? personnelCount : undefined,
  });

  if (!expedition) {
    return res.status(404).json({ error: "Expedition not found" });
  }
  res.json(expedition);
});

// DELETE /api/expeditions/:id
apiRouter.delete("/expeditions/:id", (req: Request, res: Response) => {
  const removed = deleteExpedition(req.params.id);
  if (!removed) {
    return res.status(404).json({ error: "Expedition not found" });
  }
  res.status(204).send();
});

// POST /api/expeditions/:id/waypoints - add a waypoint
apiRouter.post("/expeditions/:id/waypoints", (req: Request, res: Response) => {
  const { name, notes } = req.body ?? {};
  if (typeof name !== "string" || !name.trim()) {
    return res.status(400).json({ error: "name is required" });
  }
  const expedition = addWaypoint(req.params.id, { name: name.trim(), notes: typeof notes === "string" ? notes : undefined });
  if (!expedition) {
    return res.status(404).json({ error: "Expedition not found" });
  }
  res.status(201).json(expedition);
});

// DELETE /api/expeditions/:id/waypoints/:waypointId
apiRouter.delete("/expeditions/:id/waypoints/:waypointId", (req: Request, res: Response) => {
  const expedition = removeWaypoint(req.params.id, req.params.waypointId);
  if (!expedition) {
    return res.status(404).json({ error: "Expedition or waypoint not found" });
  }
  res.json(expedition);
});
// GET /api/expeditions/:id/cargo - cargo scoped to one expedition
apiRouter.get("/expeditions/:id/cargo", (req: Request, res: Response) => {
  res.json({ cargo: listCargo().filter((c) => c.expeditionId === req.params.id) });
});

// GET /api/expeditions/:id/personnel - personnel scoped to one expedition
apiRouter.get("/expeditions/:id/personnel", (req: Request, res: Response) => {
  res.json({ personnel: listPersonnel().filter((p) => p.expeditionId === req.params.id) });
});

// GET /api/expeditions/:id/inventory - inventory scoped to one expedition
apiRouter.get("/expeditions/:id/inventory", (req: Request, res: Response) => {
  res.json({ inventory: listInventory().filter((i) => i.expeditionId === req.params.id) });
});

// ---------------------------------------------------------------------------
// Cargo tracking
// ---------------------------------------------------------------------------

apiRouter.get("/cargo", (_req: Request, res: Response) => {
  res.json({ cargo: listCargo() });
});

apiRouter.post("/cargo", (req: Request, res: Response) => {
  const { manifestId, description, status, origin, destination, weightKg, expeditionId } = req.body ?? {};
  // ...unchanged validation...
  const item = createCargo({
    manifestId: manifestId.trim(),
    description: description.trim(),
    status,
    origin: origin.trim(),
    destination: destination.trim(),
    weightKg: typeof weightKg === "number" ? weightKg : 0,
    expeditionId: typeof expeditionId === "string" && expeditionId.trim() ? expeditionId.trim() : undefined,
  });
  res.status(201).json(item);
});

apiRouter.patch("/cargo/:id/status", (req: Request, res: Response) => {
  const { status } = req.body ?? {};
  if (!VALID_CARGO_STATUSES.includes(status)) {
    return res.status(400).json({ error: `status must be one of: ${VALID_CARGO_STATUSES.join(", ")}` });
  }
  const item = updateCargoStatus(req.params.id, status);
  if (!item) return res.status(404).json({ error: "Cargo item not found" });
  res.json(item);
});

apiRouter.delete("/cargo/:id", (req: Request, res: Response) => {
  const removed = deleteCargo(req.params.id);
  if (!removed) return res.status(404).json({ error: "Cargo item not found" });
  res.status(204).send();
});

// ---------------------------------------------------------------------------
// Inventory management
// ---------------------------------------------------------------------------

apiRouter.get("/inventory", (_req: Request, res: Response) => {
  res.json({ inventory: listInventory() });
});

apiRouter.post("/inventory", (req: Request, res: Response) => {
  const { name, category, quantity, unit, reorderThreshold, location, expeditionId } = req.body ?? {};
  // ...unchanged validation...
  const item = createInventoryItem({
    name: name.trim(),
    category: category.trim(),
    quantity,
    unit: unit.trim(),
    reorderThreshold: typeof reorderThreshold === "number" ? reorderThreshold : undefined,
    location: location.trim(),
    expeditionId: typeof expeditionId === "string" && expeditionId.trim() ? expeditionId.trim() : undefined,
  });
  res.status(201).json(item);
});
apiRouter.patch("/inventory/:id/adjust", (req: Request, res: Response) => {
  const { delta } = req.body ?? {};
  if (typeof delta !== "number") {
    return res.status(400).json({ error: "delta must be a number" });
  }
  const item = adjustInventoryQuantity(req.params.id, delta);
  if (!item) return res.status(404).json({ error: "Inventory item not found" });
  res.json(item);
});

apiRouter.delete("/inventory/:id", (req: Request, res: Response) => {
  const removed = deleteInventoryItem(req.params.id);
  if (!removed) return res.status(404).json({ error: "Inventory item not found" });
  res.status(204).send();
});

// ---------------------------------------------------------------------------
// Personnel movement
// ---------------------------------------------------------------------------

apiRouter.get("/personnel", (_req: Request, res: Response) => {
  res.json({ personnel: listPersonnel() });
});

apiRouter.post("/personnel", (req: Request, res: Response) => {
  const { name, role, status, currentLocation, expeditionId } = req.body ?? {};
  // ...unchanged validation...
  const item = createPersonnel({
    name: name.trim(),
    role: role.trim(),
    status,
    currentLocation: currentLocation.trim(),
    expeditionId: typeof expeditionId === "string" && expeditionId.trim() ? expeditionId.trim() : undefined,
  });
  res.status(201).json(item);
});

apiRouter.patch("/personnel/:id/checkin", (req: Request, res: Response) => {
  const { currentLocation, status } = req.body ?? {};
  if (status !== undefined && !VALID_PERSONNEL_STATUSES.includes(status)) {
    return res.status(400).json({ error: `status must be one of: ${VALID_PERSONNEL_STATUSES.join(", ")}` });
  }
  const item = checkInPersonnel(req.params.id, typeof currentLocation === "string" ? currentLocation : undefined, status);
  if (!item) return res.status(404).json({ error: "Personnel record not found" });
  res.json(item);
});

apiRouter.delete("/personnel/:id", (req: Request, res: Response) => {
  const removed = deletePersonnel(req.params.id);
  if (!removed) return res.status(404).json({ error: "Personnel record not found" });
  res.status(204).send();
});

// ---------------------------------------------------------------------------
// Emergency response
// ---------------------------------------------------------------------------

// GET /api/incidents - list all, most recent first
apiRouter.get("/incidents", (_req: Request, res: Response) => {
  res.json({ incidents: listIncidents() });
});

// GET /api/incidents/:id
apiRouter.get("/incidents/:id", (req: Request, res: Response) => {
  const incident = getIncident(req.params.id);
  if (!incident) return res.status(404).json({ error: "Incident not found" });
  res.json(incident);
});

// POST /api/incidents - declare a new incident
apiRouter.post("/incidents", (req: Request, res: Response) => {
  const { expeditionId, type, severity, title, location, declaredBy, affectedPersonnelIds, notes } = req.body ?? {};

  if (!VALID_INCIDENT_TYPES.includes(type)) {
    return res.status(400).json({ error: `type must be one of: ${VALID_INCIDENT_TYPES.join(", ")}` });
  }
  if (!VALID_INCIDENT_SEVERITIES.includes(severity)) {
    return res.status(400).json({ error: `severity must be one of: ${VALID_INCIDENT_SEVERITIES.join(", ")}` });
  }
  if (typeof title !== "string" || !title.trim()) {
    return res.status(400).json({ error: "title is required" });
  }
  if (typeof location !== "string" || !location.trim()) {
    return res.status(400).json({ error: "location is required" });
  }
  if (typeof declaredBy !== "string" || !declaredBy.trim()) {
    return res.status(400).json({ error: "declaredBy is required" });
  }

  const incident = createIncident({
    expeditionId: typeof expeditionId === "string" && expeditionId.trim() ? expeditionId.trim() : undefined,
    type,
    severity,
    title: title.trim(),
    location: location.trim(),
    declaredBy: declaredBy.trim(),
    affectedPersonnelIds: Array.isArray(affectedPersonnelIds) ? affectedPersonnelIds : undefined,
    notes: typeof notes === "string" ? notes : undefined,
  });

  res.status(201).json(incident);
});

// PATCH /api/incidents/:id - update status/severity/notes
apiRouter.patch("/incidents/:id", (req: Request, res: Response) => {
  const { status, severity, notes, actor } = req.body ?? {};

  if (status !== undefined && !VALID_INCIDENT_STATUSES.includes(status)) {
    return res.status(400).json({ error: `status must be one of: ${VALID_INCIDENT_STATUSES.join(", ")}` });
  }
  if (severity !== undefined && !VALID_INCIDENT_SEVERITIES.includes(severity)) {
    return res.status(400).json({ error: `severity must be one of: ${VALID_INCIDENT_SEVERITIES.join(", ")}` });
  }

  const incident = updateIncident(req.params.id, { status, severity, notes }, typeof actor === "string" ? actor : undefined);
  if (!incident) return res.status(404).json({ error: "Incident not found" });
  res.json(incident);
});

// POST /api/incidents/:id/timeline - add a free-text timeline entry
apiRouter.post("/incidents/:id/timeline", (req: Request, res: Response) => {
  const { label, actor } = req.body ?? {};
  if (typeof label !== "string" || !label.trim()) {
    return res.status(400).json({ error: "label is required" });
  }
  const incident = addIncidentTimelineEntry(req.params.id, label.trim(), typeof actor === "string" ? actor : undefined);
  if (!incident) return res.status(404).json({ error: "Incident not found" });
  res.status(201).json(incident);
});

// GET /api/incidents/:id/nearest-assets - nearest personnel/cargo/medical resources
apiRouter.get("/incidents/:id/nearest-assets", (req: Request, res: Response) => {
  const incident = getIncident(req.params.id);
  if (!incident) return res.status(404).json({ error: "Incident not found" });
  res.json({ assets: findNearestAssets(incident.location) });
});

// DELETE /api/incidents/:id
apiRouter.delete("/incidents/:id", (req: Request, res: Response) => {
  const removed = deleteIncident(req.params.id);
  if (!removed) return res.status(404).json({ error: "Incident not found" });
  res.status(204).send();
});
