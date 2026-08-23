import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { randomUUID } from "crypto";
import type {
  Expedition,
  ExpeditionStatus,
  Waypoint,
  ExpeditionCargo,
  ExpeditionPersonnel,
  ExpeditionResource,
  ExpeditionAlert,
  ExpeditionRoute,
  CargoStatus,
  PersonnelStatus,
  Incident,
  IncidentType,
  IncidentSeverity,
  IncidentStatus,
  IncidentTimelineEntry,
  NearestAsset,
} from "../shared/expedition.js";
export type { ExpeditionStatus, CargoStatus, PersonnelStatus, IncidentType, IncidentSeverity, IncidentStatus } from "../shared/expedition.js";
import { lookupLocation, distanceKm } from "../shared/locations.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.resolve(__dirname, "..", "data");

function dataFile(name: string): string {
  return path.join(DATA_DIR, `${name}.json`);
}

function ensureStore(name: string): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const file = dataFile(name);
  if (!fs.existsSync(file)) {
    fs.writeFileSync(file, JSON.stringify({ items: [] }, null, 2), "utf-8");
  }
}

function readCollection<T>(name: string): T[] {
  ensureStore(name);
  const raw = fs.readFileSync(dataFile(name), "utf-8");
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed.items) ? parsed.items : [];
  } catch {
    return [];
  }
}

function writeCollection<T>(name: string, items: T[]): void {
  ensureStore(name);
  fs.writeFileSync(dataFile(name), JSON.stringify({ items }, null, 2), "utf-8");
}

function readAll(): Expedition[] {
  const expeditions = readCollection<Partial<Expedition>>("expeditions").map(normalizeExpedition);
  if (expeditions.length > 0) return expeditions;
  const seeded = createSeedExpeditions();
  writeAll(seeded);
  return seeded;
}

function normalizeExpedition(record: Partial<Expedition>): Expedition {
  return {
    ...record,
    location: record.location ?? "Polar field site",
    leader: record.leader ?? "Unassigned",
    progress: record.progress ?? 0,
    personnelCount: record.personnelCount ?? 0,
    waypoints: Array.isArray(record.waypoints) ? record.waypoints : [],
    route: record.route ?? { summary: "Route planning in progress.", currentLocation: "Operations base", nextDestination: "To be assigned", fuelCheckpoints: [], estimatedTimeline: "Timeline pending" },
    personnel: Array.isArray(record.personnel) ? record.personnel : [],
    cargo: Array.isArray(record.cargo) ? record.cargo : [],
    resources: Array.isArray(record.resources) ? record.resources : [],
    alerts: Array.isArray(record.alerts) ? record.alerts : [],
    contingencyPlan: record.contingencyPlan ?? "Contingency route to be confirmed during planning review.",
    weatherStatus: record.weatherStatus ?? "Awaiting forecast",
  } as Expedition;
}

function writeAll(expeditions: Expedition[]): void {
  writeCollection<Expedition>("expeditions", expeditions);
}

export function listExpeditions(): Expedition[] {
  return readAll().sort((a, b) => (a.startDate < b.startDate ? 1 : -1));
}

export function getExpedition(id: string): Expedition | undefined {
  return readAll().find((e) => e.id === id);
}

export interface CreateExpeditionInput {
  name: string;
  status?: ExpeditionStatus;
  startDate: string;
  endDate?: string;
  personnelCount?: number;
  waypoints?: Array<{ name: string; notes?: string }>;
}

