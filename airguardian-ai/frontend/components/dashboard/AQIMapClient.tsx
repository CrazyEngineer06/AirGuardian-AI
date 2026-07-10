"use client";

import L from "leaflet";
import { CircleMarker, MapContainer, Popup, TileLayer, Tooltip } from "react-leaflet";

import { aqiColor } from "@/lib/aqi";
import type { Hotspot } from "@/types";

export function AQIMapClient({
  hotspots,
  selectedId,
  onSelect
}: {
  hotspots: Hotspot[];
  selectedId: string;
  onSelect: (id: string) => void;
}) {
  const selected = hotspots.find((item) => item.id === selectedId) ?? hotspots[0];
  return (
    <div className="h-[430px] overflow-hidden rounded-lg border border-white/10">
      <MapContainer center={[28.64, 77.2]} zoom={10} scrollWheelZoom className="z-0">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {hotspots.map((spot) => (
          <CircleMarker
            key={spot.id}
            center={[spot.lat, spot.lon]}
            pathOptions={{ color: "#ffffff", fillColor: aqiColor(spot.current_aqi), fillOpacity: 0.9, weight: selected?.id === spot.id ? 3 : 1.5 }}
            radius={selected?.id === spot.id ? 14 : 10}
            eventHandlers={{ click: () => onSelect(spot.id) }}
          >
            <Tooltip direction="top" offset={L.point(0, -8)} opacity={0.95}>
              {spot.ward_name}: AQI {spot.current_aqi}
            </Tooltip>
            <Popup>
              <div className="space-y-1 text-sm">
                <strong>{spot.ward_name}</strong>
                <div>Current AQI: {spot.current_aqi}</div>
                <div>Forecast peak: {spot.forecast_aqi}</div>
                <div>Source: {spot.primary_source}</div>
              </div>
            </Popup>
          </CircleMarker>
        ))}
      </MapContainer>
    </div>
  );
}
