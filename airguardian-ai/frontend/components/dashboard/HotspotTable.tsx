import { ArrowUpRight } from "lucide-react";

import { aqiColor } from "@/lib/aqi";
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
    <div className="overflow-x-auto">
      <table className="w-full min-w-[720px] text-left text-sm">
        <thead className="text-xs uppercase text-slate-400">
          <tr className="border-b border-white/10">
            <th className="py-3">Rank</th>
            <th>Location</th>
            <th>Current</th>
            <th>Forecast</th>
            <th>Source</th>
            <th>Priority</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {hotspots.map((spot, index) => (
            <tr
              key={spot.id}
              className={`cursor-pointer border-b border-white/5 transition hover:bg-white/5 ${selectedId === spot.id ? "bg-blue/15" : ""}`}
              onClick={() => onSelect(spot.id)}
            >
              <td className="py-3 text-slate-300">{index + 1}</td>
              <td className="font-semibold text-white">{spot.ward_name}</td>
              <td>
                <span className="rounded px-2 py-1 text-xs font-bold text-white" style={{ backgroundColor: aqiColor(spot.current_aqi) }}>
                  {spot.current_aqi}
                </span>
              </td>
              <td className="text-slate-200">{spot.forecast_aqi}</td>
              <td className="text-slate-300">{spot.primary_source}</td>
              <td className="font-semibold text-cyan">{spot.priority_score}</td>
              <td className="max-w-64 text-slate-300">
                <span className="inline-flex items-center gap-1">
                  {spot.recommended_action}
                  <ArrowUpRight size={13} />
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