function createSeedExpeditions(): Expedition[] {
  const now = new Date().toISOString();
  const activePersonnel: ExpeditionPersonnel[] = [
    { id: "PER-014", name: "Dr. Alex Morgan", role: "Expedition leader", status: "in_field", currentLocation: "Kangerlussuaq Camp", lastCheckIn: "2026-08-23T08:42:00Z" },
    { id: "PER-027", name: "Maya Chen", role: "Glaciologist", status: "in_field", currentLocation: "Transect 4", lastCheckIn: "2026-08-23T08:35:00Z" },
    { id: "PER-031", name: "Jonas Eriksen", role: "Field medic", status: "in_field", currentLocation: "Kangerlussuaq Camp", lastCheckIn: "2026-08-23T08:40:00Z" },
  ];
  const activeCargo: ExpeditionCargo[] = [
    { id: "CG-2041", description: "Ice core drilling kit", type: "Research equipment", weightKg: 186, currentLocation: "Kangerlussuaq Camp", destination: "Transect 4", status: "in_transit" },
    { id: "CG-2042", description: "Emergency fuel cache", type: "Fuel", weightKg: 420, currentLocation: "Depot North", destination: "Kangerlussuaq Camp", status: "staged" },
  ];
  const resources: ExpeditionResource[] = [
    { id: "RES-1", name: "Jet fuel", category: "fuel", quantity: "1,240 L", status: "good", location: "Depot North" },
    { id: "RES-2", name: "Field rations", category: "food", quantity: "11 days", status: "low", location: "Kangerlussuaq Camp" },
    { id: "RES-3", name: "Trauma kits", category: "medical", quantity: "6 kits", status: "good", location: "Kangerlussuaq Camp" },
    { id: "RES-4", name: "Satellite beacons", category: "safety", quantity: "18 units", status: "good", location: "Team cache" },
    { id: "RES-5", name: "Drill batteries", category: "equipment", quantity: "2 packs", status: "critical", location: "Transect 4" },
  ];
  const route: ExpeditionRoute = { summary: "Kangerlussuaq airstrip to the Russell Glacier margin via Depot North and Transect 4.", currentLocation: "Kangerlussuaq Camp", nextDestination: "Transect 4", fuelCheckpoints: ["Depot North", "Kangerlussuaq Camp"], estimatedTimeline: "Day 12 of 17 · return window 28 Aug" };
  const alerts: ExpeditionAlert[] = [{ id: "ALT-1", severity: "watch", title: "Whiteout watch", detail: "Visibility may fall below 800 m after 18:00 UTC.", timestamp: "2h ago" }, { id: "ALT-2", severity: "critical", title: "Battery cache low", detail: "Resupply drill batteries before the next transect.", timestamp: "35m ago" }];
  return [{ id: "EXP-001", name: "Arctic Research Expedition", location: "Greenland Ice Sheet", leader: "Dr. Alex Morgan", status: "active", startDate: "2026-08-12", endDate: "2026-08-28", progress: 68, personnelCount: 18, waypoints: [{ id: "WP-1", name: "Kangerlussuaq Camp", notes: "Base operations", eta: "12 Aug", status: "complete" }, { id: "WP-2", name: "Depot North", notes: "Fuel and food resupply", eta: "23 Aug", status: "current" }, { id: "WP-3", name: "Transect 4", notes: "Ice core collection", eta: "25 Aug", status: "upcoming" }], route, personnel: activePersonnel, cargo: activeCargo, resources, alerts, contingencyPlan: "If the Russell Glacier route closes, hold at Depot North and divert south via the Isortoq corridor. A Twin Otter extraction window is reserved for 26 Aug.", weatherStatus: "Operational with whiteout watch", createdAt: now, updatedAt: now }, { id: "EXP-002", name: "Svalbard Aurora Survey", location: "Svalbard, Norway", leader: "Prof. Ingrid Solberg", status: "planning", startDate: "2026-09-04", endDate: "2026-09-18", progress: 24, personnelCount: 11, waypoints: [{ id: "WP-4", name: "Longyearbyen", notes: "Staging and briefing", eta: "04 Sep", status: "upcoming" }, { id: "WP-5", name: "Ny-Ålesund", notes: "Aurora observation site", eta: "08 Sep", status: "upcoming" }], route: { summary: "Longyearbyen to Ny-Ålesund with coastal observation legs.", currentLocation: "Longyearbyen", nextDestination: "Ny-Ålesund", fuelCheckpoints: ["Longyearbyen depot"], estimatedTimeline: "Planning phase · departure 04 Sep" }, personnel: [], cargo: [], resources: [], alerts: [{ id: "ALT-3", severity: "info", title: "Permit review pending", detail: "Research access permits are due for review on 26 Aug.", timestamp: "1d ago" }], contingencyPlan: "If sea ice blocks the northern route, consolidate observations at Isfjord Radio and return through Longyearbyen.", weatherStatus: "Planning baseline", createdAt: now, updatedAt: now }];
}

