export type ExpeditionStatus = "planning" | "active" | "completed" | "at_risk" | "cancelled";
export type CargoStatus = "staged" | "in_transit" | "delivered" | "discrepancy";
export type PersonnelStatus = "in_field" | "in_transit" | "at_base" | "overdue";
export type ResourceStatus = "good" | "low" | "critical";

export interface Waypoint {
  id: string;
  name: string;
  notes?: string;
  eta?: string;
  status?: "complete" | "current" | "upcoming";
}

export interface ExpeditionPersonnel {
  id: string;
  name: string;
  role: string;
  status: PersonnelStatus;
  currentLocation: string;
  lastCheckIn: string;
}

export interface ExpeditionCargo {
  id: string;
  description: string;
  type: string;
  weightKg: number;
  currentLocation: string;
  destination: string;
  status: CargoStatus;
}

export interface ExpeditionResource {
  id: string;
  name: string;
  category: "fuel" | "food" | "medical" | "safety" | "equipment";
  quantity: string;
  status: ResourceStatus;
  location: string;
}

export interface ExpeditionAlert {
  id: string;
  expeditionId?: string;
  severity: "info" | "watch" | "critical";
  title: string;
  detail: string;
  timestamp: string;
}

export interface ExpeditionRoute {
  summary: string;
  currentLocation: string;
  nextDestination: string;
  fuelCheckpoints: string[];
  estimatedTimeline: string;
}

export interface Expedition {
  id: string;
  name: string;
  location: string;
  leader: string;
  status: ExpeditionStatus;
  startDate: string;
  endDate?: string;
  progress: number;
  personnelCount: number;
  waypoints: Waypoint[];
  route: ExpeditionRoute;
  personnel: ExpeditionPersonnel[];
  cargo: ExpeditionCargo[];
  resources: ExpeditionResource[];
  alerts: ExpeditionAlert[];
  contingencyPlan: string;
  weatherStatus: string;
  createdAt: string;
  updatedAt: string;
}
