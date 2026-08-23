// Coordinate registry for named field locations used across expeditions,
// cargo, personnel, and resources. Real settlements use their real
// coordinates; field camps/depots/transects use plausible fixed points
// near the relevant real location so distance/route math is meaningful
// even though this is prototype data, not live GPS.
//
// When wiring to real hardware later, replace lookupLocation() with a
// query against live device/beacon positions and keep this registry only
// as a fallback for named waypoints that don't have a live device.

export interface LatLng {
  lat: number;
  lng: number;
}

export const KNOWN_LOCATIONS: Record<string, LatLng> = {
  // Greenland — Arctic Research Expedition
  "kangerlussuaq camp": { lat: 67.0104, lng: -50.6975 },
  "kangerlussuaq airstrip": { lat: 67.0122, lng: -50.7116 },
  "depot north": { lat: 67.15, lng: -50.31 },
  "transect 4": { lat: 67.22, lng: -49.98 },
  "russell glacier margin": { lat: 67.0965, lng: -50.0208 },
  "isortoq corridor": { lat: 66.85, lng: -50.5 },
  "team cache": { lat: 67.18, lng: -50.1 },
  "south camp": { lat: 66.95, lng: -50.55 },
  "south ridge cache": { lat: 66.9, lng: -50.45 },
  // Svalbard — Aurora Survey
  longyearbyen: { lat: 78.2232, lng: 15.6267 },
  "longyearbyen depot": { lat: 78.2232, lng: 15.6267 },
  "ny-ålesund": { lat: 78.9243, lng: 11.9312 },
  "ny-alesund": { lat: 78.9243, lng: 11.9312 },
  "isfjord radio": { lat: 78.0616, lng: 13.6293 },
  // Generic / fallback
  "operations base": { lat: 67.0104, lng: -50.6975 },
  "polar field site": { lat: 67.0104, lng: -50.6975 },
};

export function lookupLocation(name?: string): LatLng | undefined {
  if (!name) return undefined;
  return KNOWN_LOCATIONS[name.trim().toLowerCase()];
}

// Haversine distance in kilometers between two lat/lng points.
export function distanceKm(a: LatLng, b: LatLng): number {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const lat1 = (a.lat * Math.PI) / 180;
  const lat2 = (b.lat * Math.PI) / 180;
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
  return Math.round(R * c * 10) / 10;
}