export function createExpedition(input: CreateExpeditionInput): Expedition {
  const expeditions = readAll();
  const now = new Date().toISOString();
  const expedition: Expedition = {
    id: randomUUID(),
    name: input.name,
    status: input.status ?? "planning",
    startDate: input.startDate,
    endDate: input.endDate,
    personnelCount: input.personnelCount ?? 0,
    waypoints: (input.waypoints ?? []).map((w) => ({ id: randomUUID(), name: w.name, notes: w.notes })),
    location: "Polar field site",
    leader: "Unassigned",
    progress: 0,
    route: { summary: "Route planning in progress.", currentLocation: "Operations base", nextDestination: "To be assigned", fuelCheckpoints: [], estimatedTimeline: "Timeline pending" },
    personnel: [],
    cargo: [],
    resources: [],
    alerts: [],
    contingencyPlan: "Contingency route to be confirmed during planning review.",
    weatherStatus: "Awaiting forecast",
    createdAt: now,
    updatedAt: now,
  };
  expeditions.push(expedition);
  writeAll(expeditions);
  return expedition;
}

export interface UpdateExpeditionInput {
  name?: string;
  status?: ExpeditionStatus;
  startDate?: string;
  endDate?: string;
  personnelCount?: number;
}

export function updateExpedition(id: string, input: UpdateExpeditionInput): Expedition | undefined {
  const expeditions = readAll();
  const index = expeditions.findIndex((e) => e.id === id);
  if (index === -1) return undefined;
  expeditions[index] = {
    ...expeditions[index],
    ...input,
    updatedAt: new Date().toISOString(),
  };
  writeAll(expeditions);
  return expeditions[index];
}

export function deleteExpedition(id: string): boolean {
  const expeditions = readAll();
  const next = expeditions.filter((e) => e.id !== id);
  const removed = next.length !== expeditions.length;
  if (removed) writeAll(next);
  return removed;
}

export function addWaypoint(expeditionId: string, waypoint: { name: string; notes?: string }): Expedition | undefined {
  const expeditions = readAll();
  const index = expeditions.findIndex((e) => e.id === expeditionId);
  if (index === -1) return undefined;
  const newWaypoint: Waypoint = { id: randomUUID(), name: waypoint.name, notes: waypoint.notes };
  expeditions[index] = {
    ...expeditions[index],
    waypoints: [...expeditions[index].waypoints, newWaypoint],
    updatedAt: new Date().toISOString(),
  };
  writeAll(expeditions);
  return expeditions[index];
}

export function removeWaypoint(expeditionId: string, waypointId: string): Expedition | undefined {
  const expeditions = readAll();
  const index = expeditions.findIndex((e) => e.id === expeditionId);
  if (index === -1) return undefined;
  expeditions[index] = {
    ...expeditions[index],
    waypoints: expeditions[index].waypoints.filter((w) => w.id !== waypointId),
    updatedAt: new Date().toISOString(),
  };
  writeAll(expeditions);
  return expeditions[index];
}

export interface DashboardSummary {
  totalExpeditions: number;
  activeExpeditions: number;
  upcomingDepartures: number; // planning status, startDate in next 30 days
  personnelInField: number; // sum of personnelCount across active expeditions
  expeditions: Expedition[];
  cargoInTransit: number;
  totalCargo: number;
  lowStockItems: number;
  personnelTracked: number;
}

