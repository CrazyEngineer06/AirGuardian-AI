import L from "leaflet";
import { CircleMarker, MapContainer, Popup, TileLayer, Tooltip } from "react-leaflet";
import { aqiBand, aqiColor } from "@/lib/aqi";
import type { Hotspot } from "@/types";

/* AQI is a semantic heat scale, so it ships with a scale legend — colour alone
   never carries the band. */
const LEGEND = [
  { label: "Good", at: 25 },
  { label: "Satisfactory", at: 75 },
  { label: "Poor", at: 150 },
  { label: "Very Poor", at: 250 },
  { label: "Severe", at: 350 }
];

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
    // Fills the card rather than sitting at a fixed height inside a stretched
    // grid cell, which left a large dead band under the map.
    <div className="flex h-full flex-col gap-3">
      <div className="min-h-[430px] flex-1 overflow-hidden rounded-xl border border-white/10">
        <MapContainer center={[28.64, 77.2]} zoom={10} scrollWheelZoom className="z-0 h-full w-full">
          {/* Light basemap. Streets and place names stay far more legible than
              on a dark tileset, which matters more here than matching the
              chrome — the map is the one panel people read geography from. */}
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'
            url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
            subdomains="abcd"
            maxZoom={20}
          />
          {hotspots.map((spot) => {
            const isSelected = selected?.id === spot.id;
            return (
              <CircleMarker
                key={spot.id}
                center={[spot.lat, spot.lon]}
                /* Dark outline: a white ring vanishes against light tiles. */
                pathOptions={{
                  color: isSelected ? "#0E7490" : "rgba(9,17,32,0.75)",
                  fillColor: aqiColor(spot.current_aqi),
                  fillOpacity: 0.95,
                  weight: isSelected ? 3.5 : 1.5,
                  className: isSelected ? "aqi-pin aqi-pin-selected" : "aqi-pin"
                }}
                radius={isSelected ? 14 : 10}
                eventHandlers={{ click: () => onSelect(spot.id) }}
              >
                <Tooltip direction="top" offset={L.point(0, -8)} opacity={0.97}>
                  {spot.ward_name}: AQI {spot.current_aqi} ({aqiBand(spot.current_aqi)})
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
            );
          })}
        </MapContainer>
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <span className="eyebrow">AQI band</span>
        {LEGEND.map((entry) => (
          <span key={entry.label} className="inline-flex items-center gap-1.5 text-xs text-ink-2">
            <span
              className="size-2.5 rounded-full ring-1 ring-white/25"
              style={{ background: aqiColor(entry.at) }}
              aria-hidden="true"
            />
            {entry.label}
          </span>
        ))}
      </div>
    </div>
  );
}
