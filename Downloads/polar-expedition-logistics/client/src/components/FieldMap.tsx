import { useMemo } from "react";
import { MapContainer, TileLayer, Marker, Popup, Polyline } from "react-leaflet";
import L from "leaflet";
import { lookupLocation, type LatLng } from "@shared/locations";

// Leaflet's default marker icons reference image files by a relative path
// that most bundlers (Vite included) break. Point them at the CDN copies
// that ship with the same leaflet version instead of hand-rolling icons.
const defaultIcon = L.icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
});

const beaconIcon = L.divIcon({
  className: "field-map-beacon",
  html: '<span style="display:block;width:14px;height:14px;border-radius:50%;background:#F05A36;border:2px solid white;box-shadow:0 0 0 3px rgba(240,90,54,0.35)"></span>',
  iconSize: [14, 14],
  iconAnchor: [7, 7],
});

export interface FieldMapPoint {
  name: string;
  location: string; // named location, resolved via the shared coordinate registry
  detail?: string;
  emphasized?: boolean; // renders with the rescue-orange beacon marker instead of the default pin
}

interface FieldMapProps {
  points: FieldMapPoint[];
  className?: string;
  height?: number;
  /** Draw a dashed route line connecting the points, in the order given. */
  showRoute?: boolean;
}

export function FieldMap({ points, className, height = 380, showRoute = false }: FieldMapProps) {
  const resolved = useMemo(
    () =>
      points
        .map((p) => ({ ...p, coords: lookupLocation(p.location) }))
        .filter((p): p is FieldMapPoint & { coords: LatLng } => Boolean(p.coords)),
    [points]
  );

  if (resolved.length === 0) {
    return (
      <div
        className={className}
        style={{ height, display: "flex", alignItems: "center", justifyContent: "center", background: "#eef2f2", borderRadius: 8, color: "#5c7280", fontSize: 13 }}
      >
        No mapped coordinates for these locations yet.
      </div>
    );
  }

  const center: [number, number] = [resolved[0].coords.lat, resolved[0].coords.lng];
  const line = resolved.map((p) => [p.coords.lat, p.coords.lng] as [number, number]);

  return (
    <div className={className} style={{ height, borderRadius: 8, overflow: "hidden" }}>
      <MapContainer center={center} zoom={resolved.length > 1 ? 8 : 11} style={{ height: "100%", width: "100%" }} scrollWheelZoom={false}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {showRoute && line.length > 1 && <Polyline positions={line} pathOptions={{ color: "#1c3f57", dashArray: "6 8", weight: 2 }} />}
        {resolved.map((p, i) => (
          <Marker key={`${p.name}-${i}`} position={[p.coords.lat, p.coords.lng]} icon={p.emphasized ? beaconIcon : defaultIcon}>
            <Popup>
              <strong>{p.name}</strong>
              <br />
              {p.location}
              {p.detail && (
                <>
                  <br />
                  <span style={{ color: "#5c7280" }}>{p.detail}</span>
                </>
              )}
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}