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
} from "./store.js";

const VALID_STATUSES: ExpeditionStatus[] = ["planning", "active", "completed", "at_risk", "cancelled"];
const VALID_CARGO_STATUSES: CargoStatus[] = ["staged", "in_transit", "delivered", "discrepancy"];
const VALID_PERSONNEL_STATUSES: PersonnelStatus[] = ["in_field", "in_transit", "at_base", "overdue"];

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

// ---------------------------------------------------------------------------
// Cargo tracking
// ---------------------------------------------------------------------------

apiRouter.get("/cargo", (_req: Request, res: Response) => {
  res.json({ cargo: listCargo() });
});

apiRouter.post("/cargo", (req: Request, res: Response) => {
  const { manifestId, description, status, origin, destination, weightKg } = req.body ?? {};

  if (typeof manifestId !== "string" || !manifestId.trim()) {
    return res.status(400).json({ error: "manifestId is required" });
  }
  if (typeof description !== "string" || !description.trim()) {
    return res.status(400).json({ error: "description is required" });
  }
  if (typeof origin !== "string" || !origin.trim() || typeof destination !== "string" || !destination.trim()) {
    return res.status(400).json({ error: "origin and destination are required" });
  }
  if (status !== undefined && !VALID_CARGO_STATUSES.includes(status)) {
    return res.status(400).json({ error: `status must be one of: ${VALID_CARGO_STATUSES.join(", ")}` });
  }

  const item = createCargo({
    manifestId: manifestId.trim(),
    description: description.trim(),
    status,
    origin: origin.trim(),
    destination: destination.trim(),
    weightKg: typeof weightKg === "number" ? weightKg : 0,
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
  const { name, category, quantity, unit, reorderThreshold, location } = req.body ?? {};

  if (typeof name !== "string" || !name.trim()) {
    return res.status(400).json({ error: "name is required" });
  }
  if (typeof category !== "string" || !category.trim()) {
    return res.status(400).json({ error: "category is required" });
  }
  if (typeof unit !== "string" || !unit.trim()) {
    return res.status(400).json({ error: "unit is required" });
  }
  if (typeof location !== "string" || !location.trim()) {
    return res.status(400).json({ error: "location is required" });
  }
  if (typeof quantity !== "number") {
    return res.status(400).json({ error: "quantity is required and must be a number" });
  }

  const item = createInventoryItem({
    name: name.trim(),
    category: category.trim(),
    quantity,
    unit: unit.trim(),
    reorderThreshold: typeof reorderThreshold === "number" ? reorderThreshold : undefined,
    location: location.trim(),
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
  const { name, role, status, currentLocation } = req.body ?? {};

  if (typeof name !== "string" || !name.trim()) {
    return res.status(400).json({ error: "name is required" });
  }
  if (typeof role !== "string" || !role.trim()) {
    return res.status(400).json({ error: "role is required" });
  }
  if (typeof currentLocation !== "string" || !currentLocation.trim()) {
    return res.status(400).json({ error: "currentLocation is required" });
  }
  if (status !== undefined && !VALID_PERSONNEL_STATUSES.includes(status)) {
    return res.status(400).json({ error: `status must be one of: ${VALID_PERSONNEL_STATUSES.join(", ")}` });
  }

  const item = createPersonnel({
    name: name.trim(),
    role: role.trim(),
    status,
    currentLocation: currentLocation.trim(),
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
