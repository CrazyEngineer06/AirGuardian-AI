import { ArrowUpRight } from "lucide-react";
import { AQI_CHIP_INK, aqiColor } from "@/lib/aqi";
import type { Hotspot } from "@/types";

export function HotspotTable({
  hotspots,
  selectedId,
  onSelect
}: {
  hotspots: Hotspot[];
  selectedId: string;
  onSelect: (id: string) => void;
}) {
  return (
    <div className="-mx-5 overflow-x-auto px-5">
      <table className="w-full min-w-[760px] border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-white/10">
            {["Rank", "Location", "Current", "Forecast", "Likely source", "Priority", "First action"].map((head) => (
              <th key={head} scope="col" className="eyebrow whitespace-nowrap py-2.5 pr-4 font-semibold">
                {head}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {hotspots.map((spot, index) => {
            const selected = selectedId === spot.id;
            return (
              <tr
                key={spot.id}
                onClick={() => onSelect(spot.id)}
                tabIndex={0}
                aria-selected={selected}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    onSelect(spot.id);
                  }
                }}
                className={`cursor-pointer border-b border-white/5 transition-colors ${
                  selected ? "bg-cyan/8" : "hover:bg-white/4"
                }`}
              >
                <td className="relative py-3 pr-4">
                  {selected ? <span className="absolute inset-y-0 left-0 w-[2px] rounded-full bg-cyan" /> : null}
                  <span className="numeric text-ink-3">{index + 1}</span>
                </td>
                <td className="py-3 pr-4 font-medium text-ink">{spot.ward_name}</td>
                <td className="py-3 pr-4">
                  <span
                    className="numeric inline-block min-w-11 rounded-md px-2 py-1 text-center text-xs font-bold"
                    style={{ backgroundColor: aqiColor(spot.current_aqi), color: AQI_CHIP_INK }}
                  >
                    {spot.current_aqi}
                  </span>
                </td>
                <td className="numeric py-3 pr-4 text-ink-2">{spot.forecast_aqi}</td>
                <td className="py-3 pr-4 text-ink-2">{spot.primary_source}</td>
                <td className="numeric py-3 pr-4 font-semibold text-cyan-soft">{spot.priority_score}</td>
                <td className="max-w-64 py-3 pr-2 text-ink-2">
                  <span className="inline-flex items-center gap-1.5">
                    {spot.recommended_action}
                    <ArrowUpRight size={13} className="shrink-0 text-ink-3" />
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
