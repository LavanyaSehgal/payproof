import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { randomUUID } from "crypto";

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

export type ExpeditionStatus = "planning" | "active" | "completed" | "cancelled";

export interface Waypoint {
  id: string;
  name: string;
  notes?: string;
}

export interface Expedition {
  id: string;
  name: string;
  status: ExpeditionStatus;
  startDate: string; // ISO date
  endDate?: string; // ISO date
  personnelCount: number;
  waypoints: Waypoint[];
  createdAt: string;
  updatedAt: string;
}

function ensureStore(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify({ expeditions: [] }, null, 2), "utf-8");
  }
}

function readAll(): Expedition[] {
  return readCollection<Expedition>("expeditions");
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

export interface DashboardSummary {
  totalExpeditions: number;
  activeExpeditions: number;
  upcomingDepartures: number; // planning status, startDate in next 30 days
  personnelInField: number; // sum of personnelCount across active expeditions
  expeditions: Expedition[];
  cargoInTransit: number;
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
    lowStockItems: inventory.filter((i) => i.quantity <= i.reorderThreshold).length,
    personnelTracked: personnel.length,
  };
}

// ---------------------------------------------------------------------------
// Cargo tracking
// ---------------------------------------------------------------------------

export type CargoStatus = "staged" | "in_transit" | "delivered" | "discrepancy";

export interface CargoItem {
  id: string;
  manifestId: string;
  description: string;
  status: CargoStatus;
  origin: string;
  destination: string;
  weightKg: number;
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
    weightKg: input.weightKg,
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

export type PersonnelStatus = "in_field" | "in_transit" | "at_base" | "overdue";

export interface PersonnelMember {
  id: string;
  name: string;
  role: string;
  status: PersonnelStatus;
  currentLocation: string;
  lastCheckIn: string; // ISO datetime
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
