// Data layer for the Polar Ops app.
//
// NOTE: this file used to call Supabase directly, but that migration was
// incomplete (cargo/inventory/personnel were hardcoded to empty, and the
// configured Supabase URL was not a real project). This now talks to the
// app's own Express API instead, which reads/writes the JSON files under
// /data and already has real seeded data.
import axios from "axios";
import type {
  Expedition,
  ExpeditionAlert,
  ExpeditionStatus,
  CargoStatus,
} from "@shared/expedition";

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
  createdAt?: string;
  updatedAt?: string;
}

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
  createdAt?: string;
  updatedAt?: string;
}

export interface PersonnelMember {
  id: string;
  name: string;
  role: string;
  status: "in_field" | "in_transit" | "at_base" | "overdue";
  currentLocation: string;
  lastCheckIn: string;
  expeditionId?: string;
  communicationStatus?: string;
  deploymentDate?: string;
}

export interface OverviewData {
  expeditions: Expedition[];
  cargo: CargoItem[];
  inventory: InventoryItem[];
  personnel: PersonnelMember[];
  alerts: ExpeditionAlert[];
}

export async function getOverviewData(): Promise<OverviewData> {
  const [expeditionsRes, cargoRes, inventoryRes, personnelRes] = await Promise.all([
    axios.get<{ expeditions: Expedition[] }>("/api/expeditions"),
    axios.get<{ cargo: CargoItem[] }>("/api/cargo"),
    axios.get<{ inventory: InventoryItem[] }>("/api/inventory"),
    axios.get<{ personnel: PersonnelMember[] }>("/api/personnel"),
  ]);

  const expeditions = expeditionsRes.data.expeditions ?? [];
  const alerts = expeditions.flatMap((e) => e.alerts ?? []);

  return {
    expeditions,
    cargo: cargoRes.data.cargo ?? [],
    inventory: inventoryRes.data.inventory ?? [],
    personnel: personnelRes.data.personnel ?? [],
    alerts,
  };
}

export async function getExpedition(id: string): Promise<Expedition | null> {
  try {
    const { data } = await axios.get<Expedition>(`/api/expeditions/${id}`);
    return data;
  } catch {
    return null;
  }
}

export async function createExpedition(input: { name: string; startDate: string; personnelCount: number }) {
  const { data } = await axios.post<Expedition>("/api/expeditions", input);
  return data;
}

export async function createCargo(input: { manifestId: string; description: string; origin: string; destination: string; weightKg: number }) {
  const { data } = await axios.post<CargoItem>("/api/cargo", input);
  return data;
}

export async function updateCargoStatus(id: string, status: CargoStatus) {
  const { data } = await axios.patch<CargoItem>(`/api/cargo/${id}/status`, { status });
  return data;
}

export async function createInventory(input: { name: string; category: string; quantity: number; unit: string; reorderThreshold: number; location: string }) {
  const { data } = await axios.post<InventoryItem>("/api/inventory", input);
  return data;
}

export async function adjustInventory(id: string, delta: number) {
  const { data } = await axios.patch<InventoryItem>(`/api/inventory/${id}/adjust`, { delta });
  return data;
}

export async function deleteInventory(id: string) {
  await axios.delete(`/api/inventory/${id}`);
}

export async function createPersonnel(input: { name: string; role: string; currentLocation: string }) {
  const { data } = await axios.post<PersonnelMember>("/api/personnel", input);
  return data;
}

export async function checkInPersonnel(id: string) {
  const { data } = await axios.patch<PersonnelMember>(`/api/personnel/${id}/checkin`, {});
  return data;
}

// Re-exported so pages that imported ExpeditionStatus from this module keep working.
export type { ExpeditionStatus };