export function getDashboardSummary(): DashboardSummary {
  const expeditions = listExpeditions();
  const now = Date.now();
  const thirtyDaysMs = 30 * 24 * 60 * 60 * 1000;

  const activeExpeditions = expeditions.filter((e) => e.status === "active");
  const upcomingDepartures = expeditions.filter((e) => {
    if (e.status !== "planning") return false;
    const start = new Date(e.startDate).getTime();
    return start >= now && start <= now + thirtyDaysMs;
  });

  const cargo = listCargo();
  const inventory = listInventory();
  const personnel = listPersonnel();

  return {
    totalExpeditions: expeditions.length,
    activeExpeditions: activeExpeditions.length,
    upcomingDepartures: upcomingDepartures.length,
    personnelInField: activeExpeditions.reduce((sum, e) => sum + e.personnelCount, 0),
    expeditions,
    cargoInTransit: cargo.filter((c) => c.status === "in_transit").length,
    totalCargo: cargo.length,
    lowStockItems: inventory.filter((i) => i.quantity <= i.reorderThreshold).length,
    personnelTracked: personnel.length,
  };
}

// ---------------------------------------------------------------------------
// Cargo tracking
// ---------------------------------------------------------------------------

export interface CargoItem {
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
  createdAt: string;
  updatedAt: string;
}

export function listCargo(): CargoItem[] {
  return readCollection<CargoItem>("cargo").sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1));
}

export interface CreateCargoInput {
  manifestId: string;
  description: string;
  status?: CargoStatus;
  origin: string;
  destination: string;
  weightKg: number;
  expeditionId?: string;
}

export function createCargo(input: CreateCargoInput): CargoItem {
  const items = readCollection<CargoItem>("cargo");
  const now = new Date().toISOString();
  const item: CargoItem = {
    id: randomUUID(),
    manifestId: input.manifestId,
    description: input.description,
    status: input.status ?? "staged",
    origin: input.origin,
    destination: input.destination,
    currentLocation: input.origin,
    weightKg: input.weightKg,
    expeditionId: input.expeditionId,
    createdAt: now,
    updatedAt: now,
  };
  items.push(item);
  writeCollection("cargo", items);
  return item;
}

export function updateCargoStatus(id: string, status: CargoStatus): CargoItem | undefined {
  const items = readCollection<CargoItem>("cargo");
  const index = items.findIndex((i) => i.id === id);
  if (index === -1) return undefined;
  items[index] = { ...items[index], status, updatedAt: new Date().toISOString() };
  writeCollection("cargo", items);
  return items[index];
}

export function deleteCargo(id: string): boolean {
  const items = readCollection<CargoItem>("cargo");
  const next = items.filter((i) => i.id !== id);
  const removed = next.length !== items.length;
  if (removed) writeCollection("cargo", next);
  return removed;
}

// ---------------------------------------------------------------------------
// Inventory management
// ---------------------------------------------------------------------------

export interface InventoryItem {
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
  createdAt: string;
  updatedAt: string;
}

export function listInventory(): InventoryItem[] {
  return readCollection<InventoryItem>("inventory").sort((a, b) => (a.name > b.name ? 1 : -1));
}

export interface CreateInventoryInput {
  name: string;
  category: string;
  quantity: number;
  unit: string;
  reorderThreshold?: number;
  location: string;
  expeditionId?: string;
}

export function createInventoryItem(input: CreateInventoryInput): InventoryItem {
  const items = readCollection<InventoryItem>("inventory");
  const now = new Date().toISOString();
  const item: InventoryItem = {
    id: randomUUID(),
    name: input.name,
    category: input.category,
    quantity: input.quantity,
    unit: input.unit,
    reorderThreshold: input.reorderThreshold ?? 0,
    location: input.location,
    expeditionId: input.expeditionId,
    createdAt: now,
    updatedAt: now,
  };
  items.push(item);
  writeCollection("inventory", items);
  return item;
}
export function adjustInventoryQuantity(id: string, delta: number): InventoryItem | undefined {
  const items = readCollection<InventoryItem>("inventory");
  const index = items.findIndex((i) => i.id === id);
  if (index === -1) return undefined;
  items[index] = {
    ...items[index],
    quantity: Math.max(0, items[index].quantity + delta),
    updatedAt: new Date().toISOString(),
  };
  writeCollection("inventory", items);
  return items[index];
}

export function deleteInventoryItem(id: string): boolean {
  const items = readCollection<InventoryItem>("inventory");
  const next = items.filter((i) => i.id !== id);
  const removed = next.length !== items.length;
  if (removed) writeCollection("inventory", next);
  return removed;
}

// ---------------------------------------------------------------------------
// Personnel movement
// ---------------------------------------------------------------------------

export interface PersonnelMember {
  id: string;
  name: string;
  role: string;
  status: PersonnelStatus;
  currentLocation: string;
  lastCheckIn: string; // ISO datetime
  expeditionId?: string;
  communicationStatus?: string;
  deploymentDate?: string;
  createdAt: string;
  updatedAt: string;
}

export function listPersonnel(): PersonnelMember[] {
  return readCollection<PersonnelMember>("personnel").sort((a, b) => (a.lastCheckIn < b.lastCheckIn ? 1 : -1));
}

export interface CreatePersonnelInput {
  name: string;
  role: string;
  status?: PersonnelStatus;
  currentLocation: string;
  expeditionId?: string;
}

export function createPersonnel(input: CreatePersonnelInput): PersonnelMember {
  const items = readCollection<PersonnelMember>("personnel");
  const now = new Date().toISOString();
  const item: PersonnelMember = {
    id: randomUUID(),
    name: input.name,
    role: input.role,
    status: input.status ?? "at_base",
    currentLocation: input.currentLocation,
    expeditionId: input.expeditionId,
    lastCheckIn: now,
    createdAt: now,
    updatedAt: now,
  };
  items.push(item);
  writeCollection("personnel", items);
  return item;
}

export function checkInPersonnel(id: string, location?: string, status?: PersonnelStatus): PersonnelMember | undefined {
  const items = readCollection<PersonnelMember>("personnel");
  const index = items.findIndex((i) => i.id === id);
  if (index === -1) return undefined;
  const now = new Date().toISOString();
  items[index] = {
    ...items[index],
    currentLocation: location ?? items[index].currentLocation,
    status: status ?? items[index].status,
    lastCheckIn: now,
    updatedAt: now,
  };
  writeCollection("personnel", items);
  return items[index];
}

export function deletePersonnel(id: string): boolean {
  const items = readCollection<PersonnelMember>("personnel");
  const next = items.filter((i) => i.id !== id);
  const removed = next.length !== items.length;
  if (removed) writeCollection("personnel", next);
  return removed;
}
// ---------------------------------------------------------------------------
// Emergency response
// ---------------------------------------------------------------------------

export function listIncidents(): Incident[] {
  return readCollection<Incident>("incidents").sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
}

export function getIncident(id: string): Incident | undefined {
  return readCollection<Incident>("incidents").find((i) => i.id === id);
}

export interface CreateIncidentInput {
  expeditionId?: string;
  type: IncidentType;
  severity: IncidentSeverity;
  title: string;
  location: string;
  declaredBy: string;
  affectedPersonnelIds?: string[];
  notes?: string;
}

export function createIncident(input: CreateIncidentInput): Incident {
  const items = readCollection<Incident>("incidents");
  const now = new Date().toISOString();
  const incident: Incident = {
    id: randomUUID(),
    expeditionId: input.expeditionId,
    type: input.type,
    severity: input.severity,
    status: "declared",
    title: input.title,
    location: input.location,
    declaredBy: input.declaredBy,
    affectedPersonnelIds: input.affectedPersonnelIds ?? [],
    notes: input.notes,
    timeline: [
      { id: randomUUID(), timestamp: now, label: `Incident declared by ${input.declaredBy}`, actor: input.declaredBy },
    ],
    createdAt: now,
    updatedAt: now,
  };
  items.push(incident);
  writeCollection("incidents", items);
  return incident;
}

export interface UpdateIncidentInput {
  status?: IncidentStatus;
  severity?: IncidentSeverity;
  notes?: string;
}

export function updateIncident(id: string, input: UpdateIncidentInput, actor?: string): Incident | undefined {
  const items = readCollection<Incident>("incidents");
  const index = items.findIndex((i) => i.id === id);
  if (index === -1) return undefined;
  const now = new Date().toISOString();
  const current = items[index];
  const timelineAdditions: IncidentTimelineEntry[] = [];
  if (input.status && input.status !== current.status) {
    timelineAdditions.push({ id: randomUUID(), timestamp: now, label: `Status changed to "${input.status}"`, actor });
  }
  if (input.severity && input.severity !== current.severity) {
    timelineAdditions.push({ id: randomUUID(), timestamp: now, label: `Severity changed to "${input.severity}"`, actor });
  }
  items[index] = {
    ...current,
    status: input.status ?? current.status,
    severity: input.severity ?? current.severity,
    notes: input.notes ?? current.notes,
    timeline: [...current.timeline, ...timelineAdditions],
    updatedAt: now,
    resolvedAt: input.status === "resolved" ? now : current.resolvedAt,
  };
  writeCollection("incidents", items);
  return items[index];
}

export function addIncidentTimelineEntry(id: string, label: string, actor?: string): Incident | undefined {
  const items = readCollection<Incident>("incidents");
  const index = items.findIndex((i) => i.id === id);
  if (index === -1) return undefined;
  const now = new Date().toISOString();
  items[index] = {
    ...items[index],
    timeline: [...items[index].timeline, { id: randomUUID(), timestamp: now, label, actor }],
    updatedAt: now,
  };
  writeCollection("incidents", items);
  return items[index];
}

export function deleteIncident(id: string): boolean {
  const items = readCollection<Incident>("incidents");
  const next = items.filter((i) => i.id !== id);
  const removed = next.length !== items.length;
  if (removed) writeCollection("incidents", next);
  return removed;
}

// Finds the nearest personnel, cargo, and safety/medical resources to an
// incident location. Uses the known-location coordinate registry when
// available; falls back to "same named location" grouping otherwise, so
// the feature degrades gracefully instead of returning nothing.
export function findNearestAssets(location: string, limit = 5): NearestAsset[] {
  const origin = lookupLocation(location);
  const personnel = listPersonnel();
  const cargo = listCargo();
  const inventory = listInventory();

  const candidates: NearestAsset[] = [];

  for (const p of personnel) {
    const loc = lookupLocation(p.currentLocation);
    const distance = origin && loc ? distanceKm(origin, loc) : p.currentLocation.trim().toLowerCase() === location.trim().toLowerCase() ? 0 : undefined;
    candidates.push({ kind: "personnel", id: p.id, name: p.name, location: p.currentLocation, detail: `${p.role} · ${p.status.replace("_", " ")}`, distanceKm: distance });
  }

  for (const c of cargo) {
    const loc = lookupLocation(c.currentLocation);
    const distance = origin && loc ? distanceKm(origin, loc) : (c.currentLocation ?? "").trim().toLowerCase() === location.trim().toLowerCase() ? 0 : undefined;
    candidates.push({ kind: "cargo", id: c.id, name: c.description, location: c.currentLocation ?? c.origin, detail: `${c.manifestId} · ${c.weightKg}kg · ${c.status.replace("_", " ")}`, distanceKm: distance });
  }

  for (const r of inventory) {
    if (!["medical", "safety"].includes(r.category.toLowerCase())) continue;
    const loc = lookupLocation(r.location);
    const distance = origin && loc ? distanceKm(origin, loc) : r.location.trim().toLowerCase() === location.trim().toLowerCase() ? 0 : undefined;
    candidates.push({ kind: "resource", id: r.id, name: r.name, location: r.location, detail: `${r.quantity} ${r.unit} available`, distanceKm: distance });
  }

  return candidates
    .sort((a, b) => (a.distanceKm ?? Infinity) - (b.distanceKm ?? Infinity))
    .slice(0, limit);
}